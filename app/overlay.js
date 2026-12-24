// Corner shapes follow the system, as in Opensky's other windows.
if (!/Mac/.test(navigator.platform))
  document.documentElement.classList.add("win");
// The full-screen window can be a fraction of a DIP wider than the monitor.
// Position its marks from the native pixel offset when supplied.
function overlayPoint({ x, y }, pixel) {
  if (pixel)
    return { x: pixel.x / devicePixelRatio, y: pixel.y / devicePixelRatio };
  return { x: (x * innerWidth) / 1000, y: (y * innerHeight) / 1000 };
}
const place = (el, left, top, width, height) =>
  Object.assign(el.style, {
    left: left + "px",
    top: top + "px",
    width: width + "px",
    height: height + "px",
  });
function add(action) {
  const el = document.createElement("div");
  el.className = "mark " + action;
  document.body.append(el);
  return el;
}
// A box stands a little outside its target, but never off the screen.
function drawBox(el, x, y, w, h) {
  const edge = 4;
  const left = Math.max(edge, x - 10);
  const top = Math.max(edge, y - 10);
  const right = Math.min(innerWidth - edge, x + w + 10);
  const bottom = Math.min(innerHeight - edge, y + h + 10);
  place(el, left, top, Math.max(0, right - left), Math.max(0, bottom - top));
}
function drawLine(el, x, y, w, h) {
  place(el, x, y, w, h);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.innerHTML = '<line x2="100%" y2="100%"/>';
  el.append(svg);
}
// Opensky's own pointer, the one in its logo. The tip is the exact place. It
// glides there from where it last was, leaning into the way it goes, and dips
// as it presses. It only ever turns around its tip.
let arrow, from;
function movePointer(step, pixel) {
  const { x, y } = overlayPoint(step, pixel);
  const at = `translate(${x}px, ${y}px)`;
  if (!arrow?.isConnected) {
    arrow = document.createElement("div");
    arrow.replaceChildren(pointer());
    arrow.className = "pointer";
    document.body.append(arrow);
    // The first time, it comes up from a little below.
    arrow.style.transform = at + " translate(40px, 60px)";
    from = { x: x + 40, y: y + 60 };
    void arrow.offsetWidth;
  }
  arrow.className = step.slow ? "pointer slow" : "pointer";
  arrow.style.transform = at;
  const far = Math.hypot(x - from.x, y - from.y);
  // Its tail trails behind, so a move across its own direction turns it most.
  const turn = (x - from.x - (y - from.y)) / (far || 1);
  arrow.style.setProperty("--lean", Math.min(1, far / 400) * turn * 12 + "deg");
  if (far > 2) {
    void arrow.offsetWidth;
    arrow.classList.add("glide");
  }
  from = { x, y };
}
function tapPointer() {
  if (!arrow) return;
  arrow.classList.remove("glide", "tap");
  void arrow.offsetWidth;
  arrow.classList.add("tap");
}
sky.on("clear", () => document.body.replaceChildren());
sky.on("mark", (s, pixel) => {
  if (s.action === "pointer") return movePointer(s, pixel);
  if (s.action === "tap") return tapPointer();
  if (s.action === "numbers") {
    document.body.replaceChildren();
    for (const [i, { x, y }] of s.points.entries()) {
      const badge = add("number");
      badge.style.left = x + "px";
      badge.style.top = y + "px";
      badge.textContent = String(i + 1);
    }
    return;
  }
  const el = add(s.action);
  const { x, y } = overlayPoint(s, pixel);
  if (s.action === "label") {
    place(el, x, y, 0, 0);
    return placeLabel(el, s, x, y);
  }
  const w = ((s.w || 0) * innerWidth) / 1000;
  const h = ((s.h || 0) * innerHeight) / 1000;
  if (s.action === "line") drawLine(el, x, y, w, h);
  else drawBox(el, x, y, w, h);
  if (s.text) placeCaption(el, s.text);
});
