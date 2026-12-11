"use strict";
const path = require("path");
const Module = require("module");
const fs = require("fs");
const backendDir = path.join(__dirname, "..", "backend");

let captured = [];
let sendMailCalls = [];

const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "nodemailer") {
    return {
      __esModule: true,
      default: {
        createTransport: () => ({
          sendMail: (opts) => {
            sendMailCalls.push(opts);
            return Promise.resolve({});
          },
        }),
      },
    };
  }
  if (request === "pg") {
    return {
      Pool: class {
        constructor() {
          this.query = async () => ({ rows: [] });
        }
      },
    };
  }
  return origLoad.apply(this, arguments);
};

process.env.SMTP_HOST = "localhost";
process.env.SMTP_PORT = "25";
process.env.SMTP_USER = "test@example.com";
process.env.SMTP_PASS = "test";
process.env.SMTP_FROM_NAME = "Tarius Technology";
process.env.SMTP_FROM_EMAIL = "test@example.com";
process.env.WEBSITE_URL = "https://tariustechnology.com";

const svc = require(path.join(backendDir, "dist", "utils", "emailService.js"));

function assert(cond, msg) {
  console.log((cond ? "PASS" : "FAIL") + " - " + msg);
  if (!cond) process.exitCode = 1;
}

(async () => {
  // Contact enquiry ack
  await svc.sendContactEnquiryAck({
    name: "Test User",
    email: "test@example.com",
    company: "Acme",
    phone: "+65 1234",
    message: "Hello world",
  });

  // Newsletter subscription ack
  await svc.sendNewsletterSubscriptionAck({ email: "test@example.com" });

  assert(sendMailCalls.length === 2, "two emails captured via stubbed transporter (got " + sendMailCalls.length + ")");

  for (let i = 0; i < sendMailCalls.length; i++) {
    const msg = sendMailCalls[i];
    console.log("--- email " + i + " subject: " + msg.subject);
    assert(msg.html.includes('cid:tarius-logo@tarius'), "email " + i + ": html references CID logo");
    assert(msg.html.includes('<meta name="color-scheme" content="light only" />'), "email " + i + ": color-scheme meta present");
    assert(msg.html.includes('<meta name="supported-color-schemes" content="light" />'), "email " + i + ": supported-color-schemes meta present");
    assert(msg.html.includes("@media (prefers-color-scheme: dark)"), "email " + i + ": prefers-color-scheme dark override present");
    assert(msg.html.includes("[data-ogsc]"), "email " + i + ": data-ogsc Outlook rules present");
    assert(msg.html.includes('class="email-logo"'), "email " + i + ": email-logo class present");
    assert(msg.attachments.length === 1, "email " + i + ": 1 attachment (got " + (msg.attachments ? msg.attachments.length : "n/a") + ")");
    if (msg.attachments && msg.attachments.length === 1) {
      const att = msg.attachments[0];
      console.log("    attachment: " + att.filename + " cid=" + att.cid + " path=" + att.path);
      assert(att.cid === "tarius-logo@tarius", "email " + i + ": attachment cid is tarius-logo@tarius");
      assert(/tarius-logo-email\.png$/.test(att.path), "email " + i + ": attachment uses the email logo (tarius-logo-email.png), got: " + att.path);
      assert(att.contentType === "image/png", "email " + i + ": attachment content type image/png");
    }
    assert(msg.html.includes('src="cid:tarius-logo@tarius"'), "email " + i + ": logo img uses CID src");
    fs.writeFileSync(path.join(__dirname, "email-real-" + i + ".html"), msg.html);
  }
})();
