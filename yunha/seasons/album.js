'use strict';
const scenes = [
  ['manuscript', '불 켜진 302호', '한 장만 더 쓰고요.\n…그때까지 옆에 계실래요?', '눈 내리는 밤, 원고를 쓰다 뒤돌아보는 강윤하', '69% 30%'],
  ['cocoa', '코코아 한 모금', '…어디요. 여기 묻었다고요?\n웃지만 말고 좀 알려 줘요.', '눈 덮인 창가에서 빨간 머그잔을 든 윤하', '50% 39%'],
  ['doorstep', '하루 늦은 산타', '크리스마스 지난 거 알아요.\n그래서, 안 받으실 거예요?', '선물 상자가 놓인 현관문을 여는 빨간 산타 차림의 윤하', '51% 24%'],
  ['midnight', '자정의 창가', '저기, 불 하나만 켜진 집 보여요?\n우리 집도 밖에서 보면 저럴까요.', '도시의 야경과 눈발을 등진 검은 산타 차림의 윤하', '52% 23%'],
  ['sunhat', '파란 리본', '바람 좀 그치면 찍어요.\n…벌써 찍었어요?', '파란 리본이 달린 밀짚모자를 잡고 웃는 윤하', '55% 28%'],
  ['volley', '모래 위의 승부', '한 판만 더 하죠.\n제가 이길 때까지.', '머리를 높게 묶고 비치발리볼 공을 옆구리에 낀 윤하', '36% 27%'],
  ['watermelon', '수박 한 조각', '이거 마지막 조각인데.\n…딱 한 입만이에요.', '분홍 튜브에 기대어 수박을 먹는 윤하', '53% 30%'],
  ['waves', '파도가 지나간 자리', '제가 언제 밀었다고 그래요.\n파도가 그랬지.', '파도가 부서지는 바위 앞에서 젖은 머리를 쓸어 넘기는 윤하', '54% 26%'],
  ['sunset', '마지막 페이지', '아까부터 같은 쪽을 읽고 있어요.\n덮으면 가자고 할까 봐.', '석양이 비치는 해변 의자에서 책을 펼쳐 든 윤하', '80% 26%']
];
const $ = selector => document.querySelector(selector);
const all = $('#all'), viewer = $('#viewer'), manual = $('#manual');
const frame = $('#frame'), big = $('#big'), viewport = $('.viewport');
const pad = n => String(n).padStart(2, '0');
const section = n => n < 4 ? 'winter' : 'summer';
const file = n => scenes[n][0]+'.webp';
let index = -1, zoomed = false, alertTimer;
function fromURL() {
  const key = location.hash.slice(1);
  if (key === 'summer') return 4;
  return Math.max(0, scenes.findIndex(s => s[0] === key));
}
function thumbnail(n, detail) {
  const [id, title, , , focus] = scenes[n];
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.n = n;
  button.setAttribute('aria-label', (n+1)+'번째 장면, '+title);
  button.title = title;
  const image = document.createElement('img');
  image.alt = '';
  image.src = file(n);
  image.draggable = false;
  image.style.setProperty('--focus',focus);
  image.decoding = 'async';
  button.append(image);
  if (detail) {
    const label = document.createElement('span');
    label.textContent = pad(n+1)+'　'+title;
    button.append(label);
  }
  button.addEventListener('click', () => {
    if (detail) all.close();
    show(n);
    if (detail) frame.focus({preventScroll:true});
  });
  return button;
}
function setZoom(on) {
  zoomed = on;
  viewer.classList.toggle('magnified', on);
  $('#magnify').setAttribute('aria-pressed', String(on));
  $('#magnify').setAttribute('aria-label', on ? '축소' : '확대');
  $('#magnify use').setAttribute('href', on ? '#shrink' : '#zoom');
  viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth)/2;
  viewport.scrollTop = on ? (viewport.scrollHeight - viewport.clientHeight)*.25 : 0;
}
function fillViewer() {
  big.src = file(index);
  big.alt = scenes[index][3];
  $('#viewtitle').textContent = scenes[index][1];
  $('#count').textContent = pad(index+1)+' / 09';
  setZoom(false);
}
function show(n, write = true) {
  const last = index;
  index = (n+scenes.length)%scenes.length;
  const [id,title,quote,alt] = scenes[index];
  const season = section(index);
  document.body.dataset.season = season;
  if (last < 0 || section(last) !== season) {
    const strip = $('#strip');
    strip.replaceChildren();
    scenes.forEach((_,i) => {
      if (section(i) === season) strip.append(thumbnail(i, false));
    });
    ['winter','summer'].forEach(k => $('#'+k).setAttribute('aria-pressed', String(k === season)));
  }
  document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-current',String(Number(b.dataset.n) === index)));
  const art = $('#art');
  if (art.getAttribute('src') !== file(index)) {
    art.src = file(index);
    if (art.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      art.animate([{opacity:.55},{opacity:1}],{duration:260,easing:'ease-out'});
  }
  art.alt = alt;
  frame.setAttribute('aria-label', title+' 크게 보기');
  $('#number').textContent = pad(index+1);
  $('.progress u').style.width = (index+1)/scenes.length*100+'%';
  $('#scene').textContent = title;
  const lines = quote.split('\n');
  $('#quote').replaceChildren('“'+lines[0],document.createElement('br'),lines[1]+'”');
  if (viewer.open) fillViewer();
  if (write) {
    try { history.replaceState(null,'','#'+id); }
    catch { location.hash = id; }
  }
}
function step(delta) { show(index+delta); }
$('.next').title = '다음 장면 (→)';
$('.prev').title = '이전 장면 (←)';
document.querySelectorAll('.next').forEach(el => el.onclick = () => step(1));
document.querySelectorAll('.prev').forEach(el => el.onclick = () => step(-1));
$('#winter').onclick = () => show(0);
$('#summer').onclick = () => show(4);
$('#browse').onclick = () => {
  if (!$('#contact').children.length) {
    scenes.forEach((_,i) => $('#contact').append(thumbnail(i,true)));
    show(index,false);
  }
  all.showModal();
  all.querySelector('[aria-current="true"]').focus();
};
frame.onclick = () => {
  if (viewer.open) return;
  viewer.showModal();
  fillViewer();
  viewer.querySelector('.close').focus();
};
$('#magnify').onclick = () => setZoom(!zoomed);
big.onclick = () => setZoom(!zoomed);
viewer.addEventListener('close',() => setZoom(false));
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('click',e => {
    if (e.target !== d) return;
    const box=d.getBoundingClientRect();
    if(e.clientY<box.top||e.clientY>box.bottom||e.clientX<box.left||e.clientX>box.right)d.close();
  });
});
window.addEventListener('keydown', e => {
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||all.open||manual.open)return;
  if (e.key==='ArrowRight'||e.key==='ArrowLeft') {
    e.preventDefault();step(e.key==='ArrowRight'?1:-1);
  }
});
function swipe(el) {
  let start, ignoreUntil = 0;
  el.addEventListener('touchstart',e => {
    const t=e.touches[0];
    start = !zoomed && e.touches.length===1 ? [t.clientX,t.clientY] : null;
  },{passive:true});
  el.addEventListener('touchcancel',()=>{start=null;},{passive:true});
  el.addEventListener('touchend',e => {
    if(!start || e.touches.length) return;
    const dx=e.changedTouches[0].clientX-start[0], dy=e.changedTouches[0].clientY-start[1];
    start=null;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.4) {
      ignoreUntil=Date.now()+350;
      step(dx<0 ? 1 : -1);
    }
  },{passive:true});
  el.addEventListener('click',e=>{
    if(e.detail!==0 && Date.now()<ignoreUntil) {e.preventDefault();e.stopImmediatePropagation();}
  },true);
}
swipe(frame);swipe(viewport);
$('#copy').onclick = async () => {
  const url = $('link[rel=canonical]').href+'#'+scenes[index][0];
  try {
    await navigator.clipboard.writeText(url);
    clearTimeout(alertTimer);
    $('#notice').textContent='이 장면의 링크를 복사했어요.';
    $('#notice').classList.add('visible');
    alertTimer=setTimeout(()=>$('#notice').classList.remove('visible'),2200);
  } catch {
    $('#address').value=url;
    manual.showModal();$('#address').select();
  }
};
$('#address').onclick = e=>e.target.select();
window.addEventListener('hashchange',()=>show(fromURL(),false));
show(fromURL(),false);
