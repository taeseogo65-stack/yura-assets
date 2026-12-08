(() => {
  'use strict';
  const canvas = document.querySelector('#light');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = document.querySelector('#stage');
  const city = document.querySelector('.city');
  const corridor = document.querySelector('.cloister');
  const archive = document.querySelector('.archive');
  const binding = document.querySelector('#binding');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const portrait = matchMedia('(max-aspect-ratio:4/5)');
  const tau = Math.PI*2;
  let w=0,h=0,frame=0,last=0;
  let burst=null;
  let pageFlare=null;
  const frac = n => n-Math.floor(n);
  const seeds = Array.from({length:32},(_,i)=>frac(Math.sin((i+11)*78.233)*43758.545));

  function sizeCanvas() {
    const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,1.5);
    w=rect.width;h=rect.height;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function glint(x,y,r,color,alpha) {
    if(alpha<=0 || r<.2) return;
    ctx.globalAlpha=Math.min(1,alpha);ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(x,y-r*1.7);ctx.quadraticCurveTo(x+.18*r,y-.18*r,x+r,y);
    ctx.quadraticCurveTo(x+.18*r,y+.18*r,x,y+r*1.7);
    ctx.quadraticCurveTo(x-.18*r,y+.18*r,x-r,y);
    ctx.quadraticCurveTo(x-.18*r,y-.18*r,x,y-r*1.7);ctx.fill();
    ctx.globalAlpha=1;
  }
  function bloom(x,y,r,color) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,'transparent');
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function artMap(section,xAlign,yAlign) {
    const img=section.querySelector('.scene-art img');
    if(!img.naturalWidth) return null;
    const box=img.getBoundingClientRect();
    if(box.bottom<0 || box.top>h) return null;
    const scale=Math.max(box.width/img.naturalWidth,box.height/img.naturalHeight);
    const width=img.naturalWidth*scale, height=img.naturalHeight*scale;
    return {x:box.left+(box.width-width)*xAlign,y:box.top+(box.height-height)*yAlign,width,height};
  }
  function mapped(map,x,y) { return [map.x+map.width*x,map.y+map.height*y]; }

  // The curve follows the ribbon painted into each edition of the cover.
  const currents={
    tall:[[.335,.935],[.656,.911],[.730,.895],[.634,.847],[.379,.813],[.225,.757],[.232,.713],[.343,.679]],
    wide:[[.240,.969],[.364,.936],[.411,.903],[.388,.865],[.270,.829],[.146,.785],[.111,.746],[.132,.720]]
  };
  function currentPoint(points,phase,map) {
    const value=phase*(points.length-1),i=Math.min(points.length-2,Math.floor(value));
    const t=value-i;
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(i+2,points.length-1)];
    const axis=k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);
    return mapped(map,axis(0),axis(1));
  }
  function runningLight(map,t,tall) {
    const phase=frac(t*.16),points=tall?currents.tall:currents.wide;
    const envelope=Math.sin(phase*Math.PI);
    for(let i=0;i<12;i++){
      const tail=Math.max(0,phase-(12-i)*.006);
      const a=currentPoint(points,tail,map),b=currentPoint(points,Math.min(phase,tail+.006),map);
      ctx.strokeStyle='rgba(169,255,242,'+(envelope*(i+1)/18)+')';
      ctx.lineWidth=1.1+i*.12;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
    }
    const [x,y]=currentPoint(points,phase,map);
    bloom(x,y,14,'rgba(43,255,220,'+(envelope*.50)+')');
    glint(x,y,3,'#dcfff3',envelope);
  }
  function sunrise(t) {
    const tall=portrait.matches;
    const art=artMap(city,tall ? .51 : .5,tall ? .45 : .46);
    if(!art) return;
    runningLight(art,t,tall);
    const [sx,sy]=mapped(art,tall ? .499 : .411,tall ? .124 : .182);
    const radius=art.width*(tall ? .178 : .099);
    // A glint travels along the engraved arc, leaving the broken part dark.
    const angle=-Math.PI+(t*.21)%(Math.PI*.92);
    const x=sx+radius*Math.cos(angle),y=sy+radius*Math.sin(angle);
    glint(x,y,2.1+2*Math.pow(Math.sin(t*.8),2),'#fff9cb',.92);
    bloom(x,y,14,'rgba(255,226,104,.47)');
    for(let i=0;i<14;i++){
      const s=seeds[i], p=frac(s+t*(.035+.014*s));
      const xx=(frac(s*7.12)+Math.sin(t*.42+i)*.012)*art.width+art.x;
      const yy=art.y+art.height*(.98-p*.49);
      const a=Math.pow(Math.sin(Math.PI*p),1.2);
      glint(xx,yy,1.3+2.2*s,i%4?'#fff0a1':'#adfff7',a*(.65+.32*Math.sin(t*2+i)));
    }
  }
  function cloisterLight(t) {
    const art=artMap(corridor,.5,.52);
    if(!art) return;
    const [x,y]=mapped(art,.496,.402);
    const beat=.5+.5*Math.sin(t*2.6);
    bloom(x,y,Math.min(w,h)*(.064+.025*beat),'rgba(36,255,212,'+(.16+.12*beat)+')');
    const width=Math.min(w,h)*.113;
    // Orbit the illustrated light without obscuring its inked wings.
    for(let i=0;i<10;i++){
      const phase=t*(.42+.05*seeds[i])+i*.83;
      const r=width*(.20+.90*seeds[i]);
      const xx=x+Math.cos(phase)*r;
      const yy=y+Math.sin(phase)*r*.43-(xx-x)*.43;
      glint(xx,yy,1.0+2.3*seeds[i],i%3?'#bffff0':'#fff3bc',.38+.5*Math.pow(Math.sin(phase),2));
    }
  }
  function cutline(section,t) {
    const y=section.getBoundingClientRect().top+h*.049;
    if(y<8 || y>h-8) return;
    const mix=Math.sin(Math.PI*y/h);
    const sway=Math.min(54,w*.055);
    const curve=p=>y+Math.sin(p*tau-.7)*sway*.44+(p-.5)*sway;
    for(let line=0;line<2;line++){
      const gradient=ctx.createLinearGradient(0,0,w,0);
      gradient.addColorStop(0,'transparent');
      gradient.addColorStop(.25,'rgba(82,244,213,'+mix*.58+')');
      gradient.addColorStop(.52,'rgba(255,240,163,'+mix*.84+')');
      gradient.addColorStop(.85,'rgba(96,241,214,'+mix*.42+')');
      gradient.addColorStop(1,'transparent');
      ctx.lineWidth=line ? .75 : 1.55;ctx.strokeStyle=gradient;ctx.beginPath();
      for(let i=0;i<=50;i++){
        const p=i/50;
        const yy=curve(p)+line*(4+Math.sin(p*tau)*3);
        if(!i)ctx.moveTo(0,yy);else ctx.lineTo(p*w,yy);
      }
      ctx.stroke();
    }
    for(let i=0;i<5;i++){
      const p=frac(t*.09+seeds[i]);
      glint(w*p,curve(p),2.0+2.5*seeds[i],'#ffeb9e',mix*Math.sin(p*Math.PI));
    }
  }
  function doorway(t) {
    if(!burst) return;
    const p=(t-burst.start)/1.35;
    if(p<0 || p>1){burst=null;return}
    const cx=w*.5,cy=h*.49;
    const ease=1-Math.pow(1-p,2);
    const reach=Math.min(w,h)*.85;
    const fade=Math.sin(Math.PI*p)*Math.pow(1-p,.5);
    for(let i=0;i<32;i++){
      const s=seeds[i], a=(i+s*.64)*tau/32, d=reach*(.06+ease*(.29+.92*s));
      const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.74;
      ctx.strokeStyle=i%3?'rgba(255,219,140,'+fade*.8+')':'rgba(147,255,240,'+fade*.8+')';
      ctx.lineWidth=s*1.9+.7;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x-Math.cos(a)*(.012+.06*s)*reach*(1-p),y-Math.sin(a)*(.012+.06*s)*reach*.74*(1-p));
      ctx.stroke();
      if(i%3===0)glint(x,y,1+3*s,'#ffefb5',fade);
    }
    bloom(cx,cy,reach*(.07+.35*p),'rgba(242,192,88,'+(1-p)*.25+')');
  }
  function pageLight(t) {
    if(!pageFlare)return;
    const p=(t-pageFlare.start)/1.2;
    if(p<0 || p>1){pageFlare=null;return}
    const b=binding.getBoundingClientRect();
    if(b.bottom<0 || b.top>h)return;
    const cx=b.left+b.width*.5,cy=b.top+b.height*.75;
    const dir=pageFlare.direction;
    for(let i=0;i<14;i++){
      const s=seeds[i], q=frac(s*8.13);
      const x=cx+dir*b.width*(.045+(1-Math.pow(1-p,2))*(s*.38+.015));
      const y=cy-b.height*(q*.46+p*.16)+Math.sin(p*Math.PI)*b.height*.05;
      glint(x,y,1.3+s*2.2,i%4?'#bdfff1':'#ffdf8a',Math.sin(Math.PI*p)*.88);
    }
  }
  function draw(now) {
    frame=0;
    if(reduced.matches || document.hidden)return;
    if(now-last>=32){
      last=now;const t=now/1000;
      ctx.clearRect(0,0,w,h);
      const view=stage.dataset.view;
      if(view==='opening' || view==='reading'){
        sunrise(t);cloisterLight(t);
        cutline(corridor,t);cutline(archive,t);
        doorway(t);pageLight(t);
      }
    }
    frame=requestAnimationFrame(draw);
  }
  let previousSpread=0;
  stage.addEventListener('threshold-open',()=>{burst={start:performance.now()/1000};previousSpread=0;pageFlare=null});
  stage.addEventListener('folio-turn',event=>{
    const spread=event.detail.spread;
    pageFlare={start:performance.now()/1000,direction:spread>previousSpread?-1:1};previousSpread=spread;
  });
  function resume() {
    cancelAnimationFrame(frame);
    if(!reduced.matches && !document.hidden)frame=requestAnimationFrame(draw);
    else if(w && h)ctx.clearRect(0,0,w,h);
  }
  sizeCanvas();resume();
  window.addEventListener('resize',sizeCanvas);
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
})();
