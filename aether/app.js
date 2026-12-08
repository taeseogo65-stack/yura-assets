'use strict';

const stage = document.querySelector('#stage');
const artboard = document.querySelector('#artboard');
const scene = document.querySelector('#scene');
const book = document.querySelector('#book');
const inspect = document.querySelector('#inspect');
const controls = document.querySelector('#controls');
const skip = document.querySelector('#skip');
const wide = matchMedia('(min-aspect-ratio: 4/5)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// The book bounds are in the original artwork's pixel coordinates.
const landscape = { w: 1672, h: 941, x: 555, y: 548, bw: 560, bh: 242 };
const portrait = { w: 941, h: 1672, x: 268, y: 1055, bw: 408, bh: 197 };
let generation = 0;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function frameScene() {
  const a = wide.matches ? landscape : portrait;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const cover = Math.max(width / a.w, height / a.h);
  const bw = a.bw * cover;
  const bh = a.bh * cover;
  const bookCenter = (a.y + a.bh / 2) * cover;
  const roomX = (width - a.w * cover) / 2;
  // Keep the desk in reach when the viewport crops the painting vertically.
  const roomY = Math.max(height - a.h * cover, Math.min(0,
    (height - a.h * cover) / 2, height * .83 - bookCenter));
  let x = roomX;
  let y = roomY;
  let zoom = 1;
  if (stage.dataset.view === 'book') {
    zoom = Math.max(1.12, Math.min(3.1, width * .9 / bw, height * .75 / bh));
    x = width / 2 - (a.x + a.bw / 2) * cover * zoom;
    y = height * .52 - bookCenter * zoom;
    x = Math.max(width - a.w * cover * zoom, Math.min(0, x));
    y = Math.max(height - a.h * cover * zoom, Math.min(0, y));
  }
  artboard.style.width = a.w * cover + 'px';
  artboard.style.height = a.h * cover + 'px';
  artboard.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + zoom + ')';
  book.style.left = a.x * cover + 'px';
  book.style.top = a.y * cover + 'px';
  book.style.width = bw + 'px';
  book.style.height = bh + 'px';
}

function showRoom(focusBook = false) {
  generation++;
  stage.dataset.view = 'room';
  controls.hidden = false;
  skip.hidden = true;
  book.disabled = false;
  inspect.setAttribute('aria-pressed', 'false');
  inspect.setAttribute('aria-label', '책 가까이 보기');
  frameScene();
  if (focusBook) book.focus({ preventScroll: true });
}

function inspectBook() {
  if (stage.dataset.view === 'book') {
    showRoom(true);
    return;
  }
  if (stage.dataset.view !== 'room') return;
  stage.dataset.view = 'book';
  inspect.setAttribute('aria-pressed', 'true');
  inspect.setAttribute('aria-label', '서고로 돌아가기');
  inspect.focus({ preventScroll: true });
  book.disabled = true;
  frameScene();
}

const gate = new Image();
gate.src = 'assets/gate.webp';
const imagesReady = () => Promise.allSettled([gate.decode(), scene.decode()]);

async function openDoor() {
  const turn = ++generation;
  const restoreFocus = controls.contains(document.activeElement);
  stage.dataset.view = 'black';
  book.disabled = true;
  controls.hidden = true;
  skip.hidden = false;
  frameScene();
  if (reducedMotion.matches) {
    showRoom(restoreFocus);
    return;
  }
  if (restoreFocus) skip.focus({ preventScroll: true });
  await Promise.all([wait(420), Promise.race([imagesReady(), wait(2600)])]);
  if (turn !== generation) return;
  stage.dataset.view = 'door';
  await wait(760);
  if (turn !== generation) return;
  stage.dataset.view = 'opening';
  await wait(1550);
  if (turn === generation) showRoom(restoreFocus || document.activeElement === skip);
}

// A few motes catch the light as they cross its path.
if (!reducedMotion.matches) {
  const dust = document.querySelector('#dust');
  for (let i = 0; i < 22; i++) {
    const mote = document.createElement('i');
    mote.style.left = (12 + Math.random() * 78) + '%';
    mote.style.top = (19 + Math.random() * 53) + '%';
    mote.style.setProperty('--dx', (8 + Math.random() * 17) + 'px');
    mote.style.setProperty('--size', (.7 + Math.random() * 1.3) + 'px');
    mote.style.setProperty('--time', (5 + Math.random() * 5) + 's');
    mote.style.setProperty('--delay', (-Math.random() * 13) + 's');
    dust.append(mote);
  }
}

inspect.addEventListener('click', inspectBook);
book.addEventListener('click', inspectBook);
skip.addEventListener('click', () => showRoom(true));
document.querySelector('#replay').addEventListener('click', openDoor);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && stage.dataset.view !== 'room') showRoom(true);
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches && !skip.hidden) showRoom();
});
new ResizeObserver(frameScene).observe(stage);
wide.addEventListener('change', frameScene);
openDoor();
