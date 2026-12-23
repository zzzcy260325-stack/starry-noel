'use strict';
// 为每个粒子生成五种造型的目标坐标，在顶点着色器中插值。
const N = 104000,
  coords = [],
  info = new Float32Array(N * 4),
  twigs = [],
  ornaments = [],
  G = scene.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  }),
  uniforms = {};
scene.style.mixBlendMode = 'screen';
let buffers = [],
  program,
  backup,
  drawN = N;
function twigData() {
  for (let level = 0; level < 13; level++) {
    let down = (level + 1) / 13,
      span = 0.845 * pow(down, 0.89),
      num = 9 + floor(down * 17);
    for (let j = 0; j < num; j++) {
      let a = TAU * (j / num + 0.42 * level + gauss() * 0.024),
        r = span * (0.83 + R() * 0.2),
        y = 1.005 - 1.91 * down + gauss() * 0.067;
      let drop = 0.081 + 0.19 * down + R() * 0.054;
      let p = { a, r, y, drop, bend: gauss() * 0.32, tone: R() };
      for (let n = 0; n < 2 + level; n++) twigs.push(p);
      if (level > 0 && j % 4 === 0 && R() > 0.11) {
        let rad = r * 1.025;
        ornaments.push([
          rad * cos(a),
          y + 0.012 - R() * 0.038,
          rad * sin(a),
          (0.013 + R() * 0.021) * (0.73 + 0.36 * down),
          R(),
          a,
        ]);
      }
    }
  }
}
function treePoint(k) {
  let x, y, z, u;
  if (k < 0.813) {
    let b = twigs[floor(R() * twigs.length)],
      p = pow(R(), 0.75),
      a = b.a + b.bend * sin(PI * p),
      r = (0.075 + 0.925 * p) * b.r,
      fr = (1 - p) * 0.68 + 0.32;
    let side = R() < 0.5 ? -1 : 1,
      f = floor(p * 17) / 17,
      str = R(),
      l = (0.02 + b.r * 0.19) * str * fr;
    p = f + 0.065 * R();
    a = b.a + b.bend * sin(PI * p);
    let off = l * side * (0.55 + R() * 0.38);
    r = (0.075 + 0.925 * p) * b.r + l * 0.45;
    x = r * cos(a) - off * sin(a) + gauss() * 0.015;
    z = r * sin(a) + off * cos(a) + gauss() * 0.015;
    y =
      b.y +
      b.drop * (1 - p) ** 1.65 +
      0.038 * p ** 6 +
      gauss() * 0.054 * fr +
      l * 0.25 +
      0.024 * sin(f * 91 + b.a);
    u = clamp(b.tone * 0.38 + p * 0.53 + gauss() * 0.18);
  } else if (k < 0.965) {
    let d = R(),
      a = d * TAU * 4.38 + 1.17,
      s = gauss(),
      wide = R() < 0.78 ? 0.012 : 0.052;
    let r = 0.045 + d * 0.887 + wide * gauss() + sin(d * 84) * 0.008;
    y = 0.976 - 1.926 * d + wide * s + 0.012 * sin(d * 42);
    x = cos(a) * r;
    z = sin(a) * r;
    u = R();
  } else {
    let d = R(),
      a = R() * TAU,
      r = (0.96 * d + 0.05) * (0.78 + R() * 0.64);
    x = cos(a) * r;
    z = sin(a) * r;
    y = 1 - 2 * d + gauss() * 0.16;
    u = R();
  }
  return [x, y, z, u];
}
function makeWords() {
  const cc = document.createElement('canvas');
  cc.width = 1100;
  cc.height = 750;
  let c = cc.getContext('2d');
  c.fillStyle = 'white';
  c.font = '260px Vibes, serif';
  c.textAlign = 'center';
  c.fillText('Merry', 540, 297);
  c.fillText('Christmas', 546, 601, 1030);
  let d = c.getImageData(0, 0, 1100, 750).data,
    points = [];
  for (let j = 0; j < d.length; j += 4) if (d[j + 3] > 118) points.push(j / 4);
  return () => {
    let p = points[floor(R() * points.length)],
      r = R() < 0.89 ? 0.004 : 0.07;
    return [
      ((p % 1100) - 550) / 490 + gauss() * r,
      (375 - floor(p / 1100)) / 490 + gauss() * r,
      gauss() * 0.062,
      R(),
    ];
  };
}
function initParticles() {
  twigData();
  let word = makeWords();
  for (let j = 0; j < 5; j++) coords.push(new Float32Array(N * 4));
  for (let i = 0; i < N; i++) {
    let k = R(),
      q = R(),
      a = R() * TAU,
      r = R() ** 0.78;
    info.set([k, q, R(), R()], i * 4);
    coords[0].set(treePoint(k), i * 4);
    let l = (floor(R() * 4) * TAU) / 4 + r * 4.52 + gauss() * (0.1 + r * 0.13) + 0.1 * sin(r * 21);
    let b = 1.62 * r + gauss() * 0.036;
    coords[1].set(
      [b * cos(l), gauss() * (0.132 - 0.09 * r) + sin(l * 2) * r * 0.061, b * sin(l), r],
      i * 4,
    );
    let v = R() * TAU,
      rr = R() < 0.33 ? R() ** 0.52 : 0.97 + gauss() * 0.068;
    let X = sin(v) ** 3,
      Y = (13 * cos(v) - 5 * cos(2 * v) - 2 * cos(3 * v) - cos(4 * v) + 2.5) / 16;
    coords[2].set(
      [X * rr, Y * rr, gauss() * 0.16 + (R() > 0.5 ? 1 : -1) * 0.31 * sqrt(max(0, 1 - rr * rr)), rr],
      i * 4,
    );
    let ray = floor(a * 20),
      a1 = ray * 2.39996,
      el = ((ray + 0.5) / 126) * 2 - 1,
      r1 = 0.39 + 0.6 * R() ** 0.42,
      ax = sqrt(1 - el * el);
    coords[3].set(
      [
        cos(a1) * ax * r1 + gauss() * 0.012,
        el * r1 + gauss() * 0.011,
        sin(a1) * ax * r1 + gauss() * 0.012,
        floor(R() * 9),
      ],
      i * 4,
    );
    coords[4].set(word(), i * 4);
  }
  if (!G) {
    backup = scene.getContext('2d');
    return;
  }
  let gl = G;
  function shader(type, code) {
    let s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, document.querySelector('#vert').textContent));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, document.querySelector('#frag').textContent));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  for (let arr of [...coords, info]) {
    let b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    buffers.push(b);
  }
  for (let name of ['A', 'B', 'I']) {
    uniforms[name] = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(uniforms[name]);
  }
  for (let name of ['view', 'state', 'mouse', 'hit', 'scale', 'phase', 'clock'])
    uniforms[name] = gl.getUniformLocation(program, name);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
}
function drawParticles() {
  if (!G) {
    drawBackup();
    return;
  }
  let gl = G,
    u = uniforms;
  gl.viewport(0, 0, scene.width, scene.height);
  gl.clear(gl.COLOR_BUFFER_BIT);
  for (let [loc, i] of [
    [u.A, old],
    [u.B, mode],
    [u.I, 5],
  ]) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
  }
  gl.uniform4f(u.view, w, h, cx, cy);
  gl.uniform4f(u.state, turn, tilt, travel, min(4, t - opening));
  gl.uniform4f(u.mouse, px, py, exp(-3 * (t - mouseTime)), beat);
  gl.uniform4f(u.hit, sx, sy, min(t - shock, 4), 0);
  gl.uniform4f(u.scale, scale, dpr, S, min(1, (w * 0.44) / S / 1.6));
  gl.uniform2f(u.phase, old, mode);
  gl.uniform1f(u.clock, t);
  gl.drawArrays(gl.POINTS, 0, drawN);
}
function drawBackup() {
  const c = backup;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i += 8) {
    let j = i * 4,
      arr = coords[mode],
      a = coords[old],
      f = sin(travel * PI),
      u = info[j + 2],
      x = mix(a[j], arr[j], travel) + f * sin(u * 61),
      y = mix(a[j + 1], arr[j + 1], travel) + f * cos(u * 61),
      z = mix(a[j + 2], arr[j + 2], travel);
    if (mode === 1) y += z * 0.51;
    if (mode === 3) {
      let id = arr[j + 3],
        v = (t * 0.35 + id * 0.27) % 1;
      x = x * v + sin(id * 24);
      y = y * v + cos(id * 24) * 0.6 - v * v * 0.6;
    }
    let [X, Y, Z] = project(x, y, z),
      r = 1.2 + u * 1.42;
    let dx = X - px,
      dy = Y - py,
      m = exp(-3 * (t - mouseTime) - hypot(dx, dy) * 0.025);
    c.fillStyle = color(info[j] > 0.81 ? pink : u > 0.56 ? blue : rose, 0.27 + u * 0.52);
    c.fillRect(X + dx * m, Y + dy * m, r, r);
  }
}
