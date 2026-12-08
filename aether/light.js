(() => {
  'use strict';
  const canvas = document.querySelector('#light');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = document.querySelector('#stage');
  const city = document.querySelector('#skyline');
  const gallery = document.querySelector('#cloister img');
  const desk = document.querySelector('#archive .scene-art img');
  const book = document.querySelector('#binding');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-aspect-ratio:4/5)');
  const seeds = Array.from({length:28}, (_, i) => ((i*2654435761)>>>0)/4294967296);
  const palette = ['#ffaf98','#a5a9ff','#ffe4ae','#ea89c4'];
  const full = 2*Math.PI;
  let width=0, height=0, frame=0, lastDraw=0;
  let opened=-10, pageTurned=-10, pageDirection=1, oldSpread=0;

  function resize() {
    const box=canvas.getBoundingClientRect();
    const density=Math.min(window.devicePixelRatio||1,1.5);
    width=box.width;height=box.height;
    canvas.width=Math.round(width*density);
    canvas.height=Math.round(height*density);
    ctx.setTransform(density,0,0,density,0,0);
  }

  // Keep effects attached to their painted light source through cropping and parallax.
  function surface(img,alignX,alignY) {
    const rect=img.getBoundingClientRect();
    if(!img.naturalWidth || rect.bottom<0 || rect.top>height) return null;
    const scale=Math.max(rect.width/img.naturalWidth,rect.height/img.naturalHeight);
    const w=scale*img.naturalWidth,h=scale*img.naturalHeight;
    return {x:rect.left+(rect.width-w)*alignX,y:rect.top+(rect.height-h)*alignY,w,h};
  }
  function halo(x,y,r,color,opacity) {
    if(r<1 || opacity<=0) return;
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
    ctx.globalAlpha=opacity;ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
  }
  function spark(x,y,r,alpha,color) {
    if(alpha<=0 || r<=0) return;
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(1,alpha);ctx.fillStyle=color;
    ctx.beginPath();ctx.moveTo(0,-r*1.6);
    ctx.quadraticCurveTo(r*.14,-r*.14,r,0);ctx.quadraticCurveTo(r*.14,r*.14,0,r*1.6);
    ctx.quadraticCurveTo(-r*.14,r*.14,-r,0);ctx.quadraticCurveTo(-r*.14,-r*.14,0,-r*1.6);
    ctx.fill();ctx.restore();
  }
  function opening(t) {
    const p=(t-opened)/1.35;
    if(p<0||p>1)return;
    const extent=Math.max(width,height),cx=width*.5;
    const cy=(height-extent)*.49+extent*.382;
    const fade=Math.sin(p*Math.PI)*(1-p*.52);
    const reach=Math.min(width,height)*(.26+.72*(1-(1-p)**2));
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<16;i++){
      const a=full*i/16-.5*Math.PI;
      const r=reach*(i%2 ? .8 : 1);
      const tipX=cx+Math.cos(a)*r,tipY=cy+Math.sin(a)*r;
      const ray=ctx.createLinearGradient(cx,cy,tipX,tipY);
      ray.addColorStop(0,'#ffe9c5');ray.addColorStop(.32,palette[i%4]);ray.addColorStop(1,'transparent');
      ctx.globalAlpha=fade*(i%2 ? .29 : .5);ctx.fillStyle=ray;ctx.beginPath();
      ctx.moveTo(cx+Math.cos(a-.1)*r*.08,cy+Math.sin(a-.1)*r*.08);
      ctx.lineTo(cx+Math.cos(a-.035)*r*.78,cy+Math.sin(a-.035)*r*.78);
      ctx.lineTo(tipX,tipY);ctx.lineTo(cx+Math.cos(a+.026)*r*.46,cy+Math.sin(a+.026)*r*.46);
      ctx.closePath();ctx.fill();
      spark(tipX,tipY,1.4+seeds[i]*4,fade*.72,'#ffe5c1');
    }
    halo(cx,cy,reach*.4,'#ffbdad',(1-p)*.46);ctx.restore();
  }
  function exterior(t) {
    const mobile=narrow.matches;
    const plate=surface(city,mobile ? .51 : .5,mobile ? .45 : .46);
    if(!plate)return;
    const x=plate.x+plate.w*(mobile ? .566 : .665),y=plate.y+plate.h*(mobile ? .428 : .419);
    halo(x,y,plate.w*(mobile ? .051 : .032),'#fc527b',.07+.07*(.5+.5*Math.sin(t*.9)));
    // Three small coastal birds pass on the wind. Their wings undulate independently.
    for(let i=0;i<3;i++){
      const p=(t*.029+i*.034)%1;
      if(p>.57)continue;
      const px=plate.x+plate.w*(.17+p*.74);
      const py=plate.y+plate.h*(.36-p*.25+.013*Math.sin(t*.8+i));
      const size=Math.max(2.8,Math.min(7,width*.0048))*(1+i*.11);
      const flap=Math.sin(t*(3.3+i*.27)+i)*size*.60;
      ctx.save();ctx.translate(px,py);ctx.rotate(-.17);
      ctx.fillStyle='#292137';ctx.globalAlpha=.77*Math.min(1,p*24,(.57-p)*20);
      ctx.beginPath();ctx.moveTo(-size,-flap);
      ctx.quadraticCurveTo(-size*.53,flap*.15,0,size*.17);
      ctx.quadraticCurveTo(size*.48,flap*.16,size,-flap*.82);
      ctx.quadraticCurveTo(size*.36,flap*.64,0,size*.44);
      ctx.quadraticCurveTo(-size*.45,flap*.58,-size,-flap);ctx.fill();ctx.restore();
    }
  }
  function galleryLight(t) {
    const mobile=narrow.matches,plate=surface(gallery,.5,.52);
    if(!plate)return;
    const x=plate.x+plate.w*(mobile ? .5 : .589),y=plate.y+plate.h*(mobile ? .335 : .33);
    const radius=plate.w*(mobile ? .218 : .208);
    const breath=.5+.5*Math.sin(t*.72);
    ctx.save();ctx.globalCompositeOperation='screen';
    halo(x,y,radius*.63,'#ed506d',.08+.12*breath);
    // Light beams disperse from the glass towards the shadowed floor.
    for(let i=0;i<3;i++){
      const startX=x+(i-1)*radius*.37;
      const endX=startX-plate.h*(.39+.025*Math.sin(t*.19+i));
      const endY=y+plate.h*.69;
      const beam=ctx.createLinearGradient(startX,y,endX,endY);
      beam.addColorStop(0,'transparent');beam.addColorStop(.22,palette[i]);beam.addColorStop(.74,palette[i]);beam.addColorStop(1,'transparent');
      ctx.globalAlpha=(.035+.024*breath);ctx.fillStyle=beam;
      ctx.beginPath();ctx.moveTo(startX-radius*.035,y);
      ctx.lineTo(startX+radius*.042,y);ctx.lineTo(endX+radius*.40,endY);ctx.lineTo(endX-radius*.19,endY);
      ctx.fill();
    }
    ctx.restore();
    for(let i=0;i<17;i++){
      const seed=seeds[i],p=(seed+t*(.019+.008*seed))%1;
      const xx=x+radius*(seed*2-.9)-plate.h*.34*p+Math.sin(t*.42+i)*4;
      const yy=y+plate.h*(.085+p*.54);
      spark(xx,yy,.8+1.4*seed,.52*Math.sin(Math.PI*p)**2,palette[i%4]);
    }
  }
  function manuscript(t) {
    const mobile=narrow.matches,plate=surface(desk,.5,.08);
    if(!plate)return;
    const x=plate.x+plate.w*(mobile ? .653 : .864),y=plate.y+plate.h*(mobile ? .10 : .076);
    const flicker=.5+.32*Math.sin(t*5.1)+.17*Math.sin(t*8.7);
    halo(x,y,Math.min(plate.w,plate.h)*(.055+.012*flicker),'#ffd19d',.15+.12*flicker);
    const p=(t-pageTurned)/1.13;
    if(p<0 || p>1)return;
    const rect=book.getBoundingClientRect();
    const centerX=rect.left+rect.width*(.5+pageDirection*(.04+.36*p));
    const y1=rect.top+rect.height*.23,y2=rect.top+rect.height*.77;
    ctx.save();ctx.globalCompositeOperation='multiply';
    for(let i=0;i<3;i++){
      const dx=(i-1)*rect.width*.009;
      ctx.fillStyle=palette[i];ctx.globalAlpha=.085*Math.sin(Math.PI*p);
      ctx.beginPath();ctx.moveTo(centerX+dx,y1);ctx.lineTo(centerX+dx+rect.width*.018,y1);
      ctx.lineTo(centerX+dx-rect.width*.061,y2);ctx.lineTo(centerX+dx-rect.width*.091,y2);
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  function draw(now) {
    if(document.hidden||reduced.matches)return;
    if(now-lastDraw>=32){
      lastDraw=now;ctx.clearRect(0,0,width,height);
      if(stage.dataset.view==='reading' || stage.dataset.view==='opening'){
        const seconds=now/1000;exterior(seconds);galleryLight(seconds);manuscript(seconds);opening(seconds);
      }
    }
    frame=requestAnimationFrame(draw);
  }
  function reset() {
    cancelAnimationFrame(frame);
    ctx.clearRect(0,0,width,height);
    if(!reduced.matches&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  stage.addEventListener('threshold-open',()=>{opened=performance.now()/1000;pageTurned=-10;oldSpread=0});
  stage.addEventListener('folio-turn',event=>{
    pageDirection=event.detail.spread>oldSpread?-1:1;
    oldSpread=event.detail.spread;pageTurned=performance.now()/1000;
  });
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',reset);
  reduced.addEventListener('change',reset);
  resize();reset();
})();
