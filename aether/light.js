// The wind passes through each illustration once, as the reader reaches it.
(() => {
  'use strict';
  const stage = document.querySelector('#stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const birds = document.querySelector('#swifts');

  function drawSwifts(ctx, width, height, time) {
    ctx.fillStyle = city.classList.contains('night') ? '#cbe4ff' : '#263338';
    const scale = Math.min(width / 780, 1.4);
    for (let i = 0; i < 7; i++) {
      const progress = (time - i * .19) / 4.7;
      if (progress < 0 || progress > 1) continue;
      const depth = (i * 3 % 7) / 7;
      const x = width * (.29 + progress * .84 + depth * .048);
      const y = height * (.46 - .29 * Math.sin(progress * 1.54)
        - depth * .056 + .022 * Math.sin(progress * 6.5 + i));
      const span = (5 + depth * 5.2) * scale * (1 + progress * .25);
      const flap = Math.sin(time * (5 + .3 * i) + i);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-.18 + progress * .12);
      ctx.scale(span, span);
      ctx.globalAlpha = Math.min(1, progress * 8) * (.67 + depth * .25);
      ctx.beginPath();
      ctx.moveTo(-1.25, -.35 - .5 * flap);
      ctx.quadraticCurveTo(-.35, -.19, 0, .14);
      ctx.quadraticCurveTo(.34, -.14, 1, -.37 - .68 * flap);
      ctx.quadraticCurveTo(.52, .18, .08, .27);
      ctx.lineTo(-.14, .37);
      ctx.lineTo(-.1, .24);
      ctx.quadraticCurveTo(-.61, .09, -1.25, -.35 - .5 * flap);
      ctx.fill();
      ctx.restore();
    }
  }

  const city = document.querySelector('#city');
  const bell = document.querySelector('#bell');
  const twilight = document.querySelector('#twilight');
  const sky = document.querySelector('#skyline');
  const dayLabel = sky.alt;
  const air = document.querySelector('#air');
  const dust = air.getContext('2d');
  const flight = birds.getContext('2d');
  const field = document.querySelector('.signature-field');
  const tall = matchMedia('(max-aspect-ratio:4/5)');
  let night = false, flying = -10000, nextFrame = 0, lastDraw = 0, since = 0;
  let width, height, view, sign, artWidth, artHeight, artX, artY;
  let showBell = -9000;
  const sparks = [];
  const random = (min,max)=>min + Math.random()*(max-min);
  const pollen = Array.from({length:66},()=>({
    x:Math.random(), y:Math.random(), size:random(.5,1.75),
    phase:random(0,Math.PI*2), drift:random(.009,.035)
  }));

  function resize() {
    const scale = Math.min(devicePixelRatio || 1,1.5);
    width = air.clientWidth;
    height = air.clientHeight;
    for (const [canvas,ctx] of [[air,dust],[birds,flight]]) {
      canvas.width = Math.round(width*scale);
      canvas.height = Math.round(height*scale);
      ctx?.setTransform(scale,0,0,scale,0,0);
    }
    const art = sky.getBoundingClientRect();
    artX=art.x;artY=art.y;artWidth=art.width;artHeight=art.height;
    sign=field.getBoundingClientRect();
  }
  new ResizeObserver(resize).observe(air);
  new ResizeObserver(resize).observe(field);
  resize();

  twilight.addEventListener('click',()=>{
    night = !night;
    city.classList.toggle('night',night);
    twilight.setAttribute('aria-pressed',String(night));
    twilight.title=night?'낮 풍경 보기':'야경 보기';
    sky.alt=night?'달빛 비친 바다 위, 아카데미의 종탑과 회랑에 금빛 불이 켜졌다.':dayLabel;
    document.querySelector('#announcement').textContent=sky.alt;
    update();
  });
  bell.addEventListener('click',()=>{
    const now=performance.now();
    if (now-showBell<1250) return;
    showBell=now;
    flying=now;
    bell.classList.remove('ringing');
    void bell.offsetWidth;
    bell.classList.add('ringing');
    stage.dispatchEvent(new Event('chime'));
    document.querySelector('#announcement').textContent='아카데미의 종이 울립니다.';
    update();
  });

  function star(x,y,r,opacity,color='#fff6c7') {
    if (opacity<=0 || r<=0) return;
    dust.save();dust.globalAlpha=Math.min(1,opacity);
    dust.fillStyle=color;
    dust.translate(x,y);dust.scale(r,r);
    dust.beginPath();dust.moveTo(0,-1.4);
    dust.quadraticCurveTo(.08,-.06,1,0);
    dust.quadraticCurveTo(.08,.06,0,1.4);
    dust.quadraticCurveTo(-.08,.06,-1,0);
    dust.quadraticCurveTo(-.08,-.06,0,-1.4);
    dust.fill();dust.restore();
  }
  function gleams(time) {
    const points=tall.matches?[[.50,.37],[.404,.57],[.599,.63],[.23,.374],[.686,.28]] :
      [[.5,.263],[.453,.547],[.547,.611],[.38,.264],[.75,.419]];
    const box=document.querySelector('.hall').getBoundingClientRect();
    for(const [i,[x,y]] of points.entries()) {
      const glow=Math.pow(Math.max(0,Math.cos(time*1.73-i*1.31)),9);
      star(box.x+box.width*x,box.y+box.height*y,glow*(i?10:21),glow*.91,'#fffdeb');
    }
  }
  function starlight(time) {
    for (const [i,p] of pollen.entries()) {
      if (!night && i>32) break;
      const skyPoint=night&&i>=32;
      const x = skyPoint ? p.x : (tall.matches ? .61+p.x*.245 : .79+p.x*.145);
      const y = skyPoint ? p.y*(tall.matches ? .21 : .135) : (tall.matches ? .695 : .652)+p.y*(tall.matches ? .038 : .035);
      const shine=Math.pow(Math.max(0,Math.sin(time*(skyPoint?1.15:2.35)+p.phase)),8);
      star(artX+x*artWidth,artY+y*artHeight,p.size*shine*(skyPoint?1.6:2.7),shine*.9,night?'#ffedbf':'#edffff');
    }
    const box=bell.getBoundingClientRect();
    const glint=Math.pow(Math.max(0,Math.sin(time*1.2)),12);
    star(box.x+box.width*.5,box.y+box.height*.55,glint*10,glint);
  }
  function floating(time) {
    for (const [i,p] of pollen.entries()) {
      const x=((p.x+p.drift*time*.29)%1)*width+Math.sin(time*.66+p.phase)*13;
      const y=((p.y+1-time*p.drift%1)%1)*height;
      const pulse=(1+Math.sin(time*.98+p.phase))*.45;
      if (view==='reading' && (i>24||y>height*.78))continue;
      if(i%7===0)star(x,y,pulse*3.6,pulse*.8);
      else {
        dust.beginPath();
        dust.arc(x,y,p.size,0,Math.PI*2);
        dust.fillStyle='rgba(255,240,192,'+pulse*.72+')';
        dust.fill();
      }
    }
  }
  function scatter(x,y,count,radius) {
    const start=performance.now();
    for(let i=0;i<count;i++){
      const angle=random(0,Math.PI*2),d=random(.3,1)*radius;
      sparks.push({x,y,start,dx:Math.cos(angle)*d,dy:Math.sin(angle)*d-radius*.65,life:random(360,990),size:random(1.2,4.6)});
    }
    if(sparks.length>85)sparks.splice(0,sparks.length-85);
  }
  function fire(now) {
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i], t=(now-p.start)/p.life;
      if(t>=1){sparks.splice(i,1);continue;}
      const x=p.x+p.dx*t, y=p.y+p.dy*t;
      star(x,y,p.size*(1-t*t),1-t,'#87dcff');
    }
  }
  let lastPoint=0;
  stage.addEventListener('quill-moved',e=>{
    if(!e.detail||reduced.matches||performance.now()-lastPoint<35)return;
    lastPoint=performance.now();
    scatter(e.detail.x,e.detail.y,2,28);
  });

  function draw(now) {
    nextFrame=requestAnimationFrame(draw);
    if(now-lastDraw<32)return;
    lastDraw=now;
    const time=now/1000,elapsed=(now-since)/1000;
    dust.clearRect(0,0,width,height);
    if(view==='gate')gleams(time);
    if(view==='reading' && city.hasAttribute('data-current')){
      flight.clearRect(0,0,width,height);
      if(now-flying<6100)drawSwifts(flight,width,height,(now-flying)/1000);
      starlight(time);
    }
    if(view==='illuminating' && elapsed<1.48){
      const radius=sign.width*.52;
      const phase=(elapsed/1.48);
      for(let i=0;i<9;i++){
        const a=phase*2+i*Math.PI*2/9;
        const x=sign.x+sign.width*.5+Math.cos(a)*radius*(1+phase*.4);
        const y=sign.y+sign.height*.5+Math.sin(a)*radius*(1+phase*.4)-phase*phase*radius*2;
        star(x,y,5*Math.sin(phase*Math.PI),1-phase*.35,'#57bbff');
      }
    }
    if(view!=='reading'||city.hasAttribute('data-current'))floating(time);
    fire(now);
  }
  function update() {
    if(view!==stage.dataset.view) {
      since=performance.now();
      view=stage.dataset.view;
      if(view==='reading')flying=since;
      if(view==='illuminating'&&!reduced.matches){
        sign=field.getBoundingClientRect();
        scatter(sign.x+sign.width/2,sign.y+sign.height/2,31,sign.width*.96);
      }
    }
    if(!dust||!flight)return;
    cancelAnimationFrame(nextFrame);
    dust.clearRect(0,0,width,height);
    flight.clearRect(0,0,width,height);
    if(!document.hidden&&!reduced.matches&&view!=='dark'&&view!=='prologue'&&(view!=='reading'||city.hasAttribute('data-current')))
      nextFrame=requestAnimationFrame(draw);
  }
  new MutationObserver(update).observe(stage,{attributes:true,attributeFilter:['data-view']});
  stage.addEventListener('scene-change',update);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',update);
  update();
})();
