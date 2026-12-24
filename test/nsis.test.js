const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { tmpdir } = require("node:os");
const { dirname, join } = require("node:path");
const toolset = require("app-builder-lib/out/toolsets/windows");
const { build } = require("../package.json");
const prepare = require("../scripts/nsis");

const key = "ELECTRON_BUILDER_NSIS_DIR";

function setup(t, platform) {
  const real = Object.getOwnPropertyDescriptor(process, "platform");
  const before = process.env[key];
  delete process.env[key];
  Object.defineProperty(process, "platform", { ...real, value: platform });
  const bundle = fs.mkdtempSync(join(tmpdir(), "tapumo-nsis-"));
  for (const file of ["makensis.cmd", "windows/Bin/makensis.exe"]) {
    fs.mkdirSync(dirname(join(bundle, file)), { recursive: true });
    fs.writeFileSync(join(bundle, file), "");
  }
  t.after(() => {
    Object.defineProperty(process, "platform", real);
    if (before === undefined) delete process.env[key];
    else process.env[key] = before;
    fs.rmSync(bundle, { recursive: true, force: true });
  });
  const download = t.mock.method(toolset, "getNsisPluginsPath", async () =>
    join(bundle, "windows", "Plugins"),
  );
  return { bundle, download };
}
const pack = (...names) =>
  prepare({
    targets: names.map((name) => ({ name })),
    packager: { config: build },
  });

test("the Windows installer is compiled without a .cmd file in between", async (t) => {
  assert.equal(build.beforePack, "./scripts/nsis.js");
  const { bundle, download } = setup(t, "win32");
  await pack("zip", "nsis");
  assert.deepEqual(download.mock.calls[0].arguments, [build.toolsets.nsis]);

  // The quoted copyright line only survives when the program starts directly.
  const windows = join(bundle, "windows");
  assert.deepEqual(await toolset.getMakeNsisPath(build.toolsets.nsis), {
    path: join(windows, "Bin", "makensis.exe"),
    env: { NSISDIR: windows },
  });
});

test("other packages never download the installer's compiler", async (t) => {
  const { download } = setup(t, "win32");
  await pack("dir");
  await pack("zip");
  Object.defineProperty(process, "platform", { value: "darwin" });
  await pack("nsis");
  assert.equal(download.mock.callCount(), 0);
  assert.equal(process.env[key], undefined);
});
