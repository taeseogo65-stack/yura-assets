// The wind passes through each illustration once, as the reader reaches it.
(() => {
  'use strict';
  const stage = document.querySelector('#stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const birds = document.querySelector('#swifts');
  const folio = document.querySelector('#windleaf');

  function drawSwifts(ctx, width, height, time) {
    ctx.fillStyle = '#263338';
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

  function drawLeaf(ctx, width, height, time) {
    const t = Math.min(1, time / 5.8);
    const x = width * (.78 - .93 * t);
    const y = height * (.43 + .32 * t + .048 * Math.sin(t * 9));
    const scale = Math.min(width, height) * (.013 + .017 * t);
    const twist = Math.sin(t * 7.5 + .55);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.16 - .36 * Math.sin(t * 8));
    ctx.scale(scale, scale);
    ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 8);
    ctx.fillStyle = twist > 0 ? '#e6dec5' : '#a8ae9f';
    ctx.beginPath();
    ctx.moveTo(-1.35, -.22);
    ctx.bezierCurveTo(-.2, .18, .26, -.48, 1.45, -.62);
    ctx.lineTo(1.04, -.62 + twist * .68);
    ctx.bezierCurveTo(.68, -.49 + twist * .98, -.46, .28 + twist * .74, -1.35, -.22);
    ctx.fill();
    ctx.restore();
  }

  function sceneMotion(canvas, draw, duration) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let width = 0, height = 0, request = 0, started = null, lastDraw = -100;
    let inView = false, played = false;
    function clear() {
      cancelAnimationFrame(request);
      request = 0;
      ctx.clearRect(0, 0, width, height);
    }
    function render(now) {
      if (started === null) started = now;
      const time = (now - started) / 1000;
      if (time >= duration) {
        played = true;
        clear();
        return;
      }
      if (now - lastDraw >= 30) {
        ctx.clearRect(0, 0, width, height);
        draw(ctx, width, height, time);
        lastDraw = now;
      }
      request = requestAnimationFrame(render);
    }
    function update() {
      const visible = inView && !document.hidden && !reduced.matches &&
        ['opening', 'reading'].includes(stage.dataset.view);
      if (!visible) {
        clear();
        started = null;
      } else if (!request && !played) {
        request = requestAnimationFrame(render);
      }
    }
    new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .2;
      update();
    }, {threshold:[0,.2]}).observe(canvas);
    stage.addEventListener('entrance-reset', () => {
      played = false;
      started = null;
      clear();
    });
    stage.addEventListener('threshold-open', update);
    stage.addEventListener('reading-ready', update);
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', update);
    update();
  }

  sceneMotion(birds, drawSwifts, 6.1);
  sceneMotion(folio, drawLeaf, 5.8);
})();
