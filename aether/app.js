'use strict';

const stage = document.querySelector('#stage');
const artboard = document.querySelector('#artboard');
const scene = document.querySelector('#scene');
const book = document.querySelector('#book');
const inspect = document.querySelector('#inspect');
const controls = document.querySelector('#controls');
const skip = document.querySelector('#skip');
const wide = matchMedia('(min-aspect-ratio: 1/1)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// The book bounds are in the original artwork's pixel coordinates.
const landscape = { w: 1672, h: 941, x: 260, y: 744, bw: 1024, bh: 190 };
const portrait = { w: 941, h: 1672, x: 70, y: 1168, bw: 770, bh: 262 };
let generation = 0;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function frameScene() {
  const a = wide.matches ? landscape : portrait;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  // Limit cropping on unusually wide displays so both faces and the book stay in shot.
  const cover = Math.min(Math.max(width / a.w, height / a.h), height / (a.h * .92));
  const bw = a.bw * cover;
  const bh = a.bh * cover;
  const x = (width - a.w * cover) / 2;
  const y = (height - a.h * cover) * .76;
  artboard.style.width = a.w * cover + 'px';
  artboard.style.height = a.h * cover + 'px';
  artboard.style.transform = 'translate(' + x + 'px,' + y + 'px)';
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
  inspect.setAttribute('aria-label', '두 사람에게 돌아가기');
  inspect.focus({ preventScroll: true });
  book.disabled = true;
  frameScene();
}

const gate = new Image();
gate.src = 'assets/academy-gate.webp';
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

// The breeze stays at the edge of the illustration, away from the faces.
if (!reducedMotion.matches) {
  const petals = document.querySelector('#petals');
  for (let i = 0; i < 7; i++) {
    const petal = document.createElement('i');
    petal.style.left = (i % 2 ? 82 + Math.random() * 12 : Math.random() * 11) + '%';
    petal.style.top = (5 + Math.random() * 68) + '%';
    petal.style.setProperty('--time', (7 + Math.random() * 5) + 's');
    petal.style.setProperty('--delay', (-Math.random() * 12) + 's');
    petals.append(petal);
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
