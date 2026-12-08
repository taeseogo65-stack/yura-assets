'use strict';

const stage = document.querySelector('#stage');
const book = document.querySelector('#book');
const binding = document.querySelector('#binding');
const paper = document.querySelector('#paper');
const previous = document.querySelector('.previous');
const next = document.querySelector('.next');
const replay = document.querySelector('#replay');
const skip = document.querySelector('#skip');
const status = document.querySelector('#announcement');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const drawing = paper.getContext('2d');
const spreads = 4;
let spread = 0;
let chapter = 0;
let gateRequested = false;
let releaseGate = null;
let pressStartedAtGate = false;
let turn = null;
let pointer = null;
let animation = 0;
let ignoreClickUntil = 0;

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// Measurements on the top sheet in the 1536 × 1024 binding illustration.
// Each sample goes outward from the sewn spine to the fore-edge.
const art = { width:1536, height:1024, spine:768, page:666 };
const profile = [
  [0,129,864],[.015,84,890],[.04,73,892],[.10,66,892],
  [.25,63,892],[.60,64,891],[.96,69,890],[1,82,873]
];
const strips = 80;
function sheetEdges(u) {
  const index = profile.findIndex(point => point[0] >= u);
  const right = profile[index];
  const left = profile[Math.max(0,index-1)];
  const t = (u-left[0]) / (right[0]-left[0] || 1);
  return { top:left[1]+(right[1]-left[1])*t, bottom:left[2]+(right[2]-left[2])*t };
}
const edges = Array.from({length:strips+1}, (_, i) => sheetEdges(i/strips));

// Successive vellum sheets vary subtly in tone. Their writing areas remain blank.
const vellum = ['transparent','rgba(210,160,94,.055)','rgba(252,245,221,.15)','rgba(206,152,109,.074)'];
function tintPage(side,index) {
  if(index===0) return;
  drawing.save();
  drawing.beginPath();
  edges.forEach((edge,i)=>drawing.lineTo(art.spine+side*art.page*i/strips,edge.top));
  for(let i=strips;i>=0;i--) drawing.lineTo(art.spine+side*art.page*i/strips,edges[i].bottom);
  drawing.closePath();
  drawing.fillStyle=vellum[index];
  drawing.fill();drawing.restore();
}
function texture(side,index) {
  const canvas = document.createElement('canvas');
  canvas.width = art.page;
  canvas.height = art.height;
  const ctx = canvas.getContext('2d');
  if (side < 0) { ctx.translate(art.page,0); ctx.scale(-1,1); }
  const x = side < 0 ? art.spine-art.page : art.spine;
  ctx.drawImage(binding,x,0,art.page,art.height,0,0,art.page,art.height);
  ctx.fillStyle=vellum[index];
  ctx.fillRect(0,0,art.page,art.height);
  return canvas;
}
function createTurn(direction) {
  if (!drawing || !binding.complete || binding.naturalWidth === 0 ||
      spread+direction < 0 || spread+direction >= spreads) return false;
  turn = { direction,progress:0,front:texture(direction,spread),back:texture(-direction,spread+direction) };
  return true;
}

function drawSheet() {
  const {progress:p,direction,front,back} = turn;
  const lift = Math.sin(Math.PI*p);
  let x = 0, z = 0;
  let lastX = art.spine, lastTop = edges[0].top;
  let lastBottom = edges[0].bottom;
  const width = art.page/strips;

  drawing.save();
  drawing.beginPath();
  for (const side of [-1,1]) {
    edges.forEach((edge,i) => drawing.lineTo(art.spine+side*width*i,edge.top));
    for (let i=strips;i>=0;i--) drawing.lineTo(art.spine+side*width*i,edges[i].bottom);
    drawing.closePath();
  }
  drawing.clip();
  const shadowX = art.spine + direction*Math.cos(Math.PI*p)*art.page*.57;
  const reach = 40 + 250*lift;
  const shadow = drawing.createLinearGradient(shadowX-reach,0,shadowX+reach,0);
  shadow.addColorStop(0,'transparent');
  shadow.addColorStop(.52,'rgba(73,51,55,'+(lift*.25)+')');
  shadow.addColorStop(1,'transparent');
  drawing.fillStyle = shadow;
  drawing.fillRect(shadowX-reach,0,2*reach,art.height);
  drawing.restore();

  // Integrate the bend along the grain. The spine stays fixed even during a drag.
  for (let i=0;i<strips;i++) {
    const u = (i+.5)/strips;
    const angle = Math.PI*p + lift*(u-.44)*1.32;
    x += width*Math.cos(angle);
    z += width*Math.sin(angle);
    const projection = 1 + z/2660;
    const endX = art.spine + direction*x*projection;
    const edge = edges[i+1];
    const endTop = 498 + (edge.top-498)*projection - z*.055;
    const endBottom = 498 + (edge.bottom-498)*projection - z*.055;
    const span = endX-lastX;
    if (Math.abs(span)>.03) {
      const sourceTop = (edges[i].top+edge.top)/2;
      const sourceHeight = (edges[i].bottom+edge.bottom)/2-sourceTop;
      const screenHeight = (lastBottom+endBottom-lastTop-endTop)/2;
      drawing.save();
      drawing.translate(lastX,lastTop);
      drawing.transform(span/width,(endTop-lastTop)/width,0,screenHeight/sourceHeight,0,0);
      // The fractional overlap closes antialiasing seams between adjacent strips.
      drawing.drawImage(Math.cos(angle)>=0 ? front : back,
        i*width,sourceTop,width,sourceHeight,0,0,width+.55,sourceHeight);
      const density = lift*(.045+.13*Math.pow(Math.abs(Math.sin(angle)),3));
      drawing.fillStyle='rgba(91,58,48,'+density+')';
      drawing.fillRect(0,0,width+.55,sourceHeight);
      drawing.restore();
    }
    lastX=endX;lastTop=endTop;lastBottom=endBottom;
  }
}
function pageCorner(side) {
  drawing.save();
  drawing.translate(art.spine+side*art.page,edges[strips].bottom-5);
  drawing.scale(side,1);
  const curl = drawing.createLinearGradient(-21,-21,0,0);
  curl.addColorStop(0,'#e7cfa7');
  curl.addColorStop(.52,'#fff0ce');
  curl.addColorStop(1,'#d4b991');
  drawing.fillStyle=curl;
  drawing.strokeStyle='#ae9879';
  drawing.lineWidth=.85;
  drawing.beginPath();
  drawing.moveTo(-34,7);
  drawing.quadraticCurveTo(-12,1,0,-26);
  drawing.quadraticCurveTo(-4,-6,-1,-2);
  drawing.quadraticCurveTo(-6,6,-34,7);
  drawing.fill();drawing.stroke();drawing.restore();
}
function paint() {
  if (!drawing || !paper.width) return;
  drawing.setTransform(paper.width/art.width,0,0,paper.height/art.height,0,0);
  drawing.clearRect(0,0,art.width,art.height);
  tintPage(-1,spread+(turn?.direction === -1 ? -1 : 0));
  tintPage(1,spread+(turn?.direction === 1 ? 1 : 0));
  if (!turn && spread < spreads-1) pageCorner(1);
  if (!turn && spread > 0) pageCorner(-1);
  if (turn) drawSheet();
}
function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1,2);
  paper.width = Math.max(1, Math.round(book.clientWidth*ratio));
  paper.height = Math.max(1, Math.round(book.clientHeight*ratio));
  paint();
}
function controls(announce=false) {
  const hadFocus = document.activeElement;
  previous.disabled = spread === 0;
  next.disabled = spread === spreads-1;
  book.dataset.spread = spread+1;
  if (announce) {
    status.textContent = (spread+1)+'번째 펼침면, 모두 '+spreads+'개';
    if (hadFocus === next && next.disabled) previous.focus({preventScroll:true});
    if (hadFocus === previous && previous.disabled) next.focus({preventScroll:true});
  }
}
function settle(commit) {
  if (!turn) return;
  if (commit) stage.dispatchEvent(new Event('leaf-turned'));
  const start = turn.progress, end = commit ? 1 : 0;
  const duration = motion.matches ? 0 : 140+Math.abs(end-start)*640;
  const began = performance.now();
  function frame(now) {
    const time = duration ? clamp((now-began)/duration,0,1) : 1;
    const eased = time*time*(3-2*time);
    turn.progress = start+(end-start)*eased;
    if (time < 1) {
      paint();
      animation = requestAnimationFrame(frame);
    } else {
      if (commit) spread += turn.direction;
      turn = null;
      animation = 0;
      paint();
      controls(commit);
    }
  }
  frame(began);
}
function flip(direction) {
  if (stage.dataset.view!=='reading' || currentPanel!==archive || performance.now()<acceptSceneInputAfter || pointer || turn ||
      spread+direction < 0 || spread+direction >= spreads) return;
  if (motion.matches || !drawing || !binding.naturalWidth) {
    stage.dispatchEvent(new Event('leaf-turned'));
    spread += direction;
    controls(true);
    paint();
  } else if (createTurn(direction)) settle(true);
}

book.addEventListener('pointerdown',event => {
  if (event.target===replay || stage.dataset.view!=='reading' || performance.now()<acceptSceneInputAfter || turn || pointer || !event.isPrimary || event.button!==0) return;
  pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,drag:false};
});
book.addEventListener('pointermove', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  const dx = event.clientX-pointer.x, dy = event.clientY-pointer.y;
  if (!pointer.drag) {
    if (Math.abs(dy)>9 && Math.abs(dy)>Math.abs(dx)) { pointer=null; return; }
    if (Math.abs(dx)<8 || Math.abs(dx)<Math.abs(dy)*1.25) return;
    const dir = dx < 0 ? 1 : -1;
    if (!createTurn(dir)) return;
    pointer.drag = true;
    book.setPointerCapture(event.pointerId);
  }
  turn.progress = clamp(-dx*turn.direction/(book.clientWidth*.68),0,.99);
  if (!motion.matches) paint();
});
function release(event,cancel=false) {
  if (!pointer || event.pointerId!==pointer.id) return;
  const dragged = pointer.drag;
  pointer = null;
  if (dragged && turn) {
    ignoreClickUntil = performance.now()+400;
    settle(!cancel && turn.progress>.12);
  }
}
window.addEventListener('pointerup',event => release(event));
window.addEventListener('pointercancel',event => release(event,true));
book.addEventListener('lostpointercapture',event => release(event,true));
previous.addEventListener('click',() => {if(performance.now()>ignoreClickUntil) flip(-1)});
next.addEventListener('click',() => {if(performance.now()>ignoreClickUntil) flip(1)});

const story = document.querySelector('#story');
const panels = Array.from(story.querySelectorAll('.scene'));
const archive = document.querySelector('#archive');
const backButton = document.querySelector('#scene-back');
const visited = [];
let currentPanel = panels[0];
let acceptSceneInputAfter = 0;
const gateImage = new Image();
gateImage.src = 'assets/azure-gate.webp';
const charterImage = new Image();
charterImage.src = 'assets/azure-scroll.webp';
const openingReady = Promise.allSettled([gateImage.decode(), charterImage.decode()]);
const ceremony = document.querySelector('#ceremony');
const signatureForm = document.querySelector('#signature-form');

function waitForMotion(element) {
  return Promise.allSettled(element.getAnimations({subtree:true}).map(animation => animation.finished));
}

function setScene(panel) {
  currentPanel = panel;
  for (const scene of panels) {
    const active = scene === panel;
    scene.inert = !active;
    scene.toggleAttribute('data-current', active);
  }
  stage.dispatchEvent(new Event('scene-change'));
}

function focusSceneControl() {
  const target = currentPanel === archive
    ? (next.disabled ? previous : next)
    : (currentPanel.querySelector('h1, h2, .forward') || backButton);
  target.focus({preventScroll:true});
}

function navigate(panel, keyboard, returning = false) {
  if (!panel || panel === currentPanel || stage.dataset.view !== 'reading' ||
      (!returning && performance.now() < acceptSceneInputAfter)) return;
  // A double tap on a fading illustration should turn only one scene.
  acceptSceneInputAfter = performance.now() + 560;
  if (returning) visited.pop();
  else visited.push(currentPanel);
  setScene(panel);
  status.textContent = panel.getAttribute('aria-label');
  if (keyboard) focusSceneControl();
}

function goBack(keyboard) {
  if (stage.dataset.view !== 'reading') return;
  if (visited.length) navigate(visited.at(-1), keyboard, true);
  else enter(true, keyboard);
}
backButton.addEventListener('click', event => {
  if (event.detail < 2) goBack(event.detail === 0);
});
stage.addEventListener('dragstart', event => {
  if (event.target !== document.querySelector('#signature-name')) event.preventDefault();
});

for (const link of story.querySelectorAll('.scene-link')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    if (event.detail > 1 || link.closest('.scene') !== currentPanel) return;
    navigate(document.getElementById(link.hash.slice(1)), event.detail === 0);
  });
}

function finishGateWait() {
  delete skip.dataset.waiting;
  if (releaseGate) {
    releaseGate();
    releaseGate = null;
  }
}
stage.addEventListener('gate-audio-ready', finishGateWait);

// Skipping motion can reveal the writing surface; only a completed signature admits the reader.
function showSignature(focus = false) {
  if (!['dark','gate','opening','unrolling'].includes(stage.dataset.view)) return;
  chapter++;
  finishGateWait();
  stage.dataset.view = 'signing';
  ceremony.hidden = false;
  signatureForm.hidden = false;
  signatureForm.inert = false;
  if (focus) document.querySelector('#signature-title').focus({preventScroll:true});
}

async function admit(event) {
  if (stage.dataset.view !== 'signing') return;
  const run = ++chapter;
  const keyboard = document.activeElement?.matches(':focus-visible');
  signatureForm.inert = true;
  stage.dataset.view = 'illuminating';
  status.textContent = '서명한 자리에서 룬이 빛납니다.';
  await manuscript.illuminate(event.detail.clientX, motion.matches);
  if (chapter !== run) return;
  stage.dataset.view = 'admitting';
  await waitForMotion(ceremony);
  if (chapter !== run) return;
  ceremony.hidden = true;
  signatureForm.hidden = true;
  stage.dataset.view = 'reading';
  backButton.hidden = false;
  story.inert = false;
  status.textContent = currentPanel.getAttribute('aria-label');
  acceptSceneInputAfter = performance.now() + 300;
  stage.dispatchEvent(new Event('reading-ready'));
  if (keyboard) focusSceneControl();
}
stage.addEventListener('charter-signed', admit);

async function enter(returnToCharter = false, keyboard = false) {
  const run = ++chapter;
  finishGateWait();
  gateRequested = false;
  pressStartedAtGate = false;
  skip.setAttribute('aria-label', '황실 인장으로 대문 열기');
  const keyboardReplay = document.activeElement === replay && replay.matches(':focus-visible');
  stage.dataset.view = 'dark';
  ceremony.hidden = true;
  signatureForm.hidden = true;
  signatureForm.inert = true;
  story.inert = true;
  backButton.hidden = true;
  visited.length = 0;
  setScene(panels[0]);
  stage.dispatchEvent(new Event('entrance-reset'));
  if (keyboardReplay) skip.focus({preventScroll:true});
  cancelAnimationFrame(animation);
  animation = 0;
  turn = null;
  pointer = null;
  spread = 0;
  ignoreClickUntil = 0;
  status.textContent = '';
  controls();
  paint();
  if (returnToCharter) {
    showSignature(keyboard);
    return;
  }
  await Promise.all([delay(motion.matches ? 0 : 480), Promise.race([openingReady,delay(3300)])]);
  if (run !== chapter) return;
  if (motion.matches) {
    showSignature(keyboardReplay);
    return;
  }
  stage.dataset.view = 'gate';
  await delay(1500);
  if (run !== chapter) return;
  if (stage.dataset.sound === 'locked' && !gateRequested) {
    skip.dataset.waiting = '';
    await new Promise(resolve => { releaseGate = resolve; });
    if (run !== chapter) return;
  }
  skip.setAttribute('aria-label', '연출을 건너뛰고 서명하기');
  stage.dataset.view = 'opening';
  await waitForMotion(document.querySelector('#entry'));
  if (run !== chapter) return;
  stage.dataset.view = 'unrolling';
  ceremony.hidden = false;
  await waitForMotion(ceremony);
  if (run === chapter) showSignature(keyboardReplay || document.activeElement === skip);
}

replay.addEventListener('click', event => {
  if (event.detail < 2 && performance.now() >= acceptSceneInputAfter) enter();
});
function atGate() {
  return stage.dataset.view === 'gate' || stage.dataset.view === 'dark';
}
// Resuming sound on pointerdown can start the animation before the matching click.
skip.addEventListener('pointerdown', () => { pressStartedAtGate = atGate(); });
skip.addEventListener('pointercancel', () => { pressStartedAtGate = false; });
skip.addEventListener('keydown', event => {
  if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) pressStartedAtGate = atGate();
});
skip.addEventListener('click', event => {
  if (pressStartedAtGate || atGate()) {
    pressStartedAtGate = false;
    gateRequested = true;
    finishGateWait();
    return;
  }
  showSignature(event.detail === 0);
});
document.addEventListener('keydown', event => {
  if (stage.dataset.view !== 'reading') {
    if (event.key === 'Escape') showSignature(true);
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    goBack(true);
    return;
  }
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  event.preventDefault();
  if (currentPanel === archive && (direction > 0 || spread > 0)) {
    flip(direction);
  } else if (direction < 0) {
    goBack(true);
  } else {
    navigate(panels[panels.indexOf(currentPanel) + 1], true);
  }
});
motion.addEventListener('change', () => {
  if (motion.matches) showSignature(document.activeElement === skip);
});
new ResizeObserver(resize).observe(book);
binding.addEventListener('load',resize);
enter();
