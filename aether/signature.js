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

  let lines = [];
  let activePointer = null;
  let inkLength = 0;
  let typing = !ctx;

  function hasName() {
    return /[^\p{White_Space}\p{Cf}\p{Cc}]/u.test(name.value);
  }

  function updateControls() {
    const valid = typing ? hasName() : inkLength >= 8 && activePointer === null;
    confirm.disabled = !valid;
    clear.disabled = typing ? !name.value : !lines.length;
  }

  function applyMode() {
    pad.hidden = typing;
    name.hidden = !typing;
    switchMode.hidden = !ctx;
    switchMode.textContent = typing ? '손글씨로 쓰기' : '키보드로 쓰기';
    updateControls();
  }

  function reset() {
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
    ctx.strokeStyle = ctx.fillStyle = '#263634';
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const line of lines) {
      const first = line.points[0];
      ctx.beginPath();
      ctx.arc(first.x * width, first.y * height, first.nib / 2, 0, Math.PI * 2);
      ctx.fill();
      let prev = first;
      for (const point of line.points.slice(1)) {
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
      x: Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)),
      y: Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)),
      nib: 1.25 + (event.pointerType === 'pen' ? event.pressure : .42) * 2.3
    };
  }

  function append(event) {
    const box = pad.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const line = lines[lines.length - 1];
    const samples = event.getCoalescedEvents?.() || [];
    for (const item of [...samples, event]) {
      const point = sample(item, box);
      const prev = line.points[line.points.length - 1];
      if (prev) {
        const step = Math.hypot((point.x - prev.x) * box.width, (point.y - prev.y) * box.height);
        if (step < .4) continue;
        line.length += step;
        inkLength += step;
      }
      line.points.push(point);
    }
    repaint();
  }

  pad.addEventListener('pointerdown', event => {
    if (stage.dataset.view !== 'signing' || typing || activePointer !== null || !event.isPrimary || event.button !== 0) return;
    activePointer = event.pointerId;
    pad.setPointerCapture(activePointer);
    lines.push({points:[], length:0});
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
    } else {
      inkLength -= lines.pop().length;
      repaint();
    }
    activePointer = null;
    updateControls();
  }
  pad.addEventListener('pointerup', endStroke);
  pad.addEventListener('pointercancel', endStroke);
  pad.addEventListener('lostpointercapture', endStroke);
  new ResizeObserver(repaint).observe(pad);

  switchMode.addEventListener('click', () => {
    if (activePointer !== null) return;
    typing = !typing;
    applyMode();
    if (typing) name.focus({preventScroll:true});
    else repaint();
  });
  clear.addEventListener('click', () => {
    if (activePointer !== null) return;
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
  name.addEventListener('input', updateControls);
  name.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.isComposing) event.preventDefault();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateControls();
    if (stage.dataset.view !== 'signing' || confirm.disabled) return;
    stage.dispatchEvent(new Event('charter-signed'));
  });
  stage.addEventListener('entrance-reset', reset);
  stage.addEventListener('reading-ready', reset);
  applyMode();
})();
