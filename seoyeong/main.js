const comicText=["홍서영의 서점\n프롤로그  ·  저 유부녀예요\n비가 오면 서점 유리문에서\n남편을 떼어 낸다.\n\n오늘은 조금 늦었다.\n전단 속 그 사람 눈썹이 다 번졌다.\n\n그러게 우산 좀\n챙겨 다니라니까.\n\n어제는 버스 창밖으로 그 사람을 봤다.\n\n같은 색 외투.\n같은 걸음걸이.\n\n한 정거장 더 가서 내렸다.\n뛰어가서 어깨를 톡 두드리고는,\n\n……길을 물어봤다.\n\n그러고 버스를 두 대나 보냈다.\n\n무릎이 아파서.","3월 13일 금요일\n오전 11시 22분\n딸랑.\n어서 오세…….\n아. 또 왔다.\n사흘째 같은 책, 같은 쪽.\n\n오늘도 책보다 내 얼굴을 더 오래 본다.\n\n학생.\n저 유부녀예요.\n\n“남편 있습니다.”\n\n……지금은 찾고\n있는 중이지만요.\n\n거기서 그만뒀어야 했는데.\n\n지금 이 학생, 웃은 건가?","같은 시각   /   계산대 맞은편\n\n내 아내가 나를 찼다.\n\n눈을 뜨니 석 달이 지나 있었다.\n\n거울 속 나는 스무 살이었고,\n\n마흔다섯 살의 나는\n서점 유리문에 붙어 있었다.\n몇 주를 건너편에서 서성였다.\n\n첫마디는 서른 개나 준비했다.\n\n서영이가 ‘누구세요?’ 하면,\n\n그다음 말은 하나도 없었다.","그런데 방금 나는\n나 때문에 차였다.\n\n아, 다행이다.\n\n여보. 아직 나 기다려 주는구나.\n\n……학생.\n내가 그 사람 기다리는 게\n그렇게 우스워요?"];
const $=id=>document.getElementById(id), two=n=>('0'+n).slice(-2)
function url(key){return window.BOOK_IMAGES?.[key] || 'assets/'+key+'.webp'}
function chats(){
 const profile=CHAT_URL.includes('/profile/')
 document.querySelectorAll('.chat').forEach(a=>{a.href=CHAT_URL;a.target='_blank';a.rel='noopener noreferrer'})
 document.querySelectorAll('.destination').forEach(t=>t.textContent=profile?'씨엠이 크랙 프로필로 이동':'크랙 · 홍서영')
}
const pages=[
'“사장님, 책갈피 두 장 가져가도 돼요? 같이 읽을 거라서요.”',
'“그럼요. 저희도 한 장으로 버티다가 하마터면 갈라설 뻔했거든요.”',
'두 애가 독립한 겨울, 우리는 추리소설을 같이 읽기 시작했다.\n\n“여보. 우리 어제 여기서 덮었어?”\n“……그쯤?”',
'“근데 왜 죽은 사람이 셋이야. 나 잘 때까진 하나였는데.”\n\n옆에서 이불이 잘게 떨렸다.',
'그날부터 내 건 살구색, 그 사람 건 남색.\n\n그런데 그이는 꼭 나보다 한 장만 앞서 갔다.',
'이유를 물었더니 그 사람이 말했다.\n\n“그래야 내일 당신이 그 한 장 읽는 동안 난 당신 좀 보지.”',
'그 사람이 사라지고 석 달이 넘었다. 어젯밤에야 나는 그 책을 다시 폈다.\n\n한 장을 다 읽고, 나도 모르게 옆을 봤다.',
'“……네. 두 장 다 가져가세요.”\n\n딸랑. 또 그 학생이다.\n저 학생도 참 이상하지. 책을 펼쳐 놓고 자꾸 나만 본다.']
const captions=['책갈피 두 장','하마터면','그 겨울의 첫 장','죽은 사람이 셋','살구색과 남색','한 장 앞서','어젯밤','책보다 먼저']
let leaf=0
function short(n){leaf=n;$('leaf').src=url('P'+two([8,9,10,11,12,19,13,14][n]));$('leaf').alt=captions[n];$('leafNo').textContent=two(n+1)+' / 08';$('excerpt').textContent=pages[n];$('backLeaf').disabled=n===0;$('nextLeaf').textContent=n===7?'처음으로':'다음 장'}
function swipe(el,cb){let start;el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});el.addEventListener('touchend',e=>{let t=e.changedTouches[0];if(start&&Math.abs(start.clientY-t.clientY)<70&&Math.abs(start.clientX-t.clientX)>55)cb(start.clientX>t.clientX?1:-1);start=null},{passive:true})}
const photoList=[[6,'오후 네 시의 커피'],[16,'가을에 덮은 책'],[17,'선물 포장'],[18,'마지막 한 줄'],[19,'기다리는 사람'],[20,'집에 가는 버스'],[21,'문 닫은 뒤'],[5,'다시 비가 오면']]
let which=0
function photo(n){which=(n+photoList.length)%photoList.length;let [i,alt]=photoList[which];$('zoom').src=url('P'+two(i));$('zoom').alt=alt;$('phototitle').textContent=alt;if(!$('viewer').open)$('viewer').showModal()}
function initHome(){
 if(window.BOOK_IMAGES)document.querySelector('.after a.original')?.remove();if(window.BOOK_IMAGES)document.querySelectorAll('.gLink').forEach(e=>e.href='#game')
 short(0);$('backLeaf').onclick=()=>short(Math.max(0,leaf-1));$('nextLeaf').onclick=()=>short((leaf+1)%8);
 swipe($('leaf'),d=>short(Math.min(7,Math.max(leaf+d,0))))
 $('quip').onclick=e=>{let n=Number(e.target.dataset.ask);if(!n)return;let pressed=e.target.getAttribute('aria-pressed')==='true';if(pressed)n=15;
 $('deskPic').src=url('P'+two(n));$('deskPic').alt=n===15?'책방 문':'계산대에서 대답하는 서영';$('reply').innerHTML=n===3?'“네. 있어요.<br>약속은 안 잡으려고요.”':n===4?'“그걸 말씀드리면 제가<br>책을 어떻게 팔아요.”':'“어서 오세요.<br>찾으시는 책 있으세요?”';document.querySelectorAll('[data-ask]').forEach(e=>e.setAttribute('aria-pressed',Number(e.dataset.ask)===n))}
 photoList.forEach(([i,title],n)=>{let b=document.createElement('button'),im=new Image();im.alt=title;im.loading='lazy';im.src=url('P'+two(i));b.append(im);b.onclick=()=>photo(n);$('gallery').append(b)})
 $('closeImg').onclick=()=>$('viewer').close();$('prevImg').onclick=()=>photo(which-1);$('nextImg').onclick=()=>photo(which+1)
 swipe($('zoom'),d=>photo(which+d));$('viewer').addEventListener('keydown',e=>{if(e.key==='ArrowRight')photo(which+1);if(e.key==='ArrowLeft')photo(which-1)})
}
let lastView=''
function route(){
 const dest=location.hash.slice(1),view=window.GAME_ONLY||dest==='game'?'game':dest==='webtoon'?'comic':'home'
 for(const k of ['comic','game','home'])if($(k))$(k).hidden=k!==view
 if(view==='game'){if(typeof startGame==='function')startGame();else location.replace('game.html')}
 else if(view==='comic'&&!$('strip').children.length){
 comicText.forEach((alt,i)=>{let im=new Image();im.loading=i===0?'eager':'lazy';im.decoding='async';im.src=window.BOOK_IMAGES?url('c'+(i+1)):'hd/comic'+(i+1)+'.png';im.alt=alt;im.width=960;im.height=[3440,3378,2903,2123][i];im.style.height='auto';$('strip').append(im)})
 }
 document.title=view==='comic'?'저 유부녀예요. · 홍서영':view==='game'?'그럼 얼른 오시든가. · 홍서영':'나는 내 아내를 꼬시고 있다. · 홍서영의 서점'
 if(view==='home'&&['profile','cover','short','stories'].includes(dest))requestAnimationFrame(()=>$(dest).scrollIntoView())
 else if(view!==lastView)window.scrollTo(0,0);lastView=view
}
if($('home')) initHome()
addEventListener('hashchange',route)
addEventListener('DOMContentLoaded',()=>{route();chats()})
