/* Style Quest · Go Getter 4 · English Revision · Grade 8 */
(() => {
'use strict';

/* ============ helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = n => `img/${n}.jpg`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const art = w => /^(hour|honest)/i.test(w) ? 'an' : /^[aeiou]/i.test(w) && !/^(uni|use|eu)/i.test(w) ? 'an' : 'a';

/* ============ state ============ */
const KEY = 'style-quest-g8';
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.stars = S.stars || 0; S.done = S.done || {}; S.spoken = S.spoken || 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function renderStars() { $('#stars span').textContent = S.stars; }
function addStars(n = 1) { if (n <= 0) return; S.stars += n; save(); renderStars(); const e = $('#stars'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
function markDone(k) { if (!S.done[k]) { S.done[k] = true; save(); renderProgress(); } }
let tT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('show'), 2300); }

/* ============ sound ============ */
let soundOn = S.sound !== false, actx;
function tone(fs, d = .1, type = 'triangle') {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    fs.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t + i * d); g.gain.exponentialRampToValueAtTime(.17, t + i * d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + (i + 1) * d);
      o.connect(g).connect(actx.destination); o.start(t + i * d); o.stop(t + (i + 1) * d + .03); });
  } catch (e) {}
}
const good = () => tone([660, 880, 1320], .085);
const bad = () => tone([240, 170], .15, 'sawtooth');
const fanfare = () => tone([523, 659, 784, 1046, 784, 1046], .12);
const setSnd = () => $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
$('#soundBtn').onclick = () => { soundOn = !soundOn; S.sound = soundOn; save(); setSnd(); if (!soundOn && hasTTS) speechSynthesis.cancel(); };

/* ============ speech ============ */
const hasTTS = 'speechSynthesis' in window;
let voices = [];
const loadV = () => { voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); };
if (hasTTS) { loadV(); speechSynthesis.onvoiceschanged = loadV; }
const FEM = /female|libby|sonia|kate|serena|susan|hazel|zira|samantha|karen|moira|tessa|fiona|victoria|aria|jenny|emma|google uk english female/i;
const MAL = /male|ryan|daniel|george|david|mark|guy|alex|fred|oliver|thomas|arthur|google uk english male/i;
function voiceFor(g) {
  const gb = voices.filter(v => /en-GB/i.test(v.lang)), pool = gb.length ? gb : voices;
  if (g === 'm') return pool.find(v => MAL.test(v.name) && !/female/i.test(v.name)) || voices.find(v => MAL.test(v.name) && !/female/i.test(v.name));
  return pool.find(v => FEM.test(v.name)) || pool[0];
}
function utter(text, rate = .92, g = 'f') {
  const u = new SpeechSynthesisUtterance(text), v = voiceFor(g) || voiceFor('f');
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
  u.rate = rate; if (g === 'm' && (!v || !MAL.test(v.name))) u.pitch = .75;
  return u;
}
function speak(text, rate = .92, btn, g) {
  if (!hasTTS) { toast('Озвучка не поддерживается этим браузером'); return null; }
  speechSynthesis.cancel(); $$('.speaking').forEach(b => b.classList.remove('speaking'));
  const u = utter(text, rate, g);
  if (btn) { btn.classList.add('speaking'); u.onend = u.onerror = () => btn.classList.remove('speaking'); }
  speechSynthesis.speak(u); return u;
}
function speakLines(lines, rate, onEnd) { // lines: [g, text]
  if (!hasTTS) { toast('Озвучка не поддерживается этим браузером'); onEnd && onEnd(); return; }
  speechSynthesis.cancel();
  lines.forEach(([g, t], i) => { const u = utter(t, rate, g); if (i === lines.length - 1) u.onend = u.onerror = () => onEnd && onEnd(); speechSynthesis.speak(u); });
}

/* ============ confetti ============ */
const cv = $('#confetti'), cx = cv.getContext('2d'); let P = [], raf = null;
const rs = () => { cv.width = innerWidth; cv.height = innerHeight; }; addEventListener('resize', rs); rs();
function confetti(n = 120) {
  const c = ['#8a63ff', '#e5307a', '#ffd84d', '#22c55e', '#3b6cf0', '#ff9f1c'];
  for (let i = 0; i < n; i++) P.push({ x: innerWidth / 2 + (Math.random() - .5) * 240, y: innerHeight * .35, vx: (Math.random() - .5) * 15, vy: -Math.random() * 14 - 4, s: Math.random() * 8 + 4, c: c[i % c.length], r: Math.random() * 6, vr: (Math.random() - .5) * .3, l: 160 });
  if (!raf) loop();
}
function loop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.r += p.vr; p.l--; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.globalAlpha = Math.min(1, p.l / 40); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); });
  P = P.filter(p => p.l > 0 && p.y < cv.height + 20);
  raf = P.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), null);
}

/* ============ DATA: vocabulary ============ */
const VOCAB = [
  // clothes
  ['T-shirt', 'футболка', '👕', 'clothes', 'I usually wear a plain white T-shirt.'],
  ['shirt', 'рубашка', '👔', 'clothes', 'He wore a smart shirt to the party.'],
  ['blouse', 'блузка', '👚', 'clothes', 'She has a silk blouse.'],
  ['hoodie', 'худи, толстовка с капюшоном', '🧥', 'clothes', 'My favourite hoodie is baggy and grey.'],
  ['jumper', 'свитер, джемпер', '🧶', 'clothes', 'Grandma knitted me a woollen jumper.'],
  ['jacket', 'куртка, пиджак', '🧥', 'clothes', 'Her denim jacket is vintage.'],
  ['coat', 'пальто', '🧥', 'clothes', 'Put on your coat — it\'s cold!'],
  ['jeans', 'джинсы', '👖', 'clothes', 'These jeans are too tight.'],
  ['trousers', 'брюки', '👖', 'clothes', 'You need smart trousers for the interview.'],
  ['shorts', 'шорты', '🩳', 'clothes', 'We wear shorts in summer.'],
  ['dress', 'платье', '👗', 'clothes', 'She bought a long flowery dress.'],
  ['skirt', 'юбка', '🩰', 'clothes', 'Our school uniform includes a grey skirt.'],
  ['tracksuit', 'спортивный костюм', '🏃', 'clothes', 'I wear a tracksuit for PE.'],
  ['suit', 'костюм (деловой)', '🤵', 'clothes', 'Dad wore a suit to the wedding.'],
  // footwear & accessories
  ['trainers', 'кроссовки', '👟', 'accessories', 'Trainers are comfortable for school.'],
  ['boots', 'ботинки, сапоги', '🥾', 'accessories', 'I need warm boots for winter.'],
  ['high heels', 'туфли на каблуках', '👠', 'accessories', 'She can\'t walk in high heels.'],
  ['sandals', 'сандалии', '🩴', 'accessories', 'Sandals are perfect for the beach.'],
  ['cap', 'кепка', '🧢', 'accessories', 'He always wears his cap backwards.'],
  ['scarf', 'шарф', '🧣', 'accessories', 'This striped scarf is very warm.'],
  ['gloves', 'перчатки', '🧤', 'accessories', 'I lost my woollen gloves.'],
  ['sunglasses', 'солнечные очки', '🕶️', 'accessories', 'These sunglasses are trendy.'],
  ['handbag', 'сумочка', '👜', 'accessories', 'She carries a leather handbag.'],
  ['backpack', 'рюкзак', '🎒', 'accessories', 'My backpack is full of books.'],
  ['watch', 'часы (наручные)', '⌚', 'accessories', 'He got a new watch for his birthday.'],
  ['earrings', 'серьги', '💎', 'accessories', 'She wears little silver earrings.'],
  // patterns & materials
  ['striped', 'полосатый', '🦓', 'patterns', 'a striped T-shirt'],
  ['checked', 'клетчатый', '🏁', 'patterns', 'a checked shirt'],
  ['spotted', 'в горошек', '🐞', 'patterns', 'a spotted dress'],
  ['flowery', 'в цветочек', '🌸', 'patterns', 'a flowery skirt'],
  ['plain', 'однотонный', '⬜', 'patterns', 'a plain black hoodie'],
  ['cotton', 'хлопковый', '☁️', 'patterns', 'a cotton T-shirt'],
  ['woollen', 'шерстяной', '🐑', 'patterns', 'a woollen scarf'],
  ['leather', 'кожаный', '🐄', 'patterns', 'a leather jacket'],
  ['denim', 'джинсовый', '👖', 'patterns', 'a denim jacket'],
  ['silk', 'шёлковый', '🐛', 'patterns', 'a silk tie'],
  // style adjectives
  ['casual', 'повседневный', '😎', 'style', 'I prefer casual clothes at weekends.'],
  ['smart', 'нарядный, элегантный', '🤵', 'style', 'You look very smart today!'],
  ['trendy', 'модный, трендовый', '🔥', 'style', 'Oversized jackets are trendy now.'],
  ['old-fashioned', 'старомодный', '👴', 'style', 'This hat looks old-fashioned.'],
  ['scruffy', 'неряшливый', '🥴', 'style', 'He looks scruffy in those old jeans.'],
  ['baggy', 'мешковатый', '🎈', 'style', 'Baggy trousers are comfortable.'],
  ['tight', 'узкий, обтягивающий', '🤏', 'style', 'These shoes are too tight.'],
  ['loose', 'свободный', '🌬️', 'style', 'Wear something loose in hot weather.'],
  ['vintage', 'винтажный', '📻', 'style', 'I found a vintage bag at the market.'],
  ['stylish', 'стильный', '✨', 'style', 'Your new coat is really stylish.'],
  ['second-hand', 'подержанный, б/у', '♻️', 'style', 'Second-hand clothes are cheaper.'],
  ['fashionable', 'модный', '💃', 'style', 'She always looks fashionable.']
].map(([w, ru, e, c, ex]) => ({ w, ru, e, c, ex }));
const CATS = { clothes: '👕 Clothes', accessories: '👟 Footwear & accessories', patterns: '🏁 Patterns & materials', style: '✨ Style adjectives' };
const RU = Object.fromEntries(VOCAB.map(v => [v.w, v.ru]));

/* ============ NAV ============ */
const onShow = {};
function go(view, sub) {
  if (!$('#v-' + view)) view = 'home';
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'v-' + view));
  $$('#side button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  if (sub) openSub(view, sub);
  scrollTo({ top: 0, behavior: 'smooth' });
  history.replaceState(null, '', '#' + view + (sub ? '/' + sub : ''));
  onShow[view] && onShow[view]();
}
function openSub(view, sub) {
  const sec = $('#v-' + view);
  $$('.subtabs[data-for] button', sec).forEach(b => b.classList.toggle('active', b.dataset.sub === sub));
  $$('.sub', sec).forEach(s => s.classList.toggle('active', s.dataset.sub === sub));
}
$$('#side button').forEach(b => b.onclick = () => go(b.dataset.view));
$$('.subtabs[data-for]').forEach(st => $$('button', st).forEach(b => b.onclick = () => { openSub(st.dataset.for, b.dataset.sub); history.replaceState(null, '', '#' + st.dataset.for + '/' + b.dataset.sub); }));
$$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, b.dataset.sub));

/* ============ HOME ============ */
const HOME = [
  { v: 'vocab', t: 'Vocabulary', p: 'Learn and revise key words.', img: 'friends', ic: '🗂️', c: 'c-lilac' },
  { v: 'training', t: 'Training', p: 'Practise vocabulary and grammar in different tasks.', img: 'training', ic: '🏋️', c: 'c-blue' },
  { v: 'reading', t: 'Reading', p: 'Read three stories and check your understanding.', img: 'reading', ic: '📖', c: 'c-green' },
  { v: 'listening', t: 'Listening', p: 'Listen to teens talking about style and do the tasks.', img: 'listening', ic: '🎧', c: 'c-yellow' },
  { v: 'speaking', t: 'Speaking', p: 'Discuss the questions and express your opinion.', img: 'speaking', ic: '💬', c: 'c-pink' },
  { v: 'outfit', t: 'Outfit Creator', p: 'Create a modern outfit for different situations.', img: 'group', ic: '👗', c: 'c-purple' }
];
const YOUWILL = [
  ['revise clothes vocabulary', () => S.done.vocab],
  ['practise comparatives and articles', () => S.done.comp && S.done.art],
  ['improve reading and listening skills', () => S.done.reading && S.done.listening],
  ['speak about style and preferences', () => S.done.speaking],
  ['create your own outfit', () => S.done.outfit]
];
const SECTION_DONE = {
  vocab: () => S.done.vocab, training: () => S.done.comp && S.done.art && S.done.order, reading: () => S.done.reading, listening: () => S.done.listening,
  speaking: () => S.done.speaking, outfit: () => S.done.outfit, memory: () => S.done.mem || S.done.photo, quiz: () => S.done.quiz
};
function renderHome() {
  $('#homeCards').innerHTML = HOME.map(h => `<button class="hcard ${h.c}" data-v="${h.v}"><div class="ph"><img src="${IMG(h.img)}" alt=""></div>
    <div class="body"><div class="ttl"><span class="ib">${h.ic}</span><b>${h.t}</b></div><p>${h.p}</p><span class="arrow">→</span></div><span class="dn">✓ Done</span></button>`).join('');
  $$('#homeCards .hcard').forEach(b => b.onclick = () => go(b.dataset.v));
}
function renderProgress() {
  $('#youWill').innerHTML = `<div class="lead">🏁 You will:</div>` + YOUWILL.map(([t, f]) => `<div class="it ${f() ? 'on' : ''}"><span class="box">${f() ? '✓' : ''}</span>${t}</div>`).join('');
  $$('#homeCards .hcard').forEach(b => b.classList.toggle('done', !!(SECTION_DONE[b.dataset.v] && SECTION_DONE[b.dataset.v]())));
  $$('#side button').forEach(b => b.classList.toggle('done', !!(SECTION_DONE[b.dataset.view] && SECTION_DONE[b.dataset.view]())));
}

/* ============ LESSON TIMER ============ */
let lessonLeft = 3600, lessonInt = null;
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function drawLesson() { const c = $('#lessonTimer'); c.querySelector('span').textContent = lessonInt || lessonLeft < 3600 ? fmt(lessonLeft) : '60 min'; c.classList.toggle('run', !!lessonInt); c.classList.toggle('low', lessonLeft <= 300); }
$('#lessonTimer').onclick = () => {
  if (lessonInt) { clearInterval(lessonInt); lessonInt = null; toast('Таймер урока на паузе ⏸'); }
  else { lessonInt = setInterval(() => { lessonLeft--; if (lessonLeft <= 0) { clearInterval(lessonInt); lessonInt = null; lessonLeft = 0; fanfare(); toast('Урок окончен! 🎉'); } drawLesson(); }, 1000); toast('Таймер урока запущен ▶'); }
  drawLesson();
};

/* ============ VOCABULARY ============ */
let vF = 'all';
function renderVocab() {
  $('#vFilters').innerHTML = [['all', 'All'], ...Object.entries(CATS)].map(([k, t]) => `<button data-f="${k}" class="${k === vF ? 'active' : ''}">${t}</button>`).join('');
  $$('#vFilters button').forEach(b => b.onclick = () => { vF = b.dataset.f; renderVocab(); });
  $('#vList').innerHTML = Object.keys(CATS).filter(c => vF === 'all' || vF === c).map(c => `<div class="vcat">${CATS[c]}</div><div class="vgrid">${VOCAB.filter(v => v.c === c).map(v =>
    `<button class="vcard" data-w="${v.w}" title="${v.ex}"><div class="e">${v.e}</div><b>${v.w}</b><small>${v.ru}</small></button>`).join('')}</div>`).join('');
  $$('#vList .vcard').forEach(b => b.onclick = () => { $$('#vList .on').forEach(x => x.classList.remove('on')); b.classList.add('on'); const v = VOCAB.find(x => x.w === b.dataset.w); speak(v.w + '. ' + v.ex); });
}
// flashcards
let deck = [...VOCAB], fi = 0, known = new Set(), fRu = false;
function renderFc() {
  const v = deck[fi]; $('#fc').classList.remove('flip');
  setTimeout(() => {
    $('#fcFront').innerHTML = fRu ? `<div class="e">${v.e}</div><b style="font-size:30px">${v.ru}</b><span class="hint">Как это по-английски?</span>` : `<div class="e">${v.e}</div><b>${v.w}</b><span class="hint">tap to flip</span>`;
    $('#fcBack').innerHTML = fRu ? `<b>${v.w}</b><i>${v.ex}</i>` : `<b>${v.ru}</b><i>${v.ex}</i>`;
  }, 150);
  $('#fcMeta').textContent = `Card ${fi + 1} / ${deck.length} · ✓ known: ${known.size}`;
  $('#fcBar').style.width = known.size / deck.length * 100 + '%';
}
$('#fc').onclick = () => { $('#fc').classList.toggle('flip'); if (fRu && $('#fc').classList.contains('flip')) speak(deck[fi].w); };
$('#fcNext').onclick = () => { fi = (fi + 1) % deck.length; renderFc(); };
$('#fcPrev').onclick = () => { fi = (fi - 1 + deck.length) % deck.length; renderFc(); };
$('#fcSay').onclick = () => speak(deck[fi].w + '. ' + deck[fi].ex);
$('#fcShuffle').onclick = () => { deck = shuffle(deck); fi = 0; renderFc(); };
$('#fcMode').onclick = () => { fRu = !fRu; $('#fcMode').textContent = fRu ? '🇬🇧 → 🇷🇺' : '🇷🇺 → 🇬🇧'; renderFc(); };
$('#fcAgain').onclick = () => { known.delete(deck[fi].w); fi = (fi + 1) % deck.length; renderFc(); };
$('#fcKnow').onclick = () => {
  if (!known.has(deck[fi].w)) { known.add(deck[fi].w); good(); if (known.size % 8 === 0) addStars(1); }
  if (known.size === deck.length) { confetti(); fanfare(); toast('All cards learnt! 🎉'); }
  for (let k = 1; k <= deck.length; k++) { const j = (fi + k) % deck.length; if (!known.has(deck[j].w)) { fi = j; break; } }
  renderFc();
};
// quick check
let vq = [], vqi = 0, vqs = 0;
function startVq() { vq = shuffle(VOCAB).slice(0, 10); vqi = 0; vqs = 0; renderVq(); }
function renderVq() {
  const box = $('#vqBox');
  if (vqi >= vq.length) {
    addStars(Math.round(vqs / 2)); if (vqs >= 7) { markDone('vocab'); confetti(); fanfare(); }
    box.innerHTML = `<div class="result"><div class="big">⚡</div><h3>${vqs} / 10</h3><p>${vqs >= 7 ? 'Great! Vocabulary revised ✓' : 'Повтори слова и попробуй ещё раз (нужно 7+).'}</p><button class="btn y" id="vqAgain">↺ Again</button></div>`;
    $('#vqAgain').onclick = startVq; return;
  }
  const v = vq[vqi], opts = shuffle([v, ...shuffle(VOCAB.filter(x => x !== v && x.c === v.c)).slice(0, 3)]);
  box.innerHTML = `<div class="qprog"><span>${vqi + 1} / 10</span><div class="bar"><i style="width:${vqi * 10}%"></i></div><span>✓ ${vqs}</span></div>
    <div style="text-align:center"><div style="font-size:84px">${v.e}</div><h3 style="font-size:28px">${v.ru}</h3></div>
    <div class="opts inline" id="vqO">${opts.map(o => `<button class="opt" data-w="${o.w}" style="text-align:center">${o.w}</button>`).join('')}</div><div class="feedback" id="vqFb"></div>`;
  $$('#vqO .opt').forEach(b => b.onclick = () => {
    $('#vqO').classList.add('locked'); const ok = b.dataset.w === v.w;
    b.classList.add(ok ? 'ok' : 'no'); if (!ok) $(`#vqO [data-w="${v.w}"]`).classList.add('ok');
    ok ? (vqs++, good()) : bad(); speak(v.w, 1);
    setTimeout(() => { vqi++; renderVq(); }, 1100);
  });
}

/* ============ GAP-FILL LISTS ============ */
const COMP = [
  ['These jeans are ___ than my old ones.', ['comfortable', 'more comfortable', 'most comfortable'], 1],
  ['This is ___ shop in our town.', ['the most expensive', 'more expensive', 'the expensivest'], 0],
  ["My jacket isn't ___ yours, so I'm freezing!", ['as warm as', 'warmer as', 'as warmer than'], 0],
  ['Trainers are ___ than high heels.', ['much comfortable', 'much more comfortable', 'very more comfortable'], 1],
  ["This hoodie is ___ that one — it's only £15.", ['less expensive than', 'less expensive as', 'least expensive than'], 0],
  ['Her style is getting ___ .', ['more and more original', 'most and most original', 'original and original'], 0],
  ['___ you spend on fast fashion, ___ money you save.', ['The less … the more', 'Less … more', 'The least … the most'], 0],
  ["It's ___ outfit I've ever worn!", ['the worse', 'the worst', 'the baddest'], 1],
  ["My sister's wardrobe is ___ than mine.", ['biger', 'bigger', 'more big'], 1],
  ['Shopping online is ___ than going to the mall.', ['easier', 'more easy', 'easyer'], 0],
  ['These boots are ___ than the ones I tried on first.', ['gooder', 'better', 'more good'], 1],
  ['This is by far ___ dress in the shop.', ['the prettiest', 'the most pretty', 'prettier'], 0]
];
const ARTO = ['a', 'an', 'the', '—'];
const ART = [
  ['I bought ___ new jacket yesterday.', 0], ['___ jacket I bought yesterday is navy blue.', 2], ['She wants to be ___ fashion designer.', 0],
  ["He's wearing ___ orange hoodie today.", 1], ['___ jeans are popular all over the world.', 3], ["What's ___ most expensive shop in your town?", 2],
  ['I usually go shopping on ___ Saturdays.', 3], ['Can you pass me ___ sunglasses on the table, please?', 2], ["It's ___ unusual style, but I really like it.", 1],
  ['___ Milan is famous for its fashion weeks.', 3], ['We went to ___ fashion show last weekend. It was amazing!', 0], ['Look! ___ sun is shining. Put on your sunglasses!', 2]
].map(([s, a]) => [s, ARTO, a]);
const PHR = [
  ['Can I ___ these jeans, please? Where are the changing rooms?', ['try on', 'put on', 'take off'], 0],
  ["It's freezing outside. ___ your coat!", ['Take off', 'Put on', 'Hang up'], 1],
  ['Please ___ your shoes before you come into the house.', ['take off', 'try on', 'dress up'], 0],
  ["We're going to a wedding, so we need to ___ .", ['dress up', 'show off', 'wear out'], 0],
  ['Does this belt ___ my brown shoes?', ['go with', 'go on', 'put on'], 0],
  ["Don't leave your jacket on the floor — ___ in the wardrobe!", ['hang it up', 'take it off', 'try it on'], 0],
  ["I've ___ my trainers — there are holes in them!", ['worn out', 'dressed up', 'shown off'], 0],
  ['He always buys expensive brands just to ___ .', ['show off', 'go with', 'put on'], 0],
  ["These shoes are too small — they don't ___ me.", ['fit', 'suit', 'match'], 0],
  ['That colour really ___ you — it makes your eyes look brighter.', ['fits', 'suits', 'carries'], 1]
];
const LISTS = { comp: COMP, art: ART, phr: PHR };
const fill = (s, o) => s.replace(/___/, o === '—' ? '' : o).replace(/\s+/g, ' ').trim().replace(/^(<b>)?([a-z])/, (m, b, c) => (b || '') + c.toUpperCase());
function fillMulti(s, o) { const parts = o.split(' … '); let i = 0; return s.replace(/___/g, () => parts[i++] || parts[0]).replace(/\s+/g, ' '); }
function renderList(key) {
  const items = LISTS[key], res = {};
  $('#' + key + 'List').innerHTML = items.map(([s, o], i) => {
    const ch = `<span class="choice" data-i="${i}">${o.map((x, j) => `<button data-j="${j}">${x}</button>`).join('')}</span>`;
    const parts = s.split('___');
    return `<div class="sent"><span class="n">${i + 1}</span><span>${parts[0]}${ch}${parts.slice(1).join(parts.length > 2 ? ' … ' : '')}</span></div>`;
  }).join('');
  const fb = $('#' + key + 'Fb'); fb.textContent = ''; fb.className = 'feedback';
  $$('#' + key + 'List .choice button').forEach(b => b.onclick = () => {
    const ch = b.parentElement, i = +ch.dataset.i, [s, o, a] = items[i], ok = +b.dataset.j === a;
    ch.classList.add('locked'); res[i] = ok; b.classList.add(ok ? 'ok' : 'no');
    if (ok) { good(); addStars(1); } else { bad(); $$('button', ch)[a].classList.add('ok'); }
    speak(s.split('___').length > 2 ? fillMulti(s, o[a]) : fill(s, o[a]), 1);
    const n = Object.keys(res).length, c = Object.values(res).filter(Boolean).length;
    fb.className = 'feedback ' + (ok ? 'ok' : 'no');
    fb.textContent = n < items.length ? `${ok ? 'Correct!' : 'Not quite.'} ${c} / ${n}` : `Done! Score: ${c} / ${items.length} ${c >= items.length * .7 ? '🎉' : '— try again for 70%+'}`;
    if (n === items.length && c >= items.length * .7) { markDone(key); confetti(); fanfare(); }
  });
}
$$('[data-reset]').forEach(b => b.onclick = () => renderList(b.dataset.reset));

/* ============ ORDER OF ADJECTIVES ============ */
const OB = [
  [['lovely', 'long', 'red', 'silk'], 'dress', '👗'],
  [['stylish', 'new', 'black', 'leather'], 'jacket', '🧥'],
  [['cool', 'baggy', 'grey', 'cotton'], 'hoodie', '🧥'],
  [['comfortable', 'old', 'blue', 'denim'], 'jeans', '👖'],
  [['beautiful', 'small', 'round', 'silver'], 'earrings', '💎'],
  [['trendy', 'oversized', 'checked'], 'shirt', '👔'],
  [['elegant', 'short', 'black', 'Italian', 'woollen'], 'coat', '🧥'],
  [['cheap', 'new', 'white', 'plastic'], 'sunglasses', '🕶️'],
  [['fashionable', 'little', 'square', 'brown', 'leather'], 'bag', '👜'],
  [['warm', 'long', 'striped', 'woollen'], 'scarf', '🧣']
];
const OC = [
  ['a new black leather jacket', 'a black new leather jacket', 'a leather black new jacket'],
  ['a beautiful long white dress', 'a white long beautiful dress', 'a long beautiful white dress'],
  ['small round red sunglasses', 'red round small sunglasses', 'round small red sunglasses'],
  ['a cosy old woollen jumper', 'an old cosy woollen jumper', 'a woollen cosy old jumper'],
  ['amazing Spanish leather boots', 'leather amazing Spanish boots', 'Spanish amazing leather boots'],
  ['a pretty pink flowery skirt', 'a flowery pretty pink skirt', 'a pink pretty flowery skirt'],
  ['a cheap baggy blue cotton T-shirt', 'a blue cheap baggy cotton T-shirt', 'a cotton baggy cheap blue T-shirt'],
  ['an expensive new Italian silk tie', 'a new expensive Italian silk tie', 'an Italian expensive new silk tie']
];
const OF = [
  ['She bought a gorgeous long blue dress.', true],
  ["He's wearing a leather old brown jacket.", false, "an old brown leather jacket (age → colour → material)"],
  ['I love my comfy grey cotton hoodie.', true],
  ['They sell Italian expensive shoes.', false, 'expensive Italian shoes (opinion → origin)'],
  ['My gran gave me a beautiful little silver ring.', true],
  ['Look at that striped red long scarf!', false, 'that long red striped scarf (length → colour → pattern)'],
  ['We found a huge old wooden wardrobe.', true],
  ['I need black smart trousers for the interview.', false, 'smart black trousers (opinion → colour)']
];
let oMode = 'build', oi = 0, picked = [], pool = [], oRes = {}, ocRes = {}, ofRes = {};
$$('#orderModes button').forEach(b => b.onclick = () => { oMode = b.dataset.m; oi = 0; $$('#orderModes button').forEach(x => x.classList.toggle('active', x === b)); renderOrder(); });
function orderDoneCheck() {
  const n = Object.values(oRes).filter(Boolean).length + Object.values(ocRes).filter(Boolean).length + Object.values(ofRes).filter(Boolean).length;
  if (n >= 18 && !S.done.order) { markDone('order'); confetti(); fanfare(); toast('Order of adjectives — mastered! 🏆'); }
}
function renderOrder(reset = true) {
  const box = $('#orderBox');
  if (oMode === 'build') {
    const [w, noun, e] = OB[oi];
    if (reset) { picked = []; pool = shuffle(w); if (pool.join() === w.join()) pool.reverse(); }
    box.innerHTML = `<div class="ob"><div class="pic">${e}</div><div>
      <div class="hint">Click the adjectives in the correct order:</div>
      <div class="chips" id="obPool" style="margin-top:8px">${pool.map((x, k) => `<button class="chip" data-k="${k}">${x}</button>`).join('')}</div>
      <div class="line" id="obLine">${picked.map((x, k) => `<button class="chip" data-k="${k}">${x}</button>`).join('')}<span class="noun">${noun}</span></div>
      <div class="row"><button class="btn g" id="obCheck">✓ Check</button><button class="btn ghost" id="obClear">↺ Clear</button></div>
      <div class="feedback" id="obFb" style="text-align:left"></div></div></div>
      <div class="pager"><button class="rbtn" id="oPrev" ${oi ? '' : 'disabled'}>◀</button><span class="count">${oi + 1} / ${OB.length} ${oRes[oi] ? '✅' : ''}</span><button class="rbtn" id="oNext" ${oi < OB.length - 1 ? '' : 'disabled'}>▶</button></div>`;
    $$('#obPool .chip').forEach(b => b.onclick = () => { picked.push(pool.splice(+b.dataset.k, 1)[0]); renderOrder(false); });
    $$('#obLine .chip').forEach(b => b.onclick = () => { pool.push(picked.splice(+b.dataset.k, 1)[0]); renderOrder(false); });
    $('#obClear').onclick = () => renderOrder();
    $('#obCheck').onclick = () => {
      if (pool.length) { toast('Use all the words!'); return; }
      const ok = picked.join(' ') === w.join(' '), line = $('#obLine'), fb = $('#obFb');
      const plural = /s$/.test(noun) && noun !== 'dress';
      const phrase = (plural ? '' : art(w[0]) + ' ') + w.join(' ') + ' ' + noun;
      line.classList.remove('ok', 'no'); void line.offsetWidth;
      if (ok) { line.classList.add('ok'); good(); fb.className = 'feedback ok'; fb.textContent = '✓ ' + phrase; speak(phrase, 1); if (!oRes[oi]) { oRes[oi] = true; addStars(1); orderDoneCheck(); }
        if (oi < OB.length - 1) setTimeout(() => { if ($('#obLine.ok')) { oi++; renderOrder(); } }, 1600); }
      else { line.classList.add('no'); bad(); fb.className = 'feedback no'; fb.textContent = 'Not quite. Remember: opinion → size → age → shape → colour → pattern → origin → material'; }
    };
  } else if (oMode === 'choose') {
    box.innerHTML = `<div class="hint" style="margin-bottom:8px">Choose the phrase with the correct order of adjectives:</div>` + OC.map((o, i) => {
      const opts = shuffle(o.map((t, j) => ({ t, j })));
      return `<div class="rq"><p>${i + 1}.</p><div class="opts inline ${ocRes[i] != null ? 'locked' : ''}" data-i="${i}">${opts.map(x => `<button class="opt ${ocRes[i] != null && x.j === 0 ? 'ok' : ''}" data-j="${x.j}">${x.t}</button>`).join('')}</div></div>`;
    }).join('') + `<div class="feedback" id="ocFb2"></div><div class="row c"><button class="btn ghost" id="ocReset">↺ Try again</button></div>`;
    $$('#orderBox .opts').forEach(bx => $$('.opt', bx).forEach(b => b.onclick = () => {
      const i = +bx.dataset.i, ok = b.dataset.j === '0'; bx.classList.add('locked'); ocRes[i] = ok;
      b.classList.add(ok ? 'ok' : 'no'); if (!ok) $('[data-j="0"]', bx).classList.add('ok');
      ok ? (good(), addStars(1)) : bad(); speak(OC[i][0], 1);
      const n = Object.keys(ocRes).length, c = Object.values(ocRes).filter(Boolean).length;
      if (n === OC.length) { $('#ocFb2').className = 'feedback ok'; $('#ocFb2').textContent = `Score: ${c} / ${OC.length}`; }
      orderDoneCheck();
    }));
    $('#ocReset').onclick = () => { ocRes = {}; renderOrder(); };
  } else {
    box.innerHTML = `<div class="hint" style="margin-bottom:8px">Is the order of adjectives correct? If not — see the correct version.</div>` + OF.map(([s, ok, fix], i) => `
      <div class="rq"><p>${i + 1}. ${s}</p><div class="opts inline ${ofRes[i] != null ? 'locked' : ''}" data-i="${i}"><button class="opt" data-v="1">✓ Correct</button><button class="opt" data-v="0">✗ Incorrect</button></div>
      <div class="hint fixline" style="display:${ofRes[i] != null && !ok ? 'block' : 'none'};margin-top:6px">✔ ${fix || ''}</div></div>`).join('') + `<div class="row c"><button class="btn ghost" id="ofReset">↺ Try again</button></div>`;
    $$('#orderBox .opts').forEach(bx => $$('.opt', bx).forEach(b => b.onclick = () => {
      const i = +bx.dataset.i, [s, isOk] = OF[i], ok = (b.dataset.v === '1') === isOk;
      bx.classList.add('locked'); ofRes[i] = ok; b.classList.add(ok ? 'ok' : 'no');
      if (!ok) $(`[data-v="${isOk ? 1 : 0}"]`, bx).classList.add('ok');
      ok ? (good(), addStars(1)) : bad();
      if (!isOk) bx.parentElement.querySelector('.fixline').style.display = 'block';
      orderDoneCheck();
    }));
    $('#ofReset').onclick = () => { ofRes = {}; renderOrder(); };
  }
  if ($('#oPrev')) { $('#oPrev').onclick = () => { oi--; renderOrder(); }; $('#oNext').onclick = () => { oi++; renderOrder(); }; }
}

/* ============ READING ============ */
const TFN = ['True', 'False', 'Not stated'];
const STORIES = [
  { e: '♻️', title: 'Second-hand, First Class', text:
`Mia Johnson, 15, from Manchester, hasn't bought a single new piece of clothing for a year. "It started as a challenge," she explains. "I read that the fashion industry produces about ten percent of the world's carbon emissions, and I was shocked."
Now Mia buys all her clothes in charity shops and at [vintage] markets. Her favourite find is a [baggy] 1990s [denim] jacket, which cost only eight pounds. "It's much cooler than anything in the shopping centre, and nobody else has got the same one," she says.
Mia also posts photos of her outfits online, and she has more than three thousand followers. Some of her friends were surprised at first. "They thought [second-hand] clothes were [old-fashioned] or dirty," she laughs. "Now they come shopping with me!" Her advice? "Before you buy something, ask yourself: will I wear it at least thirty times?"`,
    qs: [
      { q: "Mia hasn't bought any new clothes for a year.", o: TFN, a: 0 },
      { q: "Mia's mother also buys second-hand clothes.", o: TFN, a: 2 },
      { q: 'How much did Mia pay for the denim jacket?', o: ['£8', '£18', '£80'], a: 0 },
      { q: 'Why does Mia love her jacket?', o: ["It's unique and cooler than shop clothes.", 'It was a present from a friend.', "It's very warm."], a: 0 },
      { q: 'What do Mia\'s friends do now?', o: ['They still think second-hand is dirty.', 'They go shopping with her.', 'They stopped following her online.'], a: 1 }
    ] },
  { e: '🏫', title: 'Uniform Wars', text:
`At Leo Martin's school in Bristol, students have worn the same uniform for over fifty years: a navy blazer, a white shirt, a [striped] tie and grey trousers or a [skirt]. Last month the head teacher suggested a change: students could wear their own clothes on Fridays. The school organised a vote, and the results surprised everyone.
"I expected everybody to say yes," says Leo, who is fourteen. "But I actually voted against it." Leo thinks uniform is fairer. "Some families can't afford [trendy] brands. With a uniform, nobody looks [scruffy] or richer than anyone else. And in the morning I don't have to think about what to wear — it's much faster!"
His sister Grace, who is in Year 11, completely disagrees. "Uniforms are boring and uncomfortable. Clothes are a way to show your personality." In the end, 52% of students voted for "Own Clothes Fridays", so the idea will start next term.`,
    qs: [
      { q: 'The school has had the same uniform for more than 50 years.', o: TFN, a: 0 },
      { q: 'Leo voted for "Own Clothes Fridays".', o: TFN, a: 1 },
      { q: 'According to Leo, a uniform…', o: ['makes everyone look equal.', 'is more comfortable than jeans.', 'is more fashionable.'], a: 0 },
      { q: 'Grace wants to become a fashion designer.', o: TFN, a: 2 },
      { q: 'What was the result of the vote?', o: ['Most students voted against the change.', 'Most students voted for the change.', 'The vote was cancelled.'], a: 1 }
    ] },
  { e: '✂️', title: 'The Upcycling Queen', text:
`When Ava Brown was twelve, her grandmother taught her to use an old sewing machine. Three years later, Ava is known at school as "the Upcycling Queen". Upcycling means turning old things into something new and better. "My first project was a disaster," Ava admits. "I tried to make a skirt from a [flowery] curtain, but it was too [tight] and I couldn't even sit down!"
Now her work is much more professional. She has turned her dad's old [checked] shirts into a [stylish] dress, and she makes bags from worn-out [jeans]. Last spring Ava entered her school's eco fashion show with a long jacket made from twenty old T-shirts. She won first prize — a day at a real design studio in London.
"Upcycling is cheaper and more creative than buying new clothes," says Ava. "And it's the best way to make sure nobody is wearing the same outfit as you!"`,
    qs: [
      { q: 'Who taught Ava to sew?', o: ['her mother', 'her grandmother', 'her teacher'], a: 1 },
      { q: "Ava's first project was a success.", o: TFN, a: 1 },
      { q: "What did Ava make from her dad's shirts?", o: ['a bag', 'a dress', 'a jacket'], a: 1 },
      { q: 'Her fashion show jacket was made from twenty old T-shirts.', o: TFN, a: 0 },
      { q: 'Ava wants to study fashion at university.', o: TFN, a: 2 }
    ] }
];
let cs = 0; const rA = STORIES.map(() => ({}));
const storyHtml = t => t.split('\n').map(p => '<p>' + p.replace(/\[([^\]]+)\]/g, (m, w) => `<span class="vw" data-ru="${RU[w] || ''}">${w}</span>`) + '</p>').join('');
function renderReading() {
  $('#sTabs').innerHTML = STORIES.map((s, i) => { const n = Object.keys(rA[i]).length, c = Object.values(rA[i]).filter(Boolean).length;
    return `<button class="stab ${i === cs ? 'active' : ''}" data-i="${i}"><span class="se">${s.e}</span>${i + 1}. ${s.title}${n ? ` <span class="sc">${c}/5</span>` : ''}</button>`; }).join('');
  $$('#sTabs .stab').forEach(b => b.onclick = () => { cs = +b.dataset.i; renderReading(); });
  const s = STORIES[cs], A = rA[cs];
  $('#storyBox').innerHTML = `<div class="story"><div class="txt"><div class="row" style="justify-content:space-between"><h3>${s.e} ${s.title}</h3><button class="btn sm y" id="rPlay">🔊 Listen</button></div>${storyHtml(s.text)}
      <span class="hint">💡 Hover over the highlighted words to see the translation.</span></div>
    <div><h3>Questions</h3>${s.qs.map((q, i) => `<div class="rq"><p>${i + 1}. ${q.q}</p><div class="opts ${q.o === TFN ? 'inline' : ''} ${A[i] != null ? 'locked' : ''}" data-q="${i}">${q.o.map((o, j) => `<button class="opt ${A[i] != null && j === q.a ? 'ok' : ''}" data-j="${j}">${o}</button>`).join('')}</div></div>`).join('')}
      <div class="feedback" id="rFb"></div><div class="row c"><button class="btn ghost" id="rReset">↺ Again</button>${cs < 2 ? '<button class="btn" id="rNext">Next story →</button>' : ''}</div></div></div>`;
  $('#rPlay').onclick = e => speak(s.text.replace(/[\[\]]/g, ''), .92, e.currentTarget);
  $$('#storyBox .opts').forEach(bx => $$('.opt', bx).forEach(b => b.onclick = () => {
    const i = +bx.dataset.q, q = s.qs[i], ok = +b.dataset.j === q.a; bx.classList.add('locked'); A[i] = ok;
    b.classList.add(ok ? 'ok' : 'no'); if (!ok) $$('.opt', bx)[q.a].classList.add('ok');
    ok ? (good(), addStars(1)) : bad();
    const n = Object.keys(A).length, c = Object.values(A).filter(Boolean).length;
    if (n === 5) { $('#rFb').className = 'feedback ok'; $('#rFb').textContent = `${s.title}: ${c} / 5`; if (c >= 4) confetti(60); }
    const total = rA.reduce((t, a) => t + Object.keys(a).length, 0), right = rA.reduce((t, a) => t + Object.values(a).filter(Boolean).length, 0);
    if (total === 15) { if (right >= 10) { markDone('reading'); fanfare(); } toast(`Reading: ${right} / 15`); }
    $$('#sTabs .stab')[cs].innerHTML = `<span class="se">${s.e}</span>${cs + 1}. ${s.title} <span class="sc">${c}/5</span>`;
  }));
  $('#rReset').onclick = () => { rA[cs] = {}; renderReading(); };
  if ($('#rNext')) $('#rNext').onclick = () => { cs++; renderReading(); scrollTo({ top: 0, behavior: 'smooth' }); };
}

/* ============ LISTENING ============ */
const LPARTS = [
  { title: 'Part 1 · In a clothes shop', hint: 'Listen to Jess in a shop. Choose the correct answer.', lines: [
      ['m', 'Hi there! Can I help you?'], ['f', "Yes, please. I'm looking for a jacket for my school trip. Something warm, but not too heavy."],
      ['m', "How about this one? It's a padded jacket, and it's waterproof."], ['f', "Hmm, I like it, but I'd prefer a darker colour. Have you got it in navy blue?"],
      ['m', 'Yes, we have. What size are you?'], ['f', 'Medium, I think.'], ['m', 'Here you are. The changing rooms are over there.'],
      ['f', 'Thanks. … It fits perfectly! How much is it?'], ['m', "It was sixty pounds, but it's on sale today. Forty-five pounds."], ['f', "Great, I'll take it!"]],
    qs: [ { q: 'Why does Jess need a jacket?', o: ['for a party', 'for a school trip', 'for a football match'], a: 1 },
          { q: 'What colour does she choose?', o: ['black', 'navy blue', 'red'], a: 1 },
          { q: 'What size is she?', o: ['small', 'medium', 'large'], a: 1 },
          { q: 'How much does she pay?', o: ['£60', '£45', '£40'], a: 1 } ] },
  { title: 'Part 2 · Three teens, three styles', hint: 'Listen to Sam, Kate and Ryan. Who says what?', lines: [
      ['m', "Sam. For me, comfort is the most important thing. I usually wear a hoodie, baggy jeans and trainers. I never wear anything tight."],
      ['f', "Kate. I love vintage clothes. Most of my wardrobe comes from charity shops — it's cheaper and better for the planet. My favourite thing is a long flowery dress from the seventies."],
      ['m', "Ryan. I like looking smart. Even at weekends I wear a shirt and chinos. My friends say I'm old-fashioned, but I think I look more stylish than them!"]],
    qs: [ { q: 'Who buys second-hand clothes?', o: ['Sam', 'Kate', 'Ryan'], a: 1 },
          { q: 'Who thinks he looks better than his friends?', o: ['Sam', 'Kate', 'Ryan'], a: 2 },
          { q: "Who doesn't like tight clothes?", o: ['Sam', 'Kate', 'Ryan'], a: 0 } ] },
  { title: 'Part 3 · Radio advert', hint: 'Listen to the advert. True or False?', lines: [
      ['f', "Swap Shop Saturday! Bring the clothes you don't wear any more to Greenfield Community Centre this Saturday, from ten a.m. to two p.m. Swap them for something new to you — it's completely free! Please bring clean clothes only, and no more than five items per person. There will also be a free upcycling workshop at twelve o'clock, where you can learn how to turn an old T-shirt into a bag."]],
    qs: [ { q: 'The Swap Shop costs five pounds.', o: ['True', 'False'], a: 1 },
          { q: 'You can bring up to five items.', o: ['True', 'False'], a: 0 },
          { q: 'The upcycling workshop starts at 12 o\'clock.', o: ['True', 'False'], a: 0 } ] }
];
const lA = LPARTS.map(() => ({}));
function renderListening() {
  $('#listenBox').innerHTML = LPARTS.map((p, pi) => `<div class="lpart" data-p="${pi}"><h3>🎧 ${p.title}</h3><p class="hint" style="margin-top:-4px">${p.hint}</p>
    <div class="player"><button class="bigplay" data-play="${pi}">▶</button><div class="wave" id="wave${pi}">${'<i></i>'.repeat(10)}</div>
      <button class="btn sm ghost" data-slow="${pi}">🐢 Slower</button><button class="btn sm ghost" data-tr="${pi}">📝 Transcript</button></div>
    ${p.qs.map((q, i) => `<div class="lq"><p>${i + 1}. ${q.q}</p><div class="opts inline ${lA[pi][i] != null ? 'locked' : ''}" data-q="${i}">${q.o.map((o, j) => `<button class="opt ${lA[pi][i] != null && j === q.a ? 'ok' : ''}" data-j="${j}">${o}</button>`).join('')}</div></div>`).join('')}
    <div class="tr" id="tr${pi}">${p.lines.map(([g, t]) => `<div>${p.lines.length > 1 && pi === 0 ? `<b>${g === 'm' ? 'Assistant' : 'Jess'}:</b> ` : ''}${t}</div>`).join('')}</div></div>`).join('');
  const play = (pi, rate) => { const btn = $(`[data-play="${pi}"]`), w = $('#wave' + pi); $$('.wave').forEach(x => x.classList.remove('on')); $$('.speaking').forEach(x => x.classList.remove('speaking'));
    btn.classList.add('speaking'); w.classList.add('on'); speakLines(LPARTS[pi].lines, rate, () => { btn.classList.remove('speaking'); w.classList.remove('on'); }); };
  $$('[data-play]').forEach(b => b.onclick = () => play(+b.dataset.play, .9));
  $$('[data-slow]').forEach(b => b.onclick = () => play(+b.dataset.slow, .7));
  $$('[data-tr]').forEach(b => b.onclick = () => $('#tr' + b.dataset.tr).classList.toggle('show'));
  $$('.lpart').forEach(part => { const pi = +part.dataset.p; $$('.opts', part).forEach(bx => $$('.opt', bx).forEach(b => b.onclick = () => {
    const i = +bx.dataset.q, q = LPARTS[pi].qs[i], ok = +b.dataset.j === q.a; bx.classList.add('locked'); lA[pi][i] = ok;
    b.classList.add(ok ? 'ok' : 'no'); if (!ok) $$('.opt', bx)[q.a].classList.add('ok'); ok ? (good(), addStars(1)) : bad();
    const total = lA.reduce((t, a) => t + Object.keys(a).length, 0), right = lA.reduce((t, a) => t + Object.values(a).filter(Boolean).length, 0);
    if (total === 10) {
      if (right >= 7) { markDone('listening'); confetti(); fanfare(); }
      $('#listenRes').style.display = ''; $('#listenRes').innerHTML = `<div class="result"><div class="big">🎧</div><h3>${right} / 10</h3><p>${right >= 7 ? 'Excellent listening!' : 'Послушай ещё раз и проверь себя по тексту.'}</p><button class="btn y" id="lAgain">↺ Start again</button></div>`;
      $('#lAgain').onclick = () => { lA.forEach(a => Object.keys(a).forEach(k => delete a[k])); $('#listenRes').style.display = 'none'; renderListening(); };
    }
  })); });
}

/* ============ SPEAKING ============ */
const SQ = [
  'What do you usually wear at weekends? Why?', 'Is it important for teenagers to follow fashion? Why / why not?', 'Do you prefer shopping online or in real shops? Why?',
  'Should students wear a school uniform? Give two reasons.', "What's the best or worst piece of clothing you've ever bought?", 'Would you buy second-hand clothes? Why / why not?',
  "Can clothes tell us something about a person's personality?", 'How has fashion changed since your parents were teenagers?', 'What would you wear to a friend\'s birthday party? Describe it.',
  'Is it better to buy cheap clothes often or expensive clothes rarely?', 'Describe your favourite outfit. Use three adjectives in the correct order!', 'Who is the most stylish person you know? Why?'
];
const PHRASES = [
  ['Giving opinion', ['In my opinion, …', 'I think / I believe …', 'Personally, I …', "I'm not sure, but …"]],
  ['Preferences', ['I prefer … to …', "I'd rather … than …", "I'm (not) really into …", 'I can\'t stand …']],
  ['Comparing', ['much more … than', 'not as … as', 'the most … I\'ve ever …', 'less … than']],
  ['Agree / disagree', ['I totally agree.', "That's true, but …", "I don't think so, because …", 'On the other hand, …']]
];
let sqi = 0, sqOrder = shuffle(SQ.map((_, i) => i)), spInt = null;
const ring = (s, t) => `<div class="ring" style="--deg:${s / t * 360}deg"><b>${s}</b></div>`;
function phrasesHtml() { return `<div class="phr">${PHRASES.map(([t, l]) => `<div><b>${t}</b>${l.map(x => `<span>${x}</span>`).join('')}</div>`).join('')}</div>`; }
function bindPhr(root) { $$('.phr span', root).forEach(s => s.onclick = () => speak(s.textContent.replace(/…/g, ''), 1)); }
function renderSpeaking() {
  clearInterval(spInt);
  const q = SQ[sqOrder[sqi % SQ.length]];
  $('#spBox').innerHTML = `<div class="qcard"><small>Card ${sqi % SQ.length + 1} / ${SQ.length}</small>${q}</div>
    <div class="row c mt"><div id="spT">${ring(60, 60)}</div><button class="btn g" id="spGo">▶ 60 sec</button><button class="btn sm ghost" id="spSay">🔊</button>
      <button class="btn y" id="spDone">⭐ I answered</button><button class="btn pk" id="spNext">Next card →</button></div>${phrasesHtml()}`;
  bindPhr($('#spBox'));
  $('#spSay').onclick = () => speak(q);
  $('#spGo').onclick = () => { clearInterval(spInt); let s = 60; spInt = setInterval(() => { s--; $('#spT').innerHTML = ring(s, 60); if (s <= 0) { clearInterval(spInt); fanfare(); toast("Time's up! ⏰"); } }, 1000); };
  $('#spDone').onclick = () => { S.spoken++; save(); addStars(1); good(); $('#spDone').disabled = true; if (S.spoken >= 3) markDone('speaking'); toast(S.spoken >= 3 ? 'Speaking ✓ Great job!' : `Answered: ${S.spoken} / 3`); };
  $('#spNext').onclick = () => { sqi++; renderSpeaking(); };
}
const CMP = [
  ['friends', 'group', "In the first photo there are two girls, while in the second photo there's a group of four teenagers. In both photos the teens are wearing casual clothes and they look happy. The girl on the left in the first photo is wearing a pink cap and a grey sweatshirt, and her friend has a pink top. In the second photo the clothes are darker and warmer: denim jackets, a checked shirt and a burgundy beanie. I think the second group looks more stylish, but the first outfits are more comfortable. Personally, I prefer the style in the second photo because I love denim jackets."],
  ['reading', 'listening', "Both photos show teenagers outdoors, probably near their school. The girl in the first photo is wearing a blue denim jacket and she is reading a book, while the boy in the second photo is wearing a khaki jacket and big black headphones. The girl's style is a bit smarter than the boy's, and the boy looks more relaxed. I'd rather wear the boy's outfit because it looks warmer and more comfortable."],
  ['training', 'speaking', "In the first photo there's a boy in a black hoodie with white headphones around his neck. In the second photo a girl is wearing a purple hoodie. Both of them are dressed in casual, sporty clothes, which are perfect for school or meeting friends. The girl's hoodie is brighter than the boy's, and she looks more cheerful while she's talking. I prefer the black hoodie because dark colours are easier to match with other clothes."]
];
let cmpI = 0;
function renderCompare() {
  const [a, b, m] = CMP[cmpI];
  $('#cmpBox').innerHTML = `<h3>🖼️ Compare the photos (${cmpI + 1} / ${CMP.length})</h3>
    <p class="hint">Talk about: what the people are wearing · how the photos are similar / different · which style you prefer and why. Use comparatives!</p>
    <div class="compare"><img src="${IMG(a)}" alt="Photo A"><img src="${IMG(b)}" alt="Photo B"></div>
    <div class="row c mt"><div id="cmT">${ring(90, 90)}</div><button class="btn g" id="cmGo">▶ 90 sec</button><button class="btn ghost" id="cmModel">💡 Model answer</button>
      <button class="btn y" id="cmDone">⭐ I did it</button><button class="btn pk" id="cmNext">Next pair →</button></div>
    <div class="model" id="cmM">${m} <button class="btn sm y" id="cmSay">🔊</button></div>${phrasesHtml()}`;
  bindPhr($('#cmpBox'));
  $('#cmGo').onclick = () => { clearInterval(spInt); let s = 90; spInt = setInterval(() => { s--; $('#cmT').innerHTML = ring(s, 90); if (s <= 0) { clearInterval(spInt); fanfare(); toast("Time's up! ⏰"); } }, 1000); };
  $('#cmModel').onclick = () => $('#cmM').classList.toggle('show');
  $('#cmSay').onclick = () => speak(m, .92);
  $('#cmDone').onclick = () => { S.spoken++; save(); addStars(2); good(); confetti(50); $('#cmDone').disabled = true; if (S.spoken >= 3) markDone('speaking'); };
  $('#cmNext').onclick = () => { cmpI = (cmpI + 1) % CMP.length; renderCompare(); };
}

/* ============ OUTFIT CREATOR ============ */
const SITS = [
  { id: 'party', e: '🎉', t: "Friend's birthday party", good: ['trendy', 'casual'], bad: ['sporty', 'warm'] },
  { id: 'hiking', e: '🏔️', t: 'Autumn hiking trip', good: ['sporty', 'warm', 'rain'], bad: ['smart', 'summer'] },
  { id: 'interview', e: '💼', t: 'School presentation', good: ['smart'], bad: ['sporty', 'summer', 'casual'] },
  { id: 'beach', e: '🏖️', t: 'Day at the beach', good: ['summer'], bad: ['warm', 'smart'] },
  { id: 'wedding', e: '💒', t: 'Family wedding', good: ['smart', 'trendy'], bad: ['sporty', 'casual'] },
  { id: 'winter', e: '❄️', t: 'Winter walk in the snow', good: ['warm'], bad: ['summer'] }
];
const OUT = {
  top: { t: '👕 Top / dress', multi: false, items: [['T-shirt', '👕', 'casual summer'], ['shirt', '👔', 'smart'], ['blouse', '👚', 'smart trendy'], ['jumper', '🧶', 'warm casual'], ['hoodie', '🧥', 'casual sporty'], ['dress', '👗', 'smart trendy summer'], ['swimsuit', '🩱', 'summer']] },
  outer: { t: '🧥 Jacket / coat (optional)', multi: false, items: [['denim jacket', '🧥', 'casual trendy'], ['leather jacket', '🧥', 'trendy'], ['coat', '🧥', 'warm smart'], ['puffer jacket', '🧥', 'warm sporty'], ['raincoat', '🧥', 'rain'], ['blazer', '🤵', 'smart']] },
  bottom: { t: '👖 Bottoms', multi: false, items: [['jeans', '👖', 'casual trendy'], ['trousers', '👖', 'smart'], ['shorts', '🩳', 'summer sporty'], ['skirt', '🩰', 'smart trendy'], ['tracksuit bottoms', '👖', 'sporty']] },
  shoes: { t: '👟 Shoes', multi: false, items: [['trainers', '👟', 'casual sporty'], ['boots', '🥾', 'warm sporty rain'], ['smart shoes', '👞', 'smart'], ['high heels', '👠', 'smart trendy'], ['flip-flops', '🩴', 'summer'], ['ballet flats', '🥿', 'smart casual']] },
  acc: { t: '🧢 Accessories (up to 3)', multi: true, items: [['cap', '🧢', 'casual sporty summer'], ['hat', '👒', 'summer smart'], ['scarf', '🧣', 'warm'], ['gloves', '🧤', 'warm'], ['sunglasses', '🕶️', 'summer trendy'], ['handbag', '👜', 'smart trendy'], ['backpack', '🎒', 'casual sporty'], ['watch', '⌚', 'smart'], ['umbrella', '☂️', 'rain'], ['necklace', '📿', 'smart trendy']] }
};
const ADJ = {
  opinion: ['stylish', 'cool', 'elegant', 'comfortable', 'trendy', 'cheap', 'expensive', 'lovely'],
  size: ['long', 'short', 'baggy', 'tight', 'oversized', 'loose', 'little'],
  age: ['new', 'old', 'vintage'],
  colour: ['black', 'white', 'grey', 'navy', 'red', 'pink', 'purple', 'green', 'beige', 'brown', 'blue', 'yellow'],
  pattern: ['plain', 'striped', 'checked', 'flowery', 'spotted'],
  material: ['cotton', 'woollen', 'leather', 'denim', 'silk', 'linen']
};
const ADJ_LABEL = { opinion: 'opinion', size: 'size / fit', age: 'age', colour: 'colour', pattern: 'pattern', material: 'material' };
const PLURAL = /^(jeans|trousers|shorts|tracksuit bottoms|trainers|boots|smart shoes|high heels|flip-flops|ballet flats|gloves|sunglasses)$/;
let sit = SITS[0], O = { top: null, outer: null, bottom: null, shoes: null, acc: [] }, A = {};
function renderOutfit() {
  $('#sits').innerHTML = SITS.map(s => `<button class="sit ${s === sit ? 'active' : ''}" data-id="${s.id}"><span class="e">${s.e}</span>${s.t}</button>`).join('');
  $$('#sits .sit').forEach(b => b.onclick = () => { sit = SITS.find(s => s.id === b.dataset.id); renderOutfit(); $('#ocFb').textContent = ''; });
  $('#cats').innerHTML = Object.entries(OUT).map(([k, c]) => `<div class="cat-row"><h4>${c.t}</h4><div class="items">${c.items.map(([n, e]) => {
      const on = c.multi ? O.acc.includes(n) : O[k] === n; return `<button class="item ${on ? 'on' : ''}" data-k="${k}" data-n="${n}"><span class="e">${e}</span>${n}</button>`; }).join('')}</div>
    ${!c.multi && O[k] ? `<div class="adjs"><span class="lab">Describe your ${O[k]}:</span>${Object.keys(ADJ).filter(a => !(a === 'material' && /denim|leather|tracksuit/.test(O[k]))).map(a => `<select data-k="${k}" data-a="${a}" title="${ADJ_LABEL[a]}"><option value="">${ADJ_LABEL[a]}</option>${ADJ[a].map(x => `<option ${A[k] && A[k][a] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`).join('')}</div>` : ''}</div>`).join('');
  $$('#cats .item').forEach(b => b.onclick = () => {
    const k = b.dataset.k, n = b.dataset.n;
    if (k === 'acc') { if (O.acc.includes(n)) O.acc = O.acc.filter(x => x !== n); else if (O.acc.length < 3) O.acc.push(n); else { toast('Maximum 3 accessories'); return; } }
    else { O[k] = O[k] === n ? null : n; A[k] = {}; if (k === 'top' && /dress|swimsuit/.test(n) && O.bottom) O.bottom = null; }
    tone([520 + Math.random() * 300], .06); renderOutfit();
  });
  $$('#cats select').forEach(s => s.onchange = () => { (A[s.dataset.k] = A[s.dataset.k] || {})[s.dataset.a] = s.value; renderDesc(); });
  renderManq(); renderDesc();
}
const emo = (k, n) => (OUT[k].items.find(i => i[0] === n) || [])[1] || '';
function renderManq() {
  const has = O.top || O.outer || O.bottom || O.shoes || O.acc.length;
  $('#manq').innerHTML = `<div class="sitlbl">${sit.e} ${sit.t}</div>
    <div class="figure">${has ? `<div class="acc">${O.acc.map(a => `<span>${emo('acc', a)}</span>`).join('')}</div>
      ${O.outer ? `<div class="slot">${emo('outer', O.outer)}</div>` : ''}${O.top ? `<div class="slot">${emo('top', O.top)}</div>` : ''}${O.bottom ? `<div class="slot">${emo('bottom', O.bottom)}</div>` : ''}${O.shoes ? `<div class="slot">${emo('shoes', O.shoes)}</div>` : ''}` : '<div class="empty">🧍</div><div class="hint">Choose clothes →</div>'}</div>
    <div class="score" id="scoreLbl">Style score: –</div><div class="meter"><i id="meter" style="width:0"></i></div><ul class="tips" id="tips"></ul>`;
}
function phraseFor(k) {
  const n = O[k]; if (!n) return '';
  const a = A[k] || {}, adjs = Object.keys(ADJ).map(x => a[x]).filter(Boolean), words = [...adjs, n].join(' ');
  return PLURAL.test(n) ? words : art(words) + ' ' + words;
}
function renderDesc() {
  const parts = ['top', 'bottom'].map(phraseFor).filter(Boolean);
  if (!parts.length && !O.outer && !O.shoes && !O.acc.length) { $('#desc').innerHTML = 'Choose clothes to see your description.'; return; }
  const list = arr => arr.length > 1 ? arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1] : arr[0];
  let t = `For the <b>${sit.t.toLowerCase()}</b>, I'm wearing ${parts.length ? '<b>' + list(parts) + '</b>' : 'something'}`;
  if (O.outer) t += ` with <b>${phraseFor('outer')}</b>`;
  t += '.';
  if (O.shoes) t += ` On my feet I've got <b>${phraseFor('shoes')}</b>.`;
  if (O.acc.length) t += ` I'm also wearing ${list(O.acc.map(a => '<b>' + (PLURAL.test(a) ? a : art(a) + ' ' + a) + '</b>'))}.`;
  t = t.replace(/wearing <b>(a|an) (handbag|backpack|umbrella)/g, 'carrying <b>$1 $2');
  $('#desc').innerHTML = t;
}
function scoreOutfit() {
  const chosen = [];
  ['top', 'outer', 'bottom', 'shoes'].forEach(k => { if (O[k]) chosen.push([k, O[k]]); });
  O.acc.forEach(a => chosen.push(['acc', a]));
  const tips = []; let pts = 0;
  chosen.forEach(([k, n]) => {
    const tags = OUT[k].items.find(i => i[0] === n)[2].split(' ');
    const g = tags.some(t => sit.good.includes(t)), b = tags.some(t => sit.bad.includes(t));
    if (g && !b) pts += 1; else if (b && !g) { pts -= 1; tips.push(`❌ ${cap(n)} — not the best choice for this situation.`); } else if (g && b) pts += .3; else if (k === 'acc') tips.push(`🤔 ${cap(n)} — OK, but is it really necessary?`); else pts += .5;
  });
  if (!O.top) tips.push('👕 Choose a top or a dress!');
  if (!O.bottom && !/dress|swimsuit/.test(O.top || '')) tips.push('👖 Don\'t forget your bottoms!');
  if (!O.shoes) tips.push('👟 Choose some shoes!');
  if (sit.id === 'winter' && !O.outer) tips.push('🧥 It\'s snowing — you need a coat or a jacket!');
  const complete = O.top && O.shoes && (O.bottom || /dress|swimsuit/.test(O.top));
  let score = chosen.length ? Math.round(Math.max(0, Math.min(10, (pts / chosen.length) * 6 + 4))) : 0;
  if (!complete) score = Math.min(score, 5);
  const adjCount = ['top', 'outer', 'bottom', 'shoes'].reduce((t, k) => t + (O[k] && A[k] ? Object.values(A[k]).filter(Boolean).length : 0), 0);
  if (adjCount < 3) tips.push('✍️ Add at least 3 adjectives to describe your clothes.');
  return { score, tips, adjCount, complete };
}
$('#ocCheck').onclick = () => {
  const { score, tips, adjCount, complete } = scoreOutfit();
  $('#scoreLbl').textContent = `Style score: ${score} / 10`; $('#meter').style.width = score * 10 + '%';
  $('#tips').innerHTML = tips.length ? tips.map(t => `<li>${t}</li>`).join('') : '<li>✅ Perfect choice for this situation!</li>';
  const fb = $('#ocFb');
  if (score >= 7 && complete && adjCount >= 3) { fb.className = 'feedback ok'; fb.textContent = `Fantastic outfit! ${score}/10 ⭐ Now read your description aloud.`; addStars(2); confetti(); fanfare(); markDone('outfit'); }
  else if (score >= 7) { fb.className = 'feedback ok'; fb.textContent = `Great style: ${score}/10! ${adjCount < 3 ? 'Add more adjectives to finish the task.' : ''}`; good(); }
  else { fb.className = 'feedback no'; fb.textContent = `Score ${score}/10 — look at the tips and try to improve your outfit.`; bad(); }
};
$('#ocSay').onclick = e => speak($('#desc').textContent, .92, e.currentTarget);
$('#ocClear').onclick = () => { O = { top: null, outer: null, bottom: null, shoes: null, acc: [] }; A = {}; $('#ocFb').textContent = ''; renderOutfit(); };
$('#ocRandom').onclick = () => {
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const fits = k => OUT[k].items.filter(i => i[2].split(' ').some(t => sit.good.includes(t)) && !i[2].split(' ').some(t => sit.bad.includes(t)));
  const choose = k => { const f = fits(k); return f.length ? pick(f)[0] : null; };
  O = { top: choose('top'), outer: sit.id === 'beach' ? null : choose('outer'), bottom: null, shoes: choose('shoes'), acc: shuffle(fits('acc')).slice(0, 2).map(i => i[0]) };
  if (!/dress|swimsuit/.test(O.top || '')) O.bottom = choose('bottom');
  A = {}; ['top', 'outer', 'bottom', 'shoes'].forEach(k => { if (O[k]) A[k] = { opinion: pick(ADJ.opinion), colour: pick(ADJ.colour) }; });
  renderOutfit(); toast('🎲 Random outfit! Change it to make it yours.');
};

/* ============ MEMORY CARDS ============ */
const MEMW = ['T-shirt', 'dress', 'jeans', 'scarf', 'gloves', 'cap', 'trainers', 'sunglasses', 'boots', 'handbag', 'high heels', 'shorts', 'backpack', 'watch'];
let mem = [], memOpen = [], memMoves = 0, memGot = 0, memT0 = 0, memInt = null, memLock = false;
function startMem() {
  clearInterval(memInt);
  const words = shuffle(MEMW).slice(0, 8).map(w => VOCAB.find(v => v.w === w));
  mem = shuffle(words.flatMap(v => [{ id: v.w, t: v.e, emo: true }, { id: v.w, t: v.w, emo: false }]));
  memOpen = []; memMoves = 0; memGot = 0; memT0 = Date.now(); memLock = false;
  $('#memBox').innerHTML = `<div class="mstats"><span>🃏 Pairs: <b id="mGot">0</b> / 8</span><span>👆 Moves: <b id="mMoves">0</b></span><span>⏱️ <b id="mTime">0:00</b></span><button class="btn sm ghost" id="mNew">↺ New game</button></div>
    <div class="mem">${mem.map((c, i) => `<div class="mcard" data-i="${i}"><div class="in"><div class="f"></div><div class="b ${c.emo ? 'emo' : ''}">${c.t}</div></div></div>`).join('')}</div>`;
  $('#mNew').onclick = startMem;
  memInt = setInterval(() => { const s = Math.floor((Date.now() - memT0) / 1000); const el = $('#mTime'); if (el) el.textContent = fmt(s); }, 1000);
  $$('#memBox .mcard').forEach(c => c.onclick = () => {
    const i = +c.dataset.i; if (memLock || c.classList.contains('open') || c.classList.contains('got')) return;
    c.classList.add('open'); memOpen.push(i); tone([700], .05);
    if (!mem[i].emo) speak(mem[i].t, 1);
    if (memOpen.length === 2) {
      memMoves++; $('#mMoves').textContent = memMoves;
      const [a, b] = memOpen, ca = $(`#memBox [data-i="${a}"]`), cb = $(`#memBox [data-i="${b}"]`);
      if (mem[a].id === mem[b].id && mem[a].emo !== mem[b].emo) {
        ca.classList.add('got'); cb.classList.add('got'); memGot++; $('#mGot').textContent = memGot; good(); memOpen = [];
        if (memGot === 8) { clearInterval(memInt); const st = memMoves <= 12 ? 3 : memMoves <= 18 ? 2 : 1; addStars(st); confetti(); fanfare(); markDone('mem'); setTimeout(() => toast(`All pairs in ${memMoves} moves! +${st} ⭐`), 300); }
      } else { memLock = true; setTimeout(() => { ca.classList.remove('open'); cb.classList.remove('open'); memOpen = []; memLock = false; }, 900); }
    }
  });
}

/* ============ PHOTO CHALLENGE ============ */
const PC = [
  { img: 'friends', qs: [
    ['What was the girl on the left wearing on her head?', ['a pink cap', 'a woolly beanie', 'sunglasses'], 0],
    ["What colour was the other girl's top?", ['pink', 'white', 'purple'], 0],
    ['What was the girl on the left doing with her hand?', ['making a peace sign', 'waving', 'showing a thumbs up'], 0],
    ['How did the girl on the right wear her hair?', ['in a bun', 'loose and short', 'in two plaits'], 0]] },
  { img: 'training', qs: [
    ['What was the boy wearing?', ['a black hoodie', 'a denim jacket', 'a checked shirt'], 0],
    ['What did he have around his neck?', ['white headphones', 'a scarf', 'a necklace'], 0],
    ['What gesture was he making?', ['thumbs up', 'a peace sign', 'waving'], 0],
    ['What was his hair like?', ['curly and dark', 'straight and fair', 'very short'], 0]] },
  { img: 'reading', qs: [
    ['What kind of jacket was the girl wearing?', ['a denim jacket', 'a leather jacket', 'a puffer jacket'], 0],
    ['What was she holding?', ['a green book', 'a phone', 'a magazine'], 0],
    ['What was her hair like?', ['long and brown', 'short and blonde', 'curly and red'], 0],
    ['Where was she?', ['outside, near a building', 'in a shop', 'on a beach'], 0]] },
  { img: 'group', qs: [
    ['How many teenagers were there?', ['four', 'three', 'five'], 0],
    ['What was the girl in the checked shirt wearing on her head?', ['a burgundy beanie', 'a cap', 'a straw hat'], 0],
    ["Where were the blonde girl's sunglasses?", ['on her head', 'on her eyes', 'in her hand'], 0],
    ['What was the boy on the left wearing on his head?', ['a beige cap', 'a black beanie', 'nothing'], 0]] }
];
let pci = 0, pcInt = null;
function renderPC(phase = 'intro') {
  clearInterval(pcInt);
  const p = PC[pci];
  const thumbs = `<div class="thumbs">${PC.map((x, i) => `<button class="${i === pci ? 'active' : ''}" data-i="${i}"><img src="${IMG(x.img)}" alt=""></button>`).join('')}</div>`;
  if (phase === 'intro') {
    $('#pcBox').innerHTML = `${thumbs}<div class="pc"><div class="photo hide"><img src="${IMG(p.img)}" alt=""><div class="veil">📸 Ready?</div></div>
      <div><h3>📸 Photo Challenge</h3><p style="font-weight:700;font-size:17px">You will see the photo for <b>15 seconds</b>. Look carefully at the clothes, colours and details! Then answer 4 questions from memory.</p>
      <button class="btn y" id="pcGo">▶ Show the photo</button></div></div>`;
    $('#pcGo').onclick = () => renderPC('look');
  } else if (phase === 'look') {
    let s = 15;
    $('#pcBox').innerHTML = `${thumbs}<div class="pc"><div class="photo"><img src="${IMG(p.img)}" alt=""><div class="cd" id="pcCd">${s}</div></div>
      <div><h3>👀 Remember the details!</h3><p class="hint">What are they wearing? What colours? Any accessories?</p><button class="btn ghost" id="pcSkip">I'm ready ⏭</button></div></div>`;
    $('#pcSkip').onclick = () => renderPC('quiz');
    pcInt = setInterval(() => { s--; $('#pcCd').textContent = s; if (s <= 3 && s > 0) tone([880], .06); if (s <= 0) renderPC('quiz'); }, 1000);
  } else {
    let got = 0, n = 0;
    $('#pcBox').innerHTML = `${thumbs}<div class="pc"><div class="photo hide" id="pcPh"><img src="${IMG(p.img)}" alt=""><div class="veil" id="pcVeil">🤔</div></div>
      <div>${p.qs.map(([q, o, a], i) => { const opts = shuffle(o.map((t, j) => ({ t, j }))); return `<div class="rq"><p>${i + 1}. ${q}</p><div class="opts" data-q="${i}">${opts.map(x => `<button class="opt" data-j="${x.j}">${x.t}</button>`).join('')}</div></div>`; }).join('')}
      <div class="feedback" id="pcFb"></div></div></div>`;
    $$('#pcBox .opts').forEach(bx => $$('.opt', bx).forEach(b => b.onclick = () => {
      const [, , a] = p.qs[+bx.dataset.q], ok = +b.dataset.j === a; bx.classList.add('locked'); n++;
      b.classList.add(ok ? 'ok' : 'no'); if (!ok) $(`[data-j="${a}"]`, bx).classList.add('ok'); ok ? (got++, good()) : bad();
      if (n === 4) {
        $('#pcPh').classList.remove('hide'); $('#pcVeil').textContent = '';
        addStars(got); if (got >= 3) { markDone('photo'); confetti(70); }
        $('#pcFb').className = 'feedback ok'; $('#pcFb').innerHTML = `${got} / 4 ${got === 4 ? '— photographic memory! 📸' : ''} <button class="btn sm y" id="pcNext">Next photo →</button>`;
        $('#pcNext').onclick = () => { pci = (pci + 1) % PC.length; renderPC(); };
      }
    }));
  }
  $$('#pcBox .thumbs button').forEach(b => b.onclick = () => { pci = +b.dataset.i; renderPC(); });
}

/* ============ QUIZ ============ */
const QUIZ = [
  ['Which word is NOT a pattern?', ['striped', 'checked', 'leather', 'spotted'], 2],
  ['Clothes that are too big for you are…', ['tight', 'baggy', 'smart', 'plain'], 1],
  ["I'd like to ___ this dress on. Where's the changing room?", ['try', 'put', 'take', 'wear'], 0],
  ['My new boots are ___ than my old ones.', ['more good', 'better', 'best', 'gooder'], 1],
  ["It's ___ most comfortable hoodie I've ever had.", ['a', 'the', '—', 'an'], 1],
  ['___ silk is an expensive material.', ['The', 'A', '—', 'An'], 2],
  ['Choose the correct order:', ['a black big hat', 'a big black hat', 'a hat big black', 'big a black hat'], 1],
  ['Choose the correct order:', ['a leather new stylish bag', 'a stylish new leather bag', 'a new stylish leather bag', 'a new leather stylish bag'], 1],
  ["This T-shirt isn't ___ that one.", ['as cheap as', 'so cheap than', 'cheaper as', 'as cheaper as'], 0],
  ['Someone who wears untidy, dirty clothes looks…', ['scruffy', 'smart', 'trendy', 'elegant'], 0],
  ['That colour really ___ you!', ['suits', 'fits', 'wears', 'carries'], 0],
  ["She's wearing ___ elegant dress.", ['a', 'an', 'the', '—'], 1],
  ['___ the clothes, ___ people buy them.', ['The cheaper … the more', 'Cheap … much', 'The cheapest … the most', 'Cheaper … more'], 0],
  ['Choose the correct order:', ['an amazing old Japanese silk scarf', 'a Japanese amazing old silk scarf', 'an old amazing silk Japanese scarf', 'a silk amazing old Japanese scarf'], 0],
  ['Old but cool clothes from the past are…', ['vintage', 'casual', 'baggy', 'plain'], 0]
];
let qz = [], qi = 0, qs = 0, qWrong = [];
function startQuiz() { qz = shuffle(QUIZ.map((q, i) => i)); qi = 0; qs = 0; qWrong = []; renderQuiz(); }
function renderQuiz() {
  const box = $('#quizBox');
  if (qi >= qz.length) {
    const mark = qs >= 14 ? 5 : qs >= 11 ? 4 : qs >= 8 ? 3 : 2;
    addStars(Math.round(qs / 3)); if (mark >= 4) { confetti(180); fanfare(); } if (mark >= 3) markDone('quiz');
    box.innerHTML = `<div class="result"><div class="mark">${mark}</div><h3>${qs} / ${QUIZ.length}</h3>
      <p>${mark === 5 ? 'Outstanding! You are a style & grammar expert! 🏆' : mark === 4 ? 'Very good! Just a few mistakes.' : mark === 3 ? 'Not bad — revise the rules and try again.' : 'Повтори правила в разделе Training и попробуй снова.'}</p>
      <p class="hint">Шкала: 14–15 → «5», 11–13 → «4», 8–10 → «3»</p>
      ${qWrong.length ? `<div style="text-align:left;max-width:640px;margin:0 auto"><h3 style="font-size:22px">Review your mistakes:</h3>${qWrong.map(i => `<div class="rq"><p>${QUIZ[i][0]}</p>✅ <b>${QUIZ[i][1][QUIZ[i][2]]}</b></div>`).join('')}</div>` : ''}
      <button class="btn y" id="qAgain">↺ Try again</button></div>`;
    $('#qAgain').onclick = startQuiz; return;
  }
  const [q, o, a] = QUIZ[qz[qi]];
  box.innerHTML = `<div class="qprog"><span>Question ${qi + 1} / ${qz.length}</span><div class="bar"><i style="width:${qi / qz.length * 100}%"></i></div><span>✓ ${qs}</span></div>
    <h3 style="font-size:26px;margin:10px 0 16px">${q}</h3><div class="opts" id="qO">${o.map((x, j) => `<button class="opt" data-j="${j}">${String.fromCharCode(65 + j)}. ${x}</button>`).join('')}</div><div class="feedback" id="qFb"></div>`;
  $$('#qO .opt').forEach(b => b.onclick = () => {
    $('#qO').classList.add('locked'); const ok = +b.dataset.j === a;
    b.classList.add(ok ? 'ok' : 'no'); if (!ok) { $$('#qO .opt')[a].classList.add('ok'); qWrong.push(qz[qi]); bad(); } else { qs++; good(); }
    $('#qFb').className = 'feedback ' + (ok ? 'ok' : 'no'); $('#qFb').textContent = ok ? 'Correct! ✓' : 'Wrong ✗';
    setTimeout(() => { qi++; renderQuiz(); }, 1100);
  });
}

/* ============ TEACHER MODE ============ */
const PLAN = [
  ['0–5', '📸', 'Warm-up: Photo Challenge', 'Remember the photo — answer questions about clothes', 'memory', 'photo'],
  ['5–12', '🗂️', 'Vocabulary', 'Word bank, flashcards, quick check', 'vocab', 'bank'],
  ['12–24', '🏋️', 'Grammar: comparatives, articles, order of adjectives', 'Rules + practice tasks', 'training', 'comp'],
  ['24–34', '📖', 'Reading', '3 stories — can be done in 3 groups (jigsaw)', 'reading'],
  ['34–42', '🎧', 'Listening', '3 parts, 10 tasks', 'listening'],
  ['42–50', '💬', 'Speaking', 'Question cards in pairs + compare photos', 'speaking', 'qs'],
  ['50–57', '👗', 'Outfit Creator', 'Create & describe an outfit (adjective order!)', 'outfit'],
  ['57–60', '🏆', 'Quiz & reflection', 'Final quiz (or homework) · "You will" checklist', 'quiz']
];
function renderTeacher() {
  $('#plan').innerHTML = PLAN.map(([t, e, ti, d, v, s]) => `<button data-v="${v}" data-s="${s || ''}"><span class="tm">${t} min</span><span class="pe">${e}</span><span>${ti}<small>${d}</small></span><span class="btn sm ghost">Open →</span></button>`).join('');
  $$('#plan button').forEach(b => b.onclick = () => go(b.dataset.v, b.dataset.s || undefined));
  const L = (items, f) => `<ol>${items.map(f).join('')}</ol>`;
  $('#keys').innerHTML = [
    ['Comparatives', L(COMP, ([s, o, a]) => `<li>${s.split('___').length > 2 ? fillMulti(s, o[a]) : fill(s, o[a])}</li>`)],
    ['Articles', L(ART, ([s, o, a]) => `<li>${fill(s, '<b>' + (o[a] === '—' ? '— (zero)' : o[a]) + '</b>')}</li>`)],
    ['Order of adjectives — build', L(OB, ([w, n]) => `<li>${w.join(' ')} ${n}</li>`)],
    ['Order of adjectives — choose', L(OC, o => `<li>${o[0]}</li>`)],
    ['Order of adjectives — find the mistake', L(OF, ([s, ok, fix]) => `<li>${ok ? '✓ correct' : '✗ → ' + fix}</li>`)],
    ['Phrasal verbs', L(PHR, ([s, o, a]) => `<li>${o[a]}</li>`)],
    ['Reading', STORIES.map(s => `<b>${s.title}:</b> ${s.qs.map((q, i) => `${i + 1}) ${q.o[q.a]}`).join(' · ')}`).join('<br>')],
    ['Listening', LPARTS.map(p => `<b>${p.title}:</b> ${p.qs.map((q, i) => `${i + 1}) ${q.o[q.a]}`).join(' · ')}`).join('<br>')],
    ['Quiz', L(QUIZ, ([q, o, a]) => `<li>${o[a]}</li>`)]
  ].map(([t, h]) => `<details><summary>${t}</summary><div style="margin-top:6px;font-weight:700;line-height:1.6">${h}</div></details>`).join('');
}
$('#names').value = S.names || '';
$('#names').oninput = () => { S.names = $('#names').value; save(); };
$('#pick').onclick = () => {
  const names = $('#names').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (!names.length) { toast('Впишите имена учеников'); return; }
  let k = 0; const el = $('#picked');
  const spin = setInterval(() => { el.textContent = names[Math.floor(Math.random() * names.length)]; tone([400 + k * 30], .04); if (++k > 14) { clearInterval(spin); el.classList.remove('spin'); void el.offsetWidth; el.classList.add('spin'); good(); } }, 80);
};
$('#projBtn').onclick = () => { document.documentElement.classList.toggle('projector'); S.proj = document.documentElement.classList.contains('projector'); save(); };
$('#timerReset').onclick = () => { clearInterval(lessonInt); lessonInt = null; lessonLeft = 3600; drawLesson(); toast('Таймер сброшен'); };
$('#resetAll').onclick = () => { if (confirm('Сбросить звёзды и прогресс?')) { S.stars = 0; S.done = {}; S.spoken = 0; save(); renderStars(); renderProgress(); toast('Прогресс сброшен'); } };
if (S.proj) document.documentElement.classList.add('projector');

/* ============ INIT ============ */
renderStars(); setSnd(); drawLesson();
renderHome(); renderProgress();
renderVocab(); renderFc(); startVq();
['comp', 'art', 'phr'].forEach(renderList); renderOrder();
renderReading(); renderListening();
renderSpeaking(); renderCompare();
renderOutfit(); startMem(); renderPC(); startQuiz(); renderTeacher();
const [hv, hs] = location.hash.slice(1).split('/');
if (hv) go(hv, hs);
})();
