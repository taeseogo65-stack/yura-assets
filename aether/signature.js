(() => {
  'use strict';
  const stage = document.querySelector('#stage');
  const form = document.querySelector('#signature-form');
  const pad = document.querySelector('#signature-pad');
  const ctx = pad.getContext('2d');
  const name = document.querySelector('#signature-name');
  const switchMode = document.querySelector('#signature-mode');
  const clear = document.querySelector('#signature-clear');
  const confirm = document.querySelector('#signature-enter');

  const prompt = form.querySelector('#signature-title');
  const settleTime = 2200;
  form.style.setProperty('--settle',settleTime+'ms');
  let lines = [];
  let activePointer = null;
  let inkLength = 0;
  let typing = !ctx;
  let composing = false;
  let pending = 0;
  let glowFrame = 0;
  let glow = 0;

  function stopCountdown() {
    clearTimeout(pending);
    form.removeAttribute('data-waiting');
    pending = 0;
  }

  function settleSignature() {
    stopCountdown();
    updateControls();
    if (!confirm.disabled && !composing && stage.dataset.view === 'signing') {
      // Restart the rim on each new stroke or IME edit.
      void form.offsetWidth;
      form.setAttribute('data-waiting','');
      pending = setTimeout(() => form.requestSubmit(), settleTime);
    }
  }

  function hasName() {
    return /[^\p{White_Space}\p{Cf}\p{Cc}]/u.test(name.value);
  }

  function updateControls() {
    const valid = typing ? hasName() : inkLength >= 8 && activePointer === null;
    prompt.hidden = typing || lines.length > 0;
    confirm.disabled = composing || !valid;
    clear.disabled = typing ? !name.value : !lines.length;
  }

  function applyMode() {
    pad.hidden = typing;
    name.hidden = !typing;
    switchMode.disabled = !ctx;
    switchMode.querySelector('span').textContent = typing ? '손글씨' : '이름 입력';
    switchMode.setAttribute('aria-pressed', String(typing));
    switchMode.setAttribute('aria-label', typing ? '잉크병 · 깃펜으로 바꾸기' : '잉크병 · 이름 입력으로 바꾸기');
    updateControls();
  }

  function reset() {
    stopCountdown();
    cancelAnimationFrame(glowFrame);
    glow = 0;
    composing = false;
    if (activePointer !== null && pad.hasPointerCapture(activePointer)) pad.releasePointerCapture(activePointer);
    lines = [];
    activePointer = null;
    inkLength = 0;
    name.value = '';
    typing = !ctx;
    applyMode();
    repaint();
  }

  function repaint() {
    if (!ctx || !pad.clientWidth || !pad.clientHeight) return;
    const width = pad.clientWidth, height = pad.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (pad.width !== w || pad.height !== h) {
      pad.width = w;
      pad.height = h;
    }
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    let pigment = '#243757';
    if (glow && lines.length) {
      const last = lines[lines.length - 1].points.at(-1);
      const radius = Math.max(1, Math.hypot(width, height) * glow * 1.3);
      const halo = ctx.createRadialGradient(last.x * width, last.y * height, 0, last.x * width, last.y * height, radius);
      halo.addColorStop(0, '#efffff');
      halo.addColorStop(.72, '#bceeff');
      halo.addColorStop(.88, '#5b95cf');
      halo.addColorStop(1, '#243757');
      pigment = halo;
    }
    ctx.strokeStyle = ctx.fillStyle = pigment;
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const line of lines) {
      let prev = null;
      for (const point of line.points) {
        if (!prev || point.startsSegment) {
          ctx.beginPath();
          ctx.arc(point.x * width, point.y * height, point.nib / 2, 0, Math.PI * 2);
          ctx.fill();
          prev = point;
          continue;
        }
        ctx.lineWidth = (prev.nib + point.nib) / 2;
        ctx.beginPath();
        ctx.moveTo(prev.x * width, prev.y * height);
        ctx.lineTo(point.x * width, point.y * height);
        ctx.stroke();
        prev = point;
      }
    }
  }

  function sample(event, box) {
    return {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
      nib: 1.25 + (event.pointerType === 'pen' ? event.pressure : .42) * 2.3
    };
  }

  function append(event) {
    const box = pad.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const line = lines[lines.length - 1];
    const previousLength = inkLength;
    const samples = event.getCoalescedEvents?.() || [];
    for (const item of [...samples, event]) {
      const point = sample(item, box);
      if (Math.hypot(point.x - .5, point.y - .5) > .5) {
        line.outside = true;
        continue;
      }
      point.startsSegment = line.outside;
      line.outside = false;
      const prev = line.points.at(-1);
      if (prev && !point.startsSegment) {
        const step = Math.hypot((point.x - prev.x) * box.width, (point.y - prev.y) * box.height);
        if (step < .4) continue;
        line.length += step;
        inkLength += step;
      }
      line.points.push(point);
    }
    if (inkLength > previousLength) {
      stage.dispatchEvent(new CustomEvent('quill-moved',{detail:{x:event.clientX,y:event.clientY}}));
    }
    repaint();
  }

  pad.addEventListener('pointerdown', event => {
    if (stage.dataset.view !== 'signing' || typing || activePointer !== null || !event.isPrimary || event.button !== 0) return;
    stopCountdown();
    activePointer = event.pointerId;
    pad.setPointerCapture(activePointer);
    lines.push({points:[], length:0, outside:false});
    append(event);
    updateControls();
  });
  pad.addEventListener('pointermove', event => {
    if (activePointer === event.pointerId) append(event);
  });
  function endStroke(event) {
    if (activePointer !== event.pointerId) return;
    if (event.type === 'pointerup') {
      append(event);
      if (!lines.at(-1).points.length) lines.pop();
    } else {
      inkLength -= lines.pop().length;
      repaint();
    }
    activePointer = null;
    if (event.type === 'pointerup') settleSignature();
    else updateControls();
  }
  pad.addEventListener('pointerup', endStroke);
  pad.addEventListener('pointercancel', endStroke);
  pad.addEventListener('lostpointercapture', endStroke);
  new ResizeObserver(repaint).observe(pad);

  switchMode.addEventListener('click', () => {
    if (activePointer !== null) return;
    stopCountdown();
    composing = false;
    typing = !typing;
    applyMode();
    if (typing) name.focus({preventScroll:true});
    else repaint();
    settleSignature();
  });
  clear.addEventListener('click', () => {
    if (activePointer !== null) return;
    stopCountdown();
    if (typing) {
      name.value = '';
      name.focus({preventScroll:true});
    } else {
      lines = [];
      inkLength = 0;
      repaint();
    }
    updateControls();
  });
  name.addEventListener('compositionstart', () => {
    composing = true;
    stopCountdown();
    updateControls();
  });
  name.addEventListener('compositionend', () => {
    composing = false;
    settleSignature();
  });
  name.addEventListener('input', settleSignature);
  name.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (composing || event.isComposing || event.keyCode === 229)) event.preventDefault();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateControls();
    if (stage.dataset.view !== 'signing' || confirm.disabled) return;
    stopCountdown();
    const field = (typing ? name : pad).getBoundingClientRect();
    const lastX = typing ? .5 : lines.at(-1).points.at(-1).x;
    if (typing) name.blur();
    if (!typing) {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const began = performance.now();
      function lightStroke(now) {
        glow = reduced ? 1 : Math.max(0, Math.min(1, (now - began) / 480));
        repaint();
        if (glow < 1) glowFrame = requestAnimationFrame(lightStroke);
      }
      glowFrame = requestAnimationFrame(lightStroke);
    }
    stage.dispatchEvent(new CustomEvent('charter-signed', {detail:{clientX:field.left + field.width * lastX}}));
  });
  stage.addEventListener('entrance-reset', reset);
  stage.addEventListener('reading-ready', reset);
  applyMode();
})();
