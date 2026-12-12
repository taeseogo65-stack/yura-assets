(() => {
  'use strict';
  const stage = document.querySelector('#stage');
  const toggle = document.querySelector('#sound-toggle');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  const preference = 'aether-sound-muted';
  let muted = false;
  try { muted = localStorage.getItem(preference) === 'yes'; } catch {}
  let context, output, music, musicBuffer, effectsBuffer, musicLoad, effectsLoad;
  let previousView = stage.dataset.view;
  let sceneCue = null;
  let lastScratch = -Infinity;
  const voices = new Set();
  const sounds = {
    gate: [0, 2.8, .64],
    scroll: [3, 1.45, .66],
    leaf: [4.65, .64, .68],
    quill: [5.5, .22, .50],
    rune: [6, 3.1, .52]
  };

  function available() {
    return !muted && !document.hidden && context?.state === 'running';
  }
  function showControl() {
    const on = available();
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(on));
    toggle.title = on ? '소리 끄기' : '소리 켜기';
    const state = muted ? 'muted' : on ? 'playing' : 'locked';
    if (stage.dataset.sound !== state) {
      stage.dataset.sound = state;
      if (state !== 'locked') stage.dispatchEvent(new Event('gate-audio-ready'));
    }
  }
  async function decode(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Audio file unavailable');
    return context.decodeAudioData(await response.arrayBuffer());
  }
  function prepare() {
    if (!context) {
      context = new AudioEngine();
      output = context.createGain();
      output.connect(context.destination);
      context.addEventListener('statechange', () => {
        showControl();
        syncPlayback();
      });
    }
    if (!effectsLoad) effectsLoad = decode('audio/folio-sounds.wav').then(buffer => {
      effectsBuffer = buffer;
      syncPlayback();
    }).catch(() => { effectsLoad = null; });
    if (!musicLoad) musicLoad = decode('audio/starlit-cloister.mp3').then(buffer => {
      musicBuffer = buffer;
      syncPlayback();
    }).catch(() => { musicLoad = null; });
  }
  function playEffect(key, elapsed = 0) {
    if (!available() || !effectsBuffer) return;
    const [start, duration, level] = sounds[key];
    if (elapsed >= duration - .045) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = effectsBuffer;
    gain.gain.value = level;
    source.connect(gain).connect(output);
    voices.add(source);
    source.onended = () => { voices.delete(source); source.disconnect(); gain.disconnect(); };
    source.start(0, start + elapsed, duration - elapsed);
    return source;
  }
  function syncPlayback() {
    if (!available()) return;
    if (musicBuffer && !music) {
      music = context.createBufferSource();
      music.buffer = musicBuffer;
      music.loop = true;
      const bed = context.createGain();
      bed.gain.setValueAtTime(0, context.currentTime);
      bed.gain.linearRampToValueAtTime(.26, context.currentTime + 1.3);
      music.connect(bed).connect(output);
      music.start();
    }
    if (sceneCue && !sceneCue.played && effectsBuffer) {
      sceneCue.played = true;
      sceneCue.source = playEffect(sceneCue.key, (performance.now() - sceneCue.since) / 1000);
    }
  }
  function wake() {
    if (muted || document.hidden) return;
    try { prepare(); } catch {
      toggle.hidden = true;
      stage.dataset.sound = 'unavailable';
      stage.dispatchEvent(new Event('gate-audio-ready'));
      return;
    }
    output.gain.value = 1;
    if (context.state !== 'running') {
      // A blocked autoplay request can remain pending until the first real input.
      context.resume().then(() => { showControl(); syncPlayback(); }).catch(() => {});
    }
    syncPlayback();
    showControl();
  }
  function pause() {
    sceneCue = null;
    for (const voice of voices) voice.stop();
    if (context) {
      output.gain.value = 0;
      context.suspend().catch(() => {});
    }
    showControl();
  }
  function setCue(key) {
    if (sceneCue?.source) sceneCue.source.stop();
    sceneCue = key && !muted && !document.hidden ? {key, since:performance.now(), played:false} : null;
    syncPlayback();
  }
  new MutationObserver(() => {
    const view = stage.dataset.view;
    if (view === previousView) return;
    switch (view) {
      case 'opening': setCue('gate'); break;
      case 'unrolling': setCue('scroll'); break;
      case 'signing':
        if (previousView !== 'unrolling') setCue('scroll');
        break;
      case 'illuminating': setCue('rune'); break;
      case 'dark': setCue(null); break;
    }
    previousView = view;
  }).observe(stage, {attributes:true, attributeFilter:['data-view']});
  stage.addEventListener('leaf-turned', () => playEffect('leaf'));
  stage.addEventListener('quill-moved', () => {
    const now = performance.now();
    if (available() && effectsBuffer && now - lastScratch > 195) {
      lastScratch = now;
      playEffect('quill');
    }
  });

  // Inharmonic partials give the tiny tower bell a long, bronze tail.
  let lastBell = -Infinity;
  stage.addEventListener('chime', () => {
    if (!available() || context.currentTime-lastBell<1.1) return;
    lastBell = context.currentTime;
    for (const [ratio,vol,decay] of [[.5,.038,4.8],[1,.089,4.4],[1.19,.026,3.35],[1.5,.013,2.8],[2.01,.035,2.45],[2.72,.012,1.64],[3.94,.009,1.16],[5.24,.008,.48]]) {
      const note = context.createOscillator(), envelope = context.createGain();
      note.frequency.value=ratio*392;
      envelope.gain.setValueAtTime(.0001,lastBell);
      envelope.gain.exponentialRampToValueAtTime(vol,lastBell+.012);
      envelope.gain.exponentialRampToValueAtTime(.0001,lastBell+decay);
      note.connect(envelope).connect(output);
      voices.add(note);
      note.onended=()=>{voices.delete(note);note.disconnect();envelope.disconnect()};
      note.start(lastBell);
      note.stop(lastBell+decay+.05);
    }
  });

  function gesture(event) {
    if (event.target.closest?.('#sound-toggle') || muted || document.hidden) return;
    if (!available() || !effectsLoad || !musicLoad) wake();
  }
  for (const type of ['pointerdown','pointerup','click','keydown']) {
    window.addEventListener(type, gesture, {capture:true, passive:true});
  }
  toggle.addEventListener('click', () => {
    muted = available();
    try { localStorage.setItem(preference, muted ? 'yes' : 'no'); } catch {}
    if (muted) pause();
    else wake();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else wake();
  });
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', event => { if (event.persisted) wake(); });
  showControl();
  wake();
})();
