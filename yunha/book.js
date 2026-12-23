(()=>{
 'use strict';
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const root=document.documentElement,bar=$('#bar'),label=$('.sectionlabel'),mark=$('.progress span'),chap=all('.chapter'),cover=$('#cover'),resume=$('.resume');
 const nav=all('#contents nav a');
 const get=k=>{try{return localStorage.getItem('yunha-novel-v1:'+k)}catch{return null}};
 const set=(k,v)=>{try{localStorage.setItem('yunha-novel-v1:'+k,v)}catch{}};
 const blocks=chap.map(c=>[c,...c.querySelectorAll('p')]);
 function spot(){
   if(scrollY<cover.offsetHeight-bar.offsetHeight-3)return null;
   const line=bar.offsetHeight+24;
   let i=chap.length-1;
   while(i>0 && chap[i].getBoundingClientRect().top>line)i--;
   const ps=blocks[i];
   let left=0,right=ps.length;
   while(left+1<right){
     const mid=(left+right)>>1;
     if(ps[mid].getBoundingClientRect().top<=line)left=mid;else right=mid;
   }
   return ps[left]
 }
 function place(target){
   const host=target?.closest('.chapter');
   if(!host||target.id==='s1'){resume.hidden=true;return}
   resume.href='#'+target.id;resume.textContent=host.id.slice(1)+'장 이어 읽기';resume.hidden=false
 }
 const stored=get('paragraph-v3')||get('chapter');
 if(/^([p][1-6]-\d+|s[1-6])$/.test(stored))place(document.getElementById(stored));
 let previous='',ticket=0,saveTimer=0,lastSaved=stored;
 function remember(){
   clearTimeout(saveTimer);
   const p=spot();
   if(!p||p.id===lastSaved)return;
   lastSaved=p.id;
   set('paragraph-v3',p.id);set('chapter',p.closest('.chapter').id);
   place(p)
 }
 const style=(field,value)=>{
   const group=all('button[data-'+field+']');
   if(!group.some(el=>el.dataset[field]===value))value=field==='size'?'normal':'night';
   root.dataset[field]=value;
   group.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[field]===value)));
 };
 for(const field of ['paper','size']){
   style(field,get(field));
   all('button[data-'+field+']').forEach(el=>el.addEventListener('click',()=>{
     const anchor=spot(),before=anchor?.getBoundingClientRect().top;
     const v=el.dataset[field];style(field,v);set(field,v);
     if(anchor && field==='size')window.scrollBy(0,anchor.getBoundingClientRect().top-before);
     requestPaint();
   }));
 }
 function paint(){
   ticket=0;
   const base=cover.offsetHeight-bar.offsetHeight,y=window.scrollY||0,start=y>=base-2;
   const max=Math.max(1,root.scrollHeight-innerHeight-base);
   bar.classList.toggle('fixed',start);
   mark.style.transform='scaleX('+Math.min(1,Math.max(0,(y-base)/max))+')';
   let current=cover;
   if(start){
     current=chap[0];
     for(const section of chap)if(section.getBoundingClientRect().top<bar.offsetHeight+24)current=section;
     clearTimeout(saveTimer);saveTimer=setTimeout(remember,200)
   }
   if(previous===current.id)return;
   previous=current.id;
   nav.forEach(a=>{if(a.hash==='#'+previous)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   label.textContent=start?current.querySelector('h2').textContent.replace(/^(\d\d)/,'$1　'):'';
 }
 function requestPaint(){if(!ticket)ticket=requestAnimationFrame(paint)}
 addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',requestPaint);
 addEventListener('pageshow',requestPaint);addEventListener('pagehide',remember);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
 document.fonts?.ready.then(requestPaint);
 for(const a of [$('.wordmark'),$('.toplink')])a.addEventListener('click',remember);
 paint();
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
