const inside = (value, max) => Math.max(8, Math.min(value, max - 8));
function bubble(text) {
  const label = document.createElement("span");
  label.dir = "auto";
  label.textContent = text;
  return label;
}
// The pointer of the logo, small enough to work with. Its white edge ends at
// 4, 4, and that's the exact place it points at.
const cursor =
  '<linearGradient id="ink" x2=".3" y2="1"><stop/><stop offset=".55"/><stop offset="1"/></linearGradient><path d="M10.23 4.01 27.93 11.21A5.1 5.1 0 0 1 27.87 20.68L24.07 22.17Q21.46 23.2 20.35 25.78L18.7 29.64A5.1 5.1 0 0 1 9.13 29.1L3.43 10.2A5.1 5.1 0 0 1 10.23 4.01z"/>';
function pointer() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = cursor;
  return svg;
}
function placeLabel(
  el,
  step,
  x = (step.x * innerWidth) / 1000,
  y = (step.y * innerHeight) / 1000,
) {
  const label = bubble(step.text);
  el.replaceChildren(label, pointer());
  const w = label.offsetWidth;
  const h = label.offsetHeight;
  const offset = 38;
  const below = y < h + offset + 8 && y < innerHeight / 2;
  el.classList.toggle("below", below);
  label.style.left = inside(x - w / 2, innerWidth - w) - x + "px";
  label.style.top =
    inside(below ? y + offset : y - offset - h, innerHeight - h) - y + "px";
}
// Under a box or a line, or above it near the bottom of the screen.
function placeCaption(el, text) {
  const label = bubble(text);
  el.append(label);
  // Layout sizes, not what's on screen. The mark is still growing into place.
  const { offsetLeft: x, offsetTop: y, offsetWidth, offsetHeight } = el;
  const w = label.offsetWidth;
  const h = label.offsetHeight;
  const gap = 12;
  const under = y + offsetHeight + gap;
  const top = under + h <= innerHeight - 8 ? under : y - gap - h;
  const left = x + (offsetWidth - w) / 2;
  label.style.left = inside(left, innerWidth - w) - x - el.clientLeft + "px";
  label.style.top = inside(top, innerHeight - h) - y - el.clientTop + "px";
}
