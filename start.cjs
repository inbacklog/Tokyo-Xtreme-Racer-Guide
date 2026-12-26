"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { parseArgs } = require("node:util");

const DEFAULT_PORT = 41754;
const SAVE_NAME = "UserData_00.sav";
const usage = `Tokyo Xtreme Racer guide
  node start.cjs [--open] [--port 41754] [--save "path to save"]

  --open   Open the guide in your default browser.
  --port   Choose a local port between 1 and 65535.
  --save   Use UserData_00.sav, its folder, or the SaveGames folder.
           Omit this option for automatic Windows discovery.
  --help   Show this help.`;

function options(args) {
  const { values } = parseArgs({
    args,
    options: {
      open: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
      save: { type: "string" },
      port: { type: "string", default: String(DEFAULT_PORT) }
    }
  });
  if (!/^[1-9]\d{0,4}$/.test(values.port) || Number(values.port) > 65535)
    throw new Error("Choose a port between 1 and 65535.");
  return { ...values, port: Number(values.port) };
}

// Keep explicit selections separate from auto-discovery. Never silently fall
// back to another profile if the selected save disappears during a write.
function customSource(input, io = fs) {
  const hint = "Use --save with a local UserData_00.sav, its folder, or the SaveGames folder.";
  if (!input.trim() || /^[\\/]{2}/.test(input)) throw new Error(hint);
  const target = path.resolve(input);
  const stat = file => {
    try { return io.lstatSync(file); }
    catch (e) {
      if (e.code === "ENOENT") return null;
      throw new Error("Cannot inspect the selected save. Check the path and read permissions.");
    }
  };
  const info = stat(target);
  const direct = info?.isFile() && path.basename(target) === SAVE_NAME;
  if (!direct && !info?.isDirectory()) throw new Error(hint);

  return () => {
    const files = [];
    function add(file) {
      const meta = stat(file);
      if (meta?.isFile()) files.push({ file, time: meta.mtimeMs });
    }
    if (direct) add(target);
    else if (stat(target)?.isDirectory()) {
      add(path.join(target, SAVE_NAME));
      if (!files.length) {
        for (const entry of io.readdirSync(target, { withFileTypes: true })) {
          if (entry.isDirectory() && /^\d{10,22}$/.test(entry.name))
            add(path.join(target, entry.name, SAVE_NAME));
        }
      }
    }
    return files.sort((a, b) => b.time - a.time);
  };
}

async function serve({ port, save }, server = require("./txr-sync/server.cjs")) {
  const source = save === undefined ? server.candidates : customSource(save);
  const service = server.buildService({ read: server.makeReader(source) });
  try {
    return { url: await service.start(port), service };
  } catch (e) {
    if (e.code !== "EADDRINUSE") throw e;
    const url = "http://127.0.0.1:" + port + "/";
    let compatible = false;
    try {
      const check = await fetch(url + "health", {
        signal: AbortSignal.timeout(1800), redirect: "error"
      });
      compatible = check.ok && (await check.json()).app === server.APP_ID;
    } catch { /* Treat any unrecognized local service as a port conflict. */ }
    if (!compatible) throw new Error("Port " + port + " is busy. Choose another with --port.");
    if (save !== undefined)
      throw new Error("A guide is already running. Stop it or use another --port to select a different save.");
    return { url, service: null };
  }
}

function openGuide(url) {
  const command = process.platform === "win32" ? "explorer.exe"
    : process.platform === "darwin" ? "/usr/bin/open" : "xdg-open";
  const child = spawn(command, [url], { stdio: "ignore", windowsHide: true });
  child.on("error", () => console.warn("Open the guide manually at " + url));
  child.unref();
}

async function main() {
  if (Number(process.versions.node.split(".")[0]) < 20)
    throw new Error("Install Node.js 20 or newer for live save sync.");
  const config = options(process.argv.slice(2));
  if (config.help) return console.log(usage);
  const { url, service } = await serve(config);
  if (service) {
    console.log("Tokyo Xtreme Racer guide\n" + url);
    console.log("Keep this window open for live sync. Press Ctrl+C to stop.");
    console.log("Phone sharing is off. You can enable it in the guide.");
    process.once("SIGINT", () => service.close());
    process.once("SIGTERM", () => service.close());
  } else console.log("Guide already running at " + url);
  if (config.open) openGuide(url);
}

if (require.main === module) main().catch(error => {
  console.error(error.message);
  console.error("Run node start.cjs --help for usage.");
  process.exitCode = 1;
});

module.exports = { options, customSource, serve };
