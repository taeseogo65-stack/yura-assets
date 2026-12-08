'use strict';
const $ = id => document.getElementById(id);
const entry = $('entry'), paper = $('paper'), book = $('book');
const canvas = $('ink'), ctx = canvas.getContext('2d');
const nav = document.querySelector('nav'), article = document.querySelector('article');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let revealTimer, drawing = false, marks = 0, typed = false, last, chapterIndex = 0;
const runeRow = document.querySelector('.runes');
for (const symbol of ['ᚨ', 'ᛇ', 'ᚱ', 'ᛟ', 'ᚱ', 'ᛇ', 'ᚨ']) {
  const span = document.createElement('span');
  span.textContent = symbol;
  runeRow.append(span);
}
function updateSignature() {
  const signed = typed ? $('name').value.trim().length > 0 : marks > 3;
  $('enter').disabled = !signed;
  $('hint').hidden = typed || marks > 0;
  paper.classList.toggle('signed', signed);
  const status = signed ? '서약 준비 완료' : '봉인 대기';
  if ($('signature-status').textContent !== status) $('signature-status').textContent = status;
  [...runeRow.children].forEach((rune, i) => rune.classList.toggle('lit', signed || i < marks));
}
function clearInk() {
  drawing = false; marks = 0;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  $('name').value = '';
  updateSignature();
}
function reveal() {
  if (entry.classList.contains('opened')) return;
  entry.classList.add('opened');
  $('open').disabled = true;
  revealTimer = setTimeout(() => {
    paper.hidden = false;
    $('cancel').hidden = false;
    clearInk();
    $('admission-title').focus({preventScroll:true});
  }, reducedMotion.matches ? 0 : 1050);
}
$('open').addEventListener('click', reveal);
function point(event) {
  const rect = canvas.getBoundingClientRect();
  return [(event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height];
}
canvas.addEventListener('pointerdown', event => {
  if (drawing || event.button !== 0) return;
  drawing = true;
  canvas.setPointerCapture(event.pointerId);
  last = point(event);
});
canvas.addEventListener('pointermove', event => {
  if (!drawing || !canvas.hasPointerCapture(event.pointerId)) return;
  const p = point(event), distance = Math.hypot(p[0] - last[0], p[1] - last[1]);
  ctx.lineWidth = 5; ctx.strokeStyle = '#283d4a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
  marks += distance / 5; last = p; updateSignature();
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, () => { drawing = false; });
$('clear').addEventListener('click', clearInk);
$('name').addEventListener('input', updateSignature);
$('mode').addEventListener('click', () => {
  typed = !typed;
  canvas.hidden = typed; $('name').hidden = !typed;
  $('mode').textContent = typed ? '손으로 서명' : '글자로 서명';
  updateSignature();
  if (typed) $('name').focus({preventScroll:true});
});
function paragraphs(target, values) {
  target.replaceChildren(...values.map(text => {
    const p = document.createElement('p'); p.textContent = text; return p;
  }));
}
function chapter(index, focus = false) {
  chapterIndex = Math.max(0, Math.min(index, chapters.length - 1));
  const [label, title, ...texts] = chapters[chapterIndex];
  $('chapter-label').textContent = label;
  $('chapter-title').textContent = title;
  paragraphs($('left-text'), texts);
  paragraphs($('right-text'), []);
  [...nav.children].forEach((button, i) => button.setAttribute('aria-current', String(i === chapterIndex)));
  $('previous').disabled = chapterIndex === 0;
  $('next').disabled = chapterIndex === chapters.length - 1;
  $('page-count').textContent = `${chapterIndex + 1} / ${chapters.length}`;
  for (const page of document.querySelectorAll('.book-page')) {
    page.scrollTop = 0;
    page.classList.remove('page-changing');
    requestAnimationFrame(() => page.classList.add('page-changing'));
  }
  if (focus) article.focus({preventScroll:true});
}
chapters.forEach(([label], index) => {
  const button = document.createElement('button');
  button.type = 'button'; button.textContent = label;
  button.addEventListener('click', () => chapter(index, true));
  nav.append(button);
});
$('previous').addEventListener('click', () => chapter(chapterIndex - 1, true));
$('next').addEventListener('click', () => chapter(chapterIndex + 1, true));
$('enter').addEventListener('click', () => {
  if ($('enter').disabled) return;
  entry.hidden = true; book.hidden = false;
  clearInk(); chapter(0);
  window.scrollTo({top:0,behavior:'instant'}); article.focus({preventScroll:true});
});
function resetEntrance() {
  clearTimeout(revealTimer); clearInk();
  book.hidden = true; entry.hidden = false; paper.hidden = true; $('cancel').hidden = true;
  entry.classList.remove('opened'); $('open').disabled = false;
  typed = false; canvas.hidden = false; $('name').hidden = true; $('mode').textContent = '글자로 서명';
  updateSignature();
  window.scrollTo({top:0,behavior:'instant'}); $('open').focus({preventScroll:true});
}
$('back').addEventListener('click', resetEntrance);
$('cancel').addEventListener('click', resetEntrance);
chapter(0);
