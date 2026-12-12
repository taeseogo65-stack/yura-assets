'use strict';

const stage = document.querySelector('#stage');
const book = document.querySelector('#book');
const binding = document.querySelector('#binding');
const paper = document.querySelector('#paper');
const previous = document.querySelector('.previous');
const next = document.querySelector('.next');
const replay = document.querySelector('#replay');
const skip = document.querySelector('#skip');
const announcement = document.querySelector('#announcement');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const drawing = paper.getContext('2d');
const spreads = 4;
let spread = 0;
let destination = 0;
const writing = document.querySelector('#write');
const undo = document.querySelector('#erase');
const marks = document.querySelector('#page-marks');
const navigation = document.querySelector('.home-places');
const links = Array.from(navigation.querySelectorAll('a'));
let chapter = 0;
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

// Ink lives only in this tab. Store points in page coordinates, with the spine
// at zero, so the same drawing follows both faces of a bent leaf on resize.
const pages = Array.from({length:spreads},()=>[]);
let writingOn=false;
function onPaper(event) {
  const box=book.getBoundingClientRect();
  const x=(event.clientX-box.left)*art.width/box.width-art.spine;
  const y=(event.clientY-box.top)*art.height/box.height;
  if (Math.abs(x)>art.page-7 || Math.abs(x)<9) return;
  const edge=sheetEdges(Math.abs(x)/art.page);
  if(y<edge.top+7 || y>edge.bottom-7) return;
  return {x:Math.abs(x),y,side:Math.sign(x)};
}
const filigree = new Path2D('M-125 0H-24Q-4 -2 0 -26V-124 M-76 -6H-37Q-13 -6 -6 -34V-76 M-16 -16Q-22 -53 -49 -40Q-58 -34 -49 -28Q-41 -23 -36 -33 M-16 -16Q-53 -22 -40 -49Q-34 -58 -28 -49Q-23 -41 -33 -36 M-5 -5L-52 -52 M-53 -53Q-62 -54 -65 -65Q-54 -62 -53 -53Z');
const gleam = new Path2D('M0 -13Q2 -2 11 0Q2 2 0 13Q-2 2 -11 0Q-2 -2 0 -13Z');
function decorate(ctx,index,side) {
  ctx.save();
  ctx.strokeStyle='#99703c9e';ctx.fillStyle='#a17744ad';ctx.lineWidth=1.7;
  for(const end of [-1,1]) {
    ctx.save();ctx.translate(art.page-34, end>0?854:101);ctx.scale(1,end);
    ctx.stroke(filigree);ctx.translate(-84,0);ctx.scale(.6,.6);ctx.fill(gleam);
    ctx.restore();
  }
  ctx.save();ctx.translate(332,839);
  for(let i=0;i<=index;i++){
    ctx.save();ctx.translate((i-index/2)*23,0);ctx.scale(.69,.69);ctx.fill(gleam);ctx.restore();
  }
  ctx.restore();
  ctx.lineWidth=4.8;ctx.strokeStyle='#162b54';ctx.lineCap=ctx.lineJoin='round';
  ctx.beginPath();
  for(const line of pages[index]){
    if(line.side!==side)continue;
    line.points.forEach(({x,y,lift},i)=>{
      if(!i||lift)ctx.moveTo(x,y);
      ctx.lineTo(x,y);
    });
  }
  ctx.stroke();ctx.restore();
}
function setWriting(value) {
  if(pointer)return;
  writingOn=value;
  book.classList.toggle('writing',value);
  writing.setAttribute('aria-pressed',String(value));
  writing.querySelector('span').textContent=value?'쓰기 완료':'깃펜';
  book.setAttribute('aria-label',value?'깃펜으로 종이에 쓰기':'빈 양피지 책, 좌우로 넘기기');
}
writing.addEventListener('click',()=>setWriting(!writingOn));
undo.addEventListener('click',()=>{
  if (pointer||turn||!writingOn)return;
  pages[spread].pop();
  undo.disabled=!pages[spread].length;
  paint();
});
for(let i=0;i<spreads;i++){
  const mark=document.createElement('button');
  mark.type='button';
  mark.title=(i+1)+'번째 펼침면';
  mark.setAttribute('aria-label',mark.title);
  mark.addEventListener('click',()=>jump(i));
  marks.append(mark);
}

const vellum = ['transparent','rgba(210,160,94,.055)','rgba(252,245,221,.15)','rgba(206,152,109,.074)'];
function tintPage(side,index) {

  drawing.save();
  drawing.beginPath();
  edges.forEach((edge,i)=>drawing.lineTo(art.spine+side*art.page*i/strips,edge.top));
  for(let i=strips;i>=0;i--) drawing.lineTo(art.spine+side*art.page*i/strips,edges[i].bottom);
  drawing.closePath();
  drawing.fillStyle=vellum[index];
  drawing.fill();
  drawing.clip();
  drawing.translate(art.spine,0);
  drawing.scale(side,1);
  decorate(drawing,index,side);
  drawing.restore();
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
  ctx.setTransform(1,0,0,1,0,0);
  decorate(ctx,index,side);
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
  for (const [i,mark] of [...marks.children].entries()) {
    if (spread === i) mark.setAttribute('aria-current','page');
    else mark.removeAttribute('aria-current');
  }
  undo.disabled = !pages[spread].length;
  if (announce) {
    announcement.textContent = (spread+1)+'번째 펼침면, 모두 '+spreads+'개';
    if (hadFocus === next && next.disabled) previous.focus({preventScroll:true});
    if (hadFocus === previous && previous.disabled) next.focus({preventScroll:true});
  }
}
function settle(commit) {
  if (!turn) return;
  if (commit) stage.dispatchEvent(new Event('leaf-turned'));
  const start = turn.progress, end = commit ? 1 : 0;
  const duration = motion.matches ? 0 : Math.abs(destination-spread)>1 ? 350 : 145+Math.abs(end-start)*640;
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
      if (commit && destination!==spread) travel();
    }
  }
  frame(began);
}
function flip(direction) {
  if (!turn && !pointer && performance.now() >= acceptSceneInputAfter) jump(spread+direction);
}
function jump(index) {
  if (index<0 || index>=spreads || pointer || turn || currentPanel!==archive || stage.dataset.view!=='reading') return;
  destination = index;
  travel();
}
function travel() {
  const direction = Math.sign(destination-spread);
  if (!direction) return;
  if (stage.dataset.view!=='reading' || currentPanel!==archive || pointer || turn ||
      spread+direction < 0 || spread+direction >= spreads) return;
  if (motion.matches || !drawing || !binding.naturalWidth) {
    stage.dispatchEvent(new Event('leaf-turned'));
    spread = destination;
    controls(true);
    paint();
  } else if (createTurn(direction)) settle(true);
}

book.addEventListener('pointerdown',event => {
  if (event.target===replay || stage.dataset.view!=='reading' || performance.now()<acceptSceneInputAfter || turn || pointer || !event.isPrimary || event.button!==0) return;
  if (writingOn) {
    const p = onPaper(event);
    if (!p || !drawing || !binding.naturalWidth) return;
    pointer = {id:event.pointerId,inking:true,side:p.side};
    book.setPointerCapture(event.pointerId);
    pages[spread].push({side:p.side,points:[p]});
    undo.disabled = false;
    paint();
    return;
  }
  pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,drag:false};
});
book.addEventListener('pointermove', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  if (pointer.inking) {
    const p=onPaper(event), line=pages[spread].at(-1);
    if (!p || p.side!==pointer.side) { pointer.outside=true; return; }
    const last=line.points.at(-1);
    if (Math.hypot(p.x-last.x,p.y-last.y)<1.2) return;
    p.lift=pointer.outside;
    pointer.outside=false;
    line.points.push(p);
    stage.dispatchEvent(new Event('quill-moved'));
    paint();
    return;
  }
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
  if (pointer.inking && cancel) {
    pages[spread].pop();
    undo.disabled=!pages[spread].length;
    paint();
  }
  const dragged = pointer.drag;
  pointer = null;
  if (dragged && turn) {
    ignoreClickUntil = performance.now()+400;
    const commit = !cancel && turn.progress>.12;
    destination=spread+(commit ? turn.direction : 0);
    settle(commit);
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
gateImage.fetchPriority = 'low';
gateImage.src = matchMedia('(max-aspect-ratio:4/5)').matches ? 'assets/lily-gate-tall.webp' : 'assets/lily-gate.webp';
const charterImage = new Image();
charterImage.src = 'assets/azure-scroll.webp';
const openingReady = Promise.allSettled([gateImage.decode(), charterImage.decode()]);
const ceremony = document.querySelector('#ceremony');
const signatureForm = document.querySelector('#signature-form');

function waitForMotion(element) {
  return Promise.allSettled(element.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(animation => animation.finished));
}

function setScene(panel) {
  if (currentPanel === archive && panel !== archive) {
    if (pointer) release({pointerId:pointer.id},true);
    cancelAnimationFrame(animation);
    turn=pointer=null;
    destination=spread;
    setWriting(false);
    paint();
    controls();
  }
  currentPanel = panel;
  navigation.hidden = panel===archive;
  for (const link of links) {
    if (link.hash==='#'+panel.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  for (const scene of panels) {
    const active = scene === panel;
    scene.inert = !active;
    scene.toggleAttribute('data-current', active);
  }
  stage.dispatchEvent(new Event('scene-change'));
}

function focusSceneControl() {
  const target = currentPanel === archive
    ? (writingOn ? writing : next.disabled ? previous : next)
    : (currentPanel.querySelector('h2') || navigation.querySelector('[aria-current]') || backButton);
  target.focus({preventScroll:true});
}

function navigate(panel, keyboard, returning = false) {
  if (!panel || panel === currentPanel || stage.dataset.view !== 'reading' ||
      (!returning && performance.now() < acceptSceneInputAfter)) return;
  // A double tap on a fading illustration should turn only one scene.
  acceptSceneInputAfter = performance.now() + 560;
  if (returning) visited.pop();
  else if (currentPanel === panels[0] || panel === archive) visited.push(currentPanel);
  setScene(panel);
  announcement.textContent = panel.getAttribute('aria-label');
  if (keyboard) focusSceneControl();
}

function goBack(keyboard) {
  if (stage.dataset.view !== 'reading') return;
  if (visited.length) navigate(visited.at(-1), keyboard, true);
  else prologue(0, keyboard);
}
backButton.addEventListener('click', event => {
  if (event.detail < 2) goBack(event.detail === 0);
});
stage.addEventListener('dragstart', event => {
  if (event.target !== document.querySelector('#signature-name')) event.preventDefault();
});

for (const link of links) {
  link.addEventListener('click', event => {
    event.preventDefault();
    if (event.detail > 1 || navigation.hidden) return;
    if (link.hash==='#'+currentPanel.id) {goBack(event.detail===0);return;}
    navigate(document.getElementById(link.hash.slice(1)), event.detail === 0);
  });
}

// Skipping motion can reveal the writing surface; only a completed signature admits the reader.
function showSignature(focus = false) {
  if (!['dark','gate','opening','unrolling'].includes(stage.dataset.view)) return;
  chapter++;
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
  announcement.textContent = '서명한 자리에서 룬이 빛납니다.';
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
  announcement.textContent = currentPanel.getAttribute('aria-label');
  acceptSceneInputAfter = performance.now() + 300;
  stage.dispatchEvent(new Event('reading-ready'));
  if (keyboard) focusSceneControl();
}
stage.addEventListener('charter-signed', admit);

// Art, dialogue and thumbnail selection are one position in the prologue.
const fullArt = document.querySelector('#full-art');
const stills = [...document.querySelectorAll('#stills button')];
const plates = [...fullArt.querySelectorAll('img')];
const passages = [...document.querySelectorAll('#passages article')];
const forwardCut = document.querySelector('#continue');
const prevCut = document.querySelector('#prev-cut');
const viewer = document.querySelector('#viewer');
const actions = ['소환식 보러 가기','레인의 차례','레인의 손을 잡는다'];
let cut = 0;
let swipe = null;
let lastSwipe = -Infinity;

function changeCut(index,keyboard=false) {
  if (stage.dataset.view!=='prologue'||index<0||index>=plates.length) return;
  cut = index;
  plates.forEach((plate,i) => {
    plate.toggleAttribute('data-visible', i===cut);
    plate.setAttribute('aria-hidden', String(i!==cut));
    passages[i].hidden = i!==cut;
    if (i===cut) stills[i].setAttribute('aria-current','step');
    else stills[i].removeAttribute('aria-current');
  });
  prevCut.hidden = !cut;
  forwardCut.querySelector('span').textContent = actions[cut];
  fullArt.setAttribute('aria-label',plates[cut].alt+' 삽화 크게 보기');
  if (viewer.open) showPlate();
  document.querySelector('#reader').scrollTop = 0;
  if (keyboard && !viewer.open) passages[cut].querySelector('h1,h2').focus({preventScroll:true});
}
function showPlate() {
  const img = viewer.querySelector('img');
  img.src = plates[cut].src;
  img.alt = plates[cut].alt;
  if (!viewer.open) viewer.showModal();
}
stills.forEach((button,i)=>button.addEventListener('click',()=>changeCut(i)));
fullArt.addEventListener('click',e=>{
  if (!e.detail || performance.now()-lastSwipe>350) showPlate();
});
viewer.addEventListener('click',e=>{
  if (!e.detail || performance.now()-lastSwipe>350) viewer.close();
});
for (const surface of [fullArt,viewer]) {
  surface.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || e.target.closest('#viewer button')) return;
    swipe = {id:e.pointerId,x:e.clientX,y:e.clientY};
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointercancel',()=>{swipe=null});
  surface.addEventListener('pointerup',e=>{
    if (swipe?.id!==e.pointerId) return;
    const dx=e.clientX-swipe.x, dy=e.clientY-swipe.y;
    swipe=null;
    if (Math.abs(dx)<36 || Math.abs(dx)<Math.abs(dy)*1.4) return;
    lastSwipe=performance.now();
    changeCut(cut-Math.sign(dx));
  });
}
prevCut.addEventListener('click',e=>changeCut(cut-1,e.detail===0));
forwardCut.addEventListener('click',e=>{
  if (e.detail>1 || stage.dataset.view!=='prologue') return;
  if (cut===plates.length-1) enter(e.detail===0);
  else changeCut(cut+1,e.detail===0);
});
function prologue(index,keyboard) {
  ++chapter;
  story.inert=true;
  backButton.hidden=true;
  ceremony.hidden=true;
  signatureForm.hidden=true;
  signatureForm.inert=true;
  stage.dataset.view='prologue';
  visited.length=0;
  setScene(panels[0]);
  stage.dispatchEvent(new Event('entrance-reset'));
  announcement.textContent='';
  spread=destination=0;
  ignoreClickUntil=0;
  controls();
  paint();
  changeCut(index,keyboard);
}
document.querySelector('#return-prologue').addEventListener('click',e=>prologue(2,e.detail===0));
replay.addEventListener('click', e=>{
  if (e.detail<2 && performance.now()>=acceptSceneInputAfter) prologue(0,e.detail===0);
});
async function enter(keyboard=false) {
  const run=++chapter;
  stage.dataset.view='gate';
  if (keyboard) skip.focus({preventScroll:true});
  if (motion.matches) {showSignature(keyboard);return;}
  await Promise.all([delay(850),Promise.race([openingReady,delay(3000)])]);
  if (run!==chapter) return;
  stage.dataset.view='opening';
  await waitForMotion(document.querySelector('#entry'));
  if (run!==chapter) return;
  stage.dataset.view='unrolling';
  ceremony.hidden=false;
  await waitForMotion(ceremony);
  if (run===chapter) showSignature(keyboard || document.activeElement===skip);
}
skip.addEventListener('click',e=>showSignature(e.detail===0));
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
  if (stage.dataset.view==='prologue') {
    if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
      event.preventDefault();
      changeCut(cut+(event.key==='ArrowRight'?1:-1),true);
    } else if (event.key==='Escape' && !viewer.open && cut) changeCut(cut-1,true);
    return;
  }
  if (stage.dataset.view!=='reading') {
    if (event.key==='Escape') {
      if (stage.dataset.view==='signing') prologue(2,true);
      else showSignature(true);
    }
    return;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    if (writingOn) {setWriting(false);writing.focus({preventScroll:true});return;}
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
prologue(0,false);
