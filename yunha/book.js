(()=>{
 'use strict';
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const root=document.documentElement,bar=$('#bar'),label=$('.sectionlabel'),mark=$('.progress span'),chap=all('.chapter'),cover=$('#cover'),resume=$('.resume');
 const nav=all('#contents nav a');
 const get=k=>{try{return localStorage.getItem('yunha-novel-v1:'+k)}catch{return null}};
 const set=(k,v)=>{try{localStorage.setItem('yunha-novel-v1:'+k,v)}catch{}};
 const style=(field,value)=>{
    const group=all('[data-'+field+']').filter(e=>e.tagName==='BUTTON');
    if(!group.some(el=>el.dataset[field]===value))value=field==='size'?'normal':'night';
    root.dataset[field]=value;
    group.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[field]===value)));
 };
 for(const field of ['paper','size']){
   style(field,get(field));
   all('button[data-'+field+']').forEach(el=>el.addEventListener('click',()=>{
     const v=el.dataset[field];style(field,v);set(field,v);requestPaint();
   }));
 }
 function place(id){
   if(!chap.some(s=>s.id===id)||id==='s1')return;
   resume.href='#'+id;resume.textContent=id.slice(1)+'장 이어 읽기';resume.hidden=false;
 }
 place(get('chapter'));
 let prev='',ticket=0;
 function paint(){
   ticket=0;
   const y=window.scrollY||0,base=cover.offsetHeight;
   const start=y>=base-76;
   const max=Math.max(1,root.scrollHeight-innerHeight-base);
   bar.classList.toggle('fixed',start);
   mark.style.transform='scaleX('+Math.min(1,Math.max(0,(y-base)/max))+')';
   let current=cover;
   if(start){
     current=chap[0];
     for(const block of chap)if(block.getBoundingClientRect().top<Math.max(108,innerHeight*.23))current=block;
   }
   if(prev===current.id)return;
   prev=current.id;
   nav.forEach(a=>{if(a.hash==='#'+prev)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   label.textContent=start?current.querySelector('h2').innerText.replace(/\s+/g,' ').replace(/^(\d\d)\s*/,'$1　'):'';
   if(start){set('chapter',prev);if(prev==='s1')resume.hidden=true;else place(prev)}
 }
 function requestPaint(){if(!ticket)ticket=requestAnimationFrame(paint)}
 window.addEventListener('scroll',requestPaint,{passive:true});window.addEventListener('resize',requestPaint);
 window.addEventListener('pageshow',requestPaint);paint();
 all('[data-open]').forEach(b=>b.addEventListener('click',()=>{const modal=document.getElementById(b.dataset.open);if(modal.showModal)modal.showModal();else modal.setAttribute('open','')}));
 function closeDialog(d){if(d.close)d.close();else d.removeAttribute('open')}
 all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d)
 }}));
 nav.forEach(a=>a.addEventListener('click',()=>closeDialog($('#contents'))));
 const end=$('#end');
 if('IntersectionObserver'in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    end.classList.add('waiting');
    const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){
       end.classList.remove('waiting');io.disconnect()
    }},{rootMargin:'0px 0px -26% 0px'});
    io.observe($('.windows'));
 }
})();
