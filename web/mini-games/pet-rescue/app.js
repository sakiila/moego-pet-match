import { RescueWorld, WIDTH, HEIGHT, STEP, LINE_WIDTH, PET_RADIUS, DURATION, LEVELS } from './engine.js';
import { connectHost } from './host.js';
const host = await connectHost();
const msg = (key, vars = {}) => (host.messages[key] || key).replace(/\{(\w+)\}/g, (match, name) => String(({ petName: host.petName, total: LEVELS.length, ...vars })[name] ?? match));
for (const node of document.querySelectorAll('[data-msg]')) node.textContent = msg(node.dataset.msg);
for (const node of document.querySelectorAll('[data-aria]')) node.setAttribute('aria-label', msg(node.dataset.aria));
for (const node of document.querySelectorAll('[data-alt]')) node.alt = msg(node.dataset.alt);
document.documentElement.lang = host.locale;
document.title = msg('rescue.title');
document.body.style.setProperty('--garden-art', `url("${globalThis.__PET_RESCUE_ASSETS?.['assets/garden-overlay.webp'] || 'assets/garden-overlay.webp'}")`);

const $ = selector => document.querySelector(selector);
host.onSaveStatus(status => { $('.save-note').textContent = msg(status === 'local' ? 'rescue.local_progress' : `rescue.cloud_${status}`); });
const canvas = $('#board'), ctx = canvas.getContext('2d');
const world = new RescueWorld(window.Matter);

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const styles = getComputedStyle(document.documentElement);
const palette = Object.fromEntries(['paper', 'paper-light', 'ink', 'muted', 'orange', 'orange-deep', 'sage', 'sage-dark', 'soil', 'sky', 'blue', 'border'].map(key => [key, styles.getPropertyValue(`--${key}`).trim()]));
const sprites = {};
const completed = new Set(host.progress.completedLevels.map(level => level - 1));
let ready = false, pointer = null, lastFrame = 0, accumulator = 0, paused = false, lastPhase = 'draw', resultAt = 0;
let blockedAt = 0, soundOn = false, audio = null, uiPhase = '', uiEmotion = '', uiSeconds = -1;

async function loadSprite(name, file) {
  const img = new Image(); img.src = globalThis.__PET_RESCUE_ASSETS?.[file] || file;
  await img.decode();
  const off = document.createElement('canvas'); off.width = img.width; off.height = img.height;
  const c = off.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0);
  const data = c.getImageData(0, 0, off.width, off.height).data;
  let x0 = img.width, y0 = img.height, x1 = 0, y1 = 0;
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (data[(y * img.width + x) * 4 + 3] > 20) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (x1 <= x0 || y1 <= y0) throw new Error(`Empty sprite: ${name}`);
  sprites[name] = { img, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function sprite(name, x, y, w, h = w) {
  const s = sprites[name]; if (!s) return;
  const scale = Math.min(w / s.w, h / s.h);
  const dw = s.w * scale, dh = s.h * scale;
  ctx.drawImage(s.img, s.x, s.y, s.w, s.h, x - dw / 2, y - dh / 2, dw, dh);
}

function line(points, color = palette.ink, width = LINE_WIDTH) {
  if (points.length < 2) return;
  ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.stroke();
}

function leaf(x, y, angle, size, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.globalAlpha = alpha;
  ctx.fillStyle = palette.sage; ctx.beginPath(); ctx.ellipse(0, -size / 2, size / 3, size / 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = palette['sage-dark']; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -size); ctx.stroke(); ctx.restore();
}

function plant(x, y, flip, alpha = .25) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  ctx.strokeStyle = palette.sage; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9, -43, 0, -90); ctx.stroke();
  for (let i = 0; i < 4; i++) { leaf(4, -18 - i * 18, -.75, 13 - i); leaf(3, -27 - i * 17, .9, 12 - i); }
  ctx.restore();
}

function flower(x, y, size = 3) {
  ctx.fillStyle = palette['paper-light'];
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * size, y + Math.sin(a) * size, size * .75, size * .75, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = palette.orange; ctx.beginPath(); ctx.arc(x, y, size * .55, 0, Math.PI * 2); ctx.fill();
}

function terrain(p) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle || 0);
  const left = -p.w / 2, top = -p.h / 2;
  if (p.kind) {
    ctx.fillStyle = p.kind === 'stone' ? palette.muted : palette.soil;
    ctx.beginPath(); ctx.roundRect(left, top, p.w, p.h, p.kind === 'stone' ? 7 : 3); ctx.fill();
    ctx.strokeStyle = palette.muted; ctx.lineWidth = 1; ctx.stroke();
    if (p.kind === 'roof') {
      ctx.strokeStyle = palette['paper-light']; ctx.globalAlpha = .6;
      line([{ x: left + 5, y: top + 3 }, { x: left + p.w - 5, y: top + 3 }], palette['paper-light'], 1);
    } else if (p.kind === 'wood') {
      ctx.globalAlpha = .3; line([{ x: 0, y: top + 7 }, { x: 1, y: p.h / 2 - 5 }], palette['paper-light'], 1);
    } else {
      ctx.globalAlpha = .3; line([{ x: left + 5, y: top + 8 }, { x: left + p.w - 6, y: top + 5 }], palette['paper-light'], 2);
    }
    ctx.restore(); return;
  }
  const soil = ctx.createLinearGradient(0, top, 0, top + p.h); soil.addColorStop(0, palette.soil); soil.addColorStop(1, palette.paper);
  ctx.fillStyle = soil; ctx.beginPath(); ctx.roundRect(left, top, p.w, p.h, [5, 5, 0, 0]); ctx.fill();
  ctx.fillStyle = palette.sage; ctx.beginPath(); ctx.roundRect(left, top, p.w, 11, [3, 3, 3, 3]); ctx.fill();
  ctx.fillStyle = palette['sage-dark']; ctx.globalAlpha = .23; ctx.fillRect(left + 2, top + 10, p.w - 4, 2); ctx.globalAlpha = 1;
  ctx.fillStyle = palette.soil;
  for (let i = 0; i < 38; i++) {
    const x = left + ((i * 59 + 23) % Math.floor(p.w)), y = top + 18 + ((i * 19) % Math.max(1, p.h - 20));
    ctx.globalAlpha = .25; ctx.beginPath(); ctx.ellipse(x, y, 1.1 + i % 2, 1, .3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (p.w > 200) {
    plant(left + 34, top, 1, .68); plant(left + p.w - 33, top, -1, .68);
    flower(left + 52, top + 6, 2.8); flower(left + p.w - 60, top + 7, 2.5);
    ctx.fillStyle = palette.muted;
    for (const [x, y, w] of [[left + 63, top + 42, 7], [left + p.w - 83, top + 62, 5]]) { ctx.globalAlpha = .35; ctx.beginPath(); ctx.ellipse(x, y, w, w * .6, -.15, 0, Math.PI * 2); ctx.fill(); }
  } else { flower(left + 13, top + 6, 2.4); flower(left + p.w - 15, top + 6, 2.2); }
  ctx.restore();
}

function garden() {
  const bg = ctx.createLinearGradient(0, 0, 0, HEIGHT); bg.addColorStop(0, palette['paper-light']); bg.addColorStop(.78, palette.paper); bg.addColorStop(1, palette.sky);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Quiet peripheral silhouettes leave the middle completely open for drawing.
  plant(13, 418, 1, .12); plant(WIDTH - 12, 417, -1, .12);
  ctx.save(); ctx.globalAlpha = .12; ctx.fillStyle = palette.sky;
  ctx.beginPath(); ctx.ellipse(110, 172, 100, 31, -.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(305, 318, 75, 25, .2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (sprites.garden) ctx.drawImage(sprites.garden.img, 0, 0, WIDTH, HEIGHT);
  for (const p of world.level.platforms) terrain(p);
  for (const h of world.level.hives) {
    const edge = h.x > WIDTH / 2 ? WIDTH + 8 : -8;
    ctx.strokeStyle = palette.muted; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(edge, h.y - 47); ctx.quadraticCurveTo(h.x + (edge - h.x) * .3, h.y - 35, h.x, h.y - 38); ctx.stroke();
    leaf(h.x + (edge - h.x) * .5, h.y - 41, edge > h.x ? .6 : -.6, 11, .7);
    sprite('hive', h.x, h.y, 57, 77);
  }
}

function star(x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, radius = i % 2 ? r * .45 : r; const px = x + Math.cos(a) * radius, py = y + Math.sin(a) * radius; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fill();
}

function heart(x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.fillStyle = palette.orange;
  ctx.beginPath(); ctx.moveTo(0, 3); ctx.bezierCurveTo(-12, -5, -4, -13, 0, -7); ctx.bezierCurveTo(4, -13, 12, -5, 0, 3); ctx.fill(); ctx.restore();
}

function pet(time) {
  const fallen = world.phase === 'lose' && world.reason === 'fall';
  const p = fallen ? { x: Math.max(42, Math.min(WIDTH - 42, world.pet.position.x)), y: HEIGHT - 55 } : world.pet.position;
  const emotion = world.emotion;
  const age = (time - resultAt) / 1000;
  let dx = 0, dy = 0, angle = world.pet.angle;
  if (!reducedMotion) {
    if (emotion === 'scared') dx = Math.sin(time / 32) * .9;
    if (emotion === 'calm') dy = Math.sin(time / 600) * .65;
    if (emotion === 'happy') dy = -Math.abs(Math.sin(Math.min(age, 1) * Math.PI * 2)) * 4;
    if (emotion === 'stung' && age < .5) { dy = -Math.sin(age / .5 * Math.PI) * 5; angle += Math.sin(age * 20) * .08; }
  }
  ctx.fillStyle = palette.ink; ctx.globalAlpha = .08; ctx.beginPath(); ctx.ellipse(p.x, p.y + PET_RADIUS, 31, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(p.x + dx, p.y + dy); ctx.rotate(angle);
  sprite(['scared', 'happy', 'stung'].includes(emotion) ? emotion : 'calm', 0, 0, 79, 73);
  ctx.restore();
  if (emotion === 'scared' || emotion === 'alert') {
    ctx.strokeStyle = emotion === 'scared' ? palette.blue : palette.orange; ctx.lineWidth = 1.7;
    if (emotion === 'scared') {
      ctx.fillStyle = palette.blue; ctx.beginPath(); ctx.ellipse(p.x + 37, p.y - 28, 2.2, 4.5, .5, 0, Math.PI * 2); ctx.fill();
      for (const side of [-1, 1]) line([{ x: p.x + side * 43, y: p.y - 5 }, { x: p.x + side * 45, y: p.y }, { x: p.x + side * 43, y: p.y + 5 }], palette.muted, 1.1);
    } else line([{ x: p.x + 38, y: p.y - 28 }, { x: p.x + 42, y: p.y - 33 }], palette.orange, 1.7);
  }
  if (emotion === 'happy') { heart(p.x - 39, p.y - 37, .7); star(p.x + 38, p.y - 43, 5, palette.orange); }
  if (fallen) line([{ x: p.x - 5, y: p.y + 43 }, { x: p.x, y: p.y + 48 }, { x: p.x + 5, y: p.y + 43 }], palette.orange, 2);
  if (emotion === 'stung' && world.reason === 'bee' && world.contact) {
    star(world.contact.x, world.contact.y, 9, palette.orange);
    line([{ x: world.contact.x - 7, y: world.contact.y - 15 }, { x: world.contact.x - 10, y: world.contact.y - 21 }], palette.orange, 2);
  }
}

function draw(time) {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  garden();
  const shape = world.barrier ? { points: [], closure: null } : world.drawingPath();
  const stroke = world.barrier ? world.transformedStroke() : shape.points;
  line(stroke);
  const targets = world.phase === 'draw' ? world.hookTargets(stroke) : world.attachments;
  for (const hook of world.level.hooks || []) {
    const active = targets.some(target => target.hook === hook);
    ctx.strokeStyle = palette.muted; ctx.lineWidth = 2;
    line([{ x: hook.x, y: hook.y - 16 }, { x: hook.x, y: hook.y - 7 }], palette.muted, 2);
    ctx.fillStyle = palette['paper-light']; ctx.beginPath(); ctx.arc(hook.x, hook.y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = palette.orange; ctx.lineWidth = active ? 3 : 2; ctx.stroke();
    ctx.fillStyle = active ? palette.orange : palette.soil; ctx.beginPath(); ctx.arc(hook.x, hook.y, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = active ? palette['orange-deep'] : palette.muted; ctx.font = '10px "PingFang SC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(active ? msg('rescue.hooked') : msg('rescue.hook'), hook.x, hook.y - 20);
  }
  if (shape.closure && world.phase === 'draw') {
    const target = shape.closure.point;
    ctx.strokeStyle = palette.orange; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(target.x, target.y, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = palette.orange; ctx.beginPath(); ctx.arc(target.x, target.y, 2, 0, Math.PI * 2); ctx.fill();
  }
  if (world.phase === 'draw' && !world.points.length && world.levelIndex < 3) {
    const y = world.level.pet.y, x = world.level.pet.x;
    ctx.save(); ctx.setLineDash([2, 6]); ctx.globalAlpha = .25;
    line([{ x: x - 64, y: y + 22 }, { x: x - 64, y: y - 17 }, { x: x - 48, y: y - 48 }], palette.muted, 1.3);
    ctx.restore();
  }
  pet(time);
  world.bees.forEach((bee, i) => {
    let x = bee.position.x, y = bee.position.y;
    let retreat = 0, facing = bee.velocity.x < 0 ? -1 : 1;
    if (world.phase === 'win') {
      retreat = Math.max(0, Math.min(1, (time - resultAt) / 1500));
      if (!reducedMotion) {
        x += (bee.home.x - x) * retreat; y += (bee.home.y + 12 - y) * retreat;
        facing = bee.home.x < bee.position.x ? -1 : 1;
      }
    }
    const flutter = reducedMotion ? 1 : 1 + Math.sin(time / 33 + i) * .035;
    const tilt = reducedMotion ? 0 : Math.max(-.22, Math.min(.22, bee.velocity.y * .1 * facing));
    ctx.save(); ctx.globalAlpha = 1 - retreat; ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(facing, flutter);
    sprite('bee', 0, 0, 30, 27); ctx.restore();
  });
  if (world.phase === 'lose' && world.reason === 'bee' && world.contact) {
    const p = world.contact;
    ctx.font = '11px "PingFang SC", sans-serif';
    const labelW = Math.min(WIDTH - 24, Math.max(104, ctx.measureText(msg('rescue.leak')).width + 20)), labelH = 26;
    const left = Math.max(12, Math.min(WIDTH - labelW - 12, p.x - labelW / 2));
    const top = Math.max(210, p.y - 76);
    line([{ x: left + labelW / 2, y: top + labelH }, { x: p.x, y: p.y - 13 }], palette.orange, 1);
    ctx.strokeStyle = palette.orange; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = palette['paper-light']; ctx.beginPath(); ctx.roundRect(left, top, labelW, labelH, 13); ctx.fill(); ctx.stroke();
    ctx.fillStyle = palette['orange-deep']; ctx.font = '11px "PingFang SC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(msg('rescue.leak'), left + labelW / 2, top + labelH / 2);
  }
  if (pointer && world.blocked) {
    ctx.strokeStyle = palette.orange; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 7, 0, Math.PI * 2); ctx.stroke();
  }
}

function playTone(success) {
  if (!soundOn || !audio) return;
  const now = audio.currentTime;
  (success ? [523, 659, 784] : [392, 294]).forEach((f, i) => {
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = f;
    gain.gain.setValueAtTime(0, now + i * .09); gain.gain.linearRampToValueAtTime(.045, now + i * .09 + .015); gain.gain.exponentialRampToValueAtTime(.001, now + i * .09 + .22);
    oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(now + i * .09); oscillator.stop(now + i * .09 + .24);
  });
}

function updateUI(time) {
  const phase = world.phase;
  if (phase !== lastPhase) {
    if (phase === 'win' || phase === 'lose') {
      resultAt = time; playTone(phase === 'win');

    }
    if (phase === 'win') { completed.add(world.levelIndex); updateLevelList(); publishProgress(); }
    lastPhase = phase;
  }
  if (uiPhase !== phase) {
    uiPhase = phase; document.body.dataset.phase = phase;
    $('#scene-note').hidden = phase !== 'draw'; $('#timer').hidden = phase !== 'defend';
    $('#result').hidden = !['win', 'lose'].includes(phase);
    if (phase === 'win' || phase === 'lose') {
      const win = phase === 'win';
      $('#result-mark').dataset.outcome = win ? 'win' : 'lose';
      $('#result-title').textContent = win ? completed.size === LEVELS.length ? msg('rescue.win_all') : msg('rescue.win') : msg('rescue.lose');
      $('#result-copy').textContent = win ? completed.size === LEVELS.length ? msg('rescue.win_all_copy') : msg('rescue.win_copy') : world.reason === 'fall' ? msg('rescue.lose_fall') : msg('rescue.lose_bee');
      const lastLevel = world.levelIndex === LEVELS.length - 1;
      $('#result-action').dataset.action = win && !lastLevel ? 'next' : 'retry';
      $('#result-action-label').textContent = win ? msg(lastLevel ? 'rescue.again' : 'rescue.next') : msg('rescue.redraw');
    }
  }
  if (uiEmotion !== world.emotion) { uiEmotion = world.emotion; document.body.dataset.emotion = world.emotion; }
  const seconds = Math.max(0, Math.ceil((DURATION - world.elapsed) / 1000));
  if (seconds !== uiSeconds) { uiSeconds = seconds; $('#timer-copy').textContent = msg('rescue.timer', { seconds }); $('#timer').classList.toggle('urgent', seconds <= 2); }
  const closure = world.drawing ? world.drawingPath().closure : null;
  const percent = Math.max(0, Math.round((1 - (world.ink + (closure?.gap || 0)) / world.inkLimit) * 100));
  $('#ink-fill').style.width = `${percent}%`; $('.ink-track').setAttribute('aria-valuenow', percent);
  $('.ink-track').setAttribute('aria-valuetext', percent === 0 ? msg('rescue.ink_empty') : world.drawing ? msg('rescue.ink_drawing') : world.inkLimit < 200 ? msg('rescue.ink_limited') : msg('rescue.ink_ready'));
  if (world.phase === 'draw') {
    const warning = world.blocked || time - blockedAt < 700;
    $('#scene-note').hidden = ready && !warning && !closure && !world.drawing;
    $('#scene-note').textContent = !ready ? msg('rescue.loading') : warning ? msg('rescue.warning') : closure ? msg('rescue.closure') : world.drawing ? msg('rescue.drawing') : msg('rescue.ready');
    $('#scene-note').classList.toggle('warning', warning);
  }
}

function position(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * WIDTH / rect.width, y: (event.clientY - rect.top) * HEIGHT / rect.height };
}
canvas.addEventListener('pointerdown', event => {
  if (!ready || world.phase !== 'draw' || world.drawing || event.button !== 0 || !event.isPrimary) return;
  event.preventDefault(); pointer = position(event);
  if (world.begin(pointer)) { canvas.setPointerCapture(event.pointerId); }
  else { blockedAt = performance.now(); }
});
canvas.addEventListener('pointermove', event => {
  if (!world.drawing || !event.isPrimary) return;
  pointer = position(event); world.move(pointer); if (world.blocked) blockedAt = performance.now();
});
canvas.addEventListener('pointerup', event => {
  if (!event.isPrimary) return;
  if (world.drawing) {
    world.move(position(event));
    world.release();
  }
  pointer = null; if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
});
canvas.addEventListener('pointercancel', () => { world.cancel(); pointer = null; });
canvas.addEventListener('lostpointercapture', () => { if (world.drawing) world.cancel(); pointer = null; });

function reset(index = world.levelIndex) {
  world.reset(index); pointer = null; accumulator = 0; lastFrame = performance.now(); blockedAt = -1000;
  $('#chapter').textContent = msg('rescue.chapter', { level: String(index + 1).padStart(2, '0'), concept: msg(`rescue.level.${index + 1}.concept`) });
  $('#task').textContent = msg(`rescue.level.${index + 1}.title`); $('#hint').textContent = msg(`rescue.level.${index + 1}.hint`);
  $('#level-picker').innerHTML = `<strong>${index + 1}</strong> / ${LEVELS.length}`;
  updateUI(performance.now());
  publishProgress();
}
$('#reset').addEventListener('click', () => reset());
$('#result-action').addEventListener('click', () => reset(world.phase === 'win' ? (world.levelIndex + 1) % LEVELS.length : world.levelIndex));
$('#sound').addEventListener('click', () => {
  soundOn = !soundOn;
  if (soundOn) { audio ||= new AudioContext(); audio.resume(); }
  $('#sound').setAttribute('aria-pressed', String(soundOn)); $('#sound').setAttribute('aria-label', soundOn ? msg('rescue.sound_off') : msg('rescue.sound_on'));
  $('#sound-mark').setAttribute('d', soundOn ? 'M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14' : 'm16 9 5 6m0-6-5 6');
});

function syncPause() {
  paused = host.paused || document.hidden || [...document.querySelectorAll('dialog')].some(d => d.open);
  if (paused && world.drawing) { world.cancel(); pointer = null; }
  $('#pause-veil').hidden = !paused || world.phase !== 'defend';
  accumulator = 0; lastFrame = performance.now();
}
$('#open-states').addEventListener('click', () => { $('#states-dialog').showModal(); syncPause(); });
$('#open-hint').addEventListener('click', () => { $('#hint-dialog').showModal(); syncPause(); });
$('#level-picker').addEventListener('click', () => { $('#levels-dialog').showModal(); syncPause(); });
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('close', syncPause);
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
}
for (const button of document.querySelectorAll('[data-close]')) button.addEventListener('click', () => document.getElementById(button.dataset.close).close());
function updateLevelList() {
  $('#progress').textContent = msg('rescue.progress', { count: completed.size });
  $('#level-list').replaceChildren();
  LEVELS.forEach((_level, index) => {
    const button = document.createElement('button');
    button.innerHTML = `<span class="level-number">${String(index + 1).padStart(2, '0')}</span><div>${msg(`rescue.level.${index + 1}.title`)}<small>${msg(`rescue.level.${index + 1}.concept`)}</small></div>${completed.has(index) ? `<span class="level-done" aria-label="${msg('rescue.done')}"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4 10 4 4 8-9"/></svg></span>` : ''}`;
    button.addEventListener('click', () => { reset(index); $('#levels-dialog').close(); }); $('#level-list').append(button);
  });
}
updateLevelList();
document.addEventListener('visibilitychange', syncPause);
host.onPause(syncPause);

function publishProgress() {
  host.send({ type: 'pet-rescue:progress', progress: { version: 1, currentLevel: world.levelIndex + 1, completedLevels: [...completed].map(level => level + 1) } });
  host.send({ type: 'pet-rescue:state', active: world.drawing || world.phase === 'defend' });
}

function frame(time) {
  const activeDelta = lastFrame ? Math.max(0, time - lastFrame) : 0;
  const delta = Math.min(activeDelta, 100); lastFrame = time;
  if (!paused && ready) {

    accumulator += delta;
    while (accumulator >= STEP) { world.step(); accumulator -= STEP; }
  }
  updateUI(time); draw(time);
  host.active(world.drawing || world.phase === 'defend');
  requestAnimationFrame(frame);
}

window.__prototype = { snapshot: () => ({ ...world.snapshot(), paused, ready, completedLevels: [...completed] }), world };
try {
  await Promise.all([['calm', 'pet-calm'], ['scared', 'pet-scared'], ['happy', 'pet-happy'], ['stung', 'pet-stung'], ['bee', 'bee'], ['hive', 'hive'], ['garden', 'garden-overlay']].map(([name, file]) => loadSprite(name, `assets/${file}.webp`)));
  ready = true; reset(host.progress.currentLevel - 1); document.body.hidden = false;
  host.send({ type: "pet-rescue:loaded" });
} catch (error) {
  console.error('Sprite loading failed', error); host.send({ type: 'pet-rescue:error' }); $('#load-error').hidden = false; $('#reset').disabled = true;
}
requestAnimationFrame(frame);
