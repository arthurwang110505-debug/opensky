// The voice shape: the orb as liquid glass. Its edge and its light move with the
// real microphone level.
const outline = (angle, time, level) =>
  1 +
  (0.008 + level * 0.06) *
    (0.5 * Math.sin(3 * angle + time * 1.7) +
      0.35 * Math.sin(2 * angle - time * 1.1) +
      0.15 * Math.sin(5 * angle + time * 2.6));
function drawWave(canvas, level, time) {
  const ratio = Math.min(2, devicePixelRatio) || 1;
  const { clientWidth: size } = canvas;
  if (!size) return;
  if (canvas.width !== Math.round(size * ratio))
    canvas.width = canvas.height = Math.round(size * ratio);
  const context = canvas.getContext("2d");
  const style = getComputedStyle(canvas);
  const [ice, sky, indigo, violet, snow] = [
    "ice",
    "sky",
    "indigo",
    "violet",
    "snow",
  ].map((name) => style.getPropertyValue("--color-" + name).trim());
  const radius = size * 0.464;
  const now = time / 1000;
  // One unit is the radius of the orb at rest.
  const unit = ratio * radius;
  context.setTransform(unit, 0, 0, unit, canvas.width / 2, canvas.height / 2);
  context.clearRect(-2, -2, 4, 4);
  context.beginPath();
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * 2 * Math.PI;
    const r = outline(angle, now, level);
    context.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  context.closePath();
  const glass = context.createLinearGradient(0, -1, 0, 1);
  glass.addColorStop(0, ice);
  glass.addColorStop(0.56, sky);
  glass.addColorStop(1, indigo);
  context.fillStyle = glass;
  context.fill();
  context.save();
  context.clip();
  // Lights that drift inside. Silence leaves them dim, so the orb never looks
  // broken, and a voice makes them bright.
  for (const [color, x, y, r, alpha] of [
    [violet, 0.25 * Math.sin(now * 0.7), 1.05, 0.95, 0.9],
    [ice, -0.4 + 0.2 * Math.sin(now * 0.9), -0.6, 0.95, 0.75],
    [
      snow,
      0.5 * Math.cos(now * 1.3),
      0.45 * Math.sin(now * 1.7),
      0.7,
      0.55 * level,
    ],
    [
      ice,
      -0.5 * Math.cos(now * 1.1),
      0.5 * Math.sin(now * 0.8),
      0.7,
      0.6 * level,
    ],
  ]) {
    const light = context.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    // The same color, clear. Plain “transparent” would add gray.
    light.addColorStop(1, color + "00");
    context.globalAlpha = alpha;
    context.fillStyle = light;
    context.fillRect(-1.2, -1.2, 2.4, 2.4);
  }
  // The light caught in the rim spreads inward with the voice.
  const rim = context.createRadialGradient(
    0,
    0,
    0.5 - level * 0.14,
    0,
    0,
    1.04,
  );
  rim.addColorStop(0, snow + "00");
  rim.addColorStop(0.55, snow + "26");
  rim.addColorStop(1, snow + "d0");
  context.globalAlpha = 0.78 + 0.22 * level;
  context.fillStyle = rim;
  context.fillRect(-1.2, -1.2, 2.4, 2.4);
  context.globalAlpha = 0.8;
  context.lineWidth = 2.6 / radius;
  context.strokeStyle = snow;
  context.stroke();
  context.restore();
  context.globalAlpha = 0.55;
  context.lineWidth = 0.5 / radius;
  context.strokeStyle = sky;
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
