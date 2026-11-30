/* Spotlight 7 · Module 3 — People & Characters — interactive trainer */
(() => {
'use strict';

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = n => `img/${n}.jpg`;
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.toLowerCase().replace(/[^a-z\- ]/g, '').replace(/\s+/g, ' ').trim();

/* ================= state ================= */
const KEY = 'sp7m3-trainer';
let store;
try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
store.stars = store.stars || 0;
store.done = store.done || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

function renderStars() { $('#stars span').textContent = store.stars; }
function addStars(n = 1) {
  store.stars += n; save(); renderStars();
  const el = $('#stars'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
}
function markDone(k) { if (!store.done[k]) { store.done[k] = true; save(); renderTiles(); } }

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

/* ================= sound ================= */
let soundOn = store.sound !== false;
let actx;
function tone(freqs, dur = .12, type = 'sine') {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t + i * dur);
      g.gain.exponentialRampToValueAtTime(.18, t + i * dur + .02);
      g.gain.exponentialRampToValueAtTime(.0001, t + (i + 1) * dur);
      o.connect(g).connect(actx.destination); o.start(t + i * dur); o.stop(t + (i + 1) * dur + .03);
    });
  } catch (e) {}
}
const good = () => tone([660, 880, 1320], .09, 'triangle');
const bad = () => tone([240, 170], .16, 'sawtooth');
const fanfare = () => tone([523, 659, 784, 1046, 784, 1046], .12, 'triangle');

function setSoundIcon() { $('#soundBtn').textContent = soundOn ? '🔊' : '🔇'; }
$('#soundBtn').onclick = () => { soundOn = !soundOn; store.sound = soundOn; save(); setSoundIcon(); if (!soundOn && window.speechSynthesis) speechSynthesis.cancel(); };

/* ================= speech ================= */
let voices = [];
const hasTTS = 'speechSynthesis' in window;
function loadVoices() { voices = speechSynthesis.getVoices(); }
if (hasTTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() {
  return voices.find(v => /en-GB/i.test(v.lang) && /female|libby|sonia|kate|serena|google uk english female/i.test(v.name))
    || voices.find(v => /en-GB/i.test(v.lang))
    || voices.find(v => /^en/i.test(v.lang));
}
function speak(text, rate = .92, btn) {
  if (!hasTTS) { toast('Озвучка не поддерживается этим браузером'); return; }
  speechSynthesis.cancel();
  $$('.speaking').forEach(b => b.classList.remove('speaking'));
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(); if (v) u.voice = v;
  u.lang = v ? v.lang : 'en-GB'; u.rate = rate;
  if (btn) { btn.classList.add('speaking'); u.onend = u.onerror = () => btn.classList.remove('speaking'); }
  speechSynthesis.speak(u);
  return u;
}

/* ================= confetti ================= */
const cv = $('#confetti'), cx = cv.getContext('2d');
let parts = [], raf = null;
function resizeCv() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', resizeCv); resizeCv();
function confetti(n = 120) {
  const cols = ['#ffd23f', '#ff4fa3', '#8b4dff', '#22d3ee', '#22c55e', '#fff'];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: Math.random() * -14 - 4,
    s: Math.random() * 8 + 4, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 160 });
  if (!raf) loop();
}
function loop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.r += p.vr; p.life--;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.globalAlpha = Math.min(1, p.life / 40); cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); });
  parts = parts.filter(p => p.life > 0 && p.y < cv.height + 20);
  raf = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), null);
}

/* ================= DATA ================= */
const PEOPLE = {
  dan:  { name: 'Dan',  img: 'dan',  text: "Dan is a <b>tall</b>, <b>slim</b> boy. He has <b>short, dark, curly hair</b> and brown eyes. He's <b>friendly</b> and <b>confident</b>. He loves acting and plays in the school theatre.",
          tags: ['tall', 'slim', 'short dark hair'], ctags: ['friendly', 'confident'] },
  lucy: { name: 'Lucy', img: 'lucy', text: "Lucy is <b>of medium height</b> with <b>long, curly, fair hair</b> and <b>freckles</b>. She's <b>creative</b> and <b>kind</b>. She designs costumes for school plays.",
          tags: ['medium height', 'long curly hair', 'freckles'], ctags: ['creative', 'kind'] },
  max:  { name: 'Max',  img: 'max',  text: "Max is <b>tall</b> and <b>well-built</b>. He has <b>straight, brown hair</b> and a small <b>scar</b> on his chin. He's <b>clever</b> and <b>hardworking</b>, but sometimes a bit <b>boring</b>!",
          tags: ['tall', 'well-built', 'straight hair', 'scar'], ctags: ['clever', 'hardworking'] },
  emma: { name: 'Emma', img: 'emma', story: 0, text: "Emma is <b>tall</b> and <b>slim</b>. She has <b>long, curly red hair</b> and <b>freckles</b>. She's <b>friendly</b> and <b>kind</b>, but a bit <b>shy</b>.",
          tags: ['tall', 'slim', 'red hair', 'freckles'], ctags: ['friendly', 'kind', 'shy'] },
  ben:  { name: 'Ben',  img: 'ben',  story: 1, text: "Ben is <b>well-built</b>. He has <b>short, fair hair</b> and <b>a round face</b>. He's <b>confident</b> and <b>funny</b>, but sometimes <b>impatient</b>.",
          tags: ['well-built', 'short fair hair', 'round face'], ctags: ['confident', 'funny', 'impatient'] },
  ruby: { name: 'Ruby', img: 'ruby', story: 2, text: "Ruby is <b>of medium height</b>. She has <b>dark, wavy hair</b> and <b>a cute, pretty face</b>. She wears <b>glasses</b>. She's <b>creative</b> and <b>clever</b>, but a bit <b>stubborn</b>.",
          tags: ['medium height', 'dark wavy hair', 'glasses'], ctags: ['creative', 'clever', 'stubborn'] }
};
const plain = html => html.replace(/<[^>]+>/g, '');

const VOCAB = [
  // appearance
  { w: 'tall', ru: 'высокий', g: 'Height', c: 'appearance', img: 'tall-short', ex: 'Dan is tall and slim.' },
  { w: 'short', ru: 'невысокий', g: 'Height', c: 'appearance', em: '🧒', ex: 'My little brother is short.' },
  { w: 'of medium height', ru: 'среднего роста', g: 'Height', c: 'appearance', em: '📏', ex: 'Ruby is of medium height.' },
  { w: 'slim', ru: 'стройный', g: 'Build', c: 'appearance', img: 'v-slim', ex: 'Emma is tall and slim.' },
  { w: 'well-built', ru: 'крепкого телосложения', g: 'Build', c: 'appearance', img: 'v-well-built', ex: 'Ben is well-built because he plays rugby.' },
  { w: 'plump', ru: 'полный, пухлый', g: 'Build', c: 'appearance', img: 'plump', ex: 'The baby has plump cheeks.' },
  { w: 'short hair', ru: 'короткие волосы', g: 'Hair', c: 'appearance', img: 'short-hair', ex: 'Ben has short, fair hair.' },
  { w: 'long hair', ru: 'длинные волосы', g: 'Hair', c: 'appearance', img: 'long-hair', ex: 'Lucy has long hair.' },
  { w: 'curly hair', ru: 'кудрявые волосы', g: 'Hair', c: 'appearance', img: 'curly-hair', ex: 'Emma has long, curly red hair.' },
  { w: 'straight hair', ru: 'прямые волосы', g: 'Hair', c: 'appearance', em: '💇', ex: 'Max has straight, brown hair.' },
  { w: 'wavy hair', ru: 'волнистые волосы', g: 'Hair', c: 'appearance', img: 'ruby', ex: 'Ruby has dark, wavy hair.' },
  { w: 'fair hair', ru: 'светлые волосы', g: 'Hair', c: 'appearance', img: 'ben', ex: 'Ben has short, fair hair.' },
  { w: 'red hair', ru: 'рыжие волосы', g: 'Hair', c: 'appearance', img: 'emma', ex: 'Emma has red hair and freckles.' },
  { w: 'freckles', ru: 'веснушки', g: 'Face', c: 'appearance', img: 'freckles', ex: 'Lucy has got freckles.' },
  { w: 'a round face', ru: 'круглое лицо', g: 'Face', c: 'appearance', em: '🌝', ex: 'Ben has a round face.' },
  { w: 'a scar', ru: 'шрам', g: 'Face', c: 'appearance', img: 'scar', ex: 'Max has a small scar on his chin.' },
  { w: 'a beard', ru: 'борода', g: 'Face', c: 'appearance', img: 'beard', ex: 'My grandad has a long white beard.' },
  { w: 'a moustache', ru: 'усы', g: 'Face', c: 'appearance', img: 'moustache', ex: 'The detective has a thick moustache.' },
  { w: 'glasses', ru: 'очки', g: 'Face', c: 'appearance', em: '👓', ex: 'Ruby wears glasses.' },
  // character
  { w: 'confident', ru: 'уверенный в себе', g: 'Positive', c: 'character', img: 'confident', ex: "Dan is confident on stage." },
  { w: 'friendly', ru: 'дружелюбный', g: 'Positive', c: 'character', img: 'friendly', ex: 'Emma is friendly to everyone.' },
  { w: 'kind', ru: 'добрый', g: 'Positive', c: 'character', img: 'kind', ex: 'Lucy is kind and helps her friends.' },
  { w: 'funny', ru: 'весёлый, смешной', g: 'Positive', c: 'character', img: 'funny', ex: "Ben's jokes are funny." },
  { w: 'thoughtful', ru: 'задумчивый; заботливый', g: 'Positive', c: 'character', img: 'thoughtful', ex: 'She is a quiet, thoughtful girl.' },
  { w: 'determined', ru: 'целеустремлённый', g: 'Positive', c: 'character', img: 'determined', ex: 'He is determined to win.' },
  { w: 'clever', ru: 'умный', g: 'Positive', c: 'character', em: '🧠', ex: 'Ruby is clever and gets top marks.' },
  { w: 'creative', ru: 'творческий', g: 'Positive', c: 'character', em: '🎨', ex: 'Lucy is creative — she designs costumes.' },
  { w: 'hardworking', ru: 'трудолюбивый', g: 'Positive', c: 'character', em: '💪', ex: 'Max is hardworking.' },
  { w: 'patient', ru: 'терпеливый', g: 'Positive', c: 'character', em: '🧘', ex: 'A good teacher is patient.' },
  { w: 'generous', ru: 'щедрый', g: 'Positive', c: 'character', em: '🎁', ex: 'My aunt is very generous.' },
  { w: 'shy', ru: 'застенчивый', g: 'Negative', c: 'character', em: '🙈', ex: 'Emma is a bit shy.' },
  { w: 'impatient', ru: 'нетерпеливый', g: 'Negative', c: 'character', em: '⏰', ex: 'Ben is sometimes impatient.' },
  { w: 'stubborn', ru: 'упрямый', g: 'Negative', c: 'character', em: '🐐', ex: 'Ruby is a bit stubborn.' },
  { w: 'boring', ru: 'скучный', g: 'Negative', c: 'character', em: '🥱', ex: 'Max is sometimes a bit boring.' },
  { w: 'lazy', ru: 'ленивый', g: 'Negative', c: 'character', em: '🛋️', ex: "He's lazy — he never does his homework." },
  { w: 'tired', ru: 'уставший', g: 'Feelings', c: 'character', img: 'tired', ex: 'He looked tired after the show.' }
];
const RU = Object.fromEntries(VOCAB.map(v => [v.w.replace(/^an? /, ''), v.ru]));

const KEYWORDS = [
  ['short hair', 'short-hair'], ['long hair', 'long-hair'], ['curly hair', 'curly-hair'], ['well-built', 'well-built'], ['slim', 'slim'], ['freckles', 'freckles'],
  ['scar', 'scar'], ['beard', 'beard'], ['moustache', 'moustache'], ['confident', 'confident'], ['friendly', 'friendly'], ['tired', 'tired']
];

const TILES = [
  { n: 1, t: 'Quizlet Cards', p: 'Learn & practise the words', art: 'curly-hair', go: ['vocab', 'cards'], k: 'cards' },
  { n: 2, t: 'Build Phrases', p: 'Match the words', em: '🧩', go: ['practice', 'match'], k: 'match' },
  { n: 3, t: 'Photo Hunt', p: 'Find the right descriptions', art: 'photo-hunt', go: ['practice', 'hunt'], k: 'hunt' },
  { n: 4, t: 'Word Wall (45 sec)', p: 'Remember as many words as you can', em: '⏱️', go: ['practice', 'wall'], k: 'wall' },
  { n: 5, t: '-ed / -ing', p: 'Choose the correct form', em: '🪧', go: ['grammar', 'ed'], k: 'ed' },
  { n: 6, t: 'Order of Adjectives', p: 'Put the adjectives in the right order', art: 'sunglasses', go: ['grammar', 'order'], k: 'order' },
  { n: 7, t: 'Reading Stories', p: '3 short stories + 15 questions', art: 'book', go: ['reading'], k: 'reading' },
  { n: 8, t: 'Listening', p: 'Listen and choose (10 tasks)', art: 'headphones', go: ['listening'], k: 'listening' },
  { n: 9, t: 'Casting Challenge', p: 'Choose the best actors for the play', art: 'casting', go: ['final', 'casting'], k: 'casting' },
  { n: 10, t: 'Final Game Jeopardy', p: 'Teams · Questions · Points', art: 'trophy', go: ['final', 'jeopardy'], k: 'jeopardy' }
];

/* ================= NAVIGATION ================= */
const onShow = {};
function go(view, sub) {
  if (!$('#v-' + view)) view = 'start';
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'v-' + view));
  $$('.nav button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  if (sub) openSub(view, sub);
  scrollTo({ top: 0, behavior: 'smooth' });
  history.replaceState(null, '', '#' + view + (sub ? '/' + sub : ''));
  onShow[view] && onShow[view]();
}
function openSub(view, sub) {
  const sec = $('#v-' + view);
  $$('.subtabs button', sec).forEach(b => b.classList.toggle('active', b.dataset.sub === sub));
  $$('.sub', sec).forEach(s => s.classList.toggle('active', s.dataset.sub === sub));
  if (view === 'practice' && sub === 'match') requestAnimationFrame(drawLines);
}
$$('.nav button').forEach(b => b.onclick = () => go(b.dataset.view));
$$('.subtabs').forEach(st => $$('button', st).forEach(b => b.onclick = () => { openSub(st.dataset.for, b.dataset.sub); history.replaceState(null, '', '#' + st.dataset.for + '/' + b.dataset.sub); }));

/* ================= START ================= */
function renderChars() {
  $('#chars').innerHTML = Object.entries(PEOPLE).map(([id, p]) => `
    <article class="char">
      <div class="ph"><img src="${IMG(p.img)}" alt="${p.name}" loading="lazy">
        <div class="name"><b>${p.name}</b><button class="play" data-say="${id}" title="Listen">▶</button></div></div>
      <div class="txt">${p.text}</div>
      <div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}${p.ctags.map(t => `<span class="tag c">${t}</span>`).join('')}</div>
      ${p.story != null ? `<button class="btn sm story-btn" data-story="${p.story}">📖 Read ${p.name}'s story</button>` : ''}
    </article>`).join('');
  $$('#chars [data-say]').forEach(b => b.onclick = () => speak(plain(PEOPLE[b.dataset.say].text), .9, b));
  $$('#chars [data-story]').forEach(b => b.onclick = () => { curStory = +b.dataset.story; renderReading(); go('reading'); });
}
$('#introPlay').onclick = e => speak('Meet the teenagers! ' + Object.values(PEOPLE).slice(0, 3).map(p => plain(p.text)).join(' '), .9, e.currentTarget);

function renderKeywords() {
  $('#keywords').innerHTML = KEYWORDS.map(([w, img]) => `<button class="kw-card" data-w="${w}"><img src="${IMG(img)}" alt="${w}" loading="lazy"><span>${w}</span><small>${RU[w] || ''}</small></button>`).join('');
  $$('#keywords .kw-card').forEach(b => b.onclick = () => { $$('#keywords .on').forEach(x => x.classList.remove('on')); b.classList.add('on'); speak(b.dataset.w); });
}

function renderTiles() {
  $('#tiles').innerHTML = TILES.map(t => `
    <button class="tile ${store.done[t.k] ? 'is-done' : ''}" data-i="${t.n - 1}">
      <span class="num">${t.n}</span><span class="done">✓</span>
      <h4>${t.t}</h4>
      <div class="art">${t.art ? `<img src="${IMG(t.art)}" alt="" loading="lazy">` : t.em}</div>
      <p>${t.p}</p>
    </button>`).join('');
  $$('#tiles .tile').forEach(b => b.onclick = () => { const t = TILES[+b.dataset.i]; go(t.go[0], t.go[1]); });
}
$('#resetProgress').onclick = () => { if (confirm('Сбросить звёзды и прогресс?')) { store.stars = 0; store.done = {}; save(); renderStars(); renderTiles(); toast('Прогресс сброшен'); } };

/* ================= VOCABULARY ================= */
let vFilter = 'all';
function vocabPic(v) { return v.img ? `<img src="${IMG(v.img)}" alt="${v.w}" loading="lazy">` : `<div class="em">${v.em}</div>`; }
function renderVocab() {
  const list = VOCAB.filter(v => vFilter === 'all' || v.c === vFilter);
  const groups = [...new Set(list.map(v => v.c + '|' + v.g))];
  $('#vocabList').innerHTML = groups.map(gk => {
    const [c, g] = gk.split('|');
    return `<div class="vgroup">${c === 'appearance' ? '👤' : '💛'} ${g}</div><div class="vgrid">${list.filter(v => v.c === c && v.g === g).map(v =>
      `<button class="kw-card" data-w="${v.w}" title="${v.ex}">${vocabPic(v)}<span>${v.w}</span><small>${v.ru}</small></button>`).join('')}</div>`;
  }).join('');
  $$('#vocabList .kw-card').forEach(b => b.onclick = () => {
    $$('#vocabList .on').forEach(x => x.classList.remove('on')); b.classList.add('on');
    const v = VOCAB.find(x => x.w === b.dataset.w); speak(v.w + '. ' + v.ex);
  });
}
$$('#vfilters button').forEach(b => b.onclick = () => { vFilter = b.dataset.f; $$('#vfilters button').forEach(x => x.classList.toggle('active', x === b)); renderVocab(); });

// flashcards
let fcDeck = [...VOCAB], fcI = 0, fcKnown = new Set(), fcRu = false;
function renderFc() {
  const v = fcDeck[fcI];
  $('#fc').classList.remove('flip');
  const front = `<div class="pic">${v.img ? `<img src="${IMG(v.img)}" alt="">` : v.em}</div><div class="w">${v.w}</div><small style="color:var(--muted);font-weight:800">нажми, чтобы перевернуть</small>`;
  const back = `<div class="ru">${v.ru}</div><div class="ex">${v.ex}</div>`;
  const ruFront = `<div class="pic">${v.img ? `<img src="${IMG(v.img)}" alt="">` : v.em}</div><div class="w" style="font-size:32px">${v.ru}</div><small style="color:var(--muted);font-weight:800">Как сказать по-английски?</small>`;
  const enBack = `<div class="ru">${v.w}</div><div class="ex">${v.ex}</div>`;
  setTimeout(() => { $('#fcFront').innerHTML = fcRu ? ruFront : front; $('#fcBack').innerHTML = fcRu ? enBack : back; }, 150);
  $('#fcMeta').textContent = `Card ${fcI + 1} / ${fcDeck.length} · ✓ Знаю: ${fcKnown.size}`;
  $('#fcBar').style.width = (fcKnown.size / fcDeck.length * 100) + '%';
}
$('#fc').onclick = () => { $('#fc').classList.toggle('flip'); if (fcRu && $('#fc').classList.contains('flip')) speak(fcDeck[fcI].w); };
$('#fcNext').onclick = () => { fcI = (fcI + 1) % fcDeck.length; renderFc(); };
$('#fcPrev').onclick = () => { fcI = (fcI - 1 + fcDeck.length) % fcDeck.length; renderFc(); };
$('#fcSay').onclick = () => speak(fcDeck[fcI].w);
$('#fcShuffle').onclick = () => { fcDeck = shuffle(fcDeck); fcI = 0; renderFc(); toast('Карточки перемешаны 🔀'); };
$('#fcMode').onclick = () => { fcRu = !fcRu; $('#fcMode').textContent = fcRu ? '🇬🇧 → 🇷🇺' : '🇷🇺 → 🇬🇧'; renderFc(); };
$('#fcAgain').onclick = () => { fcKnown.delete(fcDeck[fcI].w); fcI = (fcI + 1) % fcDeck.length; renderFc(); };
$('#fcKnow').onclick = () => {
  const w = fcDeck[fcI].w;
  if (!fcKnown.has(w)) { fcKnown.add(w); good(); if (fcKnown.size % 5 === 0) addStars(1); }
  if (fcKnown.size === fcDeck.length) { confetti(); fanfare(); markDone('cards'); toast('Все карточки выучены! 🎉'); }
  else if (fcKnown.size >= 15) markDone('cards');
  // jump to next unknown
  for (let k = 1; k <= fcDeck.length; k++) { const j = (fcI + k) % fcDeck.length; if (!fcKnown.has(fcDeck[j].w)) { fcI = j; break; } }
  renderFc();
};

/* ================= BUILD PHRASES (matching) ================= */
const MATCH_ROUNDS = [
  { title: 'Round 1 · Appearance: make phrases', pairs: [['of medium', 'height'], ['a round', 'face'], ['long, curly', 'hair'], ['blue', 'eyes'], ['a thick', 'moustache'], ['a scar on his', 'chin']] },
  { title: 'Round 2 · Character: match word and meaning', pairs: [['kind', 'always helps people'], ['shy', "doesn't like talking to new people"], ['stubborn', 'never changes his/her mind'], ['impatient', 'hates waiting'], ['funny', 'makes people laugh'], ['hardworking', 'always does his/her best']] },
  { title: 'Round 3 · Opposites', pairs: [['tall', 'short'], ['patient', 'impatient'], ['straight', 'curly'], ['lazy', 'hardworking'], ['slim', 'plump'], ['confident', 'shy']] }
];
let mRound = 0, mSel = null, mDone = [], mMist = 0;
function renderMatch() {
  const r = MATCH_ROUNDS[mRound];
  mSel = null; mDone = []; mMist = 0;
  $('#matchHint').textContent = r.title;
  const left = shuffle(r.pairs.map((p, i) => ({ t: p[0], i }))), right = shuffle(r.pairs.map((p, i) => ({ t: p[1], i })));
  $('#matchBox').innerHTML = `
    <div class="match" id="matchArea"><svg id="matchSvg"></svg>
      <div class="mcol l">${left.map(x => `<button class="mitem" data-i="${x.i}">${x.t}</button>`).join('')}</div>
      <div class="mcol r">${right.map(x => `<button class="mitem" data-i="${x.i}">${x.t}</button>`).join('')}</div>
    </div>
    <div class="feedback" id="matchFb">Нажми слово слева, потом его пару справа 👆</div>
    <div class="pager"><button class="round-btn" id="mPrev" ${mRound === 0 ? 'disabled' : ''}>◀</button><span class="count">${mRound + 1} / ${MATCH_ROUNDS.length}</span><button class="round-btn" id="mNext" ${mRound === MATCH_ROUNDS.length - 1 ? 'disabled' : ''}>▶</button></div>`;
  $$('#matchBox .mcol.l .mitem').forEach(b => b.onclick = () => { $$('#matchBox .mcol.l .sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); mSel = b; speak(b.textContent, 1); });
  $$('#matchBox .mcol.r .mitem').forEach(b => b.onclick = () => {
    if (!mSel) { toast('Сначала выбери слово слева'); return; }
    if (mSel.dataset.i === b.dataset.i) {
      mSel.classList.remove('sel'); mSel.classList.add('ok'); b.classList.add('ok');
      mDone.push([mSel, b]); good(); drawLines(); speak(mSel.textContent + ' ' + b.textContent, 1);
      mSel = null;
      if (mDone.length === r.pairs.length) {
        const st = mMist === 0 ? 3 : mMist <= 2 ? 2 : 1; addStars(st); confetti(); fanfare();
        $('#matchFb').className = 'feedback ok'; $('#matchFb').textContent = `Отлично! Ошибок: ${mMist}. +${st} ⭐`;
        if (mRound === MATCH_ROUNDS.length - 1) markDone('match');
      }
    } else {
      mMist++; bad(); [b, mSel].forEach(x => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); });
      $('#matchFb').className = 'feedback no'; $('#matchFb').textContent = 'Не подходит, попробуй ещё!';
    }
  });
  $('#mPrev').onclick = () => { mRound--; renderMatch(); };
  $('#mNext').onclick = () => { mRound++; renderMatch(); };
  requestAnimationFrame(drawLines);
}
function drawLines() {
  const svg = $('#matchSvg'), area = $('#matchArea'); if (!svg || !area) return;
  const A = area.getBoundingClientRect();
  svg.innerHTML = mDone.map(([l, r]) => {
    const a = l.getBoundingClientRect(), b = r.getBoundingClientRect();
    const x1 = a.right - A.left, y1 = a.top + a.height / 2 - A.top, x2 = b.left - A.left, y2 = b.top + b.height / 2 - A.top;
    const mx = (x1 + x2) / 2;
    return `<path d="M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" stroke="#6a2be2" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="${x1}" cy="${y1}" r="7" fill="#6a2be2"/><circle cx="${x2}" cy="${y2}" r="7" fill="#6a2be2"/>`;
  }).join('');
}
addEventListener('resize', drawLines);

/* ================= PHOTO HUNT ================= */
let hunt = [], hI = 0, hScore = 0;
function startHunt() { hunt = shuffle(Object.keys(PEOPLE)); hI = 0; hScore = 0; renderHunt(); }
function renderHunt() {
  if (hI >= hunt.length) {
    const st = hScore; addStars(st); if (hScore >= 4) { confetti(); fanfare(); markDone('hunt'); }
    $('#huntBox').innerHTML = `<div class="result"><div class="big">🔍</div><h3>${hScore} / ${hunt.length}</h3><p>${hScore >= 5 ? 'Супер-детектив!' : 'Хорошо! Попробуй ещё раз.'} +${st} ⭐</p><button class="btn y" id="hAgain">↺ Играть ещё</button></div>`;
    $('#hAgain').onclick = startHunt; return;
  }
  const id = hunt[hI], p = PEOPLE[id];
  const opts = shuffle([id, ...shuffle(Object.keys(PEOPLE).filter(x => x !== id)).slice(0, 3)]);
  $('#huntBox').innerHTML = `
    <div class="q-progress"><span>Photo ${hI + 1} / ${hunt.length}</span><div class="bar"><i style="width:${hI / hunt.length * 100}%"></i></div><span>✓ ${hScore}</span></div>
    <div class="hunt"><div class="big"><img src="${IMG(p.img)}" alt="?"><span class="lens">🔎</span></div>
      <div><h3 style="margin:0 0 10px;font-family:var(--head);color:var(--p700);font-size:24px">Which description matches the photo?</h3>
      <div class="opts" id="hOpts">${opts.map(o => `<button class="opt" data-id="${o}">${plain(PEOPLE[o].text).replace(/\b(Dan|Lucy|Max|Emma|Ben|Ruby)\b/g, m => ['Lucy', 'Emma', 'Ruby'].includes(m) ? 'This girl' : 'This boy')}</button>`).join('')}</div>
      <div class="feedback" id="hFb"></div></div></div>`;
  $$('#hOpts .opt').forEach(b => b.onclick = () => {
    $('#hOpts').classList.add('locked');
    if (b.dataset.id === id) { b.classList.add('ok'); hScore++; good(); $('#hFb').className = 'feedback ok'; $('#hFb').textContent = `Yes! It's ${p.name}! 🎉`; }
    else { b.classList.add('no'); $(`#hOpts [data-id="${id}"]`).classList.add('ok'); bad(); $('#hFb').className = 'feedback no'; $('#hFb').textContent = `Oops! It's ${p.name}.`; }
    setTimeout(() => { hI++; renderHunt(); }, 1600);
  });
}

/* ================= WORD WALL ================= */
const WALL_WORDS = ['tall', 'slim', 'plump', 'curly', 'wavy', 'straight', 'fair', 'freckles', 'scar', 'beard', 'moustache', 'confident', 'friendly', 'kind', 'funny', 'shy', 'clever', 'stubborn', 'creative', 'impatient', 'well-built', 'glasses', 'lazy', 'generous'];
let wallSet = [], wallFound = new Set(), wallTimer = null;
function wallIntro() {
  clearInterval(wallTimer);
  $('#wallBox').innerHTML = `<div class="result"><div class="big">🧠</div><h3>Word Wall · 45 seconds</h3>
    <p>На стене появятся 16 слов. У тебя 45 секунд, чтобы запомнить как можно больше.<br>Потом стена закроется — напиши все слова, которые помнишь!</p>
    <button class="btn y" id="wStart">▶ Start</button></div>`;
  $('#wStart').onclick = wallShow;
}
function timerHtml(s, total) { return `<div class="timer" style="--deg:${s / total * 360}deg"><b>${s}</b></div>`; }
function wallShow() {
  wallSet = shuffle(WALL_WORDS).slice(0, 16); wallFound = new Set();
  let s = 45;
  $('#wallBox').innerHTML = `<div style="display:flex;justify-content:center;margin-bottom:14px" id="wT">${timerHtml(s, 45)}</div>
    <div class="wall">${wallSet.map((w, i) => `<span class="wchip" style="animation-delay:${i * .05}s">${w}</span>`).join('')}</div>
    <div class="btn-row"><button class="btn ghost" id="wSkip">Я готов(а)! ⏭</button></div>`;
  $('#wSkip').onclick = () => { clearInterval(wallTimer); wallRecall(); };
  wallTimer = setInterval(() => { s--; $('#wT').innerHTML = timerHtml(s, 45); if (s <= 5 && s > 0) tone([880], .08); if (s <= 0) { clearInterval(wallTimer); wallRecall(); } }, 1000);
}
function wallRecall() {
  let s = 90;
  $('#wallBox').innerHTML = `<div style="display:flex;justify-content:center;gap:20px;align-items:center;margin-bottom:14px"><div id="wT">${timerHtml(s, 90)}</div>
    <div style="font-family:var(--head);font-size:30px;color:var(--p700)">Found: <b id="wCount">0</b> / 16</div></div>
    <div class="wall" id="wWall">${wallSet.map(w => `<span class="wchip hidden-w" data-w="${w}">${w}</span>`).join('')}</div>
    <div class="wall-input"><input type="text" id="wIn" placeholder="Type a word and press Enter" autocomplete="off"><button class="btn" id="wAdd">Add</button><button class="btn pk" id="wEnd">Finish</button></div>
    <div class="feedback" id="wFb"></div>`;
  const inp = $('#wIn'); inp.focus();
  const add = () => {
    const v = norm(inp.value); inp.value = ''; if (!v) return;
    const hit = wallSet.find(w => norm(w) === v || norm(w).replace('-', ' ') === v || norm(w).replace('-', '') === v);
    if (hit && !wallFound.has(hit)) { wallFound.add(hit); const c = $(`#wWall [data-w="${hit}"]`); c.classList.remove('hidden-w'); c.classList.add('hit'); good(); $('#wCount').textContent = wallFound.size; $('#wFb').className = 'feedback ok'; $('#wFb').textContent = `✓ ${hit}`; if (wallFound.size === 16) wallEnd(); }
    else if (hit) { $('#wFb').className = 'feedback'; $('#wFb').textContent = 'Это слово уже есть 😉'; }
    else { bad(); $('#wFb').className = 'feedback no'; $('#wFb').textContent = `“${v}” — такого слова не было на стене`; }
  };
  inp.onkeydown = e => { if (e.key === 'Enter') add(); };
  $('#wAdd').onclick = add;
  $('#wEnd').onclick = wallEnd;
  wallTimer = setInterval(() => { s--; $('#wT').innerHTML = timerHtml(s, 90); if (s <= 0) wallEnd(); }, 1000);
}
function wallEnd() {
  clearInterval(wallTimer);
  $$('#wWall .hidden-w').forEach(c => { c.classList.remove('hidden-w'); c.classList.add('miss'); });
  const n = wallFound.size, st = n >= 12 ? 3 : n >= 8 ? 2 : n >= 4 ? 1 : 0;
  addStars(st); if (n >= 8) { confetti(); fanfare(); markDone('wall'); }
  $('.wall-input').innerHTML = `<button class="btn y" id="wAgain">↺ Play again</button>`;
  $('#wAgain').onclick = wallIntro;
  $('#wFb').className = 'feedback ok'; $('#wFb').textContent = `Результат: ${n} / 16 слов. +${st} ⭐ ${n >= 12 ? 'Феноменальная память! 🧠' : ''} Красные — слова, которые ты пропустил(а).`;
}

/* ================= -ED / -ING ================= */
const ED = [
  ['It was a ', ['bored', 'boring'], 1, ' film.'],
  ["I'm ", ['interested', 'interesting'], 0, ' in drama.'],
  ['He looked ', ['tired', 'tiring'], 0, ' after the show.'],
  ['She is ', ['excited', 'exciting'], 0, ' about the play.'],
  ['The story was ', ['surprised', 'surprising'], 1, '.'],
  ['The rehearsal was long and ', ['tired', 'tiring'], 1, '.'],
  ['We were ', ['amazed', 'amazing'], 0, ' by Lucy\'s costumes.'],
  ["Ben's jokes are really ", ['amused', 'amusing'], 1, '.'],
  ['Emma feels ', ['embarrassed', 'embarrassing'], 0, ' when she speaks in public.'],
  ['The end of the book was ', ['disappointed', 'disappointing'], 1, '.']
];
let edAns = {};
function renderEd() {
  edAns = {};
  $('#edList').innerHTML = ED.map((s, i) => `<div class="sent"><span class="n">${i + 1}</span><span>${s[0]}<span class="choice" data-i="${i}">${s[1].map((o, j) => `<button data-j="${j}">${o}</button>`).join('')}</span>${s[3]}</span></div>`).join('');
  $('#edFb').textContent = ''; $('#edFb').className = 'feedback';
  $$('#edList .choice button').forEach(b => b.onclick = () => {
    const ch = b.parentElement, i = +ch.dataset.i, j = +b.dataset.j, s = ED[i];
    ch.classList.add('locked');
    const ok = j === s[2]; edAns[i] = ok;
    b.classList.add(ok ? 'ok' : 'no');
    if (!ok) { bad(); $$('button', ch)[s[2]].classList.add('ok'); } else { good(); addStars(1); }
    const n = Object.keys(edAns).length, c = Object.values(edAns).filter(Boolean).length;
    $('#edFb').className = 'feedback ' + (ok ? 'ok' : 'no');
    $('#edFb').textContent = n < ED.length ? `${ok ? 'Correct!' : 'Not quite.'} ${c} / ${n}` : `Готово! Правильно: ${c} / ${ED.length} ${c >= 8 ? '🎉' : ''}`;
    if (ok) speak(s[0] + s[1][s[2]] + s[3], 1);
    if (n === ED.length) { if (c >= 7) { confetti(); fanfare(); markDone('ed'); } }
  });
}
$('#edReset').onclick = renderEd;

/* ================= ORDER OF ADJECTIVES ================= */
const ORDER = [
  { words: ['excellent', 'tall', 'young', 'American'], noun: 'athlete', img: 'athlete' },
  { words: ['stylish', 'new', 'red'], noun: 'sunglasses', img: 'sunglasses' },
  { words: ['long', 'curly', 'red'], noun: 'hair', img: 'emma' },
  { words: ['beautiful', 'long', 'blue'], noun: 'dress', em: '👗' },
  { words: ['friendly', 'old', 'Italian'], noun: 'man', em: '👴' },
  { words: ['funny', 'young', 'British'], noun: 'actor', img: 'funny' },
  { words: ['big', 'old', 'wooden'], noun: 'theatre', em: '🏛️' },
  { words: ['lovely', 'little', 'black'], noun: 'cat', em: '🐈‍⬛' },
  { words: ['amazing', 'new', 'French'], noun: 'film', em: '🎬' },
  { words: ['short', 'straight', 'brown'], noun: 'hair', img: 'max' }
];
let oI = 0, oPicked = [], oPool = [], oRes = {};
function renderOrder(reset = true) {
  const it = ORDER[oI];
  if (reset) { oPicked = []; oPool = shuffle(it.words); if (oPool.join() === it.words.join()) oPool.reverse(); }
  $('#orderBox').innerHTML = `
    <div class="order"><div class="pic">${it.img ? `<img src="${IMG(it.img)}" alt="">` : it.em}</div>
      <div><div class="chips" id="oPool">${oPool.map((w, k) => `<button class="chip" data-k="${k}">${w}</button>`).join('')}</div>
        <div class="answer-line" id="oLine">${oPicked.map((w, k) => `<button class="chip" data-k="${k}">${w}</button>`).join('')}<span class="noun">${it.noun}</span></div>
        <div class="btn-row" style="justify-content:flex-start;margin-top:0"><button class="btn g" id="oCheck">✓ Check</button><button class="btn ghost" id="oClear">↺ Clear</button></div>
        <div class="feedback" id="oFb" style="text-align:left"></div></div></div>
    <div class="pager"><button class="round-btn" id="oPrev" ${oI === 0 ? 'disabled' : ''}>◀</button><span class="count">${oI + 1} / ${ORDER.length} ${oRes[oI] ? '✅' : ''}</span><button class="round-btn" id="oNext" ${oI === ORDER.length - 1 ? 'disabled' : ''}>▶</button></div>`;
  $$('#oPool .chip').forEach(b => b.onclick = () => { oPicked.push(oPool.splice(+b.dataset.k, 1)[0]); renderOrder(false); });
  $$('#oLine .chip').forEach(b => b.onclick = () => { oPool.push(oPicked.splice(+b.dataset.k, 1)[0]); renderOrder(false); });
  $('#oClear').onclick = () => renderOrder(true);
  $('#oPrev').onclick = () => { oI--; renderOrder(); };
  $('#oNext').onclick = () => { oI++; renderOrder(); };
  $('#oCheck').onclick = () => {
    if (oPool.length) { toast('Используй все слова!'); return; }
    const ok = oPicked.join(' ') === it.words.join(' '), line = $('#oLine'), fb = $('#oFb');
    const phrase = it.words.join(' ') + ' ' + it.noun;
    const art = ['hair', 'sunglasses'].includes(it.noun) ? '' : (/^[aeiou]/i.test(it.words[0]) ? 'an ' : 'a ');
    line.classList.remove('ok', 'no'); void line.offsetWidth;
    if (ok) {
      line.classList.add('ok'); good(); if (!oRes[oI]) { oRes[oI] = true; addStars(1); }
      fb.className = 'feedback ok'; fb.textContent = `✓ ${art}${phrase}`; speak(art + phrase, 1);
      if (Object.keys(oRes).length === ORDER.length) { confetti(); fanfare(); markDone('order'); toast('Все 10 заданий выполнены! 🏆'); }
      else if (oI < ORDER.length - 1) setTimeout(() => { if ($('#oLine.ok')) { oI++; renderOrder(); } }, 1600);
    } else { line.classList.add('no'); bad(); fb.className = 'feedback no'; fb.textContent = 'Not quite. Вспомни: opinion → size → age → shape → colour → origin → material'; }
  };
}

/* ================= READING ================= */
const STORIES = [
  { who: 'emma', title: "Emma's story", text:
`Emma Clarke is thirteen and lives in Brighton with her parents and her little brother, Sam. She is [tall] and [slim] with [long], [curly] red hair and lots of [freckles]. Emma is [friendly] and [kind] — she always helps her classmates with their homework. But she is a bit [shy], so she doesn't like speaking in front of the class.
Her favourite hobby is reading. She loves fantasy books and wants to write her own book one day. At weekends she works as a volunteer at the local animal shelter, because she adores dogs and cats.`,
    qs: [
      { q: 'Emma lives in London.', o: ['True', 'False'], a: 1 },
      { q: 'Emma has got a brother.', o: ['True', 'False'], a: 0 },
      { q: "Why doesn't Emma like speaking in front of the class?", o: ['She is lazy.', 'She is a bit shy.', 'She is impatient.'], a: 1 },
      { q: 'What kind of books does Emma love?', o: ['detective stories', 'comics', 'fantasy books'], a: 2 },
      { q: 'Where does Emma go at weekends?', o: ['to the theatre', 'to an animal shelter', 'to the sports centre'], a: 1 }
    ] },
  { who: 'ben', title: "Ben's story", text:
`Ben Taylor is fourteen. He is [well-built] because he plays rugby three times a week. He has [short], [fair] hair, blue eyes and a [round] face. Ben is [confident] and [funny] — his jokes make everyone laugh, and he is the captain of the school rugby team.
However, he is sometimes [impatient]. He hates waiting for the bus and he gets angry when his team loses. His best friend is Max, who is [clever] and [hardworking]. Max helps Ben with Maths, and Ben teaches Max how to play rugby.`,
    qs: [
      { q: 'How often does Ben play rugby?', o: ['once a week', 'three times a week', 'every day'], a: 1 },
      { q: 'Ben is the captain of the school rugby team.', o: ['True', 'False'], a: 0 },
      { q: 'Ben has got brown eyes.', o: ['True', 'False'], a: 1 },
      { q: 'When does Ben get angry?', o: ['when his team loses', 'when he does Maths', 'when he tells jokes'], a: 0 },
      { q: 'Who helps Ben with Maths?', o: ['Emma', 'his teacher', 'Max'], a: 2 }
    ] },
  { who: 'ruby', title: "Ruby's story", text:
`Ruby Patel is [of medium height] with dark, [wavy] hair and a cute, pretty face. She wears [glasses] and she always has her headphones around her neck. Ruby is [creative] and [clever]. She draws comics, plays the guitar and gets top marks in Science.
Her friends say she is a bit [stubborn]: when Ruby decides something, nobody can change her mind! Last year she won a national competition for young artists. Now she is designing costumes for the school play, "Alice in Wonderland".`,
    qs: [
      { q: 'Ruby wears glasses.', o: ['True', 'False'], a: 0 },
      { q: 'What musical instrument does Ruby play?', o: ['the piano', 'the guitar', 'the drums'], a: 1 },
      { q: '"Ruby is stubborn" means…', o: ['she never changes her mind', 'she is very funny', 'she is often tired'], a: 0 },
      { q: 'What did Ruby win last year?', o: ['a Science prize', 'a music contest', 'a competition for young artists'], a: 2 },
      { q: 'What is Ruby doing for the school play?', o: ['acting', 'designing costumes', 'playing music'], a: 1 }
    ] }
];
let curStory = 0;
const rAns = STORIES.map(() => ({}));
function storyHtml(t) {
  return t.split('\n').map(par => '<p>' + par.replace(/\[([^\]]+)\]/g, (m, w) => `<span class="vw" data-ru="${RU[w] || RU[w + ' hair'] || RU[w + ' face'] || ''}">${w}</span>`) + '</p>').join('');
}
function renderStoryTabs() {
  $('#storyTabs').innerHTML = STORIES.map((s, i) => {
    const c = Object.values(rAns[i]).filter(Boolean).length, n = Object.keys(rAns[i]).length;
    return `<button class="story-tab ${i === curStory ? 'active' : ''}" data-i="${i}"><img src="${IMG(s.who)}" alt="">${s.title}${n ? `<span class="sc">${c}/5</span>` : ''}</button>`;
  }).join('');
  $$('#storyTabs .story-tab').forEach(b => b.onclick = () => { curStory = +b.dataset.i; renderReading(); });
}
function renderReading() {
  renderStoryTabs();
  const s = STORIES[curStory], A = rAns[curStory];
  $('#storyBox').innerHTML = `
    <div class="story"><div class="portrait"><img src="${IMG(s.who)}" alt=""></div>
      <div><div style="display:flex;align-items:center;gap:12px"><h3>${s.title}</h3><button class="play" id="rPlay" title="Listen">▶</button></div>
        <div class="text">${storyHtml(s.text)}</div>
        <small style="color:var(--muted);font-weight:800">💡 Наведи на выделенное слово — увидишь перевод.</small></div></div>
    <h3 style="font-family:var(--head);color:var(--p700);margin:18px 0 0">Questions</h3>
    ${s.qs.map((q, i) => `<div class="rq"><p>${i + 1}. ${q.q}</p><div class="opts ${A[i] != null ? 'locked' : ''}" data-q="${i}">${q.o.map((o, j) => `<button class="opt" data-j="${j}">${o}</button>`).join('')}</div></div>`).join('')}
    <div class="feedback" id="rFb"></div>
    <div class="btn-row"><button class="btn ghost" id="rReset">↺ Answer again</button>${curStory < 2 ? `<button class="btn y" id="rNext">Next story ▶</button>` : ''}</div>`;
  // restore answers
  Object.entries(A).forEach(([i, ok]) => { const box = $(`#storyBox [data-q="${i}"]`); const q = s.qs[i]; $$('.opt', box)[q.a].classList.add('ok'); });
  $('#rPlay').onclick = e => speak(s.text.replace(/[\[\]]/g, ''), .9, e.currentTarget);
  $$('#storyBox .opts').forEach(box => $$('.opt', box).forEach(b => b.onclick = () => {
    const i = +box.dataset.q, q = s.qs[i], ok = +b.dataset.j === q.a;
    box.classList.add('locked'); A[i] = ok;
    if (ok) { b.classList.add('ok'); good(); addStars(1); } else { b.classList.add('no'); $$('.opt', box)[q.a].classList.add('ok'); bad(); }
    const n = Object.keys(A).length, c = Object.values(A).filter(Boolean).length;
    if (n === 5) { $('#rFb').className = 'feedback ok'; $('#rFb').textContent = `${s.title}: ${c} / 5 ${c === 5 ? '🌟 Perfect!' : ''}`; if (c >= 4) confetti(60); }
    renderStoryTabs();
    const total = rAns.reduce((t, a) => t + Object.keys(a).length, 0);
    if (total === 15) { markDone('reading'); fanfare(); toast(`Все 15 вопросов! Правильно: ${rAns.reduce((t, a) => t + Object.values(a).filter(Boolean).length, 0)} / 15`); }
  }));
  $('#rReset').onclick = () => { rAns[curStory] = {}; renderReading(); };
  if ($('#rNext')) $('#rNext').onclick = () => { curStory++; renderReading(); scrollTo({ top: 0, behavior: 'smooth' }); };
}

/* ================= LISTENING ================= */
const LISTEN = [
  { say: "This boy is tall and slim. He has short, dark, curly hair and brown eyes. He loves acting.", a: 'dan', o: ['dan', 'ben', 'max'] },
  { say: "This girl has long, curly, red hair and lots of freckles. She is kind, but a bit shy.", a: 'emma', o: ['lucy', 'emma', 'ruby'] },
  { say: "She is of medium height. She has dark, wavy hair and she wears glasses.", a: 'ruby', o: ['emma', 'lucy', 'ruby'] },
  { say: "He is well-built. He has short, fair hair and a round face. He is very funny.", a: 'ben', o: ['max', 'ben', 'dan'] },
  { say: "She has long, curly, fair hair and freckles. She designs costumes for school plays.", a: 'lucy', o: ['ruby', 'emma', 'lucy'] },
  { say: "He has straight, brown hair and a small scar on his chin. He's wearing headphones.", a: 'max', o: ['dan', 'max', 'ben'] },
  { say: "This man has got a long, thick beard.", a: 'v-beard', o: ['moustache', 'v-beard', 'short-hair'], labels: ['moustache', 'beard', 'short hair'] },
  { say: "Look at his arms! He is very strong and well-built.", a: 'v-well-built', o: ['v-slim', 'plump', 'v-well-built'], labels: ['slim', 'plump', 'well-built'] },
  { say: "Poor boy! He looks very tired. He wants to go to bed.", a: 'tired', o: ['confident', 'tired', 'funny'], labels: ['confident', 'tired', 'funny'] },
  { say: "She is thinking about something. She is a quiet, thoughtful girl.", a: 'thoughtful', o: ['kind', 'friendly', 'thoughtful'], labels: ['kind', 'friendly', 'thoughtful'] }
];
let lI = 0, lScore = 0, lOrder = [];
function startListening() { lI = 0; lScore = 0; lOrder = LISTEN.map((x, i) => i); renderListening(); }
function renderListening() {
  if (lI >= LISTEN.length) {
    addStars(Math.ceil(lScore / 2)); if (lScore >= 7) { confetti(); fanfare(); markDone('listening'); }
    $('#listenBox').innerHTML = `<div class="result"><div class="big">🎧</div><h3>${lScore} / ${LISTEN.length}</h3><p>${lScore >= 8 ? 'Excellent listening!' : 'Good job! Попробуй ещё раз.'} +${Math.ceil(lScore / 2)} ⭐</p><button class="btn y" id="lAgain">↺ Start again</button></div>`;
    $('#lAgain').onclick = startListening; return;
  }
  const t = LISTEN[lOrder[lI]], opts = shuffle(t.o.map((o, k) => ({ o, l: t.labels ? t.labels[k] : PEOPLE[o].name })));
  const imgOf = o => PEOPLE[o] ? PEOPLE[o].img : o;
  $('#listenBox').innerHTML = `
    <div class="q-progress"><span>Task ${lI + 1} / ${LISTEN.length}</span><div class="bar"><i style="width:${lI / LISTEN.length * 100}%"></i></div><span>✓ ${lScore}</span></div>
    <div class="listen-box"><button class="big-play" id="lPlay">▶</button><div class="wave" id="lWave">${'<i></i>'.repeat(8)}</div>
      <button class="btn sm ghost" id="lSlow">🐢 Slowly</button></div>
    <p style="text-align:center;font-weight:900;color:var(--p700);font-size:18px;margin-top:0">Listen and choose the right picture.</p>
    <div class="photo-opts" id="lOpts">${opts.map(x => `<button class="photo-opt" data-o="${x.o}"><img src="${IMG(imgOf(x.o))}" alt=""><span class="lbl">${t.labels ? '?' : x.l}</span></button>`).join('')}</div>
    <div class="transcript" id="lTr">📝 ${t.say}</div>
    <div class="feedback" id="lFb"></div>
    <div class="btn-row"><button class="btn y" id="lNext" style="display:none">Next ▶</button></div>`;
  const play = (rate) => { const u = speak(t.say, rate, $('#lPlay')); const w = $('#lWave'); w.classList.add('on'); if (u) { const end = u.onend; u.onend = u.onerror = () => { end && end(); w.classList.remove('on'); }; } else w.classList.remove('on'); };
  $('#lPlay').onclick = () => play(.9);
  $('#lSlow').onclick = () => play(.65);
  $$('#lOpts .photo-opt').forEach(b => b.onclick = () => {
    $('#lOpts').classList.add('locked');
    if (t.labels) $$('#lOpts .photo-opt').forEach(x => { x.querySelector('.lbl').textContent = opts.find(o => o.o === x.dataset.o).l; });
    if (b.dataset.o === t.a) { b.classList.add('ok'); lScore++; good(); $('#lFb').className = 'feedback ok'; $('#lFb').textContent = 'Correct! 🎉'; }
    else { b.classList.add('no'); $(`#lOpts [data-o="${t.a}"]`).classList.add('ok'); bad(); $('#lFb').className = 'feedback no'; $('#lFb').textContent = 'Oops! Посмотри на правильный ответ.'; }
    $('#lTr').classList.add('show'); $('#lNext').style.display = '';
  });
  $('#lNext').onclick = () => { lI++; renderListening(); };
}

/* ================= SPEAKING ================= */
let spOrder = shuffle(Object.keys(PEOPLE)), spI = 0, spTimer = null;
function renderSpeaking() {
  clearInterval(spTimer);
  const id = spOrder[spI % spOrder.length], p = PEOPLE[id];
  const phrases = ['He/She is …', 'He/She has got …', 'He/She is of medium height.', 'He/She has … hair.', 'He/She looks …', 'I think he/she is …', 'He/She seems …', 'He/She is a bit …', 'but sometimes …'];
  $('#speakBox').innerHTML = `
    <div class="speak"><div class="portrait"><img src="${IMG(p.img)}" alt=""></div>
      <div><h3 style="margin:0 0 6px;font-family:var(--head);color:var(--p700);font-size:28px">Describe ${p.name} 🗣️</h3>
        <p style="margin:0 0 12px;font-weight:700;color:var(--muted)">Опиши человека на фото: 6–8 предложений. Используй план и фразы-помощники.</p>
        <div class="plan">
          <div><b>1. Height & build</b><small>tall / short / of medium height · slim / well-built / plump</small></div>
          <div><b>2. Hair</b><small>long / short · straight / curly / wavy · dark / fair / red</small></div>
          <div><b>3. Face & features</b><small>round face · freckles · a scar · glasses · a beard</small></div>
          <div><b>4. Character</b><small>friendly · kind · confident · shy · stubborn …</small></div>
        </div>
        <div class="phrases">${phrases.map(f => `<span>${f}</span>`).join('')}</div>
        <div style="display:flex;align-items:center;gap:16px;margin-top:16px;flex-wrap:wrap">
          <div id="spT">${timerHtml(60, 60)}</div>
          <button class="btn g" id="spStart">▶ Start 60 sec</button>
          <button class="btn ghost" id="spModel">💡 Model answer</button>
          <button class="btn y" id="spDone">⭐ I did it!</button>
          <button class="btn pk" id="spNext">Next person ▶</button>
        </div>
        <div class="model" id="spMod">${p.text} <button class="play" id="spSay" style="display:inline-grid;width:34px;height:34px;vertical-align:middle">▶</button></div>
      </div></div>`;
  $$('#speakBox .phrases span').forEach(s => s.onclick = () => speak(s.textContent.replace(/…/g, '').replace('He/She', 'He'), 1));
  $('#spStart').onclick = () => {
    clearInterval(spTimer); let s = 60;
    spTimer = setInterval(() => { s--; $('#spT').innerHTML = timerHtml(s, 60); if (s <= 0) { clearInterval(spTimer); fanfare(); toast('Время вышло! ⏰ Молодец!'); } }, 1000);
  };
  $('#spModel').onclick = () => $('#spMod').classList.toggle('show');
  $('#spSay').onclick = e => speak(plain(p.text), .9, e.currentTarget);
  $('#spDone').onclick = () => { addStars(1); good(); confetti(50); toast('Great speaking! +1 ⭐'); $('#spDone').disabled = true; };
  $('#spNext').onclick = () => { spI++; renderSpeaking(); };
}

/* ================= CASTING CHALLENGE ================= */
const ROLES = [
  { role: 'Romeo — the Hero', need: 'We need a tall, slim boy with short, dark, curly hair. He must be confident and friendly.', a: 'dan', o: ['dan', 'max', 'ben'] },
  { role: 'The Fairy Queen', need: 'We need a girl with long, curly, fair hair and freckles. She must be creative and kind.', a: 'lucy', o: ['lucy', 'emma', 'ruby'] },
  { role: 'The Pirate Captain', need: 'We need a well-built boy with short, fair hair and a round face. He must be funny and confident.', a: 'ben', o: ['ben', 'dan', 'max'] },
  { role: 'The Young Scientist', need: 'We need a girl of medium height with dark, wavy hair. She wears glasses and she must be clever!', a: 'ruby', o: ['ruby', 'lucy', 'emma'] },
  { role: 'The Detective', need: 'We need a tall boy with straight, brown hair and a small scar on his chin. He must be clever and hardworking.', a: 'max', o: ['max', 'dan', 'ben'] },
  { role: 'The Shy Princess', need: 'We need a tall, slim girl with long, curly, red hair and freckles. She is kind, but a bit shy.', a: 'emma', o: ['emma', 'ruby', 'lucy'] }
];
let cI = -1, cScore = 0, cCast = [];
function renderCasting() {
  if (cI < 0) {
    $('#castBox').innerHTML = `<div class="casting-hero"><img src="${IMG('casting')}" alt="Casting Challenge">
      <div><h3 style="font-family:var(--head);font-size:32px;color:var(--p700);margin:0">🎬 Casting Challenge</h3>
      <p style="font-size:18px;font-weight:700">Школьный театр ставит новый спектакль! Режиссёр описывает каждую роль. Прочитай (или послушай) описание и выбери лучшего актёра.</p>
      <p style="font-weight:800;color:var(--muted)">6 ролей · за каждый верный выбор +1 ⭐</p>
      <button class="btn y" id="cGo">▶ Play</button></div></div>`;
    $('#cGo').onclick = () => { cI = 0; cScore = 0; cCast = []; renderCasting(); };
    return;
  }
  if (cI >= ROLES.length) {
    if (cScore >= 5) { confetti(160); fanfare(); markDone('casting'); }
    $('#castBox').innerHTML = `<div class="result"><div class="big">🎭</div><h3>The cast is ready! ${cScore} / ${ROLES.length}</h3><p>${cScore === 6 ? 'Brilliant director! 🏆' : 'Хорошая работа, режиссёр!'}</p></div>
      <div class="cast-list">${cCast.map(c => `<div class="cast-item"><img src="${IMG(PEOPLE[c.pick].img)}" alt=""><b>${PEOPLE[c.pick].name} ${c.ok ? '✅' : '❌'}</b><small>${c.role}</small></div>`).join('')}</div>
      <div class="btn-row"><button class="btn y" id="cAgain">↺ Play again</button></div>`;
    $('#cAgain').onclick = () => { cI = 0; cScore = 0; cCast = []; renderCasting(); };
    return;
  }
  const r = ROLES[cI];
  $('#castBox').innerHTML = `
    <div class="q-progress"><span>Role ${cI + 1} / ${ROLES.length}</span><div class="bar"><i style="width:${cI / ROLES.length * 100}%"></i></div><span>⭐ ${cScore}</span></div>
    <div class="role"><div class="r-title">${r.role}</div><p>${r.need}</p><button class="btn sm y" id="cSay" style="margin-top:10px">🔊 Listen to the director</button></div>
    <div class="photo-opts" id="cOpts">${shuffle(r.o).map(o => `<button class="photo-opt" data-o="${o}"><img src="${IMG(PEOPLE[o].img)}" alt=""><span>${PEOPLE[o].name}</span></button>`).join('')}</div>
    <div class="feedback" id="cFb"></div>`;
  $('#cSay').onclick = e => speak(r.role + '. ' + r.need, .9, e.currentTarget);
  $$('#cOpts .photo-opt').forEach(b => b.onclick = () => {
    $('#cOpts').classList.add('locked');
    const ok = b.dataset.o === r.a;
    cCast.push({ role: r.role, pick: r.a, ok });
    if (ok) { b.classList.add('ok'); cScore++; addStars(1); good(); $('#cFb').className = 'feedback ok'; $('#cFb').textContent = `Perfect choice! ${PEOPLE[r.a].name} gets the role! 🎉`; }
    else { b.classList.add('no'); $(`#cOpts [data-o="${r.a}"]`).classList.add('ok'); bad(); $('#cFb').className = 'feedback no'; $('#cFb').textContent = `Hmm… ${PEOPLE[r.a].name} is a better choice: ${plain(PEOPLE[r.a].text)}`; }
    setTimeout(() => { cI++; renderCasting(); }, ok ? 1700 : 3400);
  });
}

/* ================= JEOPARDY ================= */
const JEO = [
  { cat: 'Appearance', qs: [
    ['Little brown spots on your face from the sun.', 'freckles'],
    ["Hair on a man's top lip.", 'a moustache'],
    ['Strong, with big muscles — not fat, not thin.', 'well-built'],
    ['Name TWO opposites of "straight hair".', 'curly / wavy hair']] },
  { cat: 'Character', qs: [
    ['A person who makes you laugh.', 'funny'],
    ['A person who never changes his or her mind.', 'stubborn'],
    ['The opposite of "patient".', 'impatient'],
    ['A person who is afraid to talk to new people.', 'shy']] },
  { cat: '-ed / -ing', qs: [
    ['The film was … (bore)', 'boring'],
    ["I'm … in drama. (interest)", 'interested'],
    ['Emma feels … when she speaks in public. (embarrass)', 'embarrassed'],
    ['Find the mistake: "I\'m so boring, let\'s go out!"', "I'm so bored"]] },
  { cat: 'Adjective Order', qs: [
    ['red / new / a / car', 'a new red car'],
    ['old / a / lovely / house', 'a lovely old house'],
    ['Italian / young / a / famous / singer', 'a famous young Italian singer'],
    ['curly / red / long / hair', 'long curly red hair']] },
  { cat: 'Who is it?', qs: [
    ['She has long, curly red hair and freckles. She is a bit shy.', 'Emma'],
    ['He has a small scar on his chin.', 'Max'],
    ['She wears glasses and she is a bit stubborn.', 'Ruby'],
    ["He's the captain of the school rugby team.", 'Ben']] }
];
const TEAM_COLORS = ['#ec4899', '#06b6d4', '#f59e0b', '#22c55e'];
let jTeams = [], jUsed = new Set(), jTurn = 0;
function jNew(n = jTeams.length || 2) {
  jTeams = Array.from({ length: n }, (_, i) => ({ name: 'Team ' + (i + 1), pts: 0 })); jUsed = new Set(); jTurn = 0; renderJeo();
}
function renderTeams() {
  $('#teams').innerHTML = jTeams.map((t, i) => `<div class="team ${i === jTurn ? 'turn' : ''}" style="background:${TEAM_COLORS[i]}"><input value="${t.name}" data-i="${i}" aria-label="Team name"><div class="pts">${t.pts}</div></div>`).join('');
  $$('#teams input').forEach(inp => inp.oninput = () => { jTeams[+inp.dataset.i].name = inp.value; });
}
function renderJeo() {
  renderTeams();
  let html = JEO.map(c => `<div class="cat">${c.cat}</div>`).join('');
  for (let r = 0; r < 4; r++) html += JEO.map((c, ci) => `<button class="cell ${jUsed.has(ci + '-' + r) ? 'used' : ''}" data-c="${ci}" data-r="${r}">${(r + 1) * 100}</button>`).join('');
  $('#board').innerHTML = html;
  $$('#board .cell').forEach(b => b.onclick = () => openQ(+b.dataset.c, +b.dataset.r));
}
function openQ(ci, r) {
  const [q, a] = JEO[ci].qs[r], v = (r + 1) * 100;
  $('#modalBox').innerHTML = `<span class="mv">${JEO[ci].cat} · ${v}</span>
    <div class="mq">${q}</div>
    <div style="font-weight:800;color:var(--muted);margin-bottom:12px">Отвечает: <b style="color:${TEAM_COLORS[jTurn]}">${jTeams[jTurn].name}</b></div>
    <div class="ma" id="mA">${a}</div>
    <div class="btn-row"><button class="btn sm ghost" id="mSay">🔊</button><button class="btn y" id="mShow">👀 Show answer</button></div>
    <div class="btn-row" id="mAward" style="display:none">${jTeams.map((t, i) => `<button class="btn sm" style="background:${TEAM_COLORS[i]}" data-t="${i}">+${v} ${t.name}</button>`).join('')}<button class="btn sm ghost" data-t="-1">Nobody</button></div>`;
  $('#modal').classList.add('show');
  $('#mSay').onclick = () => speak(q.replace(/…/g, 'blank'), .9);
  $('#mShow').onclick = () => { $('#mA').classList.add('show'); $('#mAward').style.display = ''; $('#mShow').style.display = 'none'; };
  $$('#mAward button').forEach(b => b.onclick = () => {
    const t = +b.dataset.t;
    if (t >= 0) { jTeams[t].pts += v; good(); confetti(50); } else bad();
    jUsed.add(ci + '-' + r); jTurn = (jTurn + 1) % jTeams.length;
    $('#modal').classList.remove('show'); renderJeo();
    if (jUsed.size === 20) {
      const max = Math.max(...jTeams.map(x => x.pts)), win = jTeams.filter(x => x.pts === max).map(x => x.name).join(' & ');
      markDone('jeopardy'); confetti(200); fanfare();
      $('#modalBox').innerHTML = `<div class="result"><div class="big">🏆</div><h3>${win} win${win.includes('&') ? '' : 's'}!</h3><p>${jTeams.map(x => `${x.name}: ${x.pts}`).join(' · ')}</p><button class="btn y" id="mClose">OK</button></div>`;
      $('#modal').classList.add('show'); $('#mClose').onclick = () => $('#modal').classList.remove('show');
    }
  });
}
$('#modal').onclick = e => { if (e.target.id === 'modal' && !$('#mAward')) $('#modal').classList.remove('show'); };
addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').classList.remove('show'); });
$$('#teamCount button').forEach(b => b.onclick = () => { $$('#teamCount button').forEach(x => x.classList.toggle('active', x === b)); jNew(+b.dataset.n); });
$('#jReset').onclick = () => { if (confirm('Начать новую игру?')) jNew(); };

/* ================= INIT ================= */
renderStars(); setSoundIcon();
renderChars(); renderKeywords(); renderTiles();
renderVocab(); renderFc();
renderMatch(); startHunt(); wallIntro();
renderEd(); renderOrder();
renderReading(); startListening(); renderSpeaking();
renderCasting(); jNew(2);
onShow.practice = () => requestAnimationFrame(drawLines);

const [hv, hs] = location.hash.slice(1).split('/');
if (hv) go(hv, hs);
})();
