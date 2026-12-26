"use strict";
// Generate a standalone English page. No network or runtime translation library.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
const greek = /\p{Script=Greek}/u;

function dictionary(name) {
  const entries = JSON.parse(read("lang/" + name + ".json"));
  for (const [source, target] of entries) {
    if (!source || !target || /["'\x60<>\r\n]/.test(target) || (greek.test(target) && source !== target))
      throw new Error("Invalid translation in " + name + " for " + source);
  }
  return entries;
}

function english() {
  const source = read("el.html");
  const page = new Map(dictionary("page"));
  const terms = new Map(["rivals", "rewards", "tiers", "app"].flatMap(dictionary));
  const scripts = source.indexOf("<!--TXR-HOST-->");
  if (scripts < 0) throw new Error("Missing host configuration marker");
  // The same terms can be headings in the script and clauses in the help text.
  const localized = source.replace(/[^"'\x60<>\r\n]+/gu, (part, position) => {
    if (!greek.test(part)) return part;
    const key = part.trim();
    const translation = position < scripts ? page.get(key) || terms.get(key) : terms.get(key) || page.get(key);
    if (!translation) throw new Error("Missing English text for " + key);
    return part.replace(key, () => translation);
  });
  // The shared save reader returns short Greek labels with optional values.
  const checks = JSON.stringify(dictionary("vehicle"));
  const result = localized
    .replace('<html lang="el">', '<html lang="en">')
    .replace('lang="en" hreflang="en" href="index.html"', 'lang="el" hreflang="el" href="el.html"')
    .replace('</svg>English</a>', '</svg>Ελληνικά</a>')
    .replaceAll('"el-GR"', '"en-GB"')
    .replace("function vehicleLabel(value){return value}", () =>
      "const checkLabels=" + checks + ";\n" +
      "function vehicleLabel(value){\n" +
      " const pair=checkLabels.find(([prefix])=>value.startsWith(prefix));\n" +
      " return pair?pair[1]+value.slice(pair[0].length):value\n}");
  for (const file of [source, result]) {
    for (const [, js] of file.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(js);
  }
  return result;
}

function check() {
  if (read("index.html") !== english()) throw new Error("Regenerate index.html with node tools/localize.cjs");
}

if (require.main === module) {
  if (process.argv.includes("--check")) check();
  else fs.writeFileSync(path.join(root, "index.html"), english());
}
module.exports = { check };
