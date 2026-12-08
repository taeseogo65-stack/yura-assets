'use strict';

const $ = id => document.getElementById(id);
const cinematic = $('cinematic'), experience = $('experience');
const welcome = $('welcome'), archive = $('archive'), reading = $('reading');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const signatureCanvas = $('ink'), signatureContext = signatureCanvas.getContext('2d');
let introRun = 0, drawing = false, drawnDistance = 0, lastPoint = null;
let handwriting = false, currentChapter = 0, dustFrame = null;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function preload(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = src;
    if (img.complete) resolve();
  });
}
const criticalImages = Promise.all(['gate', 'book', 'book-alt', 'crest'].map(name => preload(`assets/${name}.webp`)));
function showExperience() {
  experience.hidden = false;
  $('skip-intro').hidden = true;
  startDust();
}
function finishIntro() {
  introRun++;
  showExperience();
  cinematic.hidden = true;
  document.body.classList.remove('is-intro');
  $('welcome-title').focus({preventScroll:true});
}
async function playIntro() {
  const run = ++introRun;
  stopDust();
  $('contents').close();
  archive.hidden = true;
  welcome.hidden = false;
  experience.hidden = true;
  cinematic.hidden = false;
  cinematic.dataset.phase = 'black';
  $('skip-intro').hidden = false;
  document.body.classList.add('is-intro');
  clearSignature();
  window.scrollTo({top:0,behavior:'instant'});
  if (motion.matches) { finishIntro(); return; }
  const started = performance.now();
  await Promise.race([criticalImages, delay(3500)]);
  if (run !== introRun) return;
  await delay(Math.max(0, 650 - (performance.now() - started)));
  if (run !== introRun) return;
  cinematic.dataset.phase = 'gather';
  await delay(550);
  if (run !== introRun) return;
  cinematic.dataset.phase = 'open';
  await delay(700);
  if (run !== introRun) return;
  cinematic.dataset.phase = 'pass';
  showExperience();
  await delay(600);
  if (run !== introRun) return;
  cinematic.dataset.phase = 'gone';
  document.body.classList.remove('is-intro');
  await delay(750);
  if (run !== introRun) return;
  cinematic.hidden = true;
  $('welcome-title').focus({preventScroll:true});
}
$('skip-intro').addEventListener('click', finishIntro);
$('replay').addEventListener('click', playIntro);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('is-intro')) finishIntro();
});
motion.addEventListener('change', () => {
  if (motion.matches && !cinematic.hidden) finishIntro();
  if (motion.matches) stopDust(); else if (!experience.hidden) startDust();
});

function updateSignature() {
  const signed = handwriting ? drawnDistance > 12 : $('name').value.trim().length > 0;
  $('enter').disabled = !signed;
  $('ink-hint').hidden = !handwriting || drawnDistance > 0;
  welcome.classList.toggle('is-signed', signed);
  const status = signed ? '서명이 남겨졌습니다.' : '이름을 기다립니다.';
  if ($('signature-status').textContent !== status) $('signature-status').textContent = status;
}
function clearSignature() {
  drawing = false; drawnDistance = 0; lastPoint = null;
  signatureContext.clearRect(0,0,signatureCanvas.width,signatureCanvas.height);
  $('name').value = '';
  updateSignature();
}
$('name').addEventListener('input', updateSignature);
$('clear').addEventListener('click', clearSignature);
$('mode').addEventListener('click', () => {
  handwriting = !handwriting;
  signatureCanvas.hidden = !handwriting;
  $('name').hidden = handwriting;
  $('mode').textContent = handwriting ? '글자로 쓰기' : '손으로 쓰기';
  updateSignature();
  if (!handwriting) $('name').focus({preventScroll:true});
});
function inkPoint(event) {
  const rect = signatureCanvas.getBoundingClientRect();
  return [(event.clientX-rect.left)*signatureCanvas.width/rect.width,(event.clientY-rect.top)*signatureCanvas.height/rect.height];
}
signatureCanvas.addEventListener('pointerdown', event => {
  if (drawing || event.button !== 0) return;
  drawing = true;
  signatureCanvas.setPointerCapture(event.pointerId);
  lastPoint = inkPoint(event);
});
signatureCanvas.addEventListener('pointermove', event => {
  if (!drawing || !signatureCanvas.hasPointerCapture(event.pointerId)) return;
  const point = inkPoint(event);
  signatureContext.strokeStyle = '#324b59';
  signatureContext.lineWidth = 4.5;
  signatureContext.lineCap = 'round';
  signatureContext.lineJoin = 'round';
  signatureContext.beginPath();
  signatureContext.moveTo(...lastPoint);
  signatureContext.lineTo(...point);
  signatureContext.stroke();
  drawnDistance += Math.hypot(point[0]-lastPoint[0],point[1]-lastPoint[1]);
  lastPoint = point;
  updateSignature();
});
for (const event of ['pointerup','pointercancel','lostpointercapture']) signatureCanvas.addEventListener(event, () => { drawing = false; });

// Balance sentences across the two printed pages while retaining every paragraph.
function splitPages(paragraphs) {
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ko',{granularity:'sentence'}) : null;
  const pieces = paragraphs.flatMap((text,paragraph) => {
    const parts = segmenter ? [...segmenter.segment(text)].map(p=>p.segment) : (text.match(/[^.!?]+(?:[.!?]+|$)/g) || [text]);
    return parts.map(text=>({paragraph,text}));
  });
  const target = paragraphs.join('').length * .42;
  let sum=0, cut=1, best=Infinity;
  for (let i=0;i<pieces.length-1;i++) {
    sum += pieces[i].text.length;
    const distance = Math.abs(sum-target);
    if (distance<best) { best=distance; cut=i+1; }
  }
  return [pieces.slice(0,cut),pieces.slice(cut)];
}
function renderParagraphs(target,pieces) {
  target.replaceChildren();
  let paragraph=-1, node=null;
  for (const piece of pieces) {
    if (piece.paragraph!==paragraph) {
      node=document.createElement('p');
      target.append(node); paragraph=piece.paragraph;
    }
    node.textContent += piece.text;
  }
}
function chapter(index,{scroll=false}={}) {
  currentChapter=Math.max(0,Math.min(index,chapters.length-1));
  const [label,title,...paragraphs]=chapters[currentChapter];
  $('chapter-label').textContent=label;
  $('chapter-title').textContent=title;
  const [left,right]=splitPages(paragraphs);
  renderParagraphs($('left-text'),left);
  renderParagraphs($('right-text'),right);
  $('previous').disabled=currentChapter===0;
  $('next').disabled=currentChapter===chapters.length-1;
  $('page-count').textContent=`${currentChapter+1} / ${chapters.length}`;
  [...$('chapter-list').querySelectorAll('button')].forEach((button,i)=>button.setAttribute('aria-current',String(i===currentChapter)));
  for (const page of reading.querySelectorAll('.spread-left,.spread-right')) {
    page.classList.remove('page-fade');
    requestAnimationFrame(()=>page.classList.add('page-fade'));
  }
  if (scroll) {
    reading.focus({preventScroll:true});
    reading.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
  }
}
chapters.forEach(([label],index)=>{
  const li=document.createElement('li'), button=document.createElement('button');
  button.type='button'; button.textContent=label;
  button.addEventListener('click',()=>{ $('contents').close(); chapter(index,{scroll:true}); });
  li.append(button); $('chapter-list').append(li);
});
$('enter').addEventListener('click',()=>{
  if ($('enter').disabled) return;
  welcome.hidden=true; archive.hidden=false;
  chapter(0); clearSignature();
  reading.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
});
$('previous').addEventListener('click',()=>chapter(currentChapter-1,{scroll:true}));
$('next').addEventListener('click',()=>chapter(currentChapter+1,{scroll:true}));
$('contents-toggle').addEventListener('click',()=>$('contents').showModal());
$('contents-close').addEventListener('click',()=>$('contents').close());
$('contents').addEventListener('click',event=>{
  if(event.target!==$('contents'))return;
  const rect=$('contents').getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)$('contents').close();
});

const dust=$('dust'), dustContext=dust.getContext('2d');
let dustWidth=0,dustHeight=0,particles=[];
function resizeDust() {
  dustWidth=innerWidth; dustHeight=innerHeight;
  const ratio=Math.min(devicePixelRatio||1,1.5);
  dust.width=Math.round(dustWidth*ratio);dust.height=Math.round(dustHeight*ratio);
  dustContext.setTransform(ratio,0,0,ratio,0,0);
  particles=Array.from({length:dustWidth<760?22:42},()=>({x:Math.random()*dustWidth,y:Math.random()*dustHeight,r:.5+Math.random()*1.1,speed:.07+Math.random()*.19,alpha:.08+Math.random()*.22,drift:Math.random()*.3-.15}));
}
function drawDust() {
  dustContext.clearRect(0,0,dustWidth,dustHeight);
  for(const p of particles){
    p.y-=p.speed;p.x+=p.drift;
    if(p.y<0){p.y=dustHeight;p.x=Math.random()*dustWidth;}
    dustContext.beginPath();dustContext.arc(p.x,p.y,p.r,0,Math.PI*2);
    dustContext.fillStyle=`rgba(188,219,228,${p.alpha})`;dustContext.fill();
  }
  dustFrame=requestAnimationFrame(drawDust);
}
function startDust(){if(dustFrame!==null||motion.matches||document.hidden)return;resizeDust();dustFrame=requestAnimationFrame(drawDust);}
function stopDust(){if(dustFrame!==null)cancelAnimationFrame(dustFrame);dustFrame=null;}
window.addEventListener('resize',()=>{if(!experience.hidden)resizeDust();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDust();else if(!experience.hidden)startDust();});

chapter(0);
playIntro();
