"use strict";
// node tests/public.test.cjs — no game installation, real player data or internet needed.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("English and Greek have the same roster, stage gates and control IDs", () => {
  const {check} = require("../tools/localize.cjs");
  check();
  function inventory(file) {
    const page = read(file);
    const entries = page.split(/\r?\n/).filter(row => row.startsWith('{"id":')).map(row => {
      const {appear, match, tip, spots, ...entry} = JSON.parse(row.replace(/,$/, ""));
      return {...entry, hasAppearance: !!appear, hasRaceRule: !!match, hasTip: !!tip, hasSpots: !!spots};
    });
    const controls = [...page.split("<!--TXR-HOST-->")[0].matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(controls).size, controls.length);
    assert.equal(entries.length, 176);
    assert.equal(entries.filter(x => "first" in x).length, 72);
    assert.equal(entries.filter(x => "branch" in x).length, 51);
    assert.equal(entries.filter(x => "lead" in x).length, 53);
    return {entries, controls};
  }
  assert.deepEqual(inventory("el.html"), inventory("index.html"));
});

test("first visit is English, the switch remembers both choices and preserves deep links", () => {
  const saved = new Map();
  function visit(file, urlPath, blocked = false) {
    const page = read(file);
    const [, lang, href] = page.match(/class="language" lang="[^"]+" hreflang="(\w+)" href="([^"]+)"/);
    const link = {hreflang: lang, href, addEventListener(event, fn) { this[event] = fn; }};
    const url = new URL(urlPath, "https://example.invalid/Tokyo-Xtreme-Racer-Guide/");
    let destination;
    const browser = {
      location: {protocol: url.protocol, pathname: url.pathname, search: url.search, hash: url.hash,
        replace(relative) { destination = new URL(relative, url).href; }},
      document: {querySelector() { return link; }, addEventListener(name, fn) { if (name === "DOMContentLoaded") fn(); }},
      localStorage: {
        getItem(key) { if (blocked) throw Error(); return saved.get(key); },
        setItem(key, value) { if (blocked) throw Error(); saved.set(key, value); }
      }
    };
    vm.runInNewContext(page.match(/<script>([\s\S]*?)<\/script>/)[1], browser);
    return {link, destination};
  }
  assert.match(read("index.html"), /<html lang="en">/);
  const first = visit("index.html", "./#b3");
  assert.equal(first.destination, undefined);
  first.link.click();
  assert.equal(first.link.href + first.link.hash, "el.html#b3");
  assert.equal(visit("index.html", "./?from=link#b3").destination,
    "https://example.invalid/Tokyo-Xtreme-Racer-Guide/el.html?from=link#b3");
  assert.equal(visit("index.html", "en.html").destination, undefined);
  assert.equal(visit("index.html", "index.html", true).destination, undefined);
  visit("index.html", "./", true).link.click();
  const greek = visit("el.html", "el.html");
  assert.equal(greek.destination, undefined);
  greek.link.click();
  assert.equal(visit("index.html", "./").destination, undefined);
});

test("both languages offer GitHub and Discord without sharing player data", () => {
  for (const file of ["index.html", "el.html"]) {
    const page = read(file);
    const card = page.match(/<dialog id="feedbackDialog"[^>]*>([\s\S]*?)<\/dialog>/)[1];
    const links = [...card.matchAll(/<a id="([^"]+)"[^>]+href="([^"]+)"[^>]*>/g)];
    for (const [html] of links) assert.match(html, /rel="noopener noreferrer"/);
    const urls = Object.fromEntries(links.map(([, id, href]) => [id, href]));
    assert.equal(urls.issueForm, "https://github.com/inbacklog/Tokyo-Xtreme-Racer-Guide/issues/new?template=change-request.yml");
    assert.match(urls.discordInvite, /^https:\/\/discord\.gg\/[a-zA-Z0-9_-]+$/);
    assert.ok(read("README.md").includes("(" + urls.discordInvite + ")"), "The guide and README should use the same invitation");
    assert.equal(urls.discordChannel, "https://discord.com/channels/1586337367948533763/1586337368879800433");
    assert.doesNotMatch(card, /data-expires|inviteExpired/);
    for (const [html] of links) assert.doesNotMatch(html, /\shidden\b/);
    const ui = {feedbackDialog: {addEventListener() {}, showModal() { this.open = true; }, close() { this.open = false; }},
      openFeedback: {}, feedbackClose: {}};
    const code = page.slice(page.indexOf("function setupFeedback()"), page.indexOf("\nsetupSupport();"));
    vm.runInNewContext(code, {$: id => ui[id]});
    ui.openFeedback.onclick();
    assert.equal(ui.feedbackDialog.open, true);
    ui.feedbackClose.onclick();
    assert.equal(ui.feedbackDialog.open, false);
  }
  assert.match(read(".github/ISSUE_TEMPLATE/change-request.yml"), /Never attach game saves/);
});

test("release tree contains no saves, progress exports, private paths or Steam IDs", () => {
  function check(dir) {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      if ([".git", "node_modules"].includes(entry.name)) continue;
      const file = path.join(dir, entry.name);
      const rel = path.relative(root, file);
      assert.ok(!entry.isSymbolicLink(), "Check symlink before release");
      assert.ok(!/^(?:progress\.js(?:\..*)?|\.env(?:\..*)?|SaveGames|\d{17})$|\.sav(?:\.|$)/i.test(entry.name),
        "Remove private save files, progress exports and environment files before release");
      if (entry.isDirectory()) { check(file); continue; }
      if (!/\.(?:[cm]?js|html?|json|ps1|cmd|bat|md|sh|ya?ml)$/i.test(file)) continue;
      const content = read(rel);
      // Avoid dumping potentially private matches in a public CI failure.
      assert.ok(!/\b7656119\d{10}\b|\b[A-Z]:[\\/]+Users[\\/]+[a-z0-9._-]+[\\/]|\/(?:home|Users)\/[a-z0-9._-]+\//i.test(content),
        "Check for private paths or account identifiers in " + rel);
      assert.ok(!/window\.txrLastSave\s*=\s*\{|window\.txrHost\s*=\s*\{\s*"role"/.test(content),
        "Embedded player or live session data in " + rel);
    }
  }
  check(root);
});

// Minimal, in-memory named properties for the reader. This is not a playable save.
function syntheticInput() {
  const join = (...parts) => Buffer.concat(parts);
  const int = n => { const b = Buffer.alloc(4); b.writeInt32LE(n); return b; };
  const word = s => join(int(Buffer.byteLength(s) + 1), Buffer.from(s + "\0"));
  const prop = (k, type, data) => join(word(k), word(type + "Property"), int(0), int(data.length), Buffer.of(0), data);
  const table = (...parts) => join(...parts, word("None"));
  const user = table(
    prop("StoryStage", "Enum", word("EStoryStage::Stage2")),
    prop("RivalsDefeated", "Array", join(int(1), word("Boss_0002"))),
    prop("CanBoughtCarNameIds", "Array", join(int(1), word("FC3S"))),
    prop("MyOpenTuneLevel", "Array", join(int(1), word("EVehicleTuneLevel::Level2"))),
    prop("UnrelatedProfileField", "Name", word("PRIVATE_TEST_SENTINEL")),
    ...["RivalSituations", "NumOfVisitsParkingArea", "MyCars"].map(k => prop(k, "Map", join(int(0), int(0)))),
    ...Object.entries({Day: 4, TotalMileages: 13000, MaxWiningStreak: 1, CumulativeAcquisitionCP: 20,
      Cp: 10, WinNum: 1, BattleNum: 2, NumOfRivalDefeated: 1, PP: 8}).map(([k, v]) => prop(k, "Int", int(v)))
  );
  return join(Buffer.from("GVAS"), word("BP_SaveData"), table(prop("user_info", "Struct", user),
    prop("race_core", "Struct", table())), int(0));
}

test("static guide uses local assets and reads the same data offline as the helper", () => {
  const html = read("index.html");
  assert.ok(!/\bprogress\.js\b|\btxrLastSave\b/.test(html), "Remove the old progress snapshot dependency");
  const browser = vm.createContext({window: {}, TextDecoder});
  for (const tag of html.matchAll(/<(script|link|img)\b[^>]*?\s(?:src|href)=(["'])([^"']+)\2/gi)) {
    const [, kind, , ref] = tag;
    if (kind !== "script" && ref.startsWith("data:")) continue;
    const location = new URL(ref, "https://example.invalid/project/index.html");
    assert.ok(location.origin === "https://example.invalid" && location.pathname.startsWith("/project/"),
      "Use relative paths for offline assets and subdirectory hosting");
    const file = decodeURIComponent(location.pathname.slice("/project/".length));
    assert.ok(fs.statSync(path.join(root, file)).isFile(), "Missing local asset " + file);
    if (kind === "script" && /\b(?:vehicles|reader)\.js$/.test(file))
      vm.runInContext(read(file), browser, {filename: file});
  }
  const offline = browser.window.parseTXRSave;
  assert.equal(typeof browser.window.describeTXRVehicle, "function");
  assert.equal(typeof offline, "function");
  const parse = require("../txr-sync/reader.js");
  const bytes = syntheticInput();
  const before = Buffer.from(bytes);
  const summary = parse(bytes, 123);
  assert.deepEqual(summary.order, ["b3"]);
  assert.equal(summary.stage, 2);
  assert.equal(summary.stats.km, 13);
  assert.equal(summary.dealer.bp, 8);
  assert.deepEqual(summary.dealer.models, ["FC3S"]);
  const webBytes = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  assert.equal(JSON.stringify(offline(webBytes, 123)), JSON.stringify(summary));
  assert.ok(!JSON.stringify(summary).includes("PRIVATE_TEST_SENTINEL"));
  assert.deepEqual(bytes, before);
  assert.deepEqual(Buffer.from(webBytes), before);
  assert.throws(() => offline(webBytes.slice(0, -30)));
});

function exampleSave(lastModified = 100) {
  const bytes = syntheticInput();
  return {
    size: bytes.length, lastModified,
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  };
}

async function openGuide(window, page = "index.html") {
  const html = read(page);
  let tick, resume;
  const nodes = {};
  const controls = id => nodes[id] ??= {dataset: {}, checked: false, clicks: 0, focus() {}, click() { this.clicks++; }};
  controls("rememberSave");
  controls("fileInput");
  const document = {hidden: false, addEventListener(name, fn) { if (name === "visibilitychange") resume = fn; }};
  const browser = vm.createContext({
    window, document, TextDecoder, $: controls, setInterval(fn, ms) { assert.equal(ms, 6000); tick = fn; },
    host: undefined, desktop: false, remote: false, multiSave: false,
    extraKey: "extra", viewKey: "view", writeList() {}
  });
  for (const script of ["vehicles", "reader"]) vm.runInContext(read("txr-sync/" + script + ".js"), browser);
  // Use the real page event handlers, replacing the full roster repaint with a status refresh.
  const section = (start, end) => html.slice(html.indexOf(start), html.indexOf(end, html.indexOf(start)));
  await vm.runInContext([
    'let fromSave=false,latest=null,source="manual",readProblem="",polling=false,linkedFile=null,preferSave=true;',
    'function activateProgress(active){fromSave=active;statusSave()}',
    section("const canLinkFile=", "function activateProgress("),
    section("function receiveSave(", "const views="),
    'setupSync()'
  ].join("\n"), browser);
  return {nodes, browser, document, tick, resume};
}

test("browser-only loading refreshes on return, handles denied access and stops on disconnect", async () => {
  let modified = 100, opens = 0;
  const window = {
    showOpenFilePicker: async () => [{getFile: async () => { opens++; return exampleSave(modified); }}]
  };
  const {nodes, browser, document, tick, resume} = await openGuide(window);
  assert.equal(opens, 0);
  await nodes.chooseSave.onclick();
  assert.equal(nodes.saveLamp.dataset.lit, "live");
  assert.match(nodes.saveBrief.textContent, /Stage 2/);
  document.hidden = true;
  modified++;
  tick();
  assert.equal(opens, 1);
  document.hidden = false;
  resume();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(opens, 2);
  assert.equal(vm.runInContext("latest.mtime", browser), modified);
  await nodes.forgetSave.onclick();
  tick();
  assert.equal(opens, 2);
  assert.equal(vm.runInContext("latest", browser), null);
  window.showOpenFilePicker = async () => { throw Object.assign(Error(), {name: "NotAllowedError"}); };
  await nodes.chooseSave.onclick();
  assert.match(nodes.saveAlert.textContent, /Load once/);
  assert.equal(nodes.singleSave.hidden, false);
  nodes.singleSave.onclick();
  assert.equal(nodes.fileInput.clicks, 1);
  await nodes.fileInput.onchange({target: {files: [exampleSave()]}});
  assert.equal(nodes.saveLamp.dataset.lit, "saved");
  assert.equal(nodes.reloadSave.hidden, true);
  assert.equal(opens, 2);
});

// Each visit gets a fresh page. Only the browser's storage and permission state survive.
function savedFileProfile() {
  const entries = new Map(), prefs = new Map();
  const counters = {pickers: 0, prompts: 0, reads: 0};
  let permission = "granted", created = false;
  const handle = {
    kind: "file", name: "UserData_00.sav",
    async queryPermission({mode = "read"} = {}) { assert.equal(mode, "read"); return permission; },
    async requestPermission({mode = "read"} = {}) {
      assert.equal(mode, "read");
      counters.prompts++;
      return permission = "granted";
    },
    async getFile() {
      counters.reads++;
      assert.equal(permission, "granted");
      return exampleSave(counters.reads * 100);
    }
  };
  const db = {
    createObjectStore() { created = true; },
    objectStoreNames: {contains: () => created},
    close() {},
    transaction() {
      const tx = {objectStore: () => ({
        get: key => ({result: entries.get(key)}),
        put(value, key) { entries.set(key, value); return {result: key}; },
        delete(key) { entries.delete(key); return {}; }
      })};
      queueMicrotask(() => tx.oncomplete());
      return tx;
    }
  };
  const indexedDB = {open() {
    const request = {result: db};
    queueMicrotask(() => {
      if (!created) request.onupgradeneeded();
      request.onsuccess();
    });
    return request;
  }};
  const localStorage = {
    getItem: key => prefs.get(key) ?? null,
    setItem(key, value) { prefs.set(key, String(value)); },
    removeItem(key) { prefs.delete(key); }
  };
  const visit = page => openGuide({
    indexedDB, localStorage,
    async showOpenFilePicker() { counters.pickers++; return [handle]; }
  }, page);
  return {visit, counters, entries, handle, requirePrompt() { permission = "prompt"; }};
}

test("remembering a link is optional and disabling it leaves the current session live", async () => {
  const {visit, entries, handle} = savedFileProfile();
  const {nodes} = await visit();
  assert.equal(nodes.rememberSave.checked, false);
  await nodes.chooseSave.onclick();
  assert.equal(entries.size, 0);
  assert.equal((await visit()).nodes.saveLamp.dataset.lit, "manual");
  nodes.rememberSave.checked = true;
  await nodes.rememberSave.onchange();
  assert.deepEqual([...entries.values()], [handle]);
  nodes.rememberSave.checked = false;
  await nodes.rememberSave.onchange();
  assert.equal(entries.size, 0);
  assert.equal(nodes.saveLamp.dataset.lit, "live");
  assert.equal((await visit()).nodes.saveLamp.dataset.lit, "manual");
});

test("the guide restores fresh data across languages and only prompts on Reconnect", async () => {
  const {visit, counters, entries, handle, requirePrompt} = savedFileProfile();
  const {nodes} = await visit();
  nodes.rememberSave.checked = true;
  await nodes.rememberSave.onchange();
  await nodes.chooseSave.onclick();
  assert.deepEqual([...entries.values()], [handle]);
  const greek = await visit("el.html");
  assert.equal(greek.nodes.saveLamp.dataset.lit, "live");
  assert.equal(vm.runInContext("latest.mtime", greek.browser), 200);
  requirePrompt();
  const next = await visit();
  assert.equal(next.nodes.reconnectSave.hidden, false);
  assert.equal(next.nodes.forgetSave.hidden, false);
  next.tick();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(counters, {pickers: 1, prompts: 0, reads: 2});
  await next.nodes.reconnectSave.onclick();
  assert.equal(next.nodes.saveLamp.dataset.lit, "live");
  assert.deepEqual(counters, {pickers: 1, prompts: 1, reads: 3});
  await next.nodes.forgetSave.onclick();
  assert.equal(entries.size, 0);
  assert.equal((await visit()).nodes.saveLamp.dataset.lit, "manual");
});

test("Load once replaces a remembered link without persisting the snapshot", async () => {
  const {visit, entries} = savedFileProfile();
  const {nodes} = await visit();
  nodes.rememberSave.checked = true;
  await nodes.rememberSave.onchange();
  await nodes.chooseSave.onclick();
  assert.equal(entries.size, 1);
  nodes.singleSave.onclick();
  await nodes.fileInput.onchange({target: {files: [exampleSave(300)]}});
  assert.equal(nodes.saveLamp.dataset.lit, "saved");
  assert.equal(entries.size, 0);
  assert.equal((await visit()).nodes.saveLamp.dataset.lit, "manual");
});

test("revoked permission never triggers a background prompt and disconnect cancels an outstanding request", async () => {
  const {visit, handle, counters, entries} = savedFileProfile();
  const {nodes, browser} = await visit();
  nodes.rememberSave.checked = true;
  await nodes.chooseSave.onclick();
  handle.getFile = async () => { throw Object.assign(Error(), {name: "NotAllowedError"}); };
  await nodes.reloadSave.onclick();
  assert.equal(nodes.reconnectSave.hidden, false);
  assert.equal(counters.prompts, 0);
  assert.equal(vm.runInContext("latest.mtime", browser), 100);
  let grant;
  handle.requestPermission = () => new Promise(resolve => { grant = resolve; });
  const reconnect = nodes.reconnectSave.onclick();
  await nodes.forgetSave.onclick();
  grant("granted");
  await reconnect;
  assert.equal(entries.size, 0);
  assert.equal(vm.runInContext("linkedFile", browser), null);
  assert.equal(nodes.reconnectSave.hidden, true);
});

test("an invalid replacement leaves the remembered link intact", async () => {
  const {visit, entries, handle} = savedFileProfile();
  const {nodes} = await visit();
  nodes.rememberSave.checked = true;
  await nodes.chooseSave.onclick();
  await nodes.fileInput.onchange({target: {files: [{size: 5}]}});
  assert.deepEqual([...entries.values()], [handle]);
  assert.equal((await visit()).nodes.saveLamp.dataset.lit, "live");
});

test("a browser storage failure does not interrupt the linked session", async () => {
  const {visit, counters} = savedFileProfile();
  const {nodes, browser} = await visit();
  browser.window.indexedDB.open = () => { throw Error("Storage denied"); };
  nodes.rememberSave.checked = true;
  await nodes.chooseSave.onclick();
  assert.equal(nodes.rememberSave.checked, false);
  assert.match(nodes.saveAlert.textContent, /could not remember/);
  await nodes.reloadSave.onclick();
  assert.equal(counters.reads, 2);
  assert.equal(nodes.saveLamp.dataset.lit, "live");
  assert.equal((await visit()).nodes.saveLamp.dataset.lit, "manual");
});

test("loopback helper protects progress and shares only on an explicit local request", async t => {
  const {buildService} = require("../txr-sync/server.cjs");
  const state = {data: {version: 1, stage: 1}};
  const app = buildService({read: () => state, interfaces: () => [{name: "test", ip: "127.0.0.1"}]});
  t.after(() => app.close());
  const base = await app.start(0);
  const origin = new URL(base).origin;
  const request = (url, headers = {}, method = "GET") => {
    assert.equal(new URL(url).hostname, "127.0.0.1");
    return fetch(url, {method, headers, redirect: "error", signal: AbortSignal.timeout(5000)});
  };
  const page = await request(base);
  assert.equal(page.status, 200, "The helper must serve index.html from the project directory");
  assert.match(page.headers.get("cache-control"), /no-store/);
  assert.equal(page.headers.get("referrer-policy"), "no-referrer");
  const html = await page.text();
  const config = html.match(/window\.txrHost\s*=\s*(\{[^<]+\})\s*;?\s*<\/script>/);
  assert.ok(config, "The served guide must have a session config");
  const conf = JSON.parse(config[1]);
  assert.equal(conf.role, "pc");
  assert.ok(conf.admin);
  async function checkLanguages(rootURL, home, mobile) {
    for (const [file, lang, other] of [["index.html", "en", "el.html"], ["en.html", "en", "el.html"], ["el.html", "el", "index.html"]]) {
      const url = rootURL + file;
      const response = await request(url);
      assert.equal(response.status, 200);
      const body = await response.text();
      assert.ok(body.includes(`<html lang="${lang}"`), "Wrong language in " + file);
      if (lang === "en") assert.ok(body === home, "Index differs from default page");
      const link = body.match(/<a\b[^>]*\shref=["']([^"']*\b(?:index|el)\.html)["']/i);
      assert.ok(link && new URL(link[1], url).href === rootURL + other, "Language link must preserve the session path");
      assert.ok(body.includes(mobile ? '"role":"phone"' : '"role":"pc"'));
      assert.equal(body.includes(conf.admin), !mobile);
    }
  }
  await checkLanguages(base, html, false);
  const session = {"X-TXR-Session": conf.admin};
  const control = {...session, Origin: origin, "X-TXR-Network": "127.0.0.1"};
  const devices = async () => (await request(base + "devices", session)).json();
  assert.equal((await devices()).sharing, null);
  for (const route of ["state", "devices", "UserData_00.sav", "txr-sync/progress.js"])
    assert.equal((await request(base + route)).ok, false);
  assert.equal((await request(base + "UserData_00.sav", session)).ok, false);
  assert.deepEqual(await (await request(base + "state", session)).json(), state);
  assert.equal((await request(base + "start", session, "POST")).ok, false);
  assert.equal((await request(base + "start", {...control, Origin: "https://example.invalid"}, "POST")).ok, false);
  assert.equal((await devices()).sharing, null);
  const {sharing} = await (await request(base + "start", control, "POST")).json();
  assert.ok(sharing?.url);
  const mobile = new URL(sharing.url);
  assert.match(page.headers.get("content-security-policy"), /img-src 'self' data:;/);
  for (const route of ["assets/buymeacoffee-qr.png", "assets/wallet-of-satoshi-qr.png",
      "assets/bitcoin-onchain-qr.png", "assets/usdb-spark-qr.png"]) {
    const bytes = fs.readFileSync(path.join(root, route));
    assert.ok(bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")));
    for (const prefix of [base, sharing.url]) {
      const response = await request(prefix + route);
      assert.equal(response.headers.get("content-type"), "image/png");
      assert.equal(response.headers.get("cross-origin-resource-policy"), "same-origin");
      assert.ok(Buffer.from(await response.arrayBuffer()).equals(bytes));
    }
    assert.equal((await request(mobile.origin + "/" + route)).status, 404);
    assert.equal((await request(base + route, {Origin: "https://example.invalid"})).status, 404);
  }
  for (const prefix of [base, sharing.url])
    assert.equal((await request(prefix + "assets/unlisted.png", session)).status, 404);
  assert.equal(mobile.hostname, "127.0.0.1");
  assert.notEqual(mobile.pathname, "/");
  for (const route of ["state", "index.html", "en.html", "el.html"])
    assert.equal((await request(mobile.origin + "/" + route)).ok, false);
  const phone = await (await request(sharing.url)).text();
  await checkLanguages(sharing.url, phone, true);
  assert.deepEqual(await (await request(sharing.url + "state")).json(), state);
  assert.equal((await request(sharing.url + "devices")).ok, false);
  const headers = {Origin: mobile.origin};
  for (const command of ["start", "stop", "exit"])
    assert.equal((await request(sharing.url + command, headers, "POST")).ok, false);
  assert.ok((await request(base + "stop", control, "POST")).ok);
  assert.equal((await devices()).sharing, null);
});
