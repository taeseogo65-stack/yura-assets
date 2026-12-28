// [그림, 화자, 본문, 다음 장면 또는 선택지]. 선택지에 남긴 기억은 마지막 대화에서 돌아온다.
const gameBook={
start:[1,'서점 앞','한 번만 더. 오늘도 못 알아보면, 그때는 정말 말하자.','stop'],
stop:[3,'홍서영','그 책은 주인이 있어요.','red'],
red:[2,'계산대','붉은색 양장본. 하필이면 우리 둘 다 제일 기다리던 소설의 2권이다.','sorry'],
sorry:[3,'홍서영','아이고, 죄송해요. 제가 깜빡하고 매대에다…….',[
 ['“많이 기다리셨나 봐요. 그분이요.”','patient','kind'],
 ['“혹시 먼저 읽어 보신 거 아니에요?”','read','joke'],
 ['책을 내려놓고 한 걸음 물러선다.','step','space']]],
patient:[5,'홍서영','기다린 건 저고요. 이 양반은 지금…… 좀 늦어요.','patient2'],
patient2:[5,'계산대','책등을 쓸던 손이 멈췄다. 조금 늦었다는 말을, 아내는 꼭 저렇게 한다.','paper'],
read:[6,'홍서영','비닐은 벗겼어요. 습기 차면 책이 우니까.','read2'],
read2:[14,'홍서영','뒤표지는 읽었는데요. 그거는…… 밖에 있잖아요.','paper'],
step:[12,'홍서영','아, 가시라는 말씀이 아니라요. 한 권 더 들여놓을 수 있거든요.','step2'],
step2:[9,'서점','서영이 책을 자기 쪽으로 당긴다. 책장 사이에서 노란 쪽지 한 장이 미끄러져 나왔다.','memo'],
paper:[2,'서점','서영이 책을 들어 올리자 노란 쪽지 한 장이 발치로 떨어졌다.','memo'],
memo:[4,'오래된 쪽지','2권 나오면 한 권 빼 둘 것.\n사장님 먼저 읽지 말 것.','reply'],
reply:[4,'그 아래, 아내의 글씨','그럼 얼른 오시든가.','remember'],
remember:[7,'사라지기 전의 기억','첫 두 줄은 내가 썼다. 마흔다섯이던 내가, 서영이와 한 이불을 덮고 1권을 다 읽던 밤에.','blanket'],
blanket:[8,'그날 밤의 서영','여보, 잠깐. 아직 안 읽었어. 마지막 줄 한 번만 더.','missing'],
missing:[18,'그 뒤로','어느 날 눈을 뜨니 석 달이 흘러 있었다. 기억은 마흔다섯에 멈췄는데, 거울 속의 나는 스무 살이었다.','reserved'],
reserved:[9,'다시, 계산대','몇 주를 망설이다 여기까지 왔다. 아내는 아직도 내가 돌아와야 넘길 첫 장을 남겨 두었다.',[
 ['“마지막 줄은 두 번 읽어야 넘어가죠.”','line','last'],
 ['“커피는 아직도 설탕 반 스푼이에요?”','coffee','sugar'],
 ['“그럼 그분 오실 때까지 기다릴게요.”','chair','wait']]],
line:[14,'홍서영','……책 읽을 때요?','line2'],
line2:[15,'홍서영','그 버릇, 남편한테도 들킨 줄 몰랐는데. 학생이 어떻게 알아요?','order'],
coffee:[13,'그 시절의 식탁','주방에 나란히 서면 아내는 숟가락을 꼭 반만 채웠다. 나머지 반은 내 잔으로.','coffee2'],
coffee2:[15,'홍서영','설탕이요? 학생한테 커피를 타 준 적은 없는데.','order'],
chair:[16,'홍서영','그 사람 기다리는 데는 제가 훨씬 선배인데요.','chair2'],
chair2:[12,'홍서영','같이 기다리면…… 자리가 하나 모자라겠네요. 그 사람이 앉아야 하니까.','order'],
order:[10,'홍서영',s=>({kind:'아까 누가 기다리느냐고 하셨죠. 저 사람, 기다리는 거 하나는 잘했어요.',joke:'……사실은 첫 문장도 읽었어요. 딱 한 줄. 그 사람한테는 비밀이에요.',space:'아까도 그러시더니, 참 이상하네요. 사람 불편하지 않게 딱 한 걸음 물러나는 거.'})[s.open],'pen'],
pen:[11,'홍서영','주문하실 거면 여기 성함 좀 적어 주시겠어요?',[
 ['예전 필체로 쪽지 아래에 답장을 쓴다.','write','hand'],
 ['“서영아. 나야. 많이 늦었지.”','truth','tell'],
 ['내일 오후에 찾으러 오겠다고 한다.','tomorrow','date']]],
write:[4,'쪽지 맨 아래','지금 왔는데. 나도 아직 첫 장 안 읽었어.','ink'],
ink:[5,'홍서영','……학생. 이거, 여기 있던 글씨 보고 따라 쓴 거예요?','ink2'],
ink2:[15,'계산대','서영이 두 줄의 끝을 손톱으로 짚었다. 모음 하나가 늘 줄 아래로 삐져나가는 자리였다.','endPaper'],
truth:[15,'홍서영','……우리 남편, 어디서 만났어요?',s=>s.memory==='wait'?'onechair':'echo'],
onechair:[16,'홍서영','아까 같이 기다리겠다고 하셨잖아요. 그럼, 누굴 기다리겠다는 거예요?','endSeat'],
echo:[17,'홍서영',s=>s.memory==='last'?'아까 그거요. 내가 마지막 줄을 두 번 읽는다는 거. 누가 말해 줬어요?':'반 스푼이라면서요. 나머지 반은 어디에 넣는지, 그것도 알아요?', 'endEcho'],
tomorrow:[12,'홍서영','세 시는 어때요? 두 시에는 책이 안 와 있을 때도 있어서요.','tomorrow2'],
tomorrow2:[6,'홍서영',s=>s.open==='joke'?'그때까진 뒤표지도 안 읽을게요. ……새로 오는 책은요.':'내일 올 책에는 학생 이름 붙여 놓을게요. 이번엔 제가 안 헷갈리게.', 'endTomorrow']
}
const endings={
 endPaper:[5,'한 사람의 필체','쪽지 끝에, 이십 년 동안 보던 글씨가 나란히 놓였다.','노란 쪽지에 답장을 쓴 건 나야. 글씨 따라 쓴 거 아니야. 1권 다 읽던 날 기억나?'],
 endSeat:[16,'빈 의자 하나','아내가 비워 둔 자리를 바라본다. 이제 내 이름을 말할 차례다.','서영아. 기다린다는 건 당신이 날 알아볼 때까지 기다린다는 뜻이었어.'],
 endEcho:[17,'우리만 알던 일','서영이 처음으로 주문장을 덮었다. 대답 하나를 더 듣기 위해서.',''],
 endTomorrow:[6,'내일 오후 세 시','이십여 년 만에 다시 잡는, 아내와의 첫 약속.','내일 세 시에 올게요. 오늘은 왜 이 책을 기다렸는지만 얘기해도 될까요?']
}
const key='seoyeong.vn.2026.r1'
let cache={}
function readSave(){try{return JSON.parse(localStorage.getItem(key))||cache}catch(e){return cache}}
function save(){cache={trace,awards};try{localStorage.setItem(key,JSON.stringify(cache))}catch(e){}}
let trace=[],awards=[],hasStarted=false
const g=$('game'), homeLink=window.GAME_ONLY?'index.html#stories':'#stories', mask=document.createElement('dialog')
mask.id='mask';g.append(mask)
const stage=document.createElement('div');stage.className='stage';g.append(stage)
function startGame(){
 let state=readSave();awards=Array.isArray(state.awards)?state.awards.filter(k=>Object.hasOwn(endings,k)):[]
 trace=Array.isArray(state.trace)&&validate(state.trace)?state.trace:[]
 hasStarted=true;titleScreen()
}
const labels=['첫 번째 선택','두 번째 선택','마지막 선택']
function flags(t){let v=t.map(x=>x[1]).filter(Boolean);return {open:v[0],memory:v[1],last:v[2],n:v.length}}
function getNext(d,s){return typeof d==='function'?d(s):d}
function validate(t){try{if(!t.length||t.length>55||t[0][0]!=='start'||t[0][1])return false
 for(let i=0;i<t.length-1;i++){let [k,v]=t[i+1],nx=getNext(gameBook[t[i][0]][3],flags(t.slice(0,i+1)));if(Array.isArray(nx)?!nx.some(q=>q[1]===k&&q[2]===v):nx!==k||!!v)return false}
 return true}catch(e){return false}}
function titleScreen(){
 stage.innerHTML='<section class="titleview"><img alt="" src="'+url('G01')+'"><div class="greeting"><span class="over">홍서영의 서점 &nbsp;·&nbsp; 미연시</span><h2>그럼 얼른<br>오시든가.</h2><p>스무 살의 얼굴로 돌아온 나.\n아내가 내 몫으로 남겨 둔 책 한 권.</p><div class="titleBtns">'+(trace.length?'<button data-op="resume" class="bright">'+(endings[trace.at(-1)[0]]?'지난 결말 보기':'이어하기')+'</button>':'')+'<button data-op="new" class="'+(trace.length?'':'bright')+'">처음부터</button><button data-op="ends">책갈피 '+awards.length+' / 4</button></div><a class="exit" href="'+homeLink+'">서점으로 돌아가기</a></div></section>'
}
function menu(title,html){
 mask.innerHTML='<header><h3>'+title+'</h3><button data-op="close" aria-label="닫기">×</button></header><div class="modalContents">'+html+'</div>'
 mask.showModal();if(title==='지난 대화'){const x=mask.querySelector('.modalContents');x.scrollTop=x.scrollHeight}
}
function bookMarks(){menu('결말 책갈피',Object.entries(endings).map(([k,[,t,d]])=>awards.includes(k)?'<div class="bookmark got"><b>'+t+'</b><p>'+d+'</p></div>':'<div class="bookmark"><b>아직 펼치지 않은 장</b></div>').join('')+'<p class="smallprint">선택을 달리하면 새로운 결말이 열려요. 모은 책갈피는 처음부터 읽어도 남아요.</p>')}
function transcript(){
 let t='';for(let i=0;i<trace.length;i++){let [k,select]=trace[i],s=flags(trace.slice(0,i+1)),n=gameBook[k]
 if(select){let choice=gameBook[trace[i-1][0]][3].find(x=>x[2]===select)[0]; t+='<div class="quote"><b>나</b><p>'+choice+'</p></div>'}
 if(n)t+='<div><b>'+n[1]+'</b><p>'+getNext(n[2],s)+'</p></div>'}
 menu('지난 대화',t)
}
function picture(i){return '<img class="sceneArt" src="'+url('G'+two(i))+'" alt="" />'}
function lines(s){return s.memory==='last'?'책을 넘긴 건 나였잖아. 당신이 마지막 줄을 두 번 읽을 때까지 기다렸다가.':'나머지 반은 내 잔에 넣었어. 서영아, 우리 집에서 늘 그랬잖아.'}
function play(){
 save();let k=trace.at(-1)[0],s=flags(trace),end=endings[k],n=gameBook[k]
 if(end&&!awards.includes(k)){awards.push(k);save()}
 const [i,t,c,z]=end||n,img=url('G'+two(i)),nx=getNext(z,s),choose=Array.isArray(nx)
 let box='<header class="gameTop"><a href="'+homeLink+'">서점으로</a><button data-op="log">지난 대화</button><button data-op="ends">책갈피 '+awards.length+'/4</button><button data-op="title">메뉴</button></header>'
 if(end){
 box+='<section class="endpage"><div class="endpic">'+picture(i)+'</div><div class="ending"><span class="over">결말 책갈피 &nbsp;·&nbsp; '+two(Object.keys(endings).indexOf(k)+1)+'</span><h2>'+t+'</h2><p>'+c+'</p><div class="carry"><p id="carryline">'+(z||lines(s))+'</p><button data-op="copy">첫마디 복사</button></div><div class="titleBtns"><button data-op="again">선택 다시 하기</button><a class="btn primary chat">대화하러 가기</a></div><small class="destination"></small></div></section>'
 }else{
 let msg=getNext(c,s)
 box+='<div class="scene '+(choose?'choices':'')+'"><div class="sceneBg" style="background-image:url('+img+')"></div><div class="stageArt" '+(!choose?'data-op="next"':'')+'>'+picture(i)+(i===4?'<div class="hand">'+msg+'</div>':'')+'</div><div class="panel"><div class="speaker">'+t+'</div><div aria-live="polite" class="words">'+msg+'</div>'
 if(choose)box+='<div class="pick"><span>'+labels[s.n]+'</span>'+nx.map(([label],j)=>'<button data-op="choose" data-i="'+j+'"><em>'+two(j+1)+'</em>'+label+'</button>').join('')+'</div>'
 box+='<div class="actions"><button data-op="prev" '+(trace.length===1?'disabled':'')+'>이전</button>'+(choose?'':'<button data-op="next" class="next">다음 <i></i></button>')+'</div></div></div>'
 }
 stage.innerHTML=box;stage.scrollTop=0;if(end)chats()
}
function goNext(j){
 if(!trace.length||endings[trace.at(-1)[0]])return
 let n=gameBook[trace.at(-1)[0]],nx=getNext(n[3],flags(trace))
 if(Array.isArray(nx)){if(!nx[j])return;trace.push([nx[j][1],nx[j][2]])}
 else{if(j!==undefined)return;trace.push([nx])}
 play()
}
function chooseAgain(){let locs=trace.map(([k],i)=>Array.isArray(gameBook[k]?.[3])?i:-1).filter(i=>i>=0);menu('다시 고를 장면',locs.map((i,z)=>'<button data-op="jump" data-i="'+i+'">'+labels[z]+' · '+['예약한 책','떠오른 기억','주문장 앞에서'][z]+'</button>').join(''))}
async function copyLine(b){
 const msg=$('carryline').innerText
 try{await navigator.clipboard.writeText(msg);b.textContent='복사했어요'}
 catch(e){let rng=document.createRange();rng.selectNodeContents($('carryline'));window.getSelection().removeAllRanges();window.getSelection().addRange(rng);try{if(!document.execCommand('copy'))throw 0;b.textContent='복사했어요'}catch(e){b.textContent='선택한 문장을 복사해 주세요'}}
}
const ops={
 title:titleScreen,log:transcript,ends:bookMarks,close:()=>mask.close(),new:()=>{if(trace.length>1&&!endings[trace.at(-1)[0]])menu('처음부터 읽을까요?','<p>이어 읽던 자리가 첫 장으로 바뀌어요. 모은 책갈피는 남아요.</p><button data-op="begin">처음부터 읽기</button>');else ops.begin()},
 begin:()=>{mask.close();trace=[['start']];play()},resume:play,next:()=>goNext(),choose:b=>goNext(+b.dataset.i),
 prev:()=>{if(trace.length>1){trace.pop();play()}},again:chooseAgain,jump:b=>{trace=trace.slice(0,+b.dataset.i+1);mask.close();play()},copy:copyLine
}
g.addEventListener('click',e=>{let b=e.target.closest('[data-op]');if(b&&!b.disabled)ops[b.dataset.op]?.(b)})
document.addEventListener('keydown',e=>{
 if(!hasStarted||g.hidden||mask.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(e.key==='Escape'){titleScreen();return}
 if(!stage.querySelector('.scene'))return
 if(['ArrowRight',' ','Enter'].includes(e.key)&&!e.target.closest('button,a')){e.preventDefault();goNext()}
 else if(e.key==='ArrowLeft')ops.prev()
 else if(/^[123]$/.test(e.key))goNext(Number(e.key)-1)
})
