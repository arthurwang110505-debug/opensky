const assert = require("node:assert/strict");

// Measure the rendered edge of the SVG stroke, including the tap animation.
// Checking the parent element misses errors in the tip and transform origin.
async function checkOverlayPixels(page) {
  const run = (source) => page.executeJavaScript(source);
  page.enableDeviceEmulation({
    screenPosition: "desktop",
    viewSize: { width: 1707, height: 960 },
    deviceScaleFactor: 1.5,
    scale: 1,
  });
  try {
    assert.deepEqual(
      await run("[innerWidth, innerHeight, devicePixelRatio]"),
      [1707, 960, 1.5],
    );
    for (const [x, y, px, py] of [
      [790, 10, 2022, 14],
      [500, 500, 1280, 720],
      [1000, 1000, 2559, 1439],
    ]) {
      const pixel = { x: px, y: py };
      page.send("clear");
      page.send("mark", { action: "pointer", x, y }, pixel);
      const text = "Point " + px;
      page.send("mark", { action: "label", text, x, y }, pixel);
      const positions = await run(`(async () => {
        await new Promise((resolve, reject) => {
          const observer = new MutationObserver(check);
          const timeout = setTimeout(() => {
            observer.disconnect();
            reject(Error("Missing pointer or label"));
          }, 2000);
          function check() {
            if (!document.querySelector(".pointer path") ||
                document.querySelector(".label span")?.textContent !== ${JSON.stringify(text)}) return;
            observer.disconnect();
            clearTimeout(timeout);
            resolve();
          }
          observer.observe(document.body, {childList: true, subtree: true});
          check();
        });
        const arrow = document.querySelector(".pointer path");
        const label = document.querySelector(".label path");
        // The tip is where the white edge reaches farthest up and to the
        // left, along the middle of the pointer.
        const lean = 42.32 * Math.PI / 180;
        const ahead = [-Math.sin(lean), -Math.cos(lean)];
        function tip(path) {
          const radius = parseFloat(getComputedStyle(path).strokeWidth) / 2;
          const reach = (p) => p.x * ahead[0] + p.y * ahead[1];
          const length = path.getTotalLength();
          let end = path.getPointAtLength(0);
          for (let i = 1; i < 2000; i++) {
            const p = path.getPointAtLength((i / 2000) * length);
            if (reach(p) > reach(end)) end = p;
          }
          const point = new DOMPoint(end.x + radius * ahead[0], end.y + radius * ahead[1]);
          const at = point.matrixTransform(path.getScreenCTM());
          return [at.x * devicePixelRatio, at.y * devicePixelRatio];
        }
        for (const a of document.getAnimations()) a.finish();
        const points = [tip(arrow), tip(label)];
        tapPointer();
        const press = arrow.ownerSVGElement.getAnimations();
        if (!press.length && !matchMedia("(prefers-reduced-motion: reduce)").matches)
          throw Error("Missing tap animation");
        for (const a of press) {
          a.pause();
          a.currentTime = a.effect.getComputedTiming().duration / 2;
        }
        points.push(tip(arrow));
        return points;
      })()`);
      for (const [x, y] of positions)
        assert.deepEqual([Math.round(x), Math.round(y)], [px, py]);
    }
  } finally {
    page.send("clear");
    page.disableDeviceEmulation();
  }
}
module.exports = { checkOverlayPixels };
