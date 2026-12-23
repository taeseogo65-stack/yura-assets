(() => {
  'use strict';
  const button = document.getElementById('rain');
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!button) return;
  if (!Context) { button.hidden = true; return; }

  let ctx, gain, pause, enabled = false;
  const rate = 22050;
  const random = Math.random;
  const noise = () => random() + random() - 1;

  // Make two short, independent loops once. No audio work on the UI thread during playback.
  function layer(seconds, draw) {
    const buffer = ctx.createBuffer(2, seconds * rate, rate);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    draw(left, right, left.length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    source.start();
  }

  function rain(left, right, n) {
    let near = 0, far = 0, low = 0, side = 0;
    for (let i = 0; i < n; i++) {
      const sample = noise();
      near += .54 * (sample - near);
      far += .072 * (sample - far);
      low += .018 * (far - low);
      side += .32 * (noise() - side);
      const t = 2 * Math.PI * i / n;
      const swell = 1 + .08 * Math.sin(t) + .055 * Math.sin(3 * t);
      const sound = (.032 * near + .13 * (far - low)) * swell;
      left[i] = sound + .022 * side;
      right[i] = sound - .022 * side;
    }
    // Crossfade the filter tails into the start without a silent dip.
    const deltaL = left[n - 1] - left[0], deltaR = right[n - 1] - right[0];
    for (let i = 0; i < 32; i++) {
      const weight = 1 - i / 32;
      left[i] += weight * deltaL;
      right[i] += weight * deltaR;
    }
  }

  function drops(left, right, n) {
    // Short, scattered impacts followed by softer splashes against the glass.
    for (let j = 0; j < 1900; j++) {
      const start = Math.floor(random() * n);
      const size = random() ** 5;
      const level = .014 + size * .11;
      const pan = random() - .5;
      const cutoff = .34 + random() * .48;
      const decay = Math.exp(-1 / (rate * (.004 + size * .013)));
      let body = 0, tail = 0, envelope = level;
      for (let k = 0; envelope > .0003; k++, envelope *= decay) {
        body += cutoff * (noise() - body);
        tail += .16 * (body - tail);
        const hit = envelope * Math.min(1, k / 12) * (body + .7 * tail);
        const i = (start + k) % n;
        left[i] += hit * (1 - pan);
        right[i] += hit * (1 + pan);
      }
    }
  }

  function sync() {
    clearTimeout(pause);
    const on = enabled && !document.hidden;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(on ? .82 : 0, now, on ? .32 : .05);
    if (on) {
      ctx.resume().catch(() => { enabled = false; update(); sync(); });
    } else {
      pause = setTimeout(() => ctx.suspend().catch(() => {}), 400);
    }
  }

  function update() {
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? '빗소리 끄기' : '빗소리 켜기';
    button.setAttribute('aria-label', button.title);
  }
  update();
  button.addEventListener('click', () => {
    try {
      if (!ctx) {
        ctx = new Context();
        gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);
        layer(11, rain);
        layer(17, drops);
        document.addEventListener('visibilitychange', sync);
      }
      enabled = !enabled;
      update();
      sync();
    } catch {
      ctx?.close().catch(() => {});
      button.hidden = true;
    }
  });
})();
