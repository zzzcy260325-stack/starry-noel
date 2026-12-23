'use strict';
// 界面图标、键盘与触屏、合成音乐和本地相册。
const paths = {
  music:
    '<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17.5" rx="3.2" ry="2.6"/><ellipse cx="17" cy="15.5" rx="3.2" ry="2.6"/>',
  photo:
    '<rect x="3" y="3.5" width="18" height="17" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><path d="m4 18 5-5 3 3 4-5 5 5"/>',
  hand: '<path d="M8 12V4a1.5 1.5 0 0 1 3 0v6-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6a8 8 0 0 1-14.5 4.5L2 13a1.7 1.7 0 0 1 2.6-2L8 14Z"/>',
  full: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink: '<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
  tree: '<path d="m12 2 5 7h-2l4 5h-3l5 5H3l5-5H5l4-5H7zM12 19v3"/>',
  galaxy:
    '<g transform="rotate(-32 12 12)"><ellipse cx="12" cy="12" rx="11" ry="4.2"/><path d="M5 8a8 8 0 0 1 14 0M5 16a8 8 0 0 0 14 0"/><circle cx="12" cy="12" r="1.5"/></g>',
  heart: '<path d="M12 21C8 17 2 13.5 2 8a5.5 5.5 0 0 1 10-3A5.5 5.5 0 0 1 22 8c0 5.5-6 9-10 13Z"/>',
  fire: '<path d="M10 11Q6 9 3 13m7 1q-4 .4-5 5m7-6q-1 4 0 9m2-9q5 2 5 6m-5-8q4-3 8 0M12 9q-1-5-6-5m8 4q.1-4 4-5M3 7h.1M21 6h.1M12 2v.3M2 18h.1M16 18h.1"/>',
  wish: '<rect x="2" y="5" width="20" height="15" rx="3"/><path d="m3 7 9 7 9-7m-18 12 6-6m12 6-6-6"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9.4 9a2.7 2.7 0 1 1 4 2.3Q12 12 12 14m0 3h.01"/>',
  play: '<circle cx="12" cy="12" r="9.3"/><path d="m10 8 6 4-6 4z"/>',
  pause: '<circle cx="12" cy="12" r="9.3"/><path d="M10 9v6m4-6v6"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
};
const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths[k] + '</svg>';
$$('.tools button').forEach((b) => (b.innerHTML = icon(b.id)));
$$('.close').forEach((b) => {
  b.innerHTML = icon('close');
  b.onclick = () => b.parentElement.close();
});
$$('dialog').forEach(
  (b) =>
    (b.onclick = (e) => {
      if (e.target === b) b.close();
    }),
);
$('#help').innerHTML = icon('help') + '玩法指南';
$('#help').onclick = () => $('#info').showModal();
const modes = ['圣诞树', '星河', '爱心', '烟花', '心愿'];
$('nav').innerHTML = modes
  .map(
    (n, i) =>
      '<button aria-pressed="' +
      !i +
      '">' +
      icon(['tree', 'galaxy', 'heart', 'fire', 'wish'][i]) +
      n +
      '</button>',
  )
  .join('');
let tid;
function toast(msg, life = 2450) {
  let b = $('#toast');
  b.textContent = msg;
  b.style.opacity = 1;
  clearTimeout(tid);
  tid = setTimeout(() => (b.style.opacity = 0), life);
}
function setTour(b) {
  tour = b;
  next = t + 9;
  $('#tour').classList.toggle('on', b);
  $('#tour').innerHTML = icon(b ? 'pause' : 'play') + (b ? '暂停巡游' : '自动巡游');
}
setTour(false);
$('#tour').onclick = () => setTour(!tour);
function switchMode(i, manual = true) {
  if (manual) setTour(false);
  if (travel < 0.5) mode = old;
  old = mode;
  mode = i;
  change = t;
  next = t + 9;
  goal = 1;
  tiltGoal = 0;
  spin = 0;
  if (i === 4 || i === 2 || i === 3) yaw = 0;
  if (old === i) burst(cx, cy, 160);
  if (i !== 2) magic = -10;
  $$('nav button').forEach((b, j) => b.setAttribute('aria-pressed', j === mode));
  chime(i);
}
$$('nav button').forEach((b, i) => (b.onclick = () => switchMode(i)));
$('#replay').onclick = () => {
  $('#info').close();
  switchMode(0);
  old = 0;
  turn = yaw = tilt = 0;
  opening = t;
  change = -5;
};
function hideUI() {
  for (let el of $$('header,nav,.tools,.side')) el.hidden = !el.hidden;
}
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('双击空白处可隐藏或恢复界面');
    hideUI();
  }
};
document.onfullscreenchange = () => {
  let on = !!document.fullscreenElement;
  $('#full').innerHTML = icon(on ? 'shrink' : 'full');
  $('#full').ariaLabel = on ? '退出全屏' : '进入全屏';
};
addEventListener('keydown', (e) => {
  if ($('dialog[open]')) return;
  if (e.key === 'ArrowRight') switchMode((mode + 1) % 5);
  if (e.key === 'ArrowLeft') switchMode((mode + 4) % 5);
  if (e.key === ' ' && !(e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible'))) {
    e.preventDefault();
    setTour(!tour);
  }
  if (e.key.toLowerCase() === 'h' || (e.key === 'Escape' && $('nav').hidden)) hideUI();
});
let dragging = false,
  downX,
  downY,
  when,
  oldX,
  oldY,
  pinch = 0,
  distance = 0,
  points = new Map(),
  tapTime = -10;
const two = () => {
  let [a, b] = points.values();
  return hypot(a[0] - b[0], a[1] - b[1]);
};
fx.onpointerdown = (e) => {
  fx.setPointerCapture(e.pointerId);
  points.set(e.pointerId, [e.clientX, e.clientY]);
  downX = oldX = e.clientX;
  downY = oldY = e.clientY;
  dragging = true;
  distance = 0;
  when = performance.now();
  spin = 0;
  if (points.size === 2) pinch = two();
};
fx.onpointermove = (e) => {
  px = e.clientX;
  py = e.clientY;
  mouseTime = t;
  trail(px, py, 2);
  if (!points.has(e.pointerId)) return;
  points.set(e.pointerId, [px, py]);
  if (points.size === 2) {
    let f = two();
    goal = clamp((goal * f) / max(1, pinch), 0.48, 2.55);
    pinch = f;
    distance = 99;
    return;
  }
  let dx = px - oldX,
    dy = py - oldY;
  distance += hypot(dx, dy);
  yaw += dx * 0.009;
  spin = clamp(dx * 0.3, -2.4, 2.4);
  tiltGoal = clamp(tiltGoal - dy * 0.005, -0.74, 0.74);
  oldX = px;
  oldY = py;
};
fx.onpointercancel = fx.onpointerup = (e) => {
  points.delete(e.pointerId);
  if (points.size) {
    [oldX, oldY] = points.values().next().value;
    distance = 99;
    return;
  }
  dragging = false;
  if (e.type === 'pointerup' && distance < 8 && performance.now() - when < 600) {
    if (t - tapTime < 0.29 && hypot(e.clientX - sx, e.clientY - sy) < 26) {
      hideUI();
      tapTime = -10;
      return;
    }
    tapTime = t;
    burst(e.clientX, e.clientY);
    if (mode === 0 && hypot(e.clientX - topX, e.clientY - topY) < max(27, S * 0.18)) {
      switchMode(2);
      magic = t;
    }
  }
};
fx.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    goal = clamp(goal * exp(-e.deltaY * 0.0012), 0.48, 2.55);
  },
  { passive: false },
);
let ac,
  master,
  music = false,
  sequence = 0,
  timer;
function tone(p, length, gain, delay = 0) {
  let now = ac.currentTime + delay;
  for (let [ratio, v] of [
    [1, 1],
    [2, 0.22],
    [3.005, 0.065],
  ]) {
    let o = ac.createOscillator(),
      env = ac.createGain();
    o.frequency.value = 440 * 2 ** ((p - 69) / 12) * ratio;
    env.gain.setValueAtTime(0.00001, now);
    env.gain.exponentialRampToValueAtTime(gain * v, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.00001, now + length / ratio);
    o.connect(env);
    env.connect(master);
    o.start(now);
    o.stop(now + length + 0.1);
  }
}
function chime(i = floor(rand() * 5)) {
  if (music) {
    tone([76, 79, 81, 83, 86][i], 2, 0.052);
    tone(88, 1.6, 0.021, 0.1);
  }
}
function tick() {
  let melody = [
    76, 79, 83, 86, 88, 86, 83, 79, 74, 78, 81, 85, 86, 81, 78, 74, 72, 76, 79, 83, 84, 83, 79, 76, 71,
    74, 78, 81, 83, 81, 78, 74, 69, 72, 76, 79, 83, 79, 76, 72, 67, 71, 74, 79, 81, 79, 74, 71, 72, 76,
    79, 83, 84, 88, 86, 83, 74, 78, 81, 86, 90, 86, 81, 78,
  ];
  let j = sequence++ % 64;
  tone(melody[j], 2.9, j % 2 ? 0.045 : 0.077);
  if (j % 4 === 0) {
    tone(melody[j - (j % 8)] - 24, 4.4, 0.1);
    tone(melody[j - (j % 8)] - 17, 4, 0.038, 0.16);
  }
  beat = j % 4 === 0 ? 1 : 0.36;
  timer = setTimeout(tick, 373);
}
$('#music').onclick = async () => {
  if (!ac) {
    ac = new AudioContext();
    master = ac.createGain();
    master.connect(ac.destination);
  }
  await ac.resume();
  music = !music;
  master.gain.setTargetAtTime(music ? 0.77 : 0, ac.currentTime, 0.09);
  if (music) tick();
  else clearTimeout(timer);
  $('#music').classList.toggle('on', music);
  $('#music').ariaLabel = music ? '关闭音乐' : '开启音乐';
};
$('#photo').onclick = () => {
  $('#remove').hidden = !album.length;
  $('#album').showModal();
};
$('#remove').onclick = () => {
  album = [];
  $('#photos').replaceChildren();
  $('#album').close();
};
$('#choose').onclick = () => $('#files').click();
$('#files').onchange = async (e) => {
  let files = [...e.target.files];
  e.target.value = '';
  if (!files.length) return;
  $('#album').close();
  switchMode(0);
  setTour(false);
  if (files.length + album.length > 8) toast('最多可挂 8 张，可先取下已有照片');
  for (let f of files.slice(0, 8 - album.length)) {
    let src = URL.createObjectURL(f),
      im = new Image();
    im.src = src;
    try {
      await im.decode();
      let c = document.createElement('canvas'),
        k = min(1, 1450 / max(im.width, im.height));
      c.width = im.width * k;
      c.height = im.height * k;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      let b = document.createElement('button');
      im.src = c.toDataURL('image/jpeg', 0.9);
      im.alt = '查看照片 ' + (album.length + 1);
      b.append(im);
      b.onclick = () => {
        $('#large').src = im.src;
        $('#viewer').showModal();
      };
      $('#photos').append(b);
      album.push(b);
    } catch {
      toast('这张照片无法读取，请换一张试试');
    } finally {
      URL.revokeObjectURL(src);
    }
  }
  yaw = 0;
};
