'use strict';
// 前景画布绘制星芒和烟花，照片使用可点击的 DOM 元素。
let sparks = [],
  topX = 0,
  topY = 0,
  album = [],
  magic = -10;
function jewel(x, y, r, c, f) {
  g.save();
  g.translate(x, y);
  glow(g, 0, 0, r * 2.7, c, 0.38);
  g.globalCompositeOperation = 'source-over';
  let k = g.createRadialGradient(-r * 0.32, -r * 0.46, 0, 0, 0, r);
  k.addColorStop(0, '#fff');
  k.addColorStop(0.19, color(white, 0.96));
  k.addColorStop(0.4, color(c, 0.92));
  k.addColorStop(0.78, f > 0.52 ? '#aa519b' : '#5057a9');
  k.addColorStop(1, color(c, 0.94));
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fillStyle = k;
  g.fill();
  g.strokeStyle = color(white, 0.8);
  g.lineWidth = 0.7;
  g.stroke();
  g.globalCompositeOperation = 'lighter';
  glow(g, 0.26 * r, 0.55 * r, r * 0.68, c, 0.7, r * 0.31);
  if (r > 4.5) sparkle(g, -r * 0.4, -r * 0.54, r * 0.93, white, 0.85);
  g.restore();
}
function facetStar(x, y, r, v) {
  g.save();
  g.translate(x, y);
  g.globalAlpha = v;
  glow(g, 0, 0, r * 4.5, rose, 0.42);
  glow(g, 0, 0, r * 2.6, pink, 0.55);
  glow(g, 0, 0, r * 4, rose, 0.57, r * 0.065);
  glow(g, 0, 0, r * 0.055, ice, 0.39, r * 3);
  for (let i = 0; i < 10; i++) {
    let a = (i * PI) / 5 - PI * 0.5,
      b = a + PI / 5,
      ra = i % 2 ? r * 0.435 : r,
      rb = i % 2 ? r : r * 0.435;
    let X = cos(a) * ra,
      Y = sin(a) * ra;
    g.globalCompositeOperation = 'source-over';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(X, Y);
    g.lineTo(cos(b) * rb, sin(b) * rb);
    g.closePath();
    g.fillStyle = [
      '#fffaff',
      '#ffadDE',
      '#fff6fc',
      '#ffb0e4',
      '#ffecfe',
      '#ffa1dd',
      '#fffaff',
      '#ffc3f2',
      '#ffffff',
      '#ffd5fb',
    ][i];
    g.fill();
    g.strokeStyle = '#fffaff';
    g.lineWidth = 0.68;
    g.stroke();
  }
  g.globalCompositeOperation = 'lighter';
  sparkle(g, 0, 0, r * 0.83, white, 0.9);
  g.restore();
}
function decorations() {
  let arrival = smooth((t - opening) / 0.65),
    [tx, ty] = project(0, 1.061, 0);
  topX = tx;
  topY = mix(-0.06 * h, ty, arrival);
  if (t - opening < 0.64) meteor(g, cx, topY, h * 0.4, -PI / 2, 1);
  const fade = (mode === 0 ? travel : 0) + (old === 0 ? 1 - travel : 0);
  if (alpha > 0.001) {
    g.save();
    g.globalAlpha = alpha ** 2;
    let b = scale / 290;
    for (let j = 0; j < 6; j++) {
      let prev = null,
        pts = 292;
      for (let i = 0; i <= pts; i++) {
        let d = i / pts,
          a = d * TAU * 4.38 + 1.17,
          rad = 0.045 + d * 0.887 + sin(d * 84) * 0.008 + (j - 2) * 0.006 + 0.008 * sin(d * 50 + j);
        let [X, Y, Z] = project(
          cos(a) * rad,
          0.976 - 1.926 * d + 0.012 * sin(d * 42) + 0.006 * (j - 2) + 0.01 * sin(a * 2 + j),
          sin(a) * rad,
        );
        let opacity = smooth((Z + 0.16) / 0.36);
        if (prev && opacity > 0.005) {
          g.beginPath();
          g.moveTo(...prev);
          g.lineTo(X, Y);
          g.lineWidth = j === 0 ? max(0.8, b * 1.55) : j === 1 ? b * 6 : 0.7;
          g.strokeStyle = color(j > 3 ? ice : pink, opacity * (j === 1 ? 0.095 : j === 0 ? 0.8 : 0.45));
          g.stroke();
          if (j === 0 && i % 3 === 0) {
            let tw = 0.75 + 0.24 * sin(t * 2 + i);
            glow(g, X, Y, b * 14, rose, opacity * 0.68);
            sparkle(g, X, Y, b * (i % 12 === 0 ? 14 : 4) * tw, white, opacity);
          }
        }
        prev = [X, Y];
      }
    }
    for (let [x, y, z, r, f, a] of ornaments) {
      let [X, Y, Z, k] = project(x, y, z);
      if (Z < -0.065) continue;
      let rad = r * k * (0.95 + 0.07 * sin(t + a));
      g.globalAlpha = alpha ** 2 * smooth((Z + 0.065) / 0.16);
      if (f < 0.17) {
        facetStar(X, Y, rad * 1.4, g.globalAlpha);
        continue;
      }
      jewel(X, Y, rad, f > 0.52 ? rose : ice, f);
    }
    g.globalAlpha = alpha;
    for (let j = 0; j < 175; j++) {
      let idx = j * 532 * 4,
        ar = coords[0],
        [X, Y, Z] = project(ar[idx], ar[idx + 1], ar[idx + 2]),
        pulse = 0.5 + 0.5 * sin(2.1 * t + j * 372);
      if (Z < -0.1) continue;
      let r = (2 + 12 * pulse ** 6) * b;
      sparkle(g, X, Y, r, j % 3 ? pink : ice, 0.84 * pulse, j * 0.24);
    }
    g.restore();
  }
  if (fade > 0.001) facetStar(topX, topY, scale * 0.119 * (1 + 0.038 * sin(2 * t) + 0.13 * beat), fade);
  if (mode === 1) {
    g.globalAlpha = travel;
    glow(g, cx, cy, S * 0.3, pink, 0.65, S * 0.18);
    sparkle(g, cx, cy, S * 0.15, ice, 0.95);
    g.globalAlpha = 1;
  }
  if (t - magic < 6) {
    let phase = t - magic;
    g.globalAlpha = smooth(phase) * smooth(6 - phase);
    g.fillStyle = '#fff2ff';
    g.shadowColor = '#fa8ce4';
    g.shadowBlur = 13;
    g.font = '500 ' + clamp(w * 0.027, 17, 27) + 'px "Microsoft YaHei", sans-serif';
    g.textAlign = 'center';
    g.fillText('愿你的每个心愿，都有星光回应', cx, min(h * 0.788, base));
    g.shadowBlur = 0;
    g.globalAlpha = 1;
  }
}
function trail(x, y, n = 3, speed = 35) {
  for (let j = 0; j < n; j++) {
    let a = rand() * TAU,
      r = rand() ** 0.6 * speed;
    sparks.push({
      x,
      y,
      dx: cos(a) * r,
      dy: sin(a) * r,
      life: 0.35 + rand() * (n > 8 ? 1.18 : 0.48),
      big: rand(),
      t,
      c: [pink, ice, rose, violet, white][j % 5],
    });
  }
  if (sparks.length > 1500) sparks.splice(0, sparks.length - 1500);
}
function burst(x, y, count = 135) {
  shock = t;
  sx = x;
  sy = y;
  trail(x, y, count, S * 0.82);
  chime();
}
function drawSparks() {
  g.globalCompositeOperation = 'lighter';
  if (t - shock < 0.96) {
    let a = t - shock;
    glow(g, sx, sy, S * 0.37, rose, 0.48 * exp(-7 * a));
    g.beginPath();
    g.arc(sx, sy, a * S * 1.75, 0, TAU);
    g.strokeStyle = color(ice, 0.37 * (1 - a) ** 4);
    g.lineWidth = 1.4;
    g.stroke();
  }
  sparks = sparks.filter((p) => {
    let a = t - p.t,
      k = 1 - a / p.life;
    if (k <= 0) return false;
    let x = p.x + p.dx * (1 - exp(-a * 1.4)),
      y = p.y + p.dy * (1 - exp(-a * 1.4)) + a * a * 57;
    sparkle(g, x, y, (2 + p.big ** 4 * 9) * k, p.c, k, a);
    return true;
  });
  g.globalCompositeOperation = 'source-over';
}
function drawPhotos() {
  album.forEach((el, i) => {
    let d = [0.57, 0.78, 0.43, 0.84, 0.29, 0.64, 0.5, 0.74][i],
      a = 0.81 + 2.41 * i,
      r = 0.064 + 0.95 * d;
    let [x, y, z, k] = project(r * cos(a), 0.95 - 1.86 * d, r * sin(a));
    let v = alpha * smooth((z + 0.07) / 0.2);
    el.style.opacity = v;
    el.style.pointerEvents = v > 0.5 ? 'auto' : 'none';
    el.style.width = clamp(k * 0.204, 42, 125) + 'px';
    el.style.height = clamp(k * 0.245, 52, 150) + 'px';
    el.style.transform =
      'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) rotate(' + sin(i * 78 + 1) * 9 + 'deg)';
  });
}
