(()=>{
'use strict';
const $=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s));
const stage=$('#cover'), title=$('h1'), ahead=$('.inplay'), buttons=$('.actions'), text=$('#acting'), line=$('.dialogue'), cue=$('.cue'), mine=$('.mine'), unsaid=$('#unsaid'), erase=$('.erased');
const log=$('#logbook'), bio=$('#portrait');
const firstAnswers=list('.actions button').map(b=>b.textContent);
const q=t=>'“'+t+'”';
const scenes={};
function scene(id,look,action,words,thought,next=[]){scenes[id]={look,action,words,thought,next}}
scene('start','open','오늘만 벌써 세 번째 ‘마지막 세트’다.\n석 달째 옆 랙을 쓰는 여자가 내 쪽으로 걸어왔다.','저기요.','안녕하세요. 저 강세린이에요. …두 모금 마시면서 다 외웠는데.',firstAnswers.map((s,i)=>[s,['me','lost','when'][i]]));
scene('me','shy','여자가 고개를 꾸벅 숙였다. 자기소개가 한 박자 빨랐다.','네. 저 강세린이에요.\n안녕하세요. ……이게 먼저였는데.','다행이다. 누구세요, 소리는 안 나왔어.',[
 ['반가워요. 저도 인사하고 싶었어요.','mutual'],['세린 씨. 저희 오늘 처음 말한 거 맞죠?','recognise']]);
scene('mutual','open','세린이 한 번 숙인 고개를 얼른 들었다.','언제부터요?','나보다 먼저였으면 좋겠다.',[
 ['저번에 저 대신 출입문 잡아 주셨을 때부터요.','door'],['처음 본 날부터요. 세린 씨는요?','why']]);
scene('door','soft','세린이 손잡이를 잡듯 허공에 손을 뻗었다.','그게, 문을 잡고 있으면 인사할 줄 알았거든요.\n그런데 그쪽도 문을 잡아 주셔서.','둘이 양쪽 문을 하나씩 잡고. 참 잘하는 짓이다.');
scene('why','shy','입이 열렸다가 닫혔다. 세린은 슬쩍 옆 랙을 봤다.','저도 첫날이요.\n……두 번째 질문은 안 하셨으면 좋겠는데.','첫날에 어딜 봤는지는 무덤까지 가져가자.');
scene('recognise','challenge','세린이 눈썹을 한쪽만 살짝 올렸다.','그러게요. 그런데 저번 주 월요일에\n몇 세트 하셨는지는 알아요.','열두 번씩 다섯 세트. 마지막엔 열한 번.',[
 ['그걸 왜 세셨어요?','count'],['저도 알아요. 저보다 한 세트 더 하셨잖아요.','tie']]);
scene('count','shy','세린이 대답을 고르는 동안 손가락 하나가 접혔다.','제 거 세다가요.\n……중간에 어느 쪽 건지 헷갈려서.','그날 내 운동 일지엔 저 사람 기록이 적혀 있다.');
scene('tie','challenge','세린이 웃음을 참고 고개를 가로저었다.','그거 준비 운동까지 세신 거죠?\n우리 계산부터 다시 해요.','우리. 어색하진 않았지?');
scene('lost','challenge','세린이 한쪽 무릎 보호대만 내리고 멈췄다.','진짜죠? 저번엔 제가 양쪽 다 벗으니까\n원판 하나 더 끼우셨잖아요.','제발 진짜라고 해 줘. 계단 내려갈 힘은 남겨야 돼.',[
 ['그럼 서로 보는 앞에서 같이 벗어요. 보호대요.','sleeve'],['아직도 그걸 기억하세요?','remember']]);
scene('sleeve','challenge','세린은 내 무릎과 자기 무릎을 번갈아 봤다.','하나, 둘, 셋 하면요.\n먼저 벗은 사람이 진 거로 치기 없어요.','왜 이것까지 이기고 싶지.',[
 ['하나, 둘, 셋.','sync'],['진 사람이 엘리베이터 잡기 어때요?','lift']]);
scene('sync','soft','셋. 세린이 보호대를 내리다 말고 웃음을 터뜨렸다.','우리, 내기하자는 말 한 번도 안 했잖아요.\n근데 왜 둘 다 규칙을 알아요?','나만 그런 줄 알았는데.');
scene('lift','challenge','대답보다 먼저 세린이 보호대를 쏙 벗었다.','제가 졌어요. 오늘은 제가 잡을게요.\n……지하 몇 층 가세요?','오늘은 같이 내려간다.');
scene('remember','challenge','세린이 손가락을 하나씩 펴며 날짜를 짚었다.','지난주, 지지난주. 아, 지지난주엔 안 오셨고.','아차.',[
 ['제가 안 온 날도 세셨네요.','absent'],['그날 혼자 하니까 좀 심심했죠?','quiet']]);
scene('absent','shy','세린이 물병 뚜껑을 괜히 한 번 더 돌렸다.','그날은 네 세트만 하고 집에 갔거든요.\n그렇게 일찍 끝난 게 오랜만이라서요.','집에 와서도 시계를 세 번 봤다.');
scene('quiet','soft','잠깐 뜸을 들이더니 세린이 작게 고개를 끄덕였다.','네. 그래서 그다음 주에 오셨을 때\n저 진짜 반가웠어요.','이건 그냥 말해도 되잖아.');
scene('when','shy','셰이커 뚜껑이 딸깍 닫혔다.','내일부터 한 달은 아침에 와요. 병원 근무가 바뀌어서.\n……혹시 제가 도망간 줄 아실까 봐요.','내일도. 그 말이 왜 이렇게 좋지.',[
 ['그럼 오늘 안 물어봤으면 큰일 날 뻔했네요.','ask'],['아침엔 혼자 네 세트만 하시겠네요.','four']]);
scene('ask','soft','가방을 메려던 세린이 어깨에서 끈을 다시 내렸다.','혹시 지금 물어보시려고 했던 게……\n저랑 같은 거예요?','물어봐. 이름. 딱 이름만.',[
 ['저는 이름이 궁금했어요.','name'],['운동 끝나고 같이 뭐 마실래요?','drink']]);
scene('name','soft','세린이 손에 쥔 펜으로 수첩 한 귀퉁이를 톡 쳤다.','강세린이요. 저도 하나 여쭤봐도 돼요?\n여기, 옆 랙 말고 뭐라고 적으면 돼요?','맨날 세 글자로 적던 자리가 모자라면 어떡하지.');
scene('drink','challenge','세린의 시선이 비어 있는 셰이커로 한 번 내려갔다.','좋아요. 근데 1층 카페 벌써 닫았어요.\n한 블록 더 걸어야 하는데, 괜찮으세요?','더 걸어야 하는 쪽이 좋다.');
scene('four','challenge','한 발 먼저 나가던 세린이 뒤를 돌아봤다.','어떻게 아셨어요? 제가 원래 네 세트만 하는 거.','그럼 내 것도 세고 있었어?',[
 ['다섯 번째부터는 저만 보시니까요.','mirror'],['그러게요. 저도 모르게 외웠나 봐요.','month']]);
scene('mirror','shy','세린은 거울 쪽으로 고개를 돌렸다. 그 안에서도 눈이 마주쳤다.','그걸 어떻게 알아요.\n……그쪽도 저 보고 계셨네.','이거 비긴 거 맞지?');
scene('month','open','세린이 가방끈을 한 번 고쳐 멨다.','그럼 하나만 더 외워 주세요. 강세린.\n한 달 뒤에 다시 물어볼 거예요.','다음엔 이름으로 인사해 줬으면.');
const samples=[
 ['0 – 29','오늘도 이 시간에 오셨네요.','네. 원래 이때 와요. ……어제도 오셨어요?','어제는 내가 먼저 갔으니까.','first.webp','처음 말을 건 세린','50% 32%'],
 ['30 – 54','오늘 좀 늦었죠?','십이 분이요. ……시계가 저쪽에 있어서요.','오 분쯤 지나서부터 문만 봤다.','challenge.webp','팔짱을 낀 세린','50% 7%'],
 ['55 – 79','오늘은 일찍 끝났네요.','저녁 아직이죠? 저 가게, 둘이 가면 반씩 나눠 먹을 수 있거든요.','사실 혼자 가도 두 가지 다 먹는다.','cafe.webp','카페에서 기다리는 세린','50% 20%'],
 ['80 – 100','오늘 운동 쉬는 날 아니에요?','맞아요. 오늘은 그냥 보고 싶어서 왔어요.','이제 이 말 하는 데 두 모금씩은 안 걸린다.','walk.webp','저녁 거리를 함께 걷는 세린','50% 25%']
];
const reader=$('#toon');
function showComic(){
 const strip=$('#strip'); if(!strip.getAttribute('src'))strip.src=strip.dataset.src;
 if(!reader.open)reader.showModal();reader.scrollTop=0;
}
list('.read').forEach(b=>b.addEventListener('click',showComic));
$('#resume').onclick=()=>{reader.close();if(bio.open)bio.close();if(history.length>1)reset();buttons.firstElementChild.focus({preventScroll:true});window.scrollTo(0,0)};
const history=[{id:'start',answer:''}];
function reveal(open){
 erase.setAttribute('aria-expanded',String(open));
 unsaid.hidden=!open;
}
erase.addEventListener('click',()=>{reveal(unsaid.hidden);if(!unsaid.hidden)unsaid.scrollIntoView({block:'nearest'})});
function row(label,fn,icon='reply'){
 const b=document.createElement('button');
 b.type='button';
 b.textContent=label;
 b.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#'+icon+'"/></svg>');
 b.addEventListener('click',e=>{if(b.parentNode===buttons)fn(e.detail===0)});
 buttons.appendChild(b);
}
function reset(keyboard=false){
 if(log.open)log.close();
 history.length=1;paint(keyboard);
}
function paint(keyboard=false,first=false){
 const {id,answer}=history[history.length-1],now=scenes[id],start=id==='start';
 stage.dataset.stage=start?'start':now.next.length?'playing':'ending';
 title.hidden=!start;ahead.hidden=start;
 mine.hidden=start;mine.textContent=answer;
 line.textContent=q(now.words);cue.textContent=now.action;
 reveal(!now.next.length);
 unsaid.textContent=now.thought;
 $('#clock').textContent=history.length<=2?'20:20':'20:21';
 list('#set img').forEach(i=>{
   const on=i.dataset.look===now.look;
   i.classList.toggle('on',on);
   i.setAttribute('aria-hidden',String(!on));
 });
 buttons.replaceChildren();
 if(now.next.length){
   for(const [reply,dest] of now.next)row(reply,key=>{history.push({id:dest,answer:reply});paint(key)});
 }else{
   row('세린과 가까워지면?',()=>openBio(1),'user');
   row('다른 대답 해 보기',reset,'history');
 }
 if(!first){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&text.animate)text.animate([{opacity:.12,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:255,easing:'ease-out'});
  window.scrollTo(0,0);
  if(keyboard)buttons.firstElementChild.focus({preventScroll:true});
 }
}
$('#back').addEventListener('click',e=>{if(history.length>1)history.pop();paint(e.detail===0)});
list('.reset').forEach(b=>b.addEventListener('click',e=>reset(e.detail===0)));
$('#archive').addEventListener('click',()=>{
 const ol=$('#logbook ol');ol.replaceChildren();
 const add=(name,words)=>{const li=document.createElement('li'),who=document.createElement('strong'),p=document.createElement('p');who.textContent=name;p.textContent=words;li.append(who,p);ol.appendChild(li)};
 history.forEach(({id,answer})=>{if(answer)add('나',answer);add('강세린',scenes[id].words)});
 log.showModal();log.scrollTop=0;
});
const photo=$('#still'),panes=list('.paper>section'),tabs=list('.tabs button'),steps=list('.steps button');
let sample=0;
function select(options,idx){options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)))}
function pic(src,alt,pos){photo.style.objectPosition=pos||'50% 17%';photo.src=src;photo.alt=alt}
function sampleAt(n){
 sample=n;
 select(steps,n);
 const [range,ask,say,aside,src,alt,pos]=samples[n];
 $('#score').textContent=range;$('#ask').textContent=ask;$('#say').textContent=q(say);$('#aside').textContent=aside;
 pic(src,alt,pos);
}
function pane(n){
 select(tabs,n);
 panes.forEach((p,i)=>p.hidden=n!==i);
 if(n===0)pic('day.webp','재활치료실에 있는 세린','50% 16%');
 if(n===1)sampleAt(sample);
 if(n===2)pic('journal.webp','운동 일지를 쓰는 세린','50% 42%');
 bio.scrollTop=0;
}
function openBio(n){pane(n);if(!bio.open)bio.showModal();bio.scrollTop=0}
tabs.forEach((b,i)=>b.addEventListener('click',()=>pane(i)));
steps.forEach((b,i)=>b.addEventListener('click',()=>sampleAt(i)));
list('button.bio').forEach(b=>b.addEventListener('click',()=>openBio(0)));
for(const d of [bio,log,reader])d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
});
paint(false,true);

function route(){
 const target=location.hash;
 if(['#profile','#distance','#diary'].includes(target)) openBio(['#profile','#distance','#diary'].indexOf(target));
 if(target==='#webtoon')showComic();
 if(target==='#cover'){for(const d of [reader,bio,log]) if(d.open)d.close()}
}
function restore(){if(!bio.open&&!reader.open&&['#profile','#distance','#diary','#webtoon'].includes(location.hash))window.history.replaceState(null,'','#cover')}
reader.addEventListener('close',restore);bio.addEventListener('close',restore);
addEventListener('hashchange',route);route();
})();