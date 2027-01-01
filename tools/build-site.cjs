"use strict";
// Only these files belong on a static host. Refuse unexpected leftovers.
const fs = require("node:fs");
const path = require("node:path");
const { check } = require("./localize.cjs");
const root = path.resolve(__dirname, "..");
const out = path.join(root, "dist");
const assets = ["index.html", "en.html", "el.html", "txr-sync/reader.js", "txr-sync/vehicles.js",
  "assets/buymeacoffee-qr.png", "assets/wallet-of-satoshi-qr.png",
  "assets/bitcoin-onchain-qr.png", "assets/usdb-spark-qr.png"];
const outputs = [...assets, "sitemap.xml"];
const folders = ["txr-sync", "assets"];

// Keep the downloadable and localhost pages independent of the Pages domain.
const home = "https://inbacklog.github.io/Tokyo-Xtreme-Racer-Guide/";
const canonical = {en: home, el: home + "el.html"};
const alternates = Object.entries({...canonical, "x-default": home})
  .map(([lang, url]) => `<link rel="alternate" hreflang="${lang}" href="${url}">`).join("\n");

function hostedPage(html, file) {
  const lang = file === "el.html" ? "el" : "en";
  if (!html.includes(`<html lang="${lang}">`) || !html.includes("</head>") || html.includes('rel="canonical"'))
    throw Error("Check language and head metadata for " + file);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  if (!title || !description) throw Error("Missing public page title or description for " + file);
  return html.replace("</head>", `<meta name="google-site-verification" content="cE4ZDIx_DZV0cOD-iOKXIGiniRvqIOQNCiGxolsGly8" />
<link rel="canonical" href="${canonical[lang]}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical[lang]}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:locale" content="${lang === "el" ? "el_GR" : "en_GB"}">
<meta name="twitter:card" content="summary">
</head>`);
}

function prepare(dir, prefix = "") {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  if (!fs.lstatSync(dir).isDirectory()) throw Error("Expected an output directory");
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (!prefix && folders.includes(entry.name) && entry.isDirectory()) continue;
    if (!entry.isFile() || !outputs.includes(prefix + entry.name))
      throw Error("Unexpected content in dist. Review before publishing.");
  }
}

check();
prepare(out);
for (const folder of folders) {
  if (!fs.lstatSync(path.join(root, folder)).isDirectory()) throw Error("Unexpected source directory");
  prepare(path.join(out, folder), folder + "/");
}
for (const asset of assets) {
  // Keep the original /en.html URL working as an explicit English link.
  const source = path.join(root, asset === "en.html" ? "index.html" : asset);
  if (!fs.lstatSync(source).isFile()) throw Error("Expected a regular file for " + asset);
  const target = path.join(out, asset);
  if (asset.endsWith(".html")) fs.writeFileSync(target, hostedPage(fs.readFileSync(source, "utf8"), asset));
  else fs.copyFileSync(source, target);
}
const urls = Object.values(canonical).map(url => `  <url><loc>${url}</loc></url>`).join("\n");
fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
console.log("Static site ready in dist/ (" + outputs.length + " files).");
