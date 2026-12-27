(()=>{
 'use strict';
 const music=document.querySelector('#music'), toggle=document.querySelector('#sound'), state=toggle.querySelector('.state');
 let wanted=true, active=false, waiting=false, generation=0;
 function show(on,message){
   active=on;
   toggle.setAttribute('aria-pressed',String(on));
   state.textContent=on?'ON':message||'OFF';
   toggle.title=on?'배경음악 끄기':message==='오류'?'음악 다시 불러오기':'배경음악 재생';
   toggle.setAttribute('aria-label',toggle.title);
 }
 function cancel(){
   ++generation; waiting=false;
   music.pause();
   show(false,wanted?'재생':'OFF');
 }
 function play(){
   if(!wanted||document.hidden||active||waiting)return;
   const id=++generation;
   waiting=true;
   if(music.error)music.load();
   function failed(){
     if(id!==generation)return;
     waiting=false;
     show(false,music.error?'오류':'재생');
   }
   try{
     const p=music.play();
     if(p)p.then(()=>{if(id===generation){waiting=false;if(!music.paused)show(true)}}).catch(failed);
     else waiting=false;
   }catch{failed()}
 }
 music.addEventListener('playing',()=>{
   if(!wanted||document.hidden){cancel();return}
   waiting=false;show(true);
 });
 music.addEventListener('pause',()=>{
   if(music.paused){waiting=false;show(false,wanted?'재생':'OFF')}
 });
 music.addEventListener('error',()=>{waiting=false;show(false,'오류')});
 toggle.addEventListener('click',()=>{
   if(active||waiting){wanted=false;cancel()}
   else{wanted=true;play()}
 });
 function first(e){
   if(!wanted||active||toggle.contains(e.target)||e.metaKey||e.ctrlKey||e.altKey)return;
   play();
 }
 for(const type of ['pointerup','click','touchend','keydown'])document.addEventListener(type,first,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();else play()});
 addEventListener('pagehide',cancel);
 addEventListener('pageshow',play);
 play();
})();

