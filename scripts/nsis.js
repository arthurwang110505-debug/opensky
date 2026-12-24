// Runs before electron-builder packages the app.
// electron-builder 26.18.1 starts the Windows installer's compiler through
// makensis.cmd, and cross-spawn 7.1 doubles the quotes it passes to a .cmd file.
// makensis then ends the copyright line at its first space and stops with
// "unterminated string". Point electron-builder at makensis.exe itself, as the
// fix merged for v26 does. Remove this file and `beforePack` once that is released.
// https://github.com/electron-userland/electron-builder/pull/10725
const { dirname } = require("node:path");

module.exports = async ({ targets, packager }) => {
  if (
    process.platform !== "win32" ||
    process.env.ELECTRON_BUILDER_NSIS_DIR ||
    !targets.some((target) => target.name === "nsis")
  )
    return;
  const {
    getNsisPluginsPath,
  } = require("app-builder-lib/out/toolsets/windows");
  // The compiler's own folder holds Plugins and Bin/makensis.exe.
  process.env.ELECTRON_BUILDER_NSIS_DIR = dirname(
    await getNsisPluginsPath(packager.config.toolsets.nsis),
  );
};
