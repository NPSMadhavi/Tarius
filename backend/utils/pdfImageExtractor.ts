import crypto from "crypto";
import zlib from "zlib";

/**
 * Lightweight, dependency-free extractor for images embedded in PDF files.
 *
 * `pdf-parse`'s `getImage()` is the best option when it is available, but it
 * depends on the `@napi-rs/canvas` native module. Some production servers run
 * with a missing/incompatible canvas binary (or an older pdf-parse version),
 * which makes embedded image extraction silently return nothing while text
 * extraction keeps working. This fallback reads image XObjects straight from
 * the PDF and supports the encodings used by virtually all product catalogues:
 *
 * - JPEG (`DCTDecode`) -> written as JPEG
 * - raw 8-bit RGB/Gray/CMYK (`FlateDecode`, optionally PNG-predicted) -> PNG
 *
 * It intentionally ignores exotic encodings (JPX/CCITT/JBIG2) instead of
 * producing corrupt images.
 */

export interface PdfExtractedImage {
  dataUrl: string;
  width: number;
  height: number;
}

const MIN_DIMENSION = 60;
const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
})();

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuffer = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(width: number, height: number, rgb: Buffer): Buffer {
  const bytesPerRow = width * 3;
  const raw = Buffer.alloc((bytesPerRow + 1) * height);
  for (let y = 0; y < height; y++) {
    const rawOffset = y * (bytesPerRow + 1);
    raw[rawOffset] = 0; // No filter
    rgb.copy(raw, rawOffset + 1, y * bytesPerRow, (y + 1) * bytesPerRow);
  }

  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function ascii85Decode(input: Buffer): Buffer {
  const text = input.toString("latin1").replace(/\s+/g, "").replace(/^<~/, "").replace(/~>$/, "");
  const out: number[] = [];
  let group: number[] = [];

  for (const char of text) {
    if (char === "z" && group.length === 0) {
      out.push(0, 0, 0, 0);
      continue;
    }
    const code = char.charCodeAt(0) - 33;
    if (code < 0 || code > 84) continue;
    group.push(code);
    if (group.length === 5) {
      let value = 0;
      for (const digit of group) value = value * 85 + digit;
      out.push((value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
      group = [];
    }
  }

  if (group.length > 0) {
    const missing = 5 - group.length;
    for (let i = 0; i < missing; i++) group.push(84);
    let value = 0;
    for (const digit of group) value = value * 85 + digit;
    const bytes = [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
    out.push(...bytes.slice(0, 4 - missing));
  }

  return Buffer.from(out);
}

function asciiHexDecode(input: Buffer): Buffer {
  const text = input.toString("latin1").replace(/\s+/g, "").replace(/>$/, "");
  const padded = text.length % 2 === 0 ? text : text + "0";
  return Buffer.from(padded, "hex");
}

function runLengthDecode(input: Buffer): Buffer {
  const out: number[] = [];
  let i = 0;
  while (i < input.length) {
    const length = input[i++];
    if (length === 128) break;
    if (length < 128) {
      const count = length + 1;
      for (let j = 0; j < count && i < input.length; j++) out.push(input[i++]);
    } else {
      const count = 257 - length;
      const value = input[i++];
      for (let j = 0; j < count; j++) out.push(value);
    }
  }
  return Buffer.from(out);
}

function paethPredictor(left: number, up: number, upLeft: number): number {
  const p = left + up - upLeft;
  const pa = Math.abs(p - left);
  const pb = Math.abs(p - up);
  const pc = Math.abs(p - upLeft);
  if (pa <= pb && pa <= pc) return left;
  if (pb <= pc) return up;
  return upLeft;
}

function undoPngPredictor(data: Buffer, columns: number, colors: number, bitsPerComponent: number): Buffer {
  const bytesPerPixel = Math.max(1, Math.ceil((colors * bitsPerComponent) / 8));
  const rowLength = Math.ceil((columns * colors * bitsPerComponent) / 8);
  const rows = Math.floor(data.length / (rowLength + 1));
  const out = Buffer.alloc(rows * rowLength);

  let inputOffset = 0;
  for (let y = 0; y < rows; y++) {
    const filter = data[inputOffset++];
    const rowStart = y * rowLength;
    const prevStart = (y - 1) * rowLength;
    for (let x = 0; x < rowLength; x++) {
      const raw = data[inputOffset++];
      const left = x >= bytesPerPixel ? out[rowStart + x - bytesPerPixel] : 0;
      const up = y > 0 ? out[prevStart + x] : 0;
      const upLeft = y > 0 && x >= bytesPerPixel ? out[prevStart + x - bytesPerPixel] : 0;

      let value = raw;
      if (filter === 1) value = raw + left;
      else if (filter === 2) value = raw + up;
      else if (filter === 3) value = raw + Math.floor((left + up) / 2);
      else if (filter === 4) value = raw + paethPredictor(left, up, upLeft);

      out[rowStart + x] = value & 0xff;
    }
  }

  return out;
}

function resolveColorSpace(dict: string, pdfText: string): string | null {
  const directMatch = /\/ColorSpace\s*\/([A-Za-z0-9]+)/.exec(dict);
  if (directMatch) return directMatch[1];

  const arrayMatch = /\/ColorSpace\s*\[\s*\/([A-Za-z0-9]+)([^\]]*)\]/.exec(dict);
  if (!arrayMatch) return "DeviceRGB";

  const kind = arrayMatch[1];
  if (kind === "Indexed" || kind === "Separation" || kind === "DeviceN" || kind === "Pattern") {
    return null;
  }
  if (kind === "CalGray") return "DeviceGray";
  if (kind === "CalRGB" || kind === "Lab") return "DeviceRGB";
  if (kind === "ICCBased") {
    const reference = /(\d+)\s+\d+\s+R/.exec(arrayMatch[2]);
    if (reference) {
      const objectStart = pdfText.indexOf(`${reference[1]} 0 obj`);
      if (objectStart !== -1) {
        const segment = pdfText.slice(objectStart, objectStart + 1200);
        const components = /\/N\s+(\d+)/.exec(segment);
        if (components) {
          const count = Number(components[1]);
          if (count === 1) return "DeviceGray";
          if (count === 4) return "DeviceCMYK";
        }
      }
    }
    return "DeviceRGB";
  }

  return "DeviceRGB";
}

function decodeFilters(
  data: Buffer,
  filters: string[],
  dict: string,
  width: number,
  height: number,
  pdfText: string
): { buffer: Buffer; mimeType: string } | null {
  let current = data;
  let jpeg = false;

  for (let i = 0; i < filters.length; i++) {
    const filter = filters[i];
    if (filter === "ASCII85Decode" || filter === "A85") {
      current = ascii85Decode(current);
    } else if (filter === "ASCIIHexDecode" || filter === "AHx") {
      current = asciiHexDecode(current);
    } else if (filter === "RunLengthDecode" || filter === "RL") {
      current = runLengthDecode(current);
    } else if (filter === "FlateDecode" || filter === "Fl") {
      current = zlib.inflateSync(current);
      const predictorMatch = /\/Predictor\s+(\d+)/.exec(dict);
      const predictor = predictorMatch ? Number(predictorMatch[1]) : 1;
      if (predictor >= 10) {
        const colorsMatch = /\/Colors\s+(\d+)/.exec(dict);
        const bitsMatch = /\/BitsPerComponent\s+(\d+)/.exec(dict);
        const columnsMatch = /\/Columns\s+(\d+)/.exec(dict);
        const colors = colorsMatch ? Number(colorsMatch[1]) : 3;
        const bits = bitsMatch ? Number(bitsMatch[1]) : 8;
        const columns = columnsMatch ? Number(columnsMatch[1]) : width;
        current = undoPngPredictor(current, columns, colors, bits);
      }
    } else if (filter === "DCTDecode" || filter === "DCT") {
      jpeg = true;
      // Any filters before DCT have already been applied. Data is now a JPEG.
      break;
    } else if (filter === "JPXDecode" || filter === "JBIG2Decode" || filter === "CCITTFaxDecode" || filter === "CCF") {
      return null;
    } else {
      return null;
    }
  }

  if (jpeg) {
    return { buffer: current, mimeType: "image/jpeg" };
  }

  const colorSpace = resolveColorSpace(dict, pdfText);
  if (!colorSpace) return null;
  const bitsMatch = /\/BitsPerComponent\s+(\d+)/.exec(dict);
  const bitsPerComponent = bitsMatch ? Number(bitsMatch[1]) : 8;
  if (bitsPerComponent !== 8) return null;

  const pixelCount = width * height;
  let rgb: Buffer;

  if (colorSpace === "DeviceGray" || colorSpace === "G" || colorSpace === "CalGray") {
    if (current.length < pixelCount) return null;
    rgb = Buffer.alloc(pixelCount * 3);
    for (let i = 0; i < pixelCount; i++) {
      const gray = current[i];
      rgb[i * 3] = gray;
      rgb[i * 3 + 1] = gray;
      rgb[i * 3 + 2] = gray;
    }
  } else if (colorSpace === "DeviceCMYK" || colorSpace === "CMYK") {
    if (current.length < pixelCount * 4) return null;
    rgb = Buffer.alloc(pixelCount * 3);
    for (let i = 0; i < pixelCount; i++) {
      const c = current[i * 4] / 255;
      const m = current[i * 4 + 1] / 255;
      const y = current[i * 4 + 2] / 255;
      const k = current[i * 4 + 3] / 255;
      rgb[i * 3] = Math.round(255 * (1 - c) * (1 - k));
      rgb[i * 3 + 1] = Math.round(255 * (1 - m) * (1 - k));
      rgb[i * 3 + 2] = Math.round(255 * (1 - y) * (1 - k));
    }
  } else {
    // DeviceRGB / ICCBased RGB is by far the most common case.
    if (current.length < pixelCount * 3) return null;
    rgb = current.subarray(0, pixelCount * 3);
  }

  return { buffer: encodePng(width, height, rgb), mimeType: "image/png" };
}

function readNumber(dict: string, key: string): number | null {
  const match = new RegExp(`/${key}\\s+(\\d+)`).exec(dict);
  return match ? Number(match[1]) : null;
}

function readFilters(dict: string): string[] {
  const arrayMatch = /\/Filter\s*\[([^\]]*)\]/.exec(dict);
  if (arrayMatch) {
    return [...arrayMatch[1].matchAll(/\/([A-Za-z0-9]+)/g)].map((match) => match[1]);
  }
  const singleMatch = /\/Filter\s*\/([A-Za-z0-9]+)/.exec(dict);
  return singleMatch ? [singleMatch[1]] : [];
}

/**
 * Extracts embedded images from a PDF buffer without needing canvas/pdfjs.
 * Returns data URLs so they can flow through the same persistence path as
 * images returned by pdf-parse.
 */
export function extractPdfImages(buffer: Buffer): PdfExtractedImage[] {
  const text = buffer.toString("latin1");
  const objectPattern = /(\d+)\s+(\d+)\s+obj\b/g;
  const seen = new Set<string>();
  const images: PdfExtractedImage[] = [];

  let match: RegExpExecArray | null;
  while ((match = objectPattern.exec(text)) !== null) {
    const afterHeader = objectPattern.lastIndex;
    const streamIndex = text.indexOf("stream", afterHeader);
    const endObjectIndex = text.indexOf("endobj", afterHeader);
    if (streamIndex === -1) {
      if (endObjectIndex === -1) break;
      objectPattern.lastIndex = endObjectIndex + 6;
      continue;
    }
    if (endObjectIndex !== -1 && endObjectIndex < streamIndex) {
      objectPattern.lastIndex = endObjectIndex + 6;
      continue;
    }

    const dict = text.slice(afterHeader, streamIndex);
    if (!/\/Subtype\s*\/Image\b/.test(dict)) {
      objectPattern.lastIndex = streamIndex + 6;
      continue;
    }

    const width = readNumber(dict, "Width");
    const height = readNumber(dict, "Height");
    if (!width || !height || width < MIN_DIMENSION || height < MIN_DIMENSION) {
      objectPattern.lastIndex = streamIndex + 6;
      continue;
    }

    let dataStart = streamIndex + "stream".length;
    if (text[dataStart] === "\r") dataStart++;
    if (text[dataStart] === "\n") dataStart++;

    const length = readNumber(dict, "Length");
    let dataEnd: number;
    if (length !== null && dataStart + length <= buffer.length) {
      dataEnd = dataStart + length;
      const endStreamCheck = text.lastIndexOf("endstream", dataStart + length + 32);
      if (endStreamCheck !== -1) dataEnd = Math.min(dataEnd, endStreamCheck);
    } else {
      dataEnd = text.indexOf("endstream", dataStart);
      if (dataEnd === -1) break;
    }

    if (dataEnd <= dataStart) {
      objectPattern.lastIndex = dataStart;
      continue;
    }

    const streamData = buffer.subarray(dataStart, dataEnd);
    objectPattern.lastIndex = Math.max(objectPattern.lastIndex, dataEnd);

    if (streamData.length === 0 || streamData.length > MAX_IMAGE_BYTES) continue;

    try {
      const decoded = decodeFilters(streamData, readFilters(dict), dict, width, height, text);
      if (!decoded || decoded.buffer.length === 0) continue;

      const hash = crypto.createHash("sha1").update(decoded.buffer).digest("hex");
      if (seen.has(hash)) continue;
      seen.add(hash);

      images.push({
        width,
        height,
        dataUrl: `data:${decoded.mimeType};base64,${decoded.buffer.toString("base64")}`,
      });
      if (images.length >= MAX_IMAGES) break;
    } catch {
      // Skip images we cannot decode safely (corrupt stream, unsupported filter).
    }
  }

  return images;
}
