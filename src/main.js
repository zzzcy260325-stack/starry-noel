'use strict';
// 画布、时间轴、相机和每帧的绘制顺序。

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  sky = $('#sky'),
  scene = $('#scene'),
  fx = $('#fx'),
  g = fx.getContext('2d'),
  bg = sky.getContext('2d');
const { sin, cos, PI, sqrt, pow, abs, min, max, floor, exp, hypot, atan2 } = Math,
  TAU = PI * 2,
  rand = Math.random;
const seedRandom = (s) => () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
let R = seedRandom(1225);
const clamp = (x, l = 0, h = 1) => min(h, max(l, x)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  gauss = () => R() + R() + R() - 1.5;
let w,
  h,
  dpr,
  S,
  cx,
  cy,
  base,
  scale,
  t = 0,
  dt = 0,
  last = 0,
  opening = 0,
  mode = 0,
  old = 0,
  change = -5,
  turn = 0,
  yaw = 0,
  tilt = 0,
  tiltGoal = 0,
  spin = 0,
  zoom = 1,
  goal = 1,
  alpha = 0,
  travel = 1,
  beat = 0,
  tour = false,
  next = 0,
  px = -1e4,
  py = -1e4,
  mouseTime = -1e3,
  shock = -5,
  sx = 0,
  sy = 0,
  compact;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const color = (a, v = 1) => 'rgba(' + a + ',' + clamp(v) + ')';
const blue = '123,180,255',
  rose = '255,127,214',
  pink = '255,192,241',
  ice = '205,236,255',
  violet = '165,138,255',
  white = '255,249,255';
function glow(c, x, y, r, col, v, ry = r) {
  if (r <= 0 || ry <= 0 || v <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(r, ry);
  const k = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  k.addColorStop(0, color(col, v));
  k.addColorStop(0.24, color(col, 0.55 * v));
  k.addColorStop(0.52, color(col, 0.18 * v));
  k.addColorStop(1, color(col, 0));
  c.fillStyle = k;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
function sparkle(c, x, y, r, col, v, rot = 0) {
  if (r <= 0 || v <= 0) return;
  glow(c, x, y, r * 0.86, col, v * 0.58);
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(r * 0.76, r);
  c.beginPath();
  c.moveTo(0, -1);
  c.quadraticCurveTo(0.046, -0.063, 1, 0);
  c.quadraticCurveTo(0.055, 0.052, 0, 1);
  c.quadraticCurveTo(-0.06, 0.05, -1, 0);
  c.quadraticCurveTo(-0.05, -0.061, 0, -1);
  c.fillStyle = color(white, v);
  c.fill();
  c.restore();
}
function resize() {
  w = innerWidth;
  h = innerHeight;
  compact = w <= 780;
  dpr = min(devicePixelRatio || 1, 2, 2450 / max(w, h));
  for (let c of [sky, scene, fx]) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  for (let c of [bg, g]) c.setTransform(dpr, 0, 0, dpr, 0, 0);
  let surface = $('nav').hidden ? h - 90 : $('nav').getBoundingClientRect().top;
  let top = w / h < 0.8 ? max(109, h * 0.16) : h * 0.118;
  base = min(h * 0.794, surface - max(40, h * 0.073));
  S = min((base - top) / 2.08, w * 0.48);
  cy = (base + top) / 2 + 0.01 * S;
  cx = w / 2;
  base = cy + 1.03 * S;
  createSky();
  makeSnow();
}
function project(x, y, z, a = turn) {
  let X = x * cos(a) + z * sin(a),
    Z = z * cos(a) - x * sin(a),
    Y = y * cos(tilt) - Z * sin(tilt);
  Z = Z * cos(tilt) + y * sin(tilt);
  let k = (scale * 5) / (5 - Z);
  return [cx + X * k, cy - Y * k, Z, k];
}
function frame(now) {
  dt = min(0.12, (now - last) * 0.001 || 0.016);
  last = now;
  t += dt;
  if (tour && t >= next) switchMode((mode + 1) % 5, false);
  if (!dragging && !$('#photos button:hover') && !$('#viewer[open]')) {
    spin *= exp(-dt * 3.8);
    yaw += spin * dt;
    if (!reduce) yaw += dt * (mode === 1 ? 0.14 : mode === 2 || mode === 4 ? 0 : 0.115);
  }
  turn = yaw;
  tilt = mix(tilt, tiltGoal, 1 - exp(-dt * 6));
  zoom = mix(zoom, goal, 1 - exp(-dt * 6));
  beat *= exp(-dt * 4.5);
  travel = smooth((t - change) / 1.85);
  alpha =
    ((old === 0 ? 1 - travel : 0) + (mode === 0 ? travel : 0)) * smooth((t - opening - 0.5) / 1.5);
  scale = zoom * S;
  g.clearRect(0, 0, w, h);
  drawParticles();
  atmosphere();
  decorations();
  drawPhotos();
  drawSparks();
  trackHands();
  requestAnimationFrame(frame);
}
window.addEventListener('load', async () => {
  await document.fonts.load('50px Vibes').catch(() => {});
  resize();
  initParticles();
  opening = reduce ? -4 : 0;
  last = performance.now();
  requestAnimationFrame(frame);
});
let resizeID;
addEventListener('resize', () => {
  clearTimeout(resizeID);
  resizeID = setTimeout(resize, 100);
});
