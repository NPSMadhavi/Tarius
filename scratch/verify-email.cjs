"use strict";
const path = require("path");
const fs = require("fs");
const svcPath = path.join(__dirname, "..", "backend", "dist", "utils", "emailService.js");
const svc = require(svcPath);

const results = [];
function check(name, cond) {
  results.push({ name, ok: !!cond });
  console.log((cond ? "PASS" : "FAIL") + " - " + name);
}

// 1. Logo resolution
let logoPath = null;
try {
  logoPath = svc.getLogoPath();
} catch (e) {
  check("getLogoPath() callable", false);
  console.log(e);
  process.exit(1);
}
console.log("logoPath = " + logoPath);
check("logoPath resolves to tarius-logo-email.png", /tarius-logo-email\.png$/.test(String(logoPath)));
check("logo file exists", fs.existsSync(String(logoPath)));

// 2. Render a sample email using the real layout
const body = `
<h1 class="email-heading" style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">Preview heading</h1>
<p class="email-text" style="margin:0 0 16px;font-size:14.5px;line-height:1.65;color:#374151;">Preview text</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-panel" bgcolor="#f9fafb" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
  <tr>
    <td class="email-text" style="padding:16px 18px;font-size:13.5px;line-height:1.6;color:#374151;">
      <div class="email-panel-title" style="font-weight:600;color:#111827;margin-bottom:8px;">Label</div>
      Some content
    </td>
  </tr>
</table>
<p class="email-text-soft" style="margin:0;font-size:14px;line-height:1.6;color:#4b5563;">Preview soft text</p>
<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 8px;">
  <tr>
    <td class="email-button" bgcolor="#ef0715" style="background-color:#ef0715;border-radius:999px;">
      <a href="https://example.com" target="_blank" class="email-button-link" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">View</a>
    </td>
  </tr>
</table>`;
const footerExtra = `<div class="email-link" style="color:#ef0715;text-decoration:underline;">Unsubscribe here</div>`;

const html = svc.wrapEmailLayout("Preview subject", body, footerExtra);

// 3. Inspect generated HTML
check('has <meta name="color-scheme" content="light only">', html.includes('<meta name="color-scheme" content="light only" />'));
check('has <meta name="supported-color-schemes" content="light">', html.includes('<meta name="supported-color-schemes" content="light" />'));
check("has :root color-scheme: light only", /:root\s*\{[^}]*color-scheme:\s*light only;/.test(html));
check("has @media (prefers-color-scheme: dark)", html.includes("@media (prefers-color-scheme: dark)"));
check("has [data-ogsc] selectors", html.includes("[data-ogsc]"));
check("has [data-ogsb] selectors", html.includes("[data-ogsb]"));
check("no outer grey background (bgcolor #f4f4f5)", !html.includes('bgcolor="#f4f4f5"'));
check("no background-color:#f4f4f5 in layout", !html.includes("background-color:#f4f4f5"));
check("main card keeps white background", /class="email-container" bgcolor="#ffffff" style="max-width:600px;background-color:#ffffff/.test(html));
const styleMatch = html.match(/<style type="text\/css">([\s\S]*?)<\/style>/);
check("style block present", !!styleMatch);
if (styleMatch) {
  const css = styleMatch[1];
  const opens = (css.match(/\{/g) || []).length;
  const closes = (css.match(/\}/g) || []).length;
  check("style block braces balanced (" + opens + "/" + closes + ")", opens === closes);
  check("style block covers data-ogsb for color overrides", /\[data-ogsb\] \.email-heading/.test(css) && /\[data-ogsb\] \.email-text \{/.test(css));
  check("style block does not force outer grey background", !/body\.email-body/.test(css) && !/\[data-ogsc\] \.email-outer/.test(css));
}
check('logo uses CID (cid:tarius-logo@tarius)', html.includes('src="cid:tarius-logo@tarius"'));
check('logo img has email-logo class and white background inline', /<img[^>]*class="email-logo"[^>]*background-color:#ffffff;/.test(html));
check("body has class email-body", /<body class="email-body"/.test(html));
check("outer table has class email-outer", /class="email-outer"/.test(html));
check("container table has class email-container", /class="email-container"/.test(html));
check("header cell has class email-header", /class="email-header"/.test(html));
check("content cell has class email-content", /class="email-content"/.test(html));
check("footer cell has class email-footer", /class="email-footer"/.test(html));
check("brand bar has class email-brand-bar", /class="email-brand-bar"/.test(html));
check("h1 has email-heading class", /<h1 class="email-heading"/.test(html));
check("p has email-text class", /<p class="email-text" style="margin:0 0 16px/.test(html));
check("p has email-text-soft class", /<p class="email-text-soft"/.test(html));
check("panel has email-panel class", /class="email-panel"/.test(html));
check("panel title has email-panel-title class", /class="email-panel-title"/.test(html));
check("button td has email-button class", /<td class="email-button"/.test(html));
check("button anchor has email-button-link class", /<a href="https:\/\/example\.com" target="_blank" class="email-button-link"/.test(html));
check("footer strong has email-footer-strong class", /<strong class="email-footer-strong"/.test(html));
check("footer link has email-link class", /<a [^>]*class="email-link"/.test(html));

// 4. Save rendered email for inspection
const outPath = path.join(__dirname, "email-preview.html");
fs.writeFileSync(outPath, html);
console.log("wrote " + outPath);

// 5. Verify compiled dist contains the changes
const distJs = fs.readFileSync(path.join(__dirname, "..", "backend", "dist", "utils", "emailService.js"), "utf8");
check("dist JS references tarius-logo-email.png", distJs.includes("tarius-logo-email.png"));
check("dist JS has color-scheme meta support", distJs.includes('name="color-scheme" content="light only"'));
check("dist JS has data-ogsc rules", distJs.includes("[data-ogsc]"));

// 6. Verify PNG has no transparency
const { execFileSync } = require("child_process");
let pngCheck = "";
try {
  pngCheck = execFileSync("powershell", ["-NoProfile", "-Command",
    "Add-Type -AssemblyName System.Drawing; $b=[System.Drawing.Bitmap]::new('" + path.join(__dirname, "..", "frontend", "src", "assets", "tarius-logo-email.png") + "'); $n=0; for($y=0;$y -lt $b.Height;$y++){for($x=0;$x -lt $b.Width;$x++){if($b.GetPixel($x,$y).A -ne 255){$n++}}}; Write-Output $n; $b.Dispose()",
  ]).toString().trim();
} catch (e) {
  console.log("png check error: " + e.message);
}
check("email logo PNG has 0 non-opaque pixels (got: " + pngCheck + ")", pngCheck === "0");

const failed = results.filter((r) => !r.ok);
console.log("\n" + (results.length - failed.length) + "/" + results.length + " checks passed");
if (failed.length) {
  console.log("FAILED:");
  failed.forEach((f) => console.log("  - " + f.name));
  process.exitCode = 1;
}
