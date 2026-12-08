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
let turn = null;
let pointer = null;
let animation = 0;
let ignoreClickUntil = 0;

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// Measurements on the top sheet in the 1491 × 1055 binding illustration.
// Each sample goes outward from the sewn spine to the fore-edge.
const art = { width:1491, height:1055, spine:745, page:642 };
const profile = [
  [0,92,866],[.04,73,854],[.1,60,846],[.2,48,838],
  [.32,45,838],[.5,55,844],[.7,68,850],[.86,73,850],
  [.982,73,847],[1,80,840]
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

// The four tiny moon seals sit in the lower margin beside the binding lines.
function seal(ctx,x,y,page) {
  const radius = 7;
  ctx.save();
  ctx.translate(x,y);
  ctx.strokeStyle = '#84788c';
  ctx.fillStyle = '#817f90';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0,0,radius,0,Math.PI*2);
  ctx.stroke();
  if (page > 0) {
    ctx.beginPath();
    ctx.arc(0,0,radius-.9,-Math.PI/2,Math.PI/2);
    ctx.bezierCurveTo(10-5.8*page,4.7,10-5.8*page,-4.7,0,-radius+.9);
    ctx.closePath();
    ctx.fill();
  }
  for (const side of [-1,1]) {
    ctx.beginPath();
    ctx.moveTo(side*13,0);
    ctx.lineTo(side*21,0);
    ctx.stroke();
  }
  ctx.restore();
}
function drawSeal(side,index) {
  seal(drawing,art.spine+side*art.page*.54,797,index);
}
function texture(side,index) {
  const canvas = document.createElement('canvas');
  canvas.width = art.page;
  canvas.height = art.height;
  const ctx = canvas.getContext('2d');
  if (side < 0) { ctx.translate(art.page,0); ctx.scale(-1,1); }
  const x = side < 0 ? art.spine-art.page : art.spine;
  ctx.drawImage(binding,x,0,art.page,art.height,0,0,art.page,art.height);
  seal(ctx,art.page*(side < 0 ? .46 : .54),797,index);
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
  drawing.fillRect(shadowX-reach,32,2*reach,850);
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
    const endTop = 475 + (edge.top-475)*projection - z*.055;
    const endBottom = 475 + (edge.bottom-475)*projection - z*.055;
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
  drawing.translate(art.spine+side*art.page,840);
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
  drawSeal(-1,spread+(turn?.direction === -1 ? -1 : 0));
  drawSeal(1,spread+(turn?.direction === 1 ? 1 : 0));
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
    book.dispatchEvent(new CustomEvent('folio-turn',{bubbles:true,detail:{spread}}));
    status.textContent = (spread+1)+'번째 펼침면, 모두 '+spreads+'개';
    if (hadFocus === next && next.disabled) previous.focus({preventScroll:true});
    if (hadFocus === previous && previous.disabled) next.focus({preventScroll:true});
  }
}
function settle(commit) {
  if (!turn) return;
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
  if (stage.dataset.view!=='reading' || pointer || turn ||
      spread+direction < 0 || spread+direction >= spreads) return;
  if (motion.matches || !drawing || !binding.naturalWidth) {
    spread += direction;
    controls(true);
    paint();
  } else if (createTurn(direction)) settle(true);
}

book.addEventListener('pointerdown',event => {
  if (stage.dataset.view!=='reading' || turn || pointer || !event.isPrimary || event.button!==0) return;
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
const archive = document.querySelector('#archive');
const panels = Array.from(story.querySelectorAll('.scene'));
const threadLinks = Array.from(story.querySelectorAll('.thread-link'));
const gateImage = new Image();
gateImage.src='assets/threshold.webp';
const openingReady = Promise.allSettled([gateImage.decode(),document.querySelector('#skyline').decode()]);

function finishEntrance(restoreFocus=false) {
  chapter++;
  stage.dataset.view='reading';
  story.inert=false;
  document.documentElement.classList.remove('gated');
  if(restoreFocus) threadLinks[0].focus({preventScroll:true});
}
async function enter() {
  const run=++chapter;
  const keyboardReplay=document.activeElement===replay && replay.matches(':focus-visible');
  stage.dataset.view='dark';
  document.documentElement.classList.add('gated');
  story.inert=true;
  window.scrollTo({top:0,behavior:'instant'});
  if(keyboardReplay) skip.focus({preventScroll:true});
  cancelAnimationFrame(animation);
  animation=0;turn=null;pointer=null;spread=0;
  status.textContent='';controls();paint();
  await Promise.all([delay(motion.matches?80:340),Promise.race([openingReady,delay(3300)])]);
  if(run!==chapter) return;
  if(motion.matches){finishEntrance(keyboardReplay);return}
  stage.dataset.view='gate';
  await delay(900);
  if(run!==chapter) return;
  stage.dataset.view='opening';
  stage.dispatchEvent(new Event('threshold-open'));
  await delay(1400);
  if(run===chapter) finishEntrance(keyboardReplay || document.activeElement===skip);
}

for (const link of threadLinks) {
  link.addEventListener('click',event=>{
    const target=document.querySelector(link.hash);
    if(!target) return;
    event.preventDefault();
    const fromKeyboard=event.detail===0;
    if(fromKeyboard){
      const focusTarget=target.querySelector('.thread-link,.page-edge:not(:disabled)');
      focusTarget?.focus({preventScroll:true});
    }
    const bounds=target.getBoundingClientRect();
    const top=window.scrollY + bounds.top + bounds.height*.069;
    window.scrollTo({top,behavior:motion.matches?'instant':'smooth'});
  });
}
replay.addEventListener('click',enter);
skip.addEventListener('click',event=>finishEntrance(event.detail===0));
document.addEventListener('keydown',event=>{
  if(stage.dataset.view!=='reading'){
    if(event.key==='Escape') finishEntrance(true);
    return;
  }
  if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if(event.key!=='ArrowRight' && event.key!=='ArrowLeft') return;
  const bounds=book.getBoundingClientRect();
  if(bounds.bottom<0 || bounds.top>innerHeight || (!book.contains(document.activeElement) &&
     (bounds.top+bounds.bottom)/2>innerHeight*.90)) return;
  event.preventDefault();
  flip(event.key==='ArrowRight' ? 1 : -1);
});
motion.addEventListener('change',()=>{
  if(motion.matches && stage.dataset.view!=='reading') finishEntrance();
  positionScenes();
});

let scrollFrame=0;
function positionScenes() {
  scrollFrame=0;
  const h=document.documentElement.clientHeight;
  for(const scene of panels){
    const bounds=scene.getBoundingClientRect();
    if(bounds.bottom < -h*.1 || bounds.top >h*1.1) continue;
    const offset=clamp((h*.5-bounds.top-bounds.height*.5)/h,-1,1);
    scene.style.setProperty('--pan',motion.matches?'0px':(offset*h*.065).toFixed(1)+'px');
    if(scene===archive) scene.style.setProperty('--drift',motion.matches?'0px':(-offset*h*.04).toFixed(1)+'px');
  }
}
function schedulePosition(){
  if(!scrollFrame) scrollFrame=requestAnimationFrame(positionScenes);
}
window.addEventListener('scroll',schedulePosition,{passive:true});
window.addEventListener('resize',schedulePosition);
new ResizeObserver(resize).observe(book);
binding.addEventListener('load',resize);
if('scrollRestoration' in history) history.scrollRestoration='manual';
controls();resize();positionScenes();enter();
