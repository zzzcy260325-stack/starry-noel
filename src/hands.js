'use strict';
// 仅在用户开启手势后加载识别模型。切到后台时停止摄像头。
const hand = $('#hand'),
  video = $('video'),
  statusBox = $('#tracking');
let cam = null,
  loadingHands = null,
  detector = null,
  handTime = 0,
  lastVideo = -1,
  handRequest = 0,
  requested = false,
  pose = '',
  poseTime = 0,
  lastFinger = null,
  lastGap = null,
  picked = false;
async function loadHands() {
  const getPart = async (i) => {
    const response = await fetch('./assets/vision-' + i + '.bin');
    if (!response.ok) throw Error('无法载入手势模型');
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };
  const [bundle, loader, binary, model] = await Promise.all([0, 1, 2, 3].map(getPart));
  const source = (ar, type = 'text/javascript') => URL.createObjectURL(new Blob([ar], { type }));
  const urls = [source(bundle), source(loader), source(binary, 'application/wasm')];
  try {
    const { HandLandmarker } = await import(urls[0]);
    return await HandLandmarker.createFromOptions(
      { wasmLoaderPath: urls[1], wasmBinaryPath: urls[2] },
      {
        baseOptions: { modelAssetBuffer: model, delegate: 'CPU' },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.55,
        minTrackingConfidence: 0.52,
      },
    );
  } finally {
    urls.forEach((u) => URL.revokeObjectURL(u));
  }
}
function stopHands() {
  requested = false;
  handRequest++;
  hand.classList.remove('on');
  hand.ariaLabel = '手势控制';
  if (cam) cam.getTracks().forEach((v) => v.stop());
  cam = null;
  video.srcObject = null;
  statusBox.hidden = true;
  pose = '';
  lastGap = lastFinger = null;
}
function say(s) {
  if (statusBox.textContent !== s) statusBox.textContent = s;
}
hand.onclick = async () => {
  if (requested) {
    stopHands();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    toast('请用手机自带浏览器打开并允许摄像头访问');
    return;
  }
  const id = ++handRequest;
  requested = true;
  hand.classList.add('on');
  hand.ariaLabel = '关闭摄像头';
  statusBox.hidden = false;
  say('等待摄像头授权');
  try {
    let stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'user' }, width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    if (id !== handRequest) {
      stream.getTracks().forEach((tr) => tr.stop());
      return;
    }
    cam = stream;
    video.srcObject = stream;
    await video.play();
    if (id !== handRequest) return;
    say('正在加载手势模型，画面仅在本机处理');
    loadingHands ??= loadHands().catch((e) => {
      loadingHands = null;
      throw e;
    });
    detector = await loadingHands;
    if (id === handRequest) {
      say('请将手掌放入画面');
      setTour(false);
    }
  } catch (e) {
    if (id !== handRequest) return;
    let msg = cam
      ? '手势模型加载失败，请检查网络或换用系统浏览器'
      : e.name === 'NotAllowedError'
        ? '摄像头未授权，仍可用鼠标或触屏操作'
        : '摄像头不可用，请检查是否已连接或被占用';
    stopHands();
    toast(msg, 4100);
  }
};
addEventListener('pagehide', stopHands);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && requested) stopHands();
});
function trackHands() {
  if (
    $('dialog[open]') ||
    !requested ||
    !detector ||
    !cam ||
    video.readyState < 2 ||
    t - handTime < 0.065 ||
    video.currentTime === lastVideo
  )
    return;
  handTime = t;
  lastVideo = video.currentTime;
  try {
    applyHands(detector.detectForVideo(video, performance.now()).landmarks);
  } catch (e) {
    stopHands();
    toast('手势识别已暂停，可重新开启');
  }
}
// 以手腕到中指根部的距离为尺度，降低手离镜头远近对判断的影响。
function applyHands(list) {
  const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
  if (!list.length) {
    say('请将手掌放入画面');
    pose = '';
    lastFinger = lastGap = null;
    return;
  }
  let [p, q] = list,
    L = dist(p[0], p[9]) || 0.1,
    ext = [8, 12, 16, 20].map((j) => dist(p[j], p[0]) > dist(p[j - 2], p[0]) * 1.19),
    count = ext.filter(Boolean).length;
  let both =
    q && dist(p[4], q[4]) < 0.91 * L && dist(p[8], q[8]) < 0.95 * L && dist(p[4], p[8]) > 0.48 * L;
  let gap = dist(p[4], p[8]) / L;
  let type = both
    ? 'heart'
    : count === 4
      ? 'open'
      : count === 0 && (gap > 0.46 || dist(p[8], p[0]) < 1.04 * L)
        ? 'closed'
        : count === 1 && ext[0] && gap > 1
          ? 'point'
          : 'pinch';
  if (type !== pose) {
    pose = type;
    poseTime = t;
    lastFinger = lastGap = null;
    picked = false;
  }
  if (t - poseTime < 0.14) return;
  if (type === 'heart') {
    if (mode !== 2) {
      switchMode(2);
      magic = t;
    }
    say('双手比心 · 爱心');
    return;
  }
  if (type === 'open' || type === 'closed') {
    let target = type === 'open' ? 1 : 0;
    if (target !== mode && t - poseTime > 0.32) switchMode(target);
    if (type === 'open') {
      let x = 1 - p[9].x;
      if (lastFinger !== null) yaw += clamp((x - lastFinger) * 4, -0.24, 0.24);
      lastFinger = x;
    }
    say(target ? '张开手掌 · 星河' : '握拳 · 圣诞树');
    return;
  }
  if (type === 'point') {
    say('食指移动 · 旋转');
    let x = 1 - p[8].x;
    if (lastFinger !== null) yaw += clamp((x - lastFinger) * 5, -0.32, 0.32);
    lastFinger = x;
    px = x * w;
    py = p[8].y * h;
    mouseTime = t;
    trail(px, py, 2);
    return;
  }
  say('两指开合 · 缩放');
  if (lastGap !== null) goal = clamp(goal + (gap - lastGap) * 0.85, 0.48, 2.55);
  lastGap = gap;
  if (gap < 0.23 && !picked && album.length && mode === 0 && !$('dialog[open]')) {
    let visible = album.filter((el) => Number(el.style.opacity) > 0.45);
    if (visible.length) {
      let index = Math.floor(clamp(1 - p[8].x, 0, 0.999) * visible.length);
      visible
        .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
        [index].click();
      picked = true;
    }
  }
}
