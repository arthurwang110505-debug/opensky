// The voice shape: the orb’s cloud as liquid glass. Its puffs swell and its
// light moves with the real microphone level.
// The cloud of the logo: where each puff is and how big, from the middle of the
// orb. One unit is an eighth of its width. The flat bottom rests on the bar.
const puffs = [
  [-2.05, 1.11, 1.46],
  [-0.99, -0.29, 1.5],
  [0.87, -0.67, 1.9],
  [1.99, 1.05, 1.52],
];
const ground = 2.57;
// How far the edge is in one direction. Neighboring puffs melt together.
function outline(angle, time, level) {
  const [x, y] = [Math.cos(angle), Math.sin(angle)];
  let sum = 0;
  const add = (distance) => (sum += Math.exp(12 * distance));
  for (const [i, [left, top, size]] of puffs.entries()) {
    const breath = Math.sin(time * (1.5 + i * 0.37) + i * 2.1);
    const r = size * (1 + 0.006 * breath + level * (0.09 + 0.05 * breath));
    const along = left * x + top * y;
    const aside = left * y - top * x;
    if (Math.abs(aside) < r) add(along + Math.sqrt(r * r - aside * aside));
  }
  const floor = y > 0 ? ground / y : Infinity;
  if (floor * x > puffs[0][0] && floor * x < puffs[3][0]) add(floor);
  return Math.min(floor, Math.log(sum) / 12);
}
function drawWave(canvas, level, time) {
  const ratio = Math.min(2, devicePixelRatio) || 1;
  const { clientWidth: width, clientHeight: height } = canvas;
  if (!width) return;
  if (canvas.width !== Math.round(width * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const context = canvas.getContext("2d");
  const style = getComputedStyle(canvas);
  const [ice, sky, indigo, violet, snow] = [
    "ice",
    "sky",
    "indigo",
    "violet",
    "snow",
  ].map((name) => style.getPropertyValue("--color-" + name).trim());
  const now = time / 1000;
  const unit = canvas.width / 7.84;
  context.setTransform(unit, 0, 0, unit, canvas.width / 2, canvas.height / 2);
  context.clearRect(-4, -3, 8, 6);
  context.beginPath();
  for (let i = 0; i < 120; i++) {
    const angle = (i / 120) * 2 * Math.PI;
    const r = outline(angle, now, level);
    context.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  context.closePath();
  const glass = context.createLinearGradient(-0.5, -2.6, 0.5, 3.4);
  glass.addColorStop(0, ice);
  glass.addColorStop(0.62, sky);
  glass.addColorStop(1, indigo);
  context.fillStyle = glass;
  context.fill();
  context.save();
  context.clip();
  const light = (color, x, y, r, alpha) => {
    const glow = context.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    // The same color, clear. Plain “transparent” would add gray.
    glow.addColorStop(1, color + "00");
    context.globalAlpha = alpha;
    context.fillStyle = glow;
    context.fillRect(-4, -3, 8, 6);
  };
  // Lights that drift inside. Silence leaves them dim, so the orb never looks
  // broken, and a voice makes them bright.
  light(violet, 0.7 + 0.5 * Math.sin(now * 0.7), 2, 2.3, 0.85);
  light(snow, -1.2 + 0.4 * Math.sin(now * 0.9), -1.3, 2.7, 0.62);
  light(
    snow,
    1.6 * Math.cos(now * 1.3),
    0.9 * Math.sin(now * 1.7),
    1.9,
    0.55 * level,
  );
  light(ice, -1.6 * Math.cos(now * 1.1), Math.sin(now * 0.8), 1.9, 0.6 * level);
  // The light caught in the rim spreads inward with the voice.
  context.strokeStyle = snow;
  context.lineJoin = "round";
  context.globalAlpha = 0.13;
  for (let i = 1; i <= 16; i++) {
    context.lineWidth = (i / 16) ** 1.6 * (1.25 + 0.6 * level);
    context.stroke();
  }
  context.restore();
  context.globalAlpha = 0.5;
  context.lineWidth = 0.05;
  context.strokeStyle = indigo;
  context.stroke();
  context.globalAlpha = 1;
  canvas.parentNode?.style?.setProperty("--level", level.toFixed(3));
}
// Draws only while the canvas is on screen. Levels arrive with the audio.
class Wave {
  constructor(canvas) {
    this.canvas = canvas;
    this.level = this.target = 0;
    this.still = matchMedia("(prefers-reduced-motion: reduce)");
  }
  set(level) {
    this.target = Math.max(0, Math.min(1, level));
  }
  start() {
    if (this.frame) return;
    const step = (time) => {
      this.level += (this.target - this.level) * 0.22;
      drawWave(this.canvas, this.level, this.still.matches ? 0 : time);
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = null;
    this.canvas.parentNode?.style?.setProperty("--level", 0);
    this.level = this.target = 0;
  }
}
// A view can start between samples of a larger buffer. Only its own complete
// PCM16 samples belong to the microphone block.
function measureAudio(bytes) {
  const view = ArrayBuffer.isView(bytes)
    ? new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    : new DataView(bytes);
  const count = Math.floor(view.byteLength / 2);
  let power = 0;
  for (let i = 0; i < count; i++) power += view.getInt16(2 * i, true) ** 2;
  const mean = count ? power / count : 0;
  // Speech sits between about -50 and -15 dB. Map that range to the orb.
  const db = 10 * Math.log10(mean / 2 ** 30 + 1e-9);
  return { mean, level: Math.max(0, Math.min(1, (db + 52) / 36)) };
}
function loudness(bytes) {
  return measureAudio(bytes).level;
}
if (typeof module !== "undefined") module.exports = { loudness, measureAudio };
