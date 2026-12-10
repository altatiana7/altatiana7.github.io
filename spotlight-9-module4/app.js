/* Spotlight 9 · Module 4 — Technology — interactive trainer */
(() => {
  'use strict';
  const D = window.M4;

  /* ================= helpers ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const IMG = n => `img/${n}.jpg`;
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => s.toLowerCase().replace(/[^a-z\- ]/g, '').replace(/\s+/g, ' ').trim();
  const strip = w => w.replace(/^an? /, '');
  const plain = t => t.replace(/<[^>]+>/g, '');
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= state ================= */
  const KEY = 'sp9m4-trainer';
  let store;
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  store.stars = store.stars || 0;
  store.done = store.done || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

  function renderStars() { $('#stars span').textContent = store.stars; }
  function addStars(n = 1) {
    if (!n) return;
    store.stars += n; save(); renderStars();
    const el = $('#stars'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  function markDone(k) { if (!store.done[k]) { store.done[k] = true; save(); renderTiles(); } }

  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }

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
    const cols = ['#22d3ee', '#38bdf8', '#a78bfa', '#f472b6', '#facc15', '#fff'];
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

  /* ================= nav ================= */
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

  /* ================= START: profiles ================= */
  const PROFILES = [
    { id: 'sam', name: 'Sam', img: 'laptop', text: 'Sam is fourteen and lives in Manchester. His <b>laptop</b> is his favourite gadget — it <b>caters for all his needs</b>. Last week his computer had a <b>virus</b>: the screen kept freezing and then it crashed!', tags: ['laptop', 'virus', 'reboot'], story: 0, em: '💻' },
    { id: 'robots', name: 'Robots', img: 'console', text: 'There are robotic dogs that can walk and <b>react to sound</b>. But scientists can’t build a robot with an <b>artificial brain</b> that understands <b>figurative speech</b> or shows an <b>emotional response</b>.', tags: ['artificial brain', 'emotional response', 'household robot'], story: 1, em: '🤖' },
    { id: 'maya', name: 'Maya', img: 'smartphone', text: 'Maya spent too much time on her <b>smartphone</b>. Her family made a deal: one week without it. On Monday she felt lost, but by Wednesday she started to enjoy reading real books and playing football!', tags: ['smartphone', 'reality', 'safety'], story: 2, em: '📱' }
  ];
  function renderProfiles() {
    $('#profiles').innerHTML = PROFILES.map(p => `
      <article class="char">
        <div class="ph"><img src="${IMG(p.img)}" alt="${p.name}" loading="lazy">
          <div class="name"><b>${p.name}</b><button class="play" data-say="${p.id}" title="Listen">▶</button></div></div>
        <div class="txt">${p.text}</div>
        <div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
        <button class="btn sm story-btn" data-story="${p.story}">📖 Read ${p.id === 'robots' ? '“Robots are coming!”' : p.name + '’s story'}</button>
      </article>`).join('');
    $$('#profiles [data-say]').forEach(b => b.onclick = () => {
      const p = PROFILES.find(x => x.id === b.dataset.say);
      speak(p.name + '. ' + plain(p.text), .9, b);
    });
    $$('#profiles [data-story]').forEach(b => b.onclick = () => { curStory = +b.dataset.story; renderReading(); go('reading'); });
  }
  $('#introPlay').onclick = e => speak('Welcome to Module 4 — Technology! ' + PROFILES.map(p => plain(p.text)).join(' '), .9, e.currentTarget);

  const KW_IMG = ['smartphone', 'tablet', 'laptop', 'camera', 'e-reader', 'console', 'smartwatch', 'microwave', 'washing-machine', 'fridge'];
  const KW_RU = { future: 'будущее', robot: 'робот', 'e-reader': 'электронная книга', 'washing machine': 'стиральная машина' };
  function ruOf(w) { return KW_RU[w] || D.RU[w] || D.RU[strip(w)] || ''; }
  function renderKeywords() {
    $('#keywords').innerHTML = D.KEYWORDS.map(([w, pic]) => {
      const isImg = KW_IMG.includes(pic);
      return `<button class="kw-card" data-w="${w}">${isImg ? `<img src="${IMG(pic)}" alt="${w}" loading="lazy">` : `<div class="em">${pic}</div>`}<span>${w}</span><small>${esc(ruOf(w))}</small></button>`;
    }).join('');
    $$('#keywords .kw-card').forEach(b => b.onclick = () => { $$('#keywords .on').forEach(x => x.classList.remove('on')); b.classList.add('on'); speak(b.dataset.w); });
  }

  function renderTiles() {
    $('#tiles').innerHTML = D.TILES.map(t => `
      <button class="tile ${store.done[t.k] ? 'is-done' : ''}" data-i="${t.n - 1}">
        <span class="num">${t.n}</span><span class="done">✓</span>
        <h4>${t.t}</h4>
        <div class="art">${t.art ? `<img src="${IMG(t.art)}" alt="" loading="lazy">` : t.em}</div>
        <p>${t.p}</p>
      </button>`).join('');
    $$('#tiles .tile').forEach(b => b.onclick = () => { const t = D.TILES[+b.dataset.i]; go(t.go[0], t.go[1]); });
  }
  $('#resetProgress').onclick = () => { if (confirm('Сбросить звёзды и прогресс?')) { store.stars = 0; store.done = {}; save(); renderStars(); renderTiles(); toast('Прогресс сброшен'); } };

  /* ================= VOCABULARY ================= */
  const FILTERS = { all: 'Все слова', tech: '🔌 Devices', comp: '💻 Computer', prob: '🛠️ Problems', robot: '🤖 Robots' };
  const CAT = { devices: 'tech', computer: 'comp', problems: 'prob', robots: 'robot' };
  let vFilter = 'all';
  function vocabPic(v) { return v.img ? `<img src="${IMG(v.img)}" alt="${v.w}" loading="lazy">` : `<div class="em">${v.em || '📦'}</div>`; }
  function renderVocab() {
    const list = D.VOCAB.filter(v => vFilter === 'all' || v.cat === vFilter);
    const groups = [...new Set(list.map(v => v.cat + '|' + v.g))];
    $('#vocabList').innerHTML = groups.map(gk => {
      const [c, g] = gk.split('|');
      return `<div class="vgroup">${(FILTERS[c] || '📦').split(' ')[0]} ${g}</div><div class="vgrid">${list.filter(v => v.cat === c && v.g === g).map(v =>
        `<button class="kw-card" data-w="${esc(v.w)}" title="${esc(v.ex)}">${vocabPic(v)}<span>${esc(v.w)}</span><small>${esc(v.ru)}</small></button>`).join('')}</div>`;
    }).join('');
    $$('#vocabList .kw-card').forEach(b => b.onclick = () => {
      $$('#vocabList .on').forEach(x => x.classList.remove('on')); b.classList.add('on');
      const v = D.VOCAB.find(x => x.w === b.dataset.w);
      if (v) speak(strip(v.w) + '. ' + v.ex);
    });
  }
  $$('#vfilters button').forEach(b => b.onclick = () => { vFilter = CAT[b.dataset.f] || b.dataset.f; $$('#vfilters button').forEach(x => x.classList.toggle('active', x === b)); renderVocab(); });

  /* flashcards */
  let fcDeck = [...D.VOCAB], fcI = 0, fcKnown = new Set(), fcRu = false;
  function renderFc() {
    if (!fcDeck.length) return;
    const v = fcDeck[fcI];
    $('#fc').classList.remove('flip');
    const front = `<div class="pic">${v.img ? `<img src="${IMG(v.img)}" alt="">` : (v.em || '📦')}</div><div class="w">${esc(v.w)}</div><small style="color:var(--muted);font-weight:800">нажми, чтобы перевернуть</small>`;
    const back = `<div class="ru">${esc(v.ru)}</div><div class="ex">${esc(v.ex)}</div>`;
    const ruFront = `<div class="pic">${v.img ? `<img src="${IMG(v.img)}" alt="">` : (v.em || '📦')}</div><div class="w" style="font-size:32px">${esc(v.ru)}</div><small style="color:var(--muted);font-weight:800">Как сказать по-английски?</small>`;
    const enBack = `<div class="ru">${esc(v.w)}</div><div class="ex">${esc(v.ex)}</div>`;
    setTimeout(() => { $('#fcFront').innerHTML = fcRu ? ruFront : front; $('#fcBack').innerHTML = fcRu ? enBack : back; }, 150);
    $('#fcMeta').textContent = `Card ${fcI + 1} / ${fcDeck.length} · ✓ Знаю: ${fcKnown.size}`;
    $('#fcBar').style.width = (fcKnown.size / fcDeck.length * 100) + '%';
  }
  $('#fc').onclick = () => { $('#fc').classList.toggle('flip'); if (fcRu && $('#fc').classList.contains('flip')) speak(strip(fcDeck[fcI].w)); };
  $('#fcNext').onclick = () => { fcI = (fcI + 1) % fcDeck.length; renderFc(); };
  $('#fcPrev').onclick = () => { fcI = (fcI - 1 + fcDeck.length) % fcDeck.length; renderFc(); };
  $('#fcSay').onclick = () => speak(strip(fcDeck[fcI].w));
  $('#fcShuffle').onclick = () => { fcDeck = shuffle(fcDeck); fcI = 0; renderFc(); toast('Карточки перемешаны 🔀'); };
  $('#fcMode').onclick = () => { fcRu = !fcRu; $('#fcMode').textContent = fcRu ? '🇬🇧 → 🇷🇺' : '🇷🇺 → 🇬🇧'; renderFc(); };
  $('#fcAgain').onclick = () => { fcKnown.delete(fcDeck[fcI].w); fcI = (fcI + 1) % fcDeck.length; renderFc(); };
  $('#fcKnow').onclick = () => {
    const w = fcDeck[fcI].w;
    if (!fcKnown.has(w)) { fcKnown.add(w); good(); if (fcKnown.size % 5 === 0) addStars(1); }
    if (fcKnown.size === fcDeck.length) { confetti(); fanfare(); markDone('cards'); toast('Все карточки выучены! 🎉'); }
    else if (fcKnown.size >= Math.min(15, fcDeck.length)) markDone('cards');
    for (let k = 1; k <= fcDeck.length; k++) { const j = (fcI + k) % fcDeck.length; if (!fcKnown.has(fcDeck[j].w)) { fcI = j; break; } }
    renderFc();
  };
  $$('[data-fcdeck]').forEach(b => b.onclick = () => {
    const key = CAT[b.dataset.fcdeck] || b.dataset.fcdeck;
    fcDeck = key === 'all' ? [...D.VOCAB] : D.VOCAB.filter(v => v.cat === key);
    fcI = 0; fcKnown = new Set(); renderFc(); toast((FILTERS[key] || 'Все слова') + ' — карточки обновлены');
    $$('[data-fcdeck]').forEach(x => x.classList.toggle('active', x === b));
  });

  /* ================= READING ================= */
  let curStory = 0;
  const rAns = D.STORIES.map(() => ({}));
  function glossTokens(text, gloss) {
    let html = text;
    gloss.forEach(([en, note]) => {
      const key = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp('\\b' + key + '\\w*', 'i');
      html = html.replace(re, m => `<button class="vw" data-note="${esc(note)}" data-say="${esc(m)}">${m}</button>`);
    });
    return html;
  }
  function storyHtml(t, gloss) {
    return t.split('\n').map((par, i) => {
      if (i === 0) return `<h4 class="story-kicker">${par}</h4>`;
      return '<p>' + glossTokens(par, gloss) + '</p>';
    }).join('');
  }
  function renderStoryTabs() {
    $('#storyTabs').innerHTML = D.STORIES.map((s, i) => {
      const c = Object.values(rAns[i]).filter(Boolean).length, n = Object.keys(rAns[i]).length;
      return `<button class="story-tab ${i === curStory ? 'active' : ''}" data-i="${i}"><img src="${IMG(s.img)}" alt="">${s.title}${n ? `<span class="sc">${c}/5</span>` : ''}</button>`;
    }).join('');
    $$('#storyTabs .story-tab').forEach(b => b.onclick = () => { curStory = +b.dataset.i; renderReading(); });
  }
  function renderReading() {
    renderStoryTabs();
    const s = D.STORIES[curStory], A = rAns[curStory];
    $('#storyBox').innerHTML = `
      <div class="story"><div class="portrait"><img src="${IMG(s.img)}" alt=""></div>
        <div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h3>${s.title}</h3><button class="play" id="rPlay" title="Listen">▶</button></div>
          <div class="text">${storyHtml(s.text, s.gloss)}</div>
          <div class="gloss">${s.gloss.map(([en, note]) => `<button class="gloss-chip" data-say="${esc(en)}">${esc(en)} — ${esc(note.split(' = ')[1] || note)}</button>`).join('')}</div>
        </div></div>
      <h3 style="font-family:var(--head);color:var(--ink);margin:18px 0 0">Questions</h3>
      ${s.qs.map((q, i) => `<div class="rq"><p>${i + 1}. ${q.q}</p><div class="opts ${A[i] != null ? 'locked' : ''}" data-q="${i}">${q.o.map((o, j) => `<button class="opt" data-j="${j}">${o}</button>`).join('')}</div></div>`).join('')}
      <div class="feedback" id="rFb"></div>
      <div class="btn-row"><button class="btn ghost" id="rReset">↺ Answer again</button>${curStory < D.STORIES.length - 1 ? `<button class="btn y" id="rNext">Next story ▶</button>` : ''}</div>`;
    Object.entries(A).forEach(([i, ok]) => {
      const box = $(`#storyBox [data-q="${i}"]`); if (!box) return;
      const q = s.qs[i];
      $$('.opt', box)[q.a].classList.add('ok');
      if (!ok) box.dataset.wrong = '1';
    });
    $('#rPlay').onclick = e => speak(s.text.replace(/\n/g, '. '), .9, e.currentTarget);
    $$('#storyBox .gloss-chip').forEach(b => b.onclick = () => speak(b.dataset.say));
    $$('#storyBox .vw').forEach(b => b.onclick = () => { b.classList.toggle('on'); if (b.dataset.say) speak(b.dataset.say); });
    $$('#storyBox .opts').forEach(box => $$('.opt', box).forEach(b => b.onclick = () => {
      if (box.classList.contains('locked')) return;
      const i = +box.dataset.q, q = s.qs[i], ok = +b.dataset.j === q.a;
      box.classList.add('locked'); A[i] = ok;
      if (ok) { b.classList.add('ok'); good(); addStars(1); } else { b.classList.add('no'); $$('.opt', box)[q.a].classList.add('ok'); bad(); }
      const c = Object.values(A).filter(Boolean).length;
      const fb = $('#rFb'); fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = ok ? 'Correct! +1 ⭐' : 'Not quite — посмотри на правильный ответ.';
      renderStoryTabs();
      if (Object.keys(A).length === s.qs.length && c >= 4) markDone('reading');
    }));
    const rReset = $('#rReset');
    if (rReset) rReset.onclick = () => { rAns[curStory] = {}; renderReading(); };
    const rNext = $('#rNext');
    if (rNext) rNext.onclick = () => { curStory++; renderReading(); };
  }

  /* ================= LISTENING ================= */
  const ALIAS = {
    console: 'games console', vacuum: 'robot vacuum cleaner', 'robot vacuum': 'robot vacuum cleaner',
    'robot-vacuum': 'robot vacuum cleaner', desktop: 'desktop computer', broadband: 'broadband connection',
    'e-reader': 'e-book reader', antivirus: 'anti-virus software', laptop: 'laptop', smartphone: 'smartphone',
    camera: 'digital camera', microwave: 'microwave oven', 'power bank': 'power bank'
  };
  const EXTRA_EM = { ink: '🖋️', paper: '📄', 'USB stick': '💾', charger: '🔌' };
  function iconFor(key) {
    const target = strip(ALIAS[key] || key);
    const v = D.VOCAB.find(x => strip(x.w) === target);
    if (v) return v.img ? `<img src="${IMG(v.img)}" alt="">` : `<div class="big-em">${v.em || '📦'}</div>`;
    return `<div class="big-em">${EXTRA_EM[key] || '📦'}</div>`;
  }
  let lI = 0, lScore = 0, lOrder = [];
  function startListening() { lI = 0; lScore = 0; lOrder = shuffle(D.LISTEN.map((x, i) => i)); renderListening(); }
  function renderListening() {
    if (lI >= D.LISTEN.length) {
      addStars(Math.ceil(lScore / 2));
      if (lScore >= 7) { confetti(); fanfare(); markDone('listening'); }
      $('#listenBox').innerHTML = `<div class="result"><div class="big">🎧</div><h3>${lScore} / ${D.LISTEN.length}</h3><p>${lScore >= 8 ? 'Excellent listening!' : 'Good job! Попробуй ещё раз.'} +${Math.ceil(lScore / 2)} ⭐</p><button class="btn y" id="lAgain">↺ Start again</button></div>`;
      $('#lAgain').onclick = startListening; return;
    }
    const t = D.LISTEN[lOrder[lI]], opts = shuffle(t.o);
    $('#listenBox').innerHTML = `
      <div class="q-progress"><span>Task ${lI + 1} / ${D.LISTEN.length}</span><div class="bar"><i style="width:${lI / D.LISTEN.length * 100}%"></i></div><span>✓ ${lScore}</span></div>
      <div class="listen-box"><button class="big-play" id="lPlay">▶</button><div class="wave" id="lWave">${'<i></i>'.repeat(8)}</div>
        <button class="btn sm ghost" id="lSlow">🐢 Slowly</button></div>
      <p style="text-align:center;font-weight:900;color:var(--ink);font-size:18px;margin-top:0">Listen and choose the right gadget or word.</p>
      <div class="photo-opts" id="lOpts">${opts.map(([k, label]) => `<button class="photo-opt" data-o="${k}">${iconFor(k)}<span class="lbl">${label}</span></button>`).join('')}</div>
      <div class="transcript" id="lTr">📝 ${t.say}</div>
      <div class="feedback" id="lFb"></div>
      <div class="btn-row"><button class="btn y" id="lNext" style="display:none">Next ▶</button></div>`;
    const play = (rate) => { const u = speak(t.say, rate, $('#lPlay')); const w = $('#lWave'); w.classList.add('on'); if (u) { const end = u.onend; u.onend = u.onerror = () => { end && end(); w.classList.remove('on'); }; } else w.classList.remove('on'); };
    $('#lPlay').onclick = () => play(.9);
    $('#lSlow').onclick = () => play(.65);
    $$('#lOpts .photo-opt').forEach(b => b.onclick = () => {
      if ($('#lOpts').classList.contains('locked')) return;
      $('#lOpts').classList.add('locked');
      if (b.dataset.o === t.a) { b.classList.add('ok'); lScore++; good(); $('#lFb').className = 'feedback ok'; $('#lFb').textContent = 'Correct! 🎉'; }
      else { b.classList.add('no'); $(`#lOpts [data-o="${t.a}"]`).classList.add('ok'); bad(); $('#lFb').className = 'feedback no'; $('#lFb').textContent = 'Oops! Посмотри на правильный ответ.'; }
      $('#lTr').classList.add('show'); $('#lNext').style.display = '';
    });
    $('#lNext').onclick = () => { lI++; renderListening(); };
  }

  /* ================= GRAMMAR (choice drills) ================= */
  function renderChoiceDrill(list, boxSel, fbSel, doneKey) {
    const answers = [];
    $(boxSel).innerHTML = list.map((s, i) => `<div class="sent"><span class="n">${i + 1}</span><span>${s[0]}<span class="choice" data-i="${i}">${s[1].map((o, j) => `<button data-j="${j}">${o}</button>`).join('')}</span>${s[3]}</span></div>`).join('');
    $(fbSel).textContent = ''; $(fbSel).className = 'feedback';
    $$(boxSel + ' .choice button').forEach(b => b.onclick = () => {
      const ch = b.parentElement, i = +ch.dataset.i, j = +b.dataset.j, s = list[i];
      if (ch.classList.contains('locked')) return;
      ch.classList.add('locked');
      const ok = j === s[2]; answers[i] = ok;
      b.classList.add(ok ? 'ok' : 'no');
      if (!ok) { bad(); $$('button', ch)[s[2]].classList.add('ok'); } else { good(); addStars(1); }
      const n = answers.filter(x => x != null).length, c = answers.filter(Boolean).length;
      $(fbSel).className = 'feedback ' + (ok ? 'ok' : 'no');
      $(fbSel).textContent = n < list.length ? `${ok ? 'Correct!' : 'Not quite.'} Верно: ${c} / ${n}` : `Готово! Правильно: ${c} / ${list.length} ${c >= list.length * .8 ? '🎉' : ''}`;
      if (ok) speak(s[0].replace(/…/g, '') + ' ' + s[1][s[2]] + ' ' + (s[3] || ''), 1);
      if (n === list.length) { if (c >= list.length * .7) { confetti(); fanfare(); markDone(doneKey); } }
    });
  }
  function futureInit() { renderChoiceDrill(D.FUTURE, '#futureList', '#futureFb', 'future'); }
  function purposeInit() { renderChoiceDrill(D.PURPOSE, '#purposeList', '#purposeFb', 'purpose'); }
  $('#futureReset').onclick = futureInit;
  $('#purposeReset').onclick = purposeInit;

  /* ================= MATCH ================= */
  let mRound = 0, mSel = null, mDone = [], mMist = 0;
  function renderMatch() {
    const r = D.MATCH_ROUNDS[mRound];
    mSel = null; mDone = []; mMist = 0;
    $('#matchHint').textContent = r.title;
    const left = shuffle(r.pairs.map((p, i) => ({ t: p[0], i }))), right = shuffle(r.pairs.map((p, i) => ({ t: p[1], i })));
    $('#matchBox').innerHTML = `
      <div class="match" id="matchArea"><svg id="matchSvg"></svg>
        <div class="mcol l">${left.map(x => `<button class="mitem" data-i="${x.i}">${x.t}</button>`).join('')}</div>
        <div class="mcol r">${right.map(x => `<button class="mitem" data-i="${x.i}">${x.t}</button>`).join('')}</div>
      </div>
      <div class="feedback" id="matchFb">Нажми слово слева, потом его пару справа 👆</div>
      <div class="pager"><button class="round-btn" id="mPrev" ${mRound === 0 ? 'disabled' : ''}>◀</button><span class="count">${mRound + 1} / ${D.MATCH_ROUNDS.length}</span><button class="round-btn" id="mNext" ${mRound === D.MATCH_ROUNDS.length - 1 ? 'disabled' : ''}>▶</button></div>`;
    $$('#matchBox .mcol.l .mitem').forEach(b => b.onclick = () => { $$('#matchBox .mcol.l .sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); mSel = b; speak(b.textContent, 1); });
    $$('#matchBox .mcol.r .mitem').forEach(b => b.onclick = () => {
      if (!mSel) { toast('Сначала выбери слово слева'); return; }
      if (mSel.dataset.i === b.dataset.i) {
        mSel.classList.remove('sel'); mSel.classList.add('ok'); b.classList.add('ok');
        mDone.push([mSel, b]); good(); drawLines(); speak(mSel.textContent + ' — ' + b.textContent, 1);
        mSel = null;
        if (mDone.length < r.pairs.length) {
          $('#matchFb').className = 'feedback ok'; $('#matchFb').textContent = `✓ ${mDone.length} / ${r.pairs.length}`;
        }
        if (mDone.length === r.pairs.length) {
          const st = mMist === 0 ? 3 : mMist <= 2 ? 2 : 1; addStars(st); confetti(); fanfare();
          $('#matchFb').className = 'feedback ok'; $('#matchFb').textContent = `Отлично! Ошибок: ${mMist}. +${st} ⭐`;
          if (mRound === D.MATCH_ROUNDS.length - 1) markDone('match');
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
      return `<path d="M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" stroke="#0fb5c9" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="${x1}" cy="${y1}" r="7" fill="#0fb5c9"/><circle cx="${x2}" cy="${y2}" r="7" fill="#0fb5c9"/>`;
    }).join('');
  }
  addEventListener('resize', drawLines);

  /* ================= SENTENCE LAB ================= */
  let oI = 0, oPicked = [], oPool = [], oRes = {};
  function renderLab(reset = true) {
    const it = D.LAB[oI];
    if (reset) { oPicked = []; oPool = shuffle(it.words); if (oPool.join() === it.words.join()) oPool.reverse(); }
    $('#labBox').innerHTML = `
      <div class="order"><div class="pic"><div class="big-em">${it.em}</div></div>
        <div><div class="chips" id="oPool">${oPool.map((w, k) => `<button class="chip" data-k="${k}">${w}</button>`).join('')}</div>
          <div class="answer-line" id="oLine">${oPicked.map((w, k) => `<button class="chip" data-k="${k}">${w}</button>`).join('')}<span class="noun">.</span></div>
          <div class="btn-row" style="justify-content:flex-start;margin-top:0"><button class="btn g" id="oCheck">✓ Check</button><button class="btn ghost" id="oClear">↺ Clear</button></div>
          <div class="feedback" id="oFb" style="text-align:left"></div></div></div>
      <div class="pager"><button class="round-btn" id="oPrev" ${oI === 0 ? 'disabled' : ''}>◀</button><span class="count">${oI + 1} / ${D.LAB.length} ${oRes[oI] ? '✅' : ''}</span><button class="round-btn" id="oNext" ${oI === D.LAB.length - 1 ? 'disabled' : ''}>▶</button></div>`;
    $$('#oPool .chip').forEach(b => b.onclick = () => { oPicked.push(oPool.splice(+b.dataset.k, 1)[0]); renderLab(false); });
    $$('#oLine .chip').forEach(b => b.onclick = () => { oPool.push(oPicked.splice(+b.dataset.k, 1)[0]); renderLab(false); });
    $('#oClear').onclick = () => renderLab(true);
    $('#oPrev').onclick = () => { oI--; renderLab(); };
    $('#oNext').onclick = () => { oI++; renderLab(); };
    $('#oCheck').onclick = () => {
      if (oPool.length) { toast('Используй все слова!'); return; }
      const ok = oPicked.join(' ') === it.words.join(' '), line = $('#oLine'), fb = $('#oFb');
      const sentence = it.words.join(' ');
      line.classList.remove('ok', 'no'); void line.offsetWidth;
      if (ok) {
        line.classList.add('ok'); good(); if (!oRes[oI]) { oRes[oI] = true; addStars(1); }
        fb.className = 'feedback ok'; fb.textContent = '✓ ' + sentence; speak(sentence, 1);
        if (Object.keys(oRes).length === D.LAB.length) { confetti(); fanfare(); markDone('lab'); toast('Все предложения собраны! 🏆'); }
        else if (oI < D.LAB.length - 1) setTimeout(() => { if ($('#oLine.ok')) { oI++; renderLab(); } }, 1800);
      } else { line.classList.add('no'); bad(); fb.className = 'feedback no'; fb.textContent = 'Not quite. Проверь порядок слов и пунктуацию.'; }
    };
  }

  /* ================= WORD WALL ================= */
  let wallSet = [], wallFound = new Set(), wallTimer = null;
  function timerHtml(s, total) { return `<div class="timer" style="--deg:${s / total * 360}deg"><b>${s}</b></div>`; }
  function wallIntro() {
    clearInterval(wallTimer);
    $('#wallBox').innerHTML = `<div class="result"><div class="big">🧠</div><h3>Word Wall · 45 seconds</h3>
      <p>На стене появятся 16 слов из модуля. У тебя 45 секунд, чтобы запомнить как можно больше.<br>Потом стена закроется — напиши все слова, которые помнишь!</p>
      <button class="btn y" id="wStart">▶ Start</button></div>`;
    $('#wStart').onclick = wallShow;
  }
  function wallShow() {
    wallSet = shuffle(D.WALL_WORDS).slice(0, 16); wallFound = new Set();
    let s = 45;
    $('#wallBox').innerHTML = `<div style="display:flex;justify-content:center;margin-bottom:14px" id="wT">${timerHtml(s, 45)}</div>
      <div class="wall">${wallSet.map((w, i) => `<span class="wchip" style="animation-delay:${i * .05}s">${w}</span>`).join('')}</div>
      <div class="btn-row"><button class="btn ghost" id="wSkip">Я готов(а)! ⏭</button></div>`;
    $('#wSkip').onclick = () => { clearInterval(wallTimer); wallRecall(); };
    wallTimer = setInterval(() => { s--; $('#wT').innerHTML = timerHtml(s, 45); if (s <= 5 && s > 0) tone([880], .08); if (s <= 0) { clearInterval(wallTimer); wallRecall(); } }, 1000);
  }
  function wallRecall() {
    let s = 90;
    $('#wallBox').innerHTML = `<div style="display:flex;justify-content:center;gap:20px;align-items:center;margin-bottom:14px;flex-wrap:wrap"><div id="wT">${timerHtml(s, 90)}</div>
      <div style="font-family:var(--head);font-size:30px;color:var(--ink)">Found: <b id="wCount">0</b> / 16</div></div>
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
    const wi = $('.wall-input'); if (wi) wi.innerHTML = `<button class="btn y" id="wAgain">↺ Play again</button>`;
    const wa = $('#wAgain'); if (wa) wa.onclick = wallIntro;
    $('#wFb').className = 'feedback ok'; $('#wFb').textContent = `Результат: ${n} / 16 слов. +${st} ⭐ ${n >= 12 ? 'Феноменальная память! 🧠' : ''} Красные — слова, которые ты пропустил(а).`;
  }

  /* ================= SPEAKING ================= */
  let spI = 0, spTimer = null;
  function renderSpeaking() {
    clearInterval(spTimer);
    const c = D.SPEAK_CARDS[spI % D.SPEAK_CARDS.length];
    $('#speakBox').innerHTML = `
      <div class="speak"><div class="portrait"><div class="big-em" style="font-size:120px">${c.em}</div></div>
        <div><h3 style="margin:0 0 6px;font-family:var(--head);color:var(--ink);font-size:28px">${c.deck} 🗣️</h3>
          <p style="margin:0 0 12px;font-weight:700;color:var(--muted)">Ответь на вопросы: 2–3 предложения на каждый. Используй полезные фразы.</p>
          <div class="plan">
            ${c.qs.map((q, i) => `<div><b>${i + 1}. ${q}</b><small>Give an example · use “because” · add your opinion</small></div>`).join('')}
          </div>
          <div class="phrases">${['I use it to …', 'I think …', 'In my opinion, …', 'For example, …', 'However, …', 'It helps me …', 'I’m hooked on …', 'It saves time'].map(f => `<span>${f}</span>`).join('')}</div>
          <div style="display:flex;align-items:center;gap:16px;margin-top:16px;flex-wrap:wrap">
            <div id="spT">${timerHtml(60, 60)}</div>
            <button class="btn g" id="spStart">▶ Start 60 sec</button>
            <button class="btn ghost" id="spModel">💡 Model answer</button>
            <button class="btn y" id="spDone">⭐ I did it!</button>
            <button class="btn pk" id="spNext">Next topic ▶</button>
          </div>
          <div class="model" id="spMod">${esc(c.model)} <button class="play" id="spSay" style="display:inline-grid;width:34px;height:34px;vertical-align:middle">▶</button></div>
        </div></div>`;
    $$('#speakBox .phrases span').forEach(s => s.onclick = () => speak(s.textContent.replace(/…/g, ''), 1));
    $('#spStart').onclick = () => {
      clearInterval(spTimer); let s = 60;
      spTimer = setInterval(() => { s--; $('#spT').innerHTML = timerHtml(s, 60); if (s <= 0) { clearInterval(spTimer); fanfare(); toast('Время вышло! ⏰ Молодец!'); } }, 1000);
    };
    $('#spModel').onclick = () => $('#spMod').classList.toggle('show');
    $('#spSay').onclick = e => speak(c.model, .9, e.currentTarget);
    $('#spDone').onclick = () => { addStars(1); good(); confetti(50); toast('Great speaking! +1 ⭐'); $('#spDone').disabled = true; };
    $('#spNext').onclick = () => { spI++; renderSpeaking(); };
  }

  /* ================= FINAL: GADGET SHOP ================= */
  let sI = -1, sScore = 0, sLog = [];
  function renderShop() {
    if (sI < 0) {
      $('#shopBox').innerHTML = `<div class="casting-hero"><img src="${IMG('smartphone')}" alt="Gadget Shop">
        <div><h3 style="font-family:var(--head);font-size:32px;color:var(--ink);margin:0">🛍️ Gadget Shop</h3>
        <p style="font-size:18px;font-weight:700">Добро пожаловать в магазин техники! Каждый покупатель описывает, что ему нужно. Прочитай (или послушай) и подбери правильный гаджет.</p>
        <p style="font-weight:800;color:var(--muted)">10 покупателей · за каждый верный выбор +1 ⭐</p>
        <button class="btn y" id="sGo">▶ Play</button></div></div>`;
      $('#sGo').onclick = () => { sI = 0; sScore = 0; sLog = []; renderShop(); };
      return;
    }
    if (sI >= D.SHOP_TASKS.length) {
      if (sScore >= 8) { confetti(160); fanfare(); markDone('shop'); }
      $('#shopBox').innerHTML = `<div class="result"><div class="big">🛍️</div><h3>All customers served! ${sScore} / ${D.SHOP_TASKS.length}</h3><p>${sScore === 10 ? 'Brilliant shop assistant! 🏆' : 'Хорошая работа!'}</p></div>
        <div class="cast-list">${sLog.map(l => `<div class="cast-item"><div class="big-em">${l.em}</div><b>${l.ok ? '✅' : '❌'} ${esc(l.pick)}</b><small>${esc(l.need.slice(0, 60))}…</small></div>`).join('')}</div>
        <div class="btn-row"><button class="btn y" id="sAgain">↺ Play again</button></div>`;
      $('#sAgain').onclick = () => { sI = 0; sScore = 0; sLog = []; renderShop(); };
      return;
    }
    const t = D.SHOP_TASKS[sI];
    const opts = shuffle(t.o.map(k => ({ k, v: D.VOCAB.find(x => strip(x.w) === strip(ALIAS[k] || k)) })));
    $('#shopBox').innerHTML = `
      <div class="q-progress"><span>Customer ${sI + 1} / ${D.SHOP_TASKS.length}</span><div class="bar"><i style="width:${sI / D.SHOP_TASKS.length * 100}%"></i></div><span>⭐ ${sScore}</span></div>
      <div class="role"><div class="r-title">🛒 “I need something…”</div><p>${t.need}</p><button class="btn sm y" id="sSay" style="margin-top:10px">🔊 Listen to the customer</button></div>
      <div class="photo-opts" id="sOpts">${opts.map(({ k, v }) => `<button class="photo-opt" data-o="${k}">${v && v.img ? `<img src="${IMG(v.img)}" alt="">` : `<div class="big-em">${v ? v.em : (EXTRA_EM[k] || '📦')}</div>`}<span class="lbl">${v ? strip(v.w) : k}</span></button>`).join('')}</div>
      <div class="feedback" id="sFb"></div>`;
    $('#sSay').onclick = e => speak(t.need, .9, e.currentTarget);
    $$('#sOpts .photo-opt').forEach(b => b.onclick = () => {
      if ($('#sOpts').classList.contains('locked')) return;
      $('#sOpts').classList.add('locked');
      const ok = b.dataset.o === t.a;
      sLog.push({ need: t.need, pick: b.querySelector('.lbl').textContent, ok, em: t.emoji });
      if (ok) { b.classList.add('ok'); sScore++; addStars(1); good(); $('#sFb').className = 'feedback ok'; $('#sFb').textContent = `Perfect choice! ${t.why} 🎉`; }
      else { b.classList.add('no'); $(`#sOpts [data-o="${t.a}"]`).classList.add('ok'); bad(); $('#sFb').className = 'feedback no'; $('#sFb').textContent = `Hmm… ${t.why}`; }
      setTimeout(() => { sI++; renderShop(); }, ok ? 1700 : 3400);
    });
  }

  /* ================= FINAL: JEOPARDY ================= */
  const TEAM_COLORS = ['#ec4899', '#06b6d4', '#f59e0b', '#22c55e'];
  let jTeams = [], jUsed = new Set(), jTurn = 0;
  function jNew(n = jTeams.length || 2) {
    jTeams = Array.from({ length: n }, (_, i) => ({ name: 'Team ' + (i + 1), pts: 0 })); jUsed = new Set(); jTurn = 0; renderJeo();
  }
  function renderTeams() {
    $('#teams').innerHTML = jTeams.map((t, i) => `<div class="team ${i === jTurn ? 'turn' : ''}" style="background:${TEAM_COLORS[i]}"><input value="${esc(t.name)}" data-i="${i}" aria-label="Team name"><div class="pts">${t.pts}</div></div>`).join('');
    $$('#teams input').forEach(inp => inp.oninput = () => { jTeams[+inp.dataset.i].name = inp.value; });
  }
  function renderJeo() {
    renderTeams();
    let html = D.JEO.map(c => `<div class="cat">${c.cat}</div>`).join('');
    for (let r = 0; r < 4; r++) html += D.JEO.map((c, ci) => `<button class="cell ${jUsed.has(ci + '-' + r) ? 'used' : ''}" data-c="${ci}" data-r="${r}">${(r + 1) * 100}</button>`).join('');
    $('#board').innerHTML = html;
    $$('#board .cell').forEach(b => b.onclick = () => openQ(+b.dataset.c, +b.dataset.r));
  }
  function openQ(ci, r) {
    const [q, a] = D.JEO[ci].qs[r], v = (r + 1) * 100;
    $('#modalBox').innerHTML = `<span class="mv">${D.JEO[ci].cat} · ${v}</span>
      <div class="mq">${q}</div>
      <div style="font-weight:800;color:var(--muted);margin-bottom:12px">Отвечает: <b style="color:${TEAM_COLORS[jTurn]}">${jTeams[jTurn].name}</b></div>
      <div class="ma" id="mA">${a}</div>
      <div class="btn-row"><button class="btn sm ghost" id="mSay">🔊</button><button class="btn y" id="mShow">👀 Show answer</button></div>
      <div class="btn-row" id="mAward" style="display:none">${jTeams.map((t, i) => `<button class="btn sm" style="background:${TEAM_COLORS[i]};color:#fff" data-t="${i}">+${v} ${esc(t.name)}</button>`).join('')}<button class="btn sm ghost" data-t="-1">Nobody</button></div>`;
    $('#modal').classList.add('show');
    $('#mSay').onclick = () => speak(q.replace(/…/g, 'blank').replace(/_+/g, 'blank'), .9);
    $('#mShow').onclick = () => { $('#mA').classList.add('show'); $('#mAward').style.display = ''; $('#mShow').style.display = 'none'; };
    $$('#mAward button').forEach(b => b.onclick = () => {
      const t = +b.dataset.t;
      if (t >= 0) { jTeams[t].pts += v; good(); confetti(50); } else bad();
      jUsed.add(ci + '-' + r); jTurn = (jTurn + 1) % jTeams.length;
      $('#modal').classList.remove('show'); renderJeo();
      if (jUsed.size === 20) {
        const max = Math.max(...jTeams.map(x => x.pts)), win = jTeams.filter(x => x.pts === max).map(x => x.name).join(' & ');
        markDone('jeopardy'); confetti(200); fanfare();
        $('#modalBox').innerHTML = `<div class="result"><div class="big">🏆</div><h3>${win} win${win.includes('&') ? '' : 's'}!</h3><p>${jTeams.map(x => `${esc(x.name)}: ${x.pts}`).join(' · ')}</p><button class="btn y" id="mClose">OK</button></div>`;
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
  renderProfiles(); renderKeywords(); renderTiles();
  renderVocab(); renderFc();
  renderMatch(); renderLab(); wallIntro();
  futureInit(); purposeInit();
  renderReading(); startListening(); renderSpeaking();
  renderShop(); jNew(2);
  onShow.practice = () => requestAnimationFrame(drawLines);

  const [hv, hs] = location.hash.slice(1).split('/');
  if (hv) go(hv, hs);
})();
