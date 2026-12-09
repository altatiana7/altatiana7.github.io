#!/usr/bin/env node
/**
 * Bundle the Spotlight 11 Module 3 trainer into one downloadable HTML file.
 * No network libraries or third-party build dependencies are required.
 * Run: npm run build:spotlight-11
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "spotlight-11-module3");
const read = name => fs.readFileSync(path.join(DIR, name), "utf8");

let html = read("index.html");
const css = read("style.css");
let data = read("data.js");
const app = read("app.js");
const imagePath = "img/gold-panning.jpg";
const imageFile = path.join(DIR, imagePath);
if (!fs.existsSync(imageFile)) throw new Error(`Missing trainer image: ${imagePath}`);

// Embed the one activity image so the exported page is truly self-contained.
const imageData = `data:image/jpeg;base64,${fs.readFileSync(imageFile).toString("base64")}`;
const imageReference = JSON.stringify(imagePath);
if (!data.includes(imageReference)) throw new Error(`Could not find data reference ${imagePath}`);
data = data.replace(imageReference, JSON.stringify(imageData));

// Strip external font connections: the downloaded page works offline using
// the system fallback fonts declared in the trainer stylesheet.
html = html.replace(/<link\b(?=[^>]*\bhref=["']https:\/\/fonts\.(?:googleapis|gstatic)\.com)[^>]*>\s*/gi, "");

const styleTag = `<style>\n${css}\n</style>`;
const styleLink = /<link\s+rel="stylesheet"\s+href="style\.css"\s*>/i;
if (!styleLink.test(html)) throw new Error("Could not find style.css link in trainer index.html");
html = html.replace(styleLink, () => styleTag);

const sourceScripts = /<script\s+src="data\.js"><\/script>\s*<script\s+src="app\.js"><\/script>/i;
if (!sourceScripts.test(html)) throw new Error("Could not find data.js/app.js script tags in trainer index.html");
if (/<\/script/i.test(data) || /<\/script/i.test(app)) {
  throw new Error("A source script contains a closing script tag; refusing unsafe inline bundling.");
}
html = html.replace(sourceScripts, () => `<script>\n${data}\n</script>\n<script>\n${app}\n</script>`);
html = html.replace("</head>", "<!-- Standalone bundle: styles, trainer data, logic and activity image are embedded. -->\n</head>");

const output = path.join(DIR, "infinitive-vs-gerund.html");
fs.writeFileSync(output, html, "utf8");
console.log(`Built ${path.relative(ROOT, output)} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB)`);
