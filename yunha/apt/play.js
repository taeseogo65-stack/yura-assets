(()=>{
'use strict';
const $=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s));
const stage=$('#cover'), title=$('h1'), ahead=$('.inplay'), buttons=$('.actions'), text=$('#acting'), line=$('.dialogue'), cue=$('.cue'), mine=$('.mine'), unsaid=$('#unsaid'), erase=$('.erased');
const log=$('#logbook'), bio=$('#portrait');
const firstAnswers=list('.actions button').map(b=>b.textContent);
const q=t=>'“'+t+'”';
const scenes={};
function scene(id,look,action,words,thought,next=[]){scenes[id]={look,action,words,thought,next}}
scene('start','open','303호로 이사 온 첫날.\n내가 내놓은 짐에 옆집 문이 걸렸다.','이거, 옆으로 좀 옮겨 주시겠어요?\n……제가 일부러 이만큼만 연 것 같잖아요.','상자가 없었으면, 난 얼마나 열었을까.',firstAnswers.map((s,i)=>[s,['box','time','tease'][i]]));
scene('box','open','상자를 들어 옮기는데, 문틈으로 고개가 쑥 나왔다.','잠깐만요. 손등에 피 나요.\n……박스에 긁히셨나 본데.','내가 너무 재촉했나.',[
 ['괜찮아요. 집에 밴드 있어요.','plaster'],['어, 어디요?','noticed']]);
scene('plaster','cold','윤하가 복도에 늘어선 상자들을 한 번 훑었다.','어느 상자에 들었는지 아세요?','나도 이사 온 날 칫솔 못 찾아서 하나 샀다.',[
 ['……밴드 하나만 빌릴게요.','borrow'],['저기, 약이라고 적힌 거요.','prepared']]);
scene('borrow','soft','문이 다시 열렸다. 윤하가 밴드 하나를 내민다.','그냥 쓰세요.\n그걸 어떻게 돌려받아요.','왜 두 장을 들고 나왔지.');
scene('prepared','soft','상자 옆면의 커다란 ‘약’을 보고 윤하가 입을 다물었다.','……저는 이사하고 사흘 동안 칫솔도 못 찾았거든요.','괜히 아는 척했다.');
scene('noticed','cold','윤하가 제 손등의 같은 자리를 톡톡 두드렸다.','여기요. 상자에 묻길래요.\n……일단 좀 누르고 계세요.','저거 은근히 따가운데.',[
 ['혹시 휴지 한 장만 주실 수 있어요?','tissue'],['고마워요. 들어가서 씻을게요.','wash']]);
scene('tissue','open','바스락. 문틈으로 휴지가 한 뭉치 나왔다.','쓰고 남으면 이삿짐 위에 올려 두세요.\n들고 가시게요.','한 장씩 뽑히는 걸로 살걸.');
scene('wash','open','뒤에서 문 닫히는 소리가 났다. 곧이어 다시 철컥.','저기요.\n……신발 한 짝 놓고 가셨어요.','이 사람 오늘 안에 이사는 다 할 수 있으려나.');
scene('time','cold','상자를 옆으로 밀었다. 윤하가 팔짱을 꼈다.','……제가 몇 시에 자는지는 왜요?','우리 집 불 켜진 게 저쪽에서도 보이나.',[
 ['책장을 조립해야 해서요. 주무실 때는 피하려고요.','shelf'],['제가 새벽에 퇴근해서요. 현관문 소리 때문에.','dawn']]);
scene('shelf','open','팔짱이 슬그머니 풀렸다.','아. 전 또…….\n낮 두 시쯤 하시면 돼요.','제발 티 안 났다고 해 줘.',[
 ['뭐라고 생각하셨는데요?','mistake'],['책장이 셋이라 좀 오래 걸릴 텐데요.','three']]);
scene('mistake','soft','윤하가 입술을 한 번 달싹였다.','제가 좀 전에 무슨 표정을 지었는지부터 말씀해 주실래요?','저 사람은 책장 얘기나 하고 있었는데.');
scene('three','soft','닫히던 문이 멎었다.','잠깐만요. 책장이 세 개요?\n……무슨 책 읽으세요?','내 책도 한 권쯤 있으려나.');
scene('dawn','open','윤하의 시선이 303호 손잡이로 갔다.','그 문, 손잡이를 끝까지 내리고 닫으면 조용해요.\n지난번 사시던 분은 끝까지 모르시더라고요.','열한 달 동안.',[
 ['그분한테도 알려 주시지.','old'],['오늘부터 그렇게 해 볼게요.','good']]);
scene('old','cold','윤하가 고개를 조금 기울였다.','말씀드렸어요.\n메모로도요. 세 번.','네 번인가.');
scene('good','soft','윤하가 자기 집 손잡이도 끝까지 눌러 보였다.','이렇게요. ……저는 그 시간에 보통 깨어 있어요.','오늘 새벽엔 조용하겠네.');
scene('tease','cold','상자를 옆으로 밀었다. 문은 그대로였다.','그럴 생각이었는데요.','저 말투, 어디서 많이 들어 봤는데.',[
 ['지금은요?','caught'],['죄송해요. 이사 첫날부터 제가 좀 신났네요.','sorry']]);
scene('caught','cold','문이 손가락 한 마디만큼 더 닫혔다.','방금 그 말씀이요.\n그게 상자보다 좀 더 걸리네요.','웃지만 않았어도 바로 닫는 건데.',[
 ['그럼 그것도 치울게요. 처음 뵙겠습니다.','greet'],['알겠습니다. 더 안 붙잡을게요.','bye']]);
scene('greet','soft','문 너머로 짧게 웃음이 샜다.','……네. 처음 뵙겠습니다.\n302호 강윤하예요.','아, 이름까지 말할 생각은 없었는데.');
scene('bye','open','윤하는 문을 닫다가 바닥을 내려다봤다.','저도 안 붙잡을게요. 근데 저기,\n테이프가 신발에 붙어서요.','저걸 떼려면 한참 걸리겠는데.');
scene('sorry','open','윤하가 고개를 내밀어 상자 뒤를 봤다.','혼자 이 많은 걸 다 옮기셨어요?','아까부터 발소리가 하나긴 했다.',[
 ['친구가 온다더니 아직 자나 봐요.','late'],['네. 이제 책만 남았어요.','heavy']]);
scene('late','soft','복도 끝에서 엘리베이터 도착음이 울렸다.','저기 오시는 분 아니에요?\n……아. 택배네.','저 택배도 303호네.');
scene('heavy','cold','윤하가 급히 문을 더 열었다.','그거 밑을 받치세요. 책 넣은 상자는 꼭 바닥이…….','아, 쏟아졌다.');
const samples=[
 ['0 – 19','새벽에도 불이 켜져 있던데요.','네. 마감이 좀 급해서요. ……그런데 저희 집 불 켜진 게, 거기서도 보여요?','내일부터는 커튼을 쳐야겠다.','apt/open.webp','살짝 열린 문 뒤의 윤하'],
 ['20 – 39','버스 왔는데 안 타세요?','여기 떨어지는 빗소리가 좋아서요. 한 대만 더 보내고 가려고요.','저 사람도 우산을 접었다.','room/night1.webp','우산을 쓰고 비를 바라보는 윤하'],
 ['40 – 59','이 문장 좋은데. 왜 지웠어요?','너무 잘 썼잖아요. 지금 이 사람, 어머니 장례식장에 있어요. 저렇게 말을 골라 할 정신이 어디 있겠어요.','그래도 한 사람은 읽어 줬네.','room/night2.webp','책상 앞에서 원고를 들여다보는 윤하'],
 ['60 – 79','그럼 잘 자요. 저 들어갈게요.','잠깐만요. 아까 그 책 있잖아요. ……사실 그 얘긴 끝났고요. 조금 더 계시면 안 돼요?','신발을 왜 미리 돌려놨지. 가라는 것처럼.','apt/soft.webp','문을 닫지 못하고 시선을 내리는 윤하'],
 ['80 – 100','잠들 때까지 통화할까요?','네. 오늘은 그래 주시면 좋겠어요. 아까 설거지하던 거, 마저 하셔도 돼요. 그 소리가 좋더라고요.','벌써 마지막 접시인가.','room/night3.webp','잠들기 전 통화하는 윤하']
];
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
 $('#clock').textContent=history.length<=2?'08:10':'08:11';
 list('#set img').forEach(i=>{
   const on=i.dataset.look===now.look;
   i.classList.toggle('on',on);
   i.setAttribute('aria-hidden',String(!on));
 });
 buttons.replaceChildren();
 if(now.next.length){
   for(const [reply,dest] of now.next)row(reply,key=>{history.push({id:dest,answer:reply});paint(key)});
 }else{
   row('윤하와 가까워지면?',()=>openBio(1),'user');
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
 history.forEach(({id,answer})=>{if(answer)add('303호',answer);add('강윤하',scenes[id].words)});
 log.showModal();log.scrollTop=0;
});
const photo=$('#still'),panes=list('.paper>section'),tabs=list('.tabs button'),steps=list('.steps button');
let sample=0;
function select(options,idx){options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)))}
function pic(src,alt){photo.src=src;photo.alt=alt}
function sampleAt(n){
 sample=n;
 select(steps,n);
 const [range,ask,say,aside,src,alt]=samples[n];
 $('#score').textContent=range;$('#ask').textContent=ask;$('#say').textContent=q(say);$('#aside').textContent=aside;
 pic(src,alt);
}
function pane(n){
 select(tabs,n);
 panes.forEach((p,i)=>p.hidden=n!==i);
 if(n===0)pic('room/night2.webp','새벽까지 원고를 붙든 윤하');
 if(n===1)sampleAt(sample);
 if(n===2)pic('art/answer.webp','불을 켜 둔 부엌에서 뒤돌아보는 윤하');
 bio.scrollTop=0;
}
function openBio(n){pane(n);if(!bio.open)bio.showModal();bio.scrollTop=0}
tabs.forEach((b,i)=>b.addEventListener('click',()=>pane(i)));
steps.forEach((b,i)=>b.addEventListener('click',()=>sampleAt(i)));
list('button.bio').forEach(b=>b.addEventListener('click',()=>openBio(0)));
for(const d of [bio,log])d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
});
paint(false,true);
if(/^#(s[1-6]|p[1-6]-\d+|end|novel)$/.test(location.hash))location.replace('novel.html'+location.hash);
else if(['#profile','#distance'].includes(location.hash)){
 openBio(location.hash==='#profile'?0:1);
 bio.addEventListener('close',()=>window.history.replaceState(null,'','#cover'),{once:true});
}
})();
