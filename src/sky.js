'use strict';
// 背景画布负责远景、雪花与流星。
let snow = [],
  stars = [],
  comets = [],
  clouds = [];
function createSky() {
  const random = seedRandom(9803),
    noiseTable = Float32Array.from({ length: 65536 }, () => random());
  function noise(x, y) {
    let a = floor(x),
      b = floor(y),
      u = x - a,
      v = y - b;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    let q = (b & 255) * 256,
      j = ((b + 1) & 255) * 256,
      k = a & 255,
      l = (a + 1) & 255;
    return mix(
      mix(noiseTable[q + k], noiseTable[q + l], u),
      mix(noiseTable[j + k], noiseTable[j + l], u),
      v,
    );
  }
  function fbm(x, y) {
    let s = 0,
      a = 0.51;
    for (let i = 0; i < 8; i++) {
      s += noise(x, y) * a;
      let v = x;
      x = x * 1.73 - y * 1.1 + 16;
      y = v * 1.1 + y * 1.73 - 7;
      a *= 0.51;
    }
    return s;
  }
  let img = document.createElement('canvas'),
    f = min(1, 1220 / w, 820 / h),
    W = (img.width = floor(w * f)),
    H = (img.height = floor(h * f)),
    c = img.getContext('2d'),
    d = c.createImageData(W, H);
  for (let j = 0, q = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      let x = i / W - 0.5,
        y = j / H,
        u = (x * w) / h,
        Y = (y * h - cy) / h;
      let m = fbm(3 * u + 18, y * 3.1),
        n = fbm(5 * u + m * 1.9, 4.7 * y - m * 1.5 + 2),
        v = fbm(8 * u + 1.9 * n, y * 8.1 + 0.8 * m);
      let lane = Y - 0.12 + 0.41 * u + 0.125 * sin(6 * u + 1.1) + (m - 0.5) * 0.5 + (n - 0.5) * 0.18;
      let dust = exp(-abs(lane) * 8) * pow(max(0.04, n + 0.55 * v - 0.31), 2.8) * 3.5;
      let aura = exp(-4.7 * Y * Y - 7 * x * x),
        mag = exp(-5 * abs(Y - 0.17) - 4 * abs(x + 0.19)),
        veil = pow(m, 3) * aura;
      let night = 1 - 0.64 * smooth((y - 0.7) / 0.36),
        grain = (random() - 0.5) * 3;
      let red = 0.55 + 0.45 * sin(9 * u + m * 3 + y * 3);
      d.data[q++] = 5 + grain + night * (4 + 12 * aura + 22 * mag + 55 * veil + (21 + 66 * red) * dust);
      d.data[q++] = 9 + grain + night * (6 + 20 * aura + 11 * mag + 33 * veil + (22 + 7 * red) * dust);
      d.data[q++] = 28 + grain + night * (14 + 50 * aura + 40 * mag + 90 * veil + 83 * dust);
      d.data[q++] = 255;
    }
  c.putImageData(d, 0, 0);
  bg.globalCompositeOperation = 'source-over';
  bg.drawImage(img, 0, 0, w, h);
  bg.globalCompositeOperation = 'lighter';
  glow(bg, cx, base - S * 0.12, S * 1.46, violet, 0.15, S * 0.34);
  glow(bg, cx, base, S * 1.25, blue, 0.28, S * 0.065);
  glow(bg, cx, base, S * 0.67, rose, 0.26, S * 0.105);
  stars = [];
  for (let a = 0; a < w * h * 0.0035; a++) {
    let x = random() * w,
      y = random() * h,
      r = pow(random(), 6) * 1.12 + 0.24,
      col = [white, blue, pink, ice, violet][floor(random() * 5)],
      v = (0.14 + random() * 0.72) * (1 - 0.75 * smooth((y / h - 0.73) / 0.25));
    if (a % 83 === 0) {
      stars.push([x, y, random() * 8 + 3, col, random() * 9]);
      continue;
    }
    if (r > 1) glow(bg, x, y, r * 4, col, v * 0.43);
    bg.fillStyle = color(col, v);
    bg.beginPath();
    bg.arc(x, y, r * 0.72, 0, TAU);
    bg.fill();
  }
  for (let j = 0; j < 4400; j++) {
    let x = (random() + random() - 1) * S * 2.52,
      y = (random() + random() - 1) * S * 0.29,
      z = random(),
      r = 0.3 + pow(z, 7) * 1.7;
    bg.fillStyle = color(j % 3 ? blue : pink, (1 - abs(x) / S / 2.52) * (0.15 + random() * 0.66));
    bg.fillRect(cx + x, base + y, r * (1 + random() * 1.6), r * 0.68);
  }
  for (let j = 0; j < 3; j++) {
    let x = w * [0.09, 0.77, 0.865][j],
      y = h * [0.46, 0.235, 0.575][j],
      a = [-0.54, -0.54, -0.54][j],
      l = min(w, h) * [0.16, 0.24, 0.12][j];
    meteor(bg, x, y, l, a, 0.56);
  }
}
function meteor(c, x, y, l, a, v) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  let k = c.createLinearGradient(0, 0, l, 0);
  k.addColorStop(0, color(white, v));
  k.addColorStop(0.24, color(ice, v * 0.45));
  k.addColorStop(1, color(blue, 0));
  c.fillStyle = k;
  c.beginPath();
  c.moveTo(0, -0.93);
  c.lineTo(l, 0);
  c.lineTo(0, 0.93);
  c.fill();
  glow(c, 4, 0, 30, blue, v * 0.42, 3);
  sparkle(c, 0, 0, 4, white, v);
  c.restore();
}
function makeSnow() {
  let r = seedRandom(989);
  snow = Array.from({ length: floor((w * h) / 3650) + 42 }, () => [
    r() * w,
    r() * h,
    r() ** 3,
    r() * 10,
  ]);
  clouds = Array.from({ length: 22 }, () => [r() * w, r() * h, r() * 15, r() * 20 + 3]);
}
function atmosphere() {
  g.globalCompositeOperation = 'lighter';
  for (let [x, y, r, col, z] of stars)
    sparkle(
      g,
      x,
      y,
      r * (0.78 + 0.22 * sin(t * 2 + z)),
      col,
      0.46 + 0.37 * sin(t * 1.7 + z),
      0.13 * sin(z),
    );
  for (let [x, y, z, r] of clouds)
    glow(
      g,
      x + 19 * sin(t * 0.23 + z),
      (y + t * 4) % h,
      r,
      z > 4 ? blue : pink,
      0.055 + 0.046 * cos(t + z),
    );
  for (let [x, y, z, a] of snow) {
    let X = x + sin(t * 0.45 + a) * (11 + z * 28),
      Y = ((y + t * (8 + 24 * z)) % (h + 16)) - 8,
      r = 0.56 + z * 2.6,
      o = 0.43 + 0.26 * sin(t * 1.6 + a);
    if (z > 0.55) glow(g, X, Y, r * 3.7, z > 0.8 ? pink : blue, o * 0.54);
    g.fillStyle = color(white, o);
    g.beginPath();
    g.arc(X, Y, r, 0, TAU);
    g.fill();
  }
  if (!reduce && rand() < dt * 0.38)
    comets.push([w * (0.22 + 0.94 * rand()), h * (rand() * 0.45 - 0.14), t]);
  comets = comets.filter(([x, y, b]) => {
    let k = (t - b) * 0.68;
    if (k > 1) return false;
    meteor(g, x - k * h * 0.62, y + k * h * 0.37, h * 0.24, -0.54, sin(k * PI));
    return true;
  });
  const m = scale;
  g.save();
  g.translate(cx, base);
  g.scale(1, 0.147);
  for (let j = 0; j < 8; j++) {
    let a = t * (0.18 + j * 0.038) + j * 4,
      r = (0.65 + j * 0.075 + 0.025 * sin(t + j)) * m;
    g.beginPath();
    g.ellipse(0, 0, r, r, 0, a, a + 3.75);
    g.strokeStyle = color(j % 2 ? pink : blue, 0.21);
    g.lineWidth = 0.9 + j * 0.12;
    g.stroke();
  }
  g.restore();
}
