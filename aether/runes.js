'use strict';

// The three inks share one set of pen outlines so the light stays inside each letter.
const manuscript = (() => {
  const canvas = document.querySelector('#inscription');
  const display = canvas.getContext('2d');
  const pageWidth = 352, pageHeight = 202;
  const alphabet = {
    a: [12, 'M1 1 4 3 4 14 6 17M4 5 10 1 9 6 5 9M2 13 10 8 13 9', 'M3 2 5 3 5 13 4 15Z'],
    b: [11, 'M1 3 6 -3 10 1 5 4 6 15 3 18M5 4 1 7M6 11 12 8', 'M6 -3 10 1 8 2 5 -1ZM5 5 7 4 6 14 5 16Z'],
    c: [11, 'M1 5 4 2 9 3 5 7 1 6M5 7 5 13 9 10 12 11M6 -2 9 -4', 'M3 2 8 2 10 3 8 4 3 4Z'],
    d: [13, 'M1 3 5 7 3 13 8 10 10 2 7 -2M7 -2 12 0 10 2M3 13 7 17 10 13 8 10', 'M4 7 6 6 5 12 3 14ZM7 16 10 12 11 13 8 17Z'],
    e: [10, 'M0 9 5 1 10 6 5 10 2 8M5 10 5 14 10 12M1 1 4 -1', 'M5 1 10 6 8 7 4 3Z'],
    f: [12, 'M2 -3 6 1 5 18 2 21M1 3 5 7 12 1M1 8 5 12 10 8M10 8 12 9', 'M5 0 7 1 6 16 4 19Z'],
    g: [12, 'M1 5 6 1 11 4 10 9 4 13 2 10 8 7M6 1 6 -5 3 -3M4 13 6 15 5 19', 'M7 1 11 3 10 6 9 5 9 4 6 3Z'],
    h: [12, 'M0 3 4 0 7 4 4 8 1 5M4 8 5 16 12 10M8 4 11 1 10 7', 'M4 7 6 7 6 14 5 16Z'],
    i: [7, 'M1 3 4 6 2 12 6 10M4 -2 6 0 4 2 2 0Z', 'M3 6 5 5 3 12 2 13Z'],
    k: [14, 'M2 1 6 4 4 15 1 18M6 7 11 -1 13 2 8 7 12 12 8 11M1 10 4 12', 'M5 3 7 4 5 13 3 16ZM9 8 12 11 13 13 11 12Z'],
    l: [8, 'M1 -2 6 1 4 4 2 3M5 1 5 14 8 11M1 7 8 5', 'M4 7 6 6 6 12 5 15Z'],
    m: [15, 'M1 5 6 1 6 11 2 15M6 3 10 6 6 9M10 6 14 3 13 12 10 15M9 0 12 -2', 'M5 2 7 0 7 10 5 12ZM13 5 15 3 14 11 12 13Z'],
    n: [12, 'M1 1 6 4 6 14 3 17M6 5 11 2 10 8 6 10 11 13 13 11', 'M5 4 7 3 7 12 5 15Z'],
    o: [12, 'M1 7 7 0 11 5 6 13 1 7ZM7 0 6 -4M4 10 10 7M6 13 8 16', 'M1 7 3 5 7 11 6 13ZM8 0 11 4 11 6 7 2Z'],
    p: [13, 'M0 3 4 5 5 15 2 18M4 4 10 0 13 4 6 9M8 4 10 3M6 12 11 10', 'M3 5 5 4 6 14 5 15ZM10 0 13 3 12 5 9 2Z'],
    r: [10, 'M0 7 5 1 10 3 6 6 4 5M5 6 4 14 8 12M3 -3 5 -1 7 -4', 'M4 6 6 5 5 12 4 14Z'],
    s: [11, 'M1 2 9 0 6 4 2 5 7 9 3 14 10 11M7 9 10 7', 'M1 4 3 4 8 8 7 10ZM3 13 8 10 10 11 3 15Z'],
    t: [12, 'M1 4 7 0 12 2M7 0 6 14 2 18M2 7 6 10 11 6M8 -5 10 -6', 'M6 2 8 0 7 12 5 15Z'],
    u: [13, 'M1 2 5 5 3 11 6 15 12 7 10 3 7 6M6 15 6 18', 'M3 10 4 9 8 13 6 15ZM11 6 12 7 10 11 8 12Z'],
    v: [11, 'M1 4 6 1 10 4 6 8 3 6M6 8 8 11 4 15M8 11 12 10M6 -4 8 -3', 'M6 1 10 3 9 5 5 3ZM6 8 8 9 9 11 7 12Z'],
    x: [13, 'M1 2 5 5 5 14 10 10 12 5M3 8 11 2M8 0 11 -3 11 1', 'M4 5 6 4 6 12 4 15Z'],
    y: [12, 'M0 1 4 4 3 9 7 11 11 6 10 0M7 11 5 19 1 22M1 12 4 14', 'M3 8 7 10 7 12 3 10ZM6 12 8 11 6 18 4 20Z']
  };
  for (const glyph of Object.values(alphabet)) {
    glyph[1] = new Path2D(glyph[1]);
    glyph[2] = new Path2D(glyph[2]);
  }

  const marks = [];
  function mark(x, y, size, pen, nib, rubric = false, weight = 1.15) {
    marks.push({x,y,size,pen,nib,rubric,weight});
  }
  function ornament(x, y, strokes, fills, size = 1, rubric = false) {
    mark(x, y, size, new Path2D(strokes), new Path2D(fills || ''), rubric, .7);
  }
  function advance(letter) { return letter === ' ' ? 8 : alphabet[letter][0]; }
  function write(line, left, top, targetWidth, size, rubric = false) {
    const fit = targetWidth / [...line].reduce((sum, c) => sum + advance(c), 0);
    let x = left;
    for (const [i, c] of [...line].entries()) {
      if (c !== ' ') {
        const [, pen, nib] = alphabet[c];
        mark(x, top + .55 * Math.sin(i * 1.47), size * (1 + .028 * Math.sin(i * 3.4)), pen, nib, rubric);
      }
      x += advance(c) * fit;
    }
  }

  // A rubric, a foliated initial hanging over two lines, and the scribe's closing flourish.
  write('fyor velith', 119, 12, 115, 1.17, true);
  ornament(70, 24, 'M0 3Q18 6 40 0M22 3Q27 -2 34 0', 'M41 -1 44 0 41 2 39 1Z', 1, true);
  ornament(242, 24, 'M0 0Q12 5 39 1M10 2Q18 8 25 4', 'M-4 0 -1 -2 1 0 -2 2Z', 1, true);
  ornament(9, 61, 'M2 40Q12 29 22 -8Q25 -16 30 -13Q33 -8 26 -4M5 30Q-5 31 -3 22Q-1 15 7 10L22 0M4 28Q6 17 20 8M12 31 28 9Q36 -2 28 -3Q24 -2 23 3M14 27Q23 16 27 20Q33 25 23 32Q17 35 18 28M1 46Q8 32 18 37Q28 42 37 32M-1 11Q3 4 12 1', 'M19 3Q23 -13 29 -14Q24 -9 21 3L12 26ZM1 23Q0 28 5 28L4 31Q-3 31 -3 25ZM26 19Q33 19 31 25L27 29Q30 22 26 22Z', 1.07, true);
  write('sath venor alith uvren ol', 55, 55, 279, 1.14);
  write('helku ryneth fal iskor', 52, 81, 267, 1.15);
  write('velith osran ephyra tul om', 12, 111, 325, 1.16);
  write('korun asthel yvren othil', 12, 137, 300, 1.16);
  write('lyrn afel ivar', 77, 173, 148, .92);
  ornament(231, 181, 'M0 6Q13 -2 20 1Q26 5 16 5Q27 -6 38 -5Q45 -3 42 -1M19 7Q33 2 47 2', 'M50 0 53 1 50 4 48 2Z', .94, true);

  function surface() { return document.createElement('canvas'); }
  const ink = surface(), gold = surface(), light = surface();
  let origin = .65, progress = 0;

  function paintLetters(layer, luminous) {
    const g = layer.getContext('2d');
    g.setTransform(layer.width / pageWidth, 0, 0, layer.height / pageHeight, 0, 0);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const letter of marks) {
      g.save();
      g.translate(letter.x, letter.y);
      g.scale(letter.size, letter.size);
      g.transform(1, -.045, -.13, 1, 0, 0);
      g.strokeStyle = g.fillStyle = luminous ? '#fff6cd' : (letter.rubric ? '#8d4936' : '#4c4231');
      if (luminous) {
        g.shadowColor = '#e39442';
        g.shadowBlur = layer.width / pageWidth * 3.3;
        g.lineWidth = letter.weight + 1.65;
        g.strokeStyle = '#b77938';
        g.stroke(letter.pen);
        g.shadowBlur = 0;
        g.strokeStyle = '#ffefbd';
      }
      g.lineWidth = letter.weight;
      g.stroke(letter.pen);
      g.fill(letter.nib);
      g.restore();
    }
  }

  function draw() {
    if (!display || !ink.width) return;
    const w = canvas.width, h = canvas.height;
    display.clearRect(0, 0, w, h);
    display.drawImage(ink, 0, 0);
    if (!progress) return;
    if (progress >= 1) {
      display.drawImage(gold, 0, 0);
      return;
    }
    const g = light.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    g.drawImage(gold, 0, 0);
    const x = origin * w, y = h * 1.23;
    const end = Math.hypot(Math.max(x, w - x), y);
    const radius = progress * (end + h * .24);
    const edge = g.createRadialGradient(x, y, Math.max(0, radius - h * .23), x, y, radius);
    edge.addColorStop(0, '#fff');
    edge.addColorStop(1, 'transparent');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
    display.drawImage(light, 0, 0);
  }

  function resize() {
    if (!display || !canvas.clientWidth || !canvas.clientHeight) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    for (const layer of [canvas, ink, gold, light]) {
      layer.width = Math.round(canvas.clientWidth * dpr);
      layer.height = Math.round(canvas.clientHeight * dpr);
    }
    paintLetters(ink, false);
    paintLetters(gold, true);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);

  async function illuminate(clientX, reduceMotion) {
    const box = canvas.getBoundingClientRect();
    origin = Math.min(1, Math.max(0, (clientX - box.left) / (box.width || 1)));
    if (reduceMotion || !display) {
      progress = 1;
      draw();
      await new Promise(resolve => setTimeout(resolve, 380));
      return;
    }
    const start = performance.now();
    await new Promise(resolve => {
      function frame(now) {
        const t = Math.max(0, Math.min(1, (now - start) / 1640));
        progress = t * (1.6 - .6 * t);
        draw();
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
    await new Promise(resolve => setTimeout(resolve, 420));
  }
  document.querySelector('#stage').addEventListener('entrance-reset', () => { progress = 0; draw(); });
  return {illuminate};
})();
