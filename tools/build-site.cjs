"use strict";
// Only these files belong on a static host. Refuse unexpected leftovers.
const fs = require("node:fs");
const path = require("node:path");
const { check } = require("./localize.cjs");
const root = path.resolve(__dirname, "..");
const out = path.join(root, "dist");
const assets = ["index.html", "en.html", "el.html", "txr-sync/reader.js", "txr-sync/vehicles.js",
  "assets/buymeacoffee-qr.png", "assets/wallet-of-satoshi-qr.png"];
const folders = ["txr-sync", "assets"];

function prepare(dir, prefix = "") {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  if (!fs.lstatSync(dir).isDirectory()) throw Error("Expected an output directory");
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (!prefix && folders.includes(entry.name) && entry.isDirectory()) continue;
    if (!entry.isFile() || !assets.includes(prefix + entry.name))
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
  fs.copyFileSync(source, path.join(out, asset));
}
console.log("Static site ready in dist/ (" + assets.length + " files).");
