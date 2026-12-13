'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const groups=[[3,4,12,15,13,16],[2,5,6,7,8,9],[10,11,14,17,18,19],[20,21,22,23,24,25]];
const files={1:'selected.png',26:'phone.webp',27:'pc.webp',28:'door.webp'};
function photo(el,n){
 const g=groups.findIndex(row=>row.includes(n)),i=g<0?0:groups[g].indexOf(n);
 el.style.backgroundImage='url("'+(g<0?files[n]:'assets/roll-'+g+'.webp')+'")';
 el.style.backgroundSize=g<0?'100% 100%':'300% 200%';
 el.style.setProperty('--x',i%3*50+'%');el.style.setProperty('--y',Math.floor(i/3)*100+'%');
}
$$('[data-shot]').forEach(e=>photo(e,+e.dataset.shot));
const tape=$('.tape>div');
tape.innerHTML=('<i></i><span>'+icon('warn')+'<strong>WARNING</strong></span><i></i><span>방송 구역 내 외부인 개입 금지</span>').repeat(9);
function grain(){
 const c=$('#noise'),ctx=c.getContext('2d'),mobile=innerWidth<=740;
 const w=c.width=Math.round(c.clientWidth),h=c.height=Math.round(c.clientHeight);
 const tile=document.createElement('canvas');tile.width=tile.height=210;
 const t=tile.getContext('2d'),im=t.createImageData(210,210);
 let seed=21471;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<im.data.length;i+=4){const v=255*rand();im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
 t.putImageData(im,0,0);ctx.globalAlpha=.079;ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,w,h);
 document.documentElement.style.setProperty('--grain','url('+tile.toDataURL('image/webp',.4)+')');
 ctx.save();ctx.translate(w*(mobile?.015:.449),mobile?.42*w:h*.55);ctx.rotate(-.52);
 for(let j=0;j<3000;j++){
   const x=(rand()-.5)*w*.42,y=(rand()-.5)*h*1.66;
   const r=rand()**7*(mobile?1.25:2.2)+.28;
   ctx.globalAlpha=rand()*.65*(1-Math.abs(x)/(.22*w));ctx.fillStyle=rand()>.14?'#c20519':'#cebec0';
   ctx.fillRect(x,y,r*(rand()*3+.38),r)
 }
 for(let j=0;j<96;j++){
   ctx.globalAlpha=rand()*.19;ctx.fillStyle=rand()>.09?'#da1629':'#a36776';
   ctx.fillRect(-(rand()**2)*w*.38,(rand()-.5)*h*1.7,rand()*w*.36,.4+rand()**6*4)
 }
 ctx.restore()
}
let resizer;addEventListener('resize',()=>{clearTimeout(resizer);resizer=setTimeout(grain,130)});grain();
const ranks=$$('nav a');function tab(){let index=0;ranks.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<=135)index=i});if(innerHeight+scrollY>=document.documentElement.scrollHeight-8)index=ranks.length-1;ranks.forEach((a,i)=>{a.classList.toggle('active',index===i);if(index===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
addEventListener('scroll',tab,{passive:true});tab();
const started=Date.now();setInterval(()=>{$('.rec time').textContent=new Date(Date.now()-started).toISOString().slice(11,19)},1000);
const people=[
 {name:'남지아',tag:'CAM 01',role:'촬영 담당',title:'대답이 늦으면 책상부터 친다. 놀랐냐고 묻는 건 그다음이다.',line:'“어제는 카메라 뺏으면 된다며. 해 봐.”',bio:'현관에서 당신을 위아래로 훑던 금발의 여자. 웃기지도 않는다는 듯 코웃음을 치다, 당신이 말끝을 흐리면 그때부터 활짝 웃는다.',bio2:'후원 액수가 커지면 지유 쪽을 한 번 본다. 둘이 눈을 맞추면 대개 당신 쪽이 곤란해진다.',pics:[15,4,16,17,18,19,20,21,22,23,24,25]},
 {name:'황지유',tag:'CAM 02',role:'촬영 담당',title:'다정한 목소리로 안심시킨 뒤, 당신 얼굴을 확대한다.',line:'“잠깐만. 방금 그 표정, 한 번만 더.”',bio:'휴대폰 너머로 눈을 맞추며 고개를 살짝 기울인다. 당신이 안심하고 입을 여는 순간, 화면을 돌려 채팅창부터 보여 준다.',bio2:'지아가 몰아붙이는 동안엔 조용하다. 둘만 남았을 때야 당신이 제일 듣기 싫어하던 댓글을 소리 내 읽는다.',pics:[13,3,5,6,7,8,9,10,11,12,14]},
 {name:'당신',tag:'TARGET',role:'이달의 대상자',title:'방금 전까지 채팅창에서 제일 시끄럽던 사람. 지금은 말이 없다.',line:'“……잠깐. 저거 내 방이잖아.”',bio:'스물두 살. 남들이 출근할 때 잠들고, 복도에 발소리가 사라져야 택배를 들인다. 밤마다 남의 방송을 보며 훈수를 두는 게 유일한 낙이었다.',bio2:'어젯밤 당신이 남긴 마지막 댓글은 이미 캡처됐다. 문 앞에 선 두 사람이 그걸 번갈아 읽고 있다.',pics:[26,27,1]}
];
const labels=['','선정 통지','작품 표지','렌즈 너머','팔짱을 낀 지아','야간 방송','골치 아픈 대답','단 한 번의 경고','채팅 확인','촬영 중','커피 한 잔','건성으로 치는 박수','웃음이 사라진 순간','카메라 앞에서','거기까지','새벽의 촬영','문을 막은 지아','그래서 뭐','질린 표정','손끝에 걸린 수건','손가락질','마지막 인내심','책상을 내리치며','쏘아보는 눈빛','미션 거절','한 걸음 뒤로','도착한 메시지','방송 다시보기','문 앞의 두 사람'];
const scenes=[
 [27,'03:14  ·  다시보기','“아니, 그냥 카메라 뺏으면 되잖아.\n나였으면 진작에 껐겠다.”',5600],
 [26,'03:15  ·  수신 알림','휴대폰이 울렸다.\n발신자는 Human Life 운영국.',4500],
 [1,'','',3900],
 [26,'현관 앞','똑, 똑.\n영상을 멈췄다. 또 한 번, 똑똑.',4900],
 [28,'남지아','“……대상자 맞네.”',3500],
 [28,'황지유','“생각보다 평범하네?”',3500]
];
const roster=$('#roster');
people.forEach((p,i)=>{
 const e=document.createElement('button');e.className='card';e.setAttribute('aria-label',p.name+' 인물 소개 열기');
 e.innerHTML='<span class="shot"></span><span class="eyebrow">'+icon(i===2?'target':'cam')+p.tag+'</span><span class="cardText"><strong>'+p.name+'<small>'+p.role+'</small><span class="add">'+icon('add')+'</span></strong><span class="caption">'+p.title+'</span></span>';
 photo(e.querySelector('.shot'),p.pics[0]);e.onclick=()=>openView('bio',p.pics,0,p);roster.append(e);
});
const lists=[[2,3,4,27,26,1,12,20,5,15,13,16,11,7,21,25,10,22,9,17,8,24,6,18,14,19,23],...people.map(p=>p.pics)];
let filter=0,limit=8;
const filters=$('#filters'),grid=$('#grid'),more=$('#more');
['전체',...people.map(p=>p.name)].forEach((n,i)=>{
 const b=document.createElement('button');b.innerHTML=n+'<span>'+lists[i].length+'</span>';b.onclick=()=>{filter=i;limit=8;gallery()};filters.append(b)
});
function gallery(){
 [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===filter)));
 const list=lists[filter];grid.replaceChildren();
 list.slice(0,limit).forEach((n,i)=>{const tile=document.createElement('button');tile.className='tile';tile.innerHTML='<span class="shot"></span><span>'+labels[n]+icon('full')+'</span>';photo(tile.firstChild,n);tile.onclick=()=>openView('gallery',list,i);grid.append(tile)});
 more.hidden=list.length<=8;more.innerHTML=limit<list.length?'더 보기　'+Math.min(list.length,limit)+' / '+list.length+icon('forward'):'접기';
}
more.onclick=()=>{if(limit>=lists[filter].length){limit=8;$('#archive').scrollIntoView()}else limit+=8;gallery()};gallery();
let audio,master,enabled=false;
function tone(freq,dur,vol,delay=0,finish=0){
 if(!enabled)return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(freq,t);
 if(finish)o.frequency.exponentialRampToValueAtTime(finish,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.01)
}
function ambience(){if(!enabled||document.hidden)return;tone(48,3.8,.135,0,34);tone(96,3.4,.035,.1,89);tone(66,.35,.14,.4,40);tone(57,.38,.13,.68,41)}
setInterval(ambience,4100);
$('#audio').onclick=async()=>{
 if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)}
 await audio.resume();enabled=!enabled;master.gain.setTargetAtTime(enabled?.65:0,audio.currentTime,.03);
 $('#audio').setAttribute('aria-pressed',String(enabled));$('#audio').setAttribute('aria-label',enabled?'배경음 끄기':'배경음 켜기');$('#audio b').textContent=enabled?'ON':'OFF';$('#audio use').setAttribute('href',enabled?'#loud':'#sound');if(enabled){tone(630,.18,.08);ambience()}
};
const dlg=$('#viewer'),still=$('#still'),sub=$('#sub'),person=$('#person'),track=$('#track'),toggle=$('#toggle');
let mode='',shots=[],at=0,who,playing=false,stamp=0,elapsed=0,frame,lastFocus;
function openView(type,list,i=0,p){
 lastFocus=document.activeElement;mode=type;shots=list;at=i;who=p;dlg.className=type;person.hidden=type!=='bio';toggle.hidden=type!=='intro';
 if(p){person.innerHTML='<div class="eyebrow">'+p.role+'</div><h3>'+p.name+'</h3><blockquote>'+p.line+'</blockquote><p>'+p.bio+'</p><p>'+p.bio2+'</p>'}
 track.replaceChildren();list.forEach((n,j)=>{let b=document.createElement('button');b.setAttribute('aria-label',(j+1)+'번째 장면');b.onclick=()=>{at=j;render()};track.append(b)});
 playing=type==='intro';dlg.showModal();dlg.scrollTop=0;render()
}
function progress(){
 [...track.children].forEach((e,i)=>{let pct=mode==='intro'?(i<at?1:(i>at?0:Math.min(1,elapsed/scenes[at][3]))):Number(at===i);e.style.setProperty('--pct',pct)})
}
function tick(now){
 if(!playing)return;elapsed+=Math.max(0,now-stamp);stamp=now;
 if(elapsed>=scenes[at][3]){
 if(at<shots.length-1){at++;render();return}else{playing=false;playIcon();progress();return}
 }
 progress();frame=requestAnimationFrame(tick)
}
function playIcon(){toggle.innerHTML=icon(playing?'pause':'play');toggle.setAttribute('aria-label',playing?'일시 정지':'재생')}
function render(){
 cancelAnimationFrame(frame);elapsed=0;stamp=performance.now();
 const n=shots[at],intro=mode==='intro';
 $('#viewCap').textContent=intro?'ON AIR':who?who.tag:'ARCHIVE';
 $('#viewTitle').textContent=intro?'인트로':who?who.name:labels[n];
 $('#counter').textContent=(at+1)+' / '+shots.length;
 photo(still,n);still.setAttribute('aria-label',labels[n]);
 if(!intro||at!==5){still.classList.remove('snap');void still.offsetWidth;still.classList.add('snap')}
 sub.hidden=!intro||!scenes[at]?.[2];if(!sub.hidden){sub.innerHTML='<b>'+scenes[at][1]+'</b>'+scenes[at][2]}
 if(intro&&at===1){tone(870,.35,.12);tone(1140,.5,.08,.16)}
 else if(intro&&at===3){[0,.23,2.3,2.6].forEach(d=>tone(155,.24,.3,d,72))}
 else tone(430,.09,.065);
 $('#prev').disabled=intro&&at===0;
 $('#next').setAttribute('aria-label',intro&&at===shots.length-1?'인트로 닫기':'다음 장면');
 $('#next').innerHTML=icon(intro&&at===shots.length-1?'close':'forward');
 playIcon();progress();if(playing)frame=requestAnimationFrame(tick)
}
function move(dir){if(mode==='intro'){if(at+dir<0)return;if(at+dir===shots.length){dlg.close();return}}at=(at+dir+shots.length)%shots.length;render()}
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
toggle.onclick=()=>{
 if(playing){cancelAnimationFrame(frame);playing=false}
 else{playing=true;if(elapsed>=scenes[at][3]){at=0;render();return}stamp=performance.now();frame=requestAnimationFrame(tick)}playIcon()
};
$('#intro').onclick=()=>openView('intro',scenes.map(x=>x[0]));
dlg.querySelector('.x').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
dlg.onclose=()=>{playing=false;cancelAnimationFrame(frame);lastFocus?.focus({preventScroll:true})};
dlg.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
document.addEventListener('visibilitychange',()=>{if(playing&&document.hidden)toggle.click()});
let finger;still.addEventListener('touchstart',e=>{finger=e.touches[0]},{passive:true});still.addEventListener('touchend',e=>{if(!finger)return;const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx>0?-1:1);finger=null},{passive:true});
let note;
$('#shareBtn').onclick=async()=>{const url=location.href.split('#')[0];try{await navigator.clipboard.writeText(url);clearTimeout(note);$('#toast').textContent='소개 페이지 링크를 복사했어요.';$('#toast').classList.add('show');note=setTimeout(()=>$('#toast').classList.remove('show'),2000)}catch{prompt('소개 페이지 주소',url)}};

;(()=>{
 const form=$('#findCast'), input=$('#castSearch'), clear=$('#clearCast'), count=$('#castCount'), empty=$('#emptyCast');
 const cards=Array.from(roster.children);
 const aliases=['지아 금발 카메라맨 촬영담당자 jia','지유 흑발 카메라맨 촬영담당자 jiyu','주인공 유저 나 대상자 user {{user}}'];
 const normalize=s=>s.normalize('NFC').replace(/\s+/g,'').toLowerCase();
 const keys=people.map((p,i)=>[p.name,p.role,p.tag,...aliases[i].split(' ')].map(normalize));
 function applyFilter(){
   const words=input.value.trim().split(/\s+/).map(normalize);
   const query=normalize(input.value);
   const results=cards.filter((card,i)=>{
     const show=keys[i].some(k=>k.includes(query)) || words.every(w=>keys[i].some(k=>k.includes(w)));
     card.hidden=!show;
     return show;
   });
   clear.hidden=!input.value;
   empty.hidden=results.length!==0;
   count.textContent=(query?'검색 결과 ':'전체 ')+results.length+'명';
   return results;
 }
 input.addEventListener('input',applyFilter);
 input.addEventListener('keydown',e=>{
   if(!e.isComposing && e.key==='Escape' && input.value){e.preventDefault();form.reset()}
 });
 form.addEventListener('reset',e=>{e.preventDefault();input.value='';applyFilter();input.focus({preventScroll:true})});
 form.addEventListener('submit',e=>{
   e.preventDefault();
   const results=applyFilter();
   if(results.length===1){results[0].click();return}
   if(results.length && input.value.trim()){results[0].focus();return}
   input.focus();
 });
 addEventListener('pageshow',applyFilter);
 applyFilter();
 if(location.hash==='#cast' && matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
})();
