"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { options, customSource, serve } = require("./start.cjs");
const server = require("./txr-sync/server.cjs");

assert.deepEqual(options([]), { open: false, help: false, port: 41754 });
assert.deepEqual(options(["--open", "--port", "51000", "--save", "My Save Folder"]), {
  open: true, help: false, port: 51000, save: "My Save Folder"
});
assert.equal(options(["-h"]).help, true);
for (const value of ["", "0", "-1", "65536", "1.5", "80abc"]) {
  assert.throws(() => options(["--port", value]));
}
assert.throws(() => options(["--bogus"]));
assert.throws(() => options(["--save"]));

// Keep launcher tests independent of the player's save and local directory layout.
const root = path.resolve("Example folder", "SaveGames");
const one = path.join(root, "1000000000");
const two = path.join(root, "2000000000");
const file = dir => path.join(dir, "UserData_00.sav");
const files = new Map([
  [root, "dir"], [one, "dir"], [two, "dir"],
  [file(one), 5], [file(two), 10],
  [path.join(root, "3000000000"), "link"], [path.join(root, "other"), "dir"],
  [file(path.join(root, "other")), 20], [path.join(root, "backup.sav"), 30]
]);
const io = {
  lstatSync(name) {
    const meta = files.get(name);
    if (!meta) throw Object.assign(new Error("Missing file"), { code: "ENOENT" });
    return { isDirectory: () => meta === "dir", isFile: () => typeof meta === "number", mtimeMs: meta };
  },
  readdirSync(dir) {
    return [...files.keys()].filter(k => path.dirname(k) === dir)
      .map(k => ({ name: path.basename(k), ...this.lstatSync(k) }));
  }
};
const discover = customSource(root, io);
assert.deepEqual(discover().map(x => x.file), [file(two), file(one)]);
const readOne = customSource(file(one), io);
assert.deepEqual(readOne(), customSource(one, io)());
files.delete(file(one));
assert.deepEqual(readOne(), []);
assert.deepEqual(discover(), [{ file: file(two), time: 10 }]);
assert.throws(() => customSource(path.join(root, "backup.sav"), io));
assert.throws(() => customSource(path.join(root, "3000000000"), io));
assert.throws(() => customSource("", io));
assert.throws(() => customSource("//host/share", io));

async function checkLoopback() {
  const fake = {
    ...server,
    candidates: () => []
  };
  const { url, service } = await serve({ port: 0 }, fake);
  try {
    assert.equal(new URL(url).hostname, "127.0.0.1");
    const port = Number(new URL(url).port);
    assert.deepEqual(await serve({ port }, fake), { url, service: null });
    await assert.rejects(serve({ port, save: __dirname }, fake), /different save/);
    await assert.rejects(serve({ port }, { ...fake, APP_ID: "another-app" }), /busy/);
  } finally {
    service.close();
  }
}

checkLoopback().then(() => console.log("Launcher, save selection and duplicate instance checks passed."));
