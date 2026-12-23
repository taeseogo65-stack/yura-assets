(() => {
'use strict';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const dialogue = [
  ['저녁 · 302호 앞 복도','원래 다른 사람한테도 이렇게 선 그어요?', '아뇨. 한 번 말씀드리면 보통은 거기서 멈추시거든요.', '내가 몇 번을 말했는지, 저 사람도 세고 있었을까.'],
  ['비 오는 밤 · 버스 정류장','버스 왔는데 안 타세요?', '여기 떨어지는 빗소리가 좋아서요. 한 대만 더 보내고 가려고요. ……같이 기다리실래요?', '이 사람도 지붕에 비 떨어지는 소릴 들었으면 좋겠다.'],
  ['새벽 · 302호 서재','난 이 문장 좋던데. 왜 지웠어요?', '너무 잘 썼잖아요. 지금 이 사람, 어머니 장례식장에 있어요. 저렇게 말을 골라 할 정신이 어디 있겠어요.', '그래도 지우기 전에 한 사람은 읽어 줬네.'],
  ['저녁 · 302호 현관','그럼 잘 자요. 저 들어갈게요.', '잠깐만요. 아까 그 책 있잖아요. ……사실 그 얘긴 끝났고요. 조금 더 계시면 안 돼요?', '아까 신발을 왜 그렇게 가지런히 돌려놨지. 가라는 것처럼.'],
  ['늦은 밤 · 302호 거실','이제 불 꺼 드릴까요?', '거실만요. 부엌 불은 켜 두고 자요, 저. ……제 옆에 앉아 보실래요? 여기서 보면 꼭 누가 있는 것 같거든요.', '왜냐고 물으면 오늘은 엄마 얘길 조금 해도 좋겠다.']
];
const replies = [
  ['윤하가 고개를 한 번 숙였다. 문이 닫히기 직전, 한마디가 틈새로 빠져나왔다.', '……그쪽도요. 아, 마감 말고 이사요.','intro/04.webp','문을 닫기 전 한마디를 보태는 윤하'],
  ['윤하가 팔짱을 꼈다. 몇 시가 좋을지 잠깐 계산하는 눈치였다.', '두 시쯤이요. 그땐 제가 도서관에 갈게요. ……책장이 몇 개나 되는데요?', 'intro/05.webp','팔짱을 끼고 생각하는 윤하'],
  ['문이 조금 더 열렸다. 상자 옆면에 붙은 송장을 읽던 윤하가 작게 한숨을 쉬었다.', '네, 제 책이에요. 거기 놔두시면 돼요. ……혹시 저 뒤에 있는 것도 제 건가요?', 'intro/05.webp','문을 더 열고 택배를 내려다보는 윤하']
];
const bar=$('#bar'),menu=$('#menu'),nav=all('#nav a'),sections=nav.map(a=>$(a.hash));
function toggleMenu(open){
 bar.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'목차 닫기':'목차 열기');
}
menu.addEventListener('click',()=>{
 const open=!bar.classList.contains('open');
 toggleMenu(open);
 if(open)$('#nav [aria-current]')?.focus({preventScroll:true});
});
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('focusin',e=>{if(!bar.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){toggleMenu(false);menu.focus()}});
let tick=0;
function paint(){
 tick=0;
 bar.classList.toggle('solid',scrollY>25);
 const line=Math.max(innerHeight*.32,bar.offsetHeight+28);
 let current=0;
 sections.forEach((el,n)=>{if(el.getBoundingClientRect().top<=line)current=n});
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)current=nav.length-1;
 nav.forEach((a,n)=>{if(n===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function schedule(){if(!tick)tick=requestAnimationFrame(paint)}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',()=>{if(innerWidth>820)toggleMenu(false);schedule()});
addEventListener('pageshow',schedule);document.fonts?.ready.then(schedule);paint();

const thumb=all('.thumb'),photo=all('.backdrop img'),quote=all('.quotes blockquote');
let page=0;
function pick(list,art,i){
 list.forEach((el,k)=>{
   el.setAttribute('aria-pressed',String(i===k));
   art[k].classList.toggle('current',i===k);art[k].setAttribute('aria-hidden',String(k!==i));
 });
}
function show(n){
 page=(n+thumb.length)%thumb.length;
 pick(thumb,photo,page);
 quote.forEach((q,i)=>q.hidden=i!==page);
}
thumb.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
$('.prev').addEventListener('click',()=>show(page-1));
$('.next').addEventListener('click',()=>show(page+1));
function swipe(el,change){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
   if(!start||e.touches.length)return;
   const {clientX:x,clientY:y}=e.changedTouches[0];
   const dx=x-start.clientX,dy=y-start.clientY;start=null;
   if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.7)change(dx>0?-1:1);
 },{passive:true});
}
swipe($('#cover'),d=>show(page+d));
const stages=all('.steps button'),images=all('.scene img'),erased=$('.erased'),thought=$('#thought');
let step=0;
function reveal(flag){
 erased.setAttribute('aria-expanded',String(flag));
 $('.erased span').textContent=flag?'접기':'보기';
 thought.hidden=!flag;
}
erased.addEventListener('click',()=>reveal(thought.hidden));
function changeStep(n){
 step=(n+dialogue.length)%dialogue.length;
 pick(stages,images,step);
 const [where,q,a,hidden]=dialogue[step];
 reveal(false);
 $('.place').textContent=where;$('.you').textContent=q;
 $('.lines blockquote').textContent='“'+a+'”';thought.textContent=hidden;
}
stages.forEach((b,i)=>b.addEventListener('click',()=>changeStep(i)));
swipe($('.exchange'),d=>changeStep(step+d));
function keys(items){
 items.forEach((b,i)=>b.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  e.preventDefault();
  const idx=e.key==='Home'?0:e.key==='End'?items.length-1:(i+items.length+(e.key==='ArrowRight'?1:-1))%items.length;
  items[idx].focus({preventScroll:true});items[idx].click();
 }));
}
keys(stages);keys(thumb);
const choices=all('.answers button'),initial=$('#greeting'),response=$('#response'),img=$('.meeting img');
const original=[img.getAttribute('src'),img.alt];
let last=0;
choices.forEach((b,i)=>b.addEventListener('click',()=>{
 last=i;
 const [detail,text,src,alt]=replies[i];
 $('.choice').textContent=b.textContent;$('.detail').textContent=detail;
 $('#response blockquote').textContent='“'+text+'”';
 img.src=src;img.alt=alt;initial.hidden=true;response.hidden=false;
 response.focus({preventScroll:true});response.scrollIntoView({block:'nearest'});
}));
$('#retry').addEventListener('click',()=>{
 [img.src,img.alt]=original;initial.hidden=false;response.hidden=true;
 choices[last].focus({preventScroll:true});initial.scrollIntoView({block:'nearest'});
});
const past=$('#past');
$('#past-open').addEventListener('click',()=>{past.showModal();past.scrollTop=0});
past.addEventListener('click',e=>{
 if(e.target!==past)return;
 const r=past.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)past.close();
});
if(/^#(s[1-6]|p[1-6]-\d+|end|novel)$/.test(location.hash))location.replace('novel.html'+location.hash);
})();
