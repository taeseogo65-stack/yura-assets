'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const image=(n,thumb=false)=>'assets/'+(thumb?'thumb':'scene')+'/'+String(n).padStart(2,'0')+'.webp';
const icon=id=>'<svg class="ico" aria-hidden="true"><use href="#'+id+'"/></svg>';
const restart=el=>{el.classList.remove('arrive');void el.offsetWidth;el.classList.add('arrive')};
const covers=[
 [29,'카페',-7,'지안 씨는 늘 먼저 웃는다.','그게 나한테만 그러는 거였으면 좋겠다.'],
 [20,'제빵학원',4,'“저 빵 못 굽는 거, 소문내시면 안 돼요?”','벌써 세 번째다. 둘만 아는 비밀이 생긴 게.'],
 [24,'교회',-4,'분명 빈자리가 이렇게 많은데.','오늘도 내 자린 지안 씨 옆이다.'],
 [7,'늦은 밤',7,'‘주무세요?’','썼다 지웠다. 고작 네 글자를.']
];
let coverId=0,coverToken=0;
function setCover(i){
 if(i===coverId)return;
 const rev=++coverToken;
 coverId=i;
 $$('.photo').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 const [n,label,,a,b]=covers[i],p=new Image();p.alt='';
 $('.verse').innerHTML='<p>'+a+'<br>'+b+'</p>';
 p.onload=()=>{
  if(rev!==coverToken)return;
  const art=$('#still');
  art.append(p);void p.offsetWidth;p.classList.add('on');
  $('.wash').style.backgroundImage='url('+image(n,true)+')';
  setTimeout(()=>{if(coverId===i&&art.lastElementChild===p)while(art.firstElementChild!==p)art.firstElementChild.remove()},750);
 };
 p.src=image(n);
}
covers.forEach(([n,label,rot],i)=>{
 const b=document.createElement('button');b.className='photo';b.setAttribute('aria-pressed',String(i===0));b.style.setProperty('--r',rot+'deg');
 b.innerHTML='<img src="'+image(n,true)+'" alt=""><span>'+label+'</span>'+icon('heart');
 b.onclick=()=>setCover(i);$('.polaroids').append(b)
});
for(let j=0;j<23;j++){
 const d=document.createElement('i');d.style.cssText='left:'+(24+Math.random()*75)+'%;top:'+Math.random()*104+'%;--dur:'+(6+Math.random()*11)+'s;--wait:-'+Math.random()*18+'s;--sz:'+(1.5+Math.random()*3.2)+'px';$('#dust').append(d)
}
const audio=$('#audio'),sound=$('.sound');audio.volume=.39;
function toggleSound(on){
 sound.setAttribute('aria-pressed',String(on));sound.setAttribute('aria-label',on?'배경음악 끄기':'배경음악 켜기');
}
sound.onclick=async()=>{
 if(!audio.paused){audio.pause();return}
 try{await audio.play()}catch(e){toggleSound(false);sound.querySelector('span').textContent='재시도'}
};
audio.onplay=()=>toggleSound(true);audio.onpause=()=>toggleSound(false);
const people=[
 [4,'김지안','38세　·　171cm　·　가정주부','“어머. 우리 어제도 봤잖아요.”',
 '두 아이의 엄마. 동네 애들은 지안 씨네 집에서 쿠키 굽는 냄새가 나면 기가 막히게 알아챈다. 우리 엄마는 이런 거 안 해 준다는 소리에 한 봉지씩 더 싸 주는 사람이다.',
 '첫사랑이랑 결혼한 얘기만 나오면 아직도 웃는다. 아홉 살 차이가 뭐 어때서요, 제가 좋다는데. 그러고는 꼭 휴대폰에서 옛날 사진을 찾아 보여 준다.'],
 [11,'유원철','47세　·　대기업 부장　·　지안의 남편','“응, 오빠. 나도 아직 안 먹었어.”',
 '어릴 적부터 지안 씨가 졸졸 따라다녔다는 동네 오빠. 이젠 아이가 둘인데도 전화가 오면 여전히 ‘오빠’다.',
 '야근이 잦은 사람이라 지안 씨는 저녁을 두 번 차린다. 그 사람은 나를 모른다. 뭐, 안다고 해도 별로 신경 쓰지 않을 거다.'],
 [14,'나','같은 아파트 주민　·　제빵학원 동기','“그거요? 저번에 제일 먼저 드셨잖아요.”',
 '지안 씨와 나는 같은 교회 봉사팀이다. 엘리베이터에서도, 제빵학원에서도 마주쳤다. 이젠 장 보러 가는 길에 한쪽이 먼저 연락할 만큼 가깝다.',
 '지안 씨가 쿠키를 한 봉지 건넸다. 애들 먹으라고 구웠다면서. 내가 좋아하는 것만 골라서, 리본까지 묶어서.']
];
function showBio(n){
 const [pic,name,detail,quote,p1,p2]=people[n];
 $('#portrait').src=image(pic);$('#portrait').alt=['거실에서 맞아 주는 지안','남편과 통화하는 지안','쿠키를 내미는 지안'][n];
 $('#bioText').innerHTML='<h2>'+name+'</h2><small>'+detail+'</small><p class="saying">'+quote+'</p><p>'+p1+'</p><p>'+p2+'</p>';
 restart($('#portrait'));restart($('#bioText'));
 $$('.bio-tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
}
$$('.bio-tabs button').forEach((b,i)=>b.onclick=()=>showBio(i));
const prologue=[
 [21,'아파트 엘리베이터',['지안 씨는 늘 먼저 웃는다.','“또 뵙네요.”','일요일엔 교회에서, 평일엔 제빵학원에서. 이 정도면 내 친구들보다 자주 본다.','두 아이의 엄마. 남편이 첫사랑이라는 얘기도 벌써 세 번은 들었다.']],
 [9,'제빵학원, 수업이 끝나갈 무렵',['“저 또 태웠어요.”','@“이번엔 몇 분 초과?”','코에 밀가루를 잔뜩 묻힌 채, 손가락 세 개를 조심스레 펴 보인다.','“……3분.”','@“그건 태운 거 맞네요.”']],
 [32,'제빵학원, 옆자리',['“저 빵 못 굽는 거 소문내는 거 아니죠?”','@“이미 봉사팀 단톡방에…”','“에이, 진짜요?”','지안 씨가 웃으며 내 팔을 툭 쳤다.','~……어라. 나 이 사람이랑 언제 이렇게 편해졌지?']],
 [8,'둘만 남은 실습실',['“가끔은요.”','행주를 개던 손이 잠깐 멎었다.','“엄마 아닌 시간도 필요하더라구요.”','~나 방금 무슨 말을 한 거지.','지안 씨가 내 눈치를 본다. 그제야 나도 웃는 걸 멈췄다.']]
];
const paths=[
 ['“그럼 지안 씨는 지금 뭐 하고 싶어요?”','커피 한 잔',
  [15,'학원 앞 카페',['“저요? …커피 한 잔만 마시고 가고 싶어요.”','지안 씨 앞에 커피가 놓였다. 한참을 바라만 보길래, 입에 안 맞느냐고 물었다.','“아뇨. 뜨거울 때 마셔 보는 게 오랜만이라서요.”']],
  [29,'창가 자리',['“집에선 제 거 타 놓고 애들 챙기다 보면 늘 식어 있거든요.”','지안 씨는 커피를 한 모금 마셨다.','“다음 주에도 여기 올래요?”','식기도 전에 다음 약속이 잡혔다.']]],
 ['“그럼 오늘은 좀 돌아갈까요?”','한 바퀴만 더',
  [3,'아파트 단지 산책로',['한 바퀴를 다 돌고 나니 어느새 우리 동 앞이었다.','@“조심히 들어가세요.”','돌아서려는데 소매 끝이 살짝 당겨졌다.','“저기… 아까 그 얘기요.”']],
  [5,'엘리베이터 앞',['“아무한테나 하는 얘기 아니에요.”','지안 씨가 손끝으로 반지를 만지작거렸다.','엘리베이터 문이 열렸다. 나는 열림 버튼을 눌렀다.','“……저, 한 바퀴만 더 걸어도 돼요?”']]],
 ['“일단 이 빵부터 좀 살려 볼까요?”','둘만 아는 일',
  [20,'불 꺼진 오븐 앞',['“이걸요? 밑에 보셨어요?”','탄 부분을 떼어 내고 반으로 갈랐다. 먹을 만하다고 하자 지안 씨가 소매에 얼굴을 묻고 웃었다.','“진짜 거짓말 못 하시네요.”']],
  [14,'다음 날, 우리 집 앞',['초인종이 울렸다. 어제랑 똑같은 옷차림에, 이번엔 리본까지 묶은 쿠키 한 봉지.','“오늘은 밑에도 멀쩡해요.”','그러고는 복도 끝을 한 번 보고, 목소리를 낮췄다.','“어제 얘긴… 우리끼리만 알기로 해요.”']]]
];
let step=0,branch=-1;
function readPage(){
 const fork=step===3,finish=step===5;
 const [pic,place,paras]=step<4?prologue[step]:paths[branch][step-2];
 $('#scenePic').src=image(pic);$('#scenePic').alt=place+'의 김지안';$('.place').textContent=place;
 $('#chapter').textContent=step<4?'프롤로그　·　3분':paths[branch][1];
 $('#lines').innerHTML=paras.map(t=>{
  const who=t.startsWith('@')?'mine':t.startsWith('~')?'thought':t.startsWith('“')?'say':'';
  return '<p class="'+who+'">'+(who==='thought'?'<small>지안의 속마음</small>':'')+t.replace(/^[@~]/,'')+'</p>'
 }).join('');
 $('#choices').replaceChildren();
 $('.passage').classList.toggle('choosing',fork);
 if(fork)paths.forEach((option,index)=>{
   const b=document.createElement('button');b.textContent=option[0];b.onclick=()=>{branch=index;step=4;readPage()};$('#choices').append(b)
 });
 $('#progress').style.setProperty('--read',(100*(step+1)/6)+'%');
 $('#back').textContent=step===0?'표지로':finish?'다른 대답':'이전 장면';
 $('#next').hidden=fork||finish;
 $('#finalChat').hidden=!finish;
 $('#quickChat').hidden=finish;
 $('#progress').hidden=finish;
 restart($('#scenePic'));restart($('.passage'));window.scrollTo(0,0);
 if(step<3){const preload=new Image();preload.src=image(prologue[step+1][0])}
}
$('#next').onclick=()=>{
 if(step===5||step===3)return;
 step++;readPage();
};
$('#back').onclick=()=>{
 if(!step){location.hash='home';return}
 step=step===5?3:step-1;readPage()
};
const collection=[
 ['일상',[
 [4,'평소의 지안 씨','“아, 저 옷 좀 갈아입고요. …응? 이대로 가도 돼요?”'],
 [10,'약속 장소','“여기요! 저도 방금 왔어요.”'],
 [28,'오늘은 마트에서','“어머. 오늘은 장 보는 날까지 같네요?”'],
 [24,'비워 둔 옆자리','“여기 앉으실래요? 이쪽이 햇빛도 덜 들어요.”'],
 [16,'봉사 모임','“안 드실 줄 알았어요. 그래서 하나 빼 놨지.”'],
 [27,'우산 하나','“같이 써요. 어차피 같은 데 가잖아요.”'],
 [14,'리본까지 묶어서','“저번에 이거부터 드시길래요. 오늘은 이것만 구웠어요.”'],
 [11,'원철의 전화','“응, 오빠. 조심히 와. 나도 아직 안 먹었어.”']]],
 ['제빵학원',[
 [18,'옆자리','“오늘 안 오시는 줄 알았잖아요.”'],
 [22,'이번엔 안 탔어요','“보세요. 밑에도 멀쩡하다니까요?”'],
 [20,'괜히 웃음이 나서','“아, 진짜… 그러다 저 또 태워요.”']]],
 ['마음',[
 [15,'조용히 듣는 사람','“천천히 말씀하세요. 저 오늘 시간 많아요.”'],
 [17,'어디 아파요?','“잠깐만요. 혹시 열 있는 거 아니에요?”'],
 [29,'오늘따라 예쁘다니까','“그럼 평소엔요? …아, 농담이에요.”'],
 [6,'찻잔을 들다 말고','“……잠깐만요. 저를요?”'],
 [25,'교회 앞에서','“아까 같이 오신 분은요? 먼저 가셨어요?”'],
 [13,'괜찮은 척','“그렇죠. 그냥 같은 동네 사람인데… 제가 괜히.”']]],
 ['늦은 밤',[
 [7,'보내지 못한 답장','‘주무세요?’ 네 글자를 썼다. 다 지우고, 또 썼다.'],
 [12,'그 한 줄','‘오늘은 그냥, 지안 씨가 보고 싶었어요.’'],
 [19,'기다린 걸 들켰을 때','“제가… 그렇게 티가 났어요?”'],
 [26,'내가 방금 무슨 말을','“아, 잠깐만요. 지금 저 보지 마세요.”'],
 [5,'네 번째 손가락','“저… 올라가면 애들이 먼저 뛰어나오거든요.”'],
 [30,'한 걸음만','“잠깐만요. 조금만 떨어져 주실래요?”'],
 [23,'여기까지예요','“그만하세요. 저 지금 장난하는 거 아니에요.”']]],
 ['둘만의 귀갓길',[
 [3,'소매 끝','“우리… 저쪽으로 한 바퀴만 더 돌까요?”'],
 [2,'어깨에 얼굴을 묻고','“……저도요. 저도 보고 싶었어요.”'],
 [1,'다음 엘리베이터','문이 열렸다. 아무도 타지 않았다.']]],
 ['표지와 프롤로그',[
 [31,'화목한 가정의 그녀, 그리고 나…','지안 씨는 늘 먼저 웃는다.'],
 [21,'아침마다','“또 뵙네요.”'],
 [9,'딱 3분','“이번엔 진짜 조금 넘겼는데…”'],
 [32,'둘만 아는 비밀','“에이, 진짜요?”'],
 [8,'말끝이 느려졌다','“엄마 아닌 시간도 필요하더라구요.”']]]
];
let selected=0,shown=[],index=0;
const dialog=$('#lightbox');
function drawAlbum(i){
 selected=i;
 $$('.categories button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 shown=i===0?collection.flatMap(c=>c[1]):collection[i-1][1];
 $('#grid').replaceChildren();
 shown.forEach(([n,label],j)=>{
  const b=document.createElement('button');b.className='card';
  b.innerHTML='<img loading="lazy" src="'+image(n,true)+'" alt=""><span>'+label+'</span>';b.onclick=()=>view(j);$('#grid').append(b)
 });
 restart($('#grid'))
}
['전체',...collection.map(v=>v[0])].forEach((category,i)=>{
 const b=document.createElement('button');b.textContent=category;b.onclick=()=>drawAlbum(i);$('.categories').append(b)
});
function view(n){
 index=(n+shown.length)%shown.length;
 const [pic,title,quote]=shown[index];
 $('#large').src=image(pic);$('#large').alt=title;
 $('figcaption h2').textContent=title;$('figcaption p').textContent=quote;$('#counter').textContent=(index+1)+' / '+shown.length;
 if(!dialog.open){dialog.showModal();document.body.style.overflow='hidden'}
}
$('#closePic').onclick=()=>dialog.close();
dialog.onclose=()=>{document.body.style.overflow=''};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#prevPhoto').onclick=()=>view(index-1);$('#nextPhoto').onclick=()=>view(index+1);
let touchStart;
dialog.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX},{passive:true});
dialog.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>60)view(index+(dx<0?1:-1))},{passive:true});
let route='home';
function display(){
 const path=location.hash.slice(1);
 route=['album','story','profile'].includes(path)?path:'home';
 if(dialog.open)dialog.close();
 $$('.page').forEach(el=>{el.hidden=el.id!==route;el.classList.toggle('active',!el.hidden)});
 $$('nav a').forEach(el=>{if(route===el.dataset.route)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(route==='profile')showBio(0);
 if(route==='story'){step=0;branch=-1;readPage()}
 if(route==='album')drawAlbum(selected);
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',display);
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 const right=e.key==='ArrowRight',left=e.key==='ArrowLeft';
 if(dialog.open){if(left||right){e.preventDefault();view(index+(left?-1:1))}return}
 if(e.key==='Escape'&&route!=='home'){location.hash='home';return}
 if(route==='story'&&(right||left)){e.preventDefault();(left?$('#back'):$('#next')).click()}
 if(route==='home'&&(right||left)){e.preventDefault();setCover((coverId+(right?1:3))%4)}
});
display();

// Let the conversation open at the official work page without the piano playing over it.
document.querySelectorAll('a.talk').forEach(a=>a.addEventListener('click',()=>{
 if(!audio.paused)audio.pause();
}));
