const $=id=>document.getElementById(id);
const entry=$('entry'),paper=$('paper'),book=$('book'),canvas=$('ink'),ctx=canvas.getContext('2d');
let timer,draw=false,marks=0,typed=false,last;
const symbols=['ᚨ','ᛇ','ᚱ','ᛟ','ᚱ','ᛇ','ᚨ'];
const runeRow=document.querySelector('.runes');
for(const symbol of symbols){const span=document.createElement('span');span.textContent=symbol;runeRow.append(span)}
function update(){const signed=typed?$('name').value.trim().length>0:marks>3;$('enter').disabled=!signed;$('hint').hidden=typed||marks>0;[...runeRow.children].forEach((s,i)=>s.classList.toggle('lit',signed||i<marks))}
function clearInk(){draw=false;marks=0;ctx.clearRect(0,0,canvas.width,canvas.height);$('name').value='';update()}
function reveal(){if(entry.classList.contains('opened'))return;clearTimeout(timer);entry.classList.add('opened');setTimeout(()=>{paper.hidden=false;canvas.width=900;canvas.height=210;clearInk()},matchMedia('(prefers-reduced-motion: reduce)').matches?10:650)}
$('open').onclick=reveal;timer=setTimeout(reveal,2200);
function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
canvas.onpointerdown=e=>{if(draw)return;draw=true;canvas.setPointerCapture(e.pointerId);last=point(e)};
canvas.onpointermove=e=>{if(!draw||!canvas.hasPointerCapture(e.pointerId))return;const p=point(e),d=Math.hypot(p[0]-last[0],p[1]-last[1]);ctx.lineWidth=4;ctx.strokeStyle='#253546';ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();marks+=d/5;last=p;update()};
canvas.onlostpointercapture=()=>draw=false;
$('clear').onclick=clearInk;$('name').oninput=update;
$('mode').onclick=()=>{typed=!typed;canvas.hidden=typed;$('name').hidden=!typed;$('mode').textContent=typed?'손으로 서명':'글자로 서명';update();if(typed)$('name').focus()};
const nav=document.querySelector('nav'),article=document.querySelector('article');
function chapter(index){const [label,title,...paras]=chapters[index];article.replaceChildren();const h=document.createElement('h2');h.textContent=title;article.append(h);for(const paragraph of paras){const p=document.createElement('p');p.textContent=paragraph;article.append(p)}[...nav.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===index)))}
chapters.forEach(([label],i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>chapter(i);nav.append(b)});chapter(0);
$('enter').onclick=()=>{if($('enter').disabled)return;entry.hidden=true;book.hidden=false;clearInk();chapter(0);article.focus();window.scrollTo(0,0)};
$('back').onclick=()=>{book.hidden=true;entry.hidden=false;paper.hidden=true;entry.classList.remove('opened');window.scrollTo(0,0);$('open').focus();timer=setTimeout(reveal,2200)};
