/* Spotlight 11 · Module 3 — Infinitive vs Gerund — trainer logic */
(() => {
'use strict';
const D = window.TRAINER_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ================= state ================= */
const KEY = 'sp11m3-inf-ger';
let store;
try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
store.stars = store.stars || 0;
store.done = store.done || {};
store.best = store.best || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
function renderStars() { $('#stars span').textContent = store.stars; }
function addStars(n = 1) {
  store.stars += n; save(); renderStars();
  const el = $('#stars'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
}
function markDone(k) { if (!store.done[k]) { store.done[k] = true; save(); renderTiles(); renderHeroStats(); } }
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
      g.gain.exponentialRampToValueAtTime(.16, t + i * dur + .02);
      g.gain.exponentialRampToValueAtTime(.0001, t + (i + 1) * dur);
      o.connect(g).connect(actx.destination); o.start(t + i * dur); o.stop(t + (i + 1) * dur + .03);
    });
  } catch (e) {}
}
const goodSnd = () => tone([660, 880, 1320], .09, 'triangle');
const badSnd = () => tone([240, 170], .16, 'sawtooth');
const fanfare = () => tone([523, 659, 784, 1046, 1318], .11, 'triangle');

/* ================= TTS: natural English voices + role-based dialogue ================= */
let ttsRate = 0.92;
let preferredVoiceURI = store.voiceURI || '';
let speechRun = 0;
function voiceScore(v) {
  const name = (v.name || '').toLowerCase();
  let score = /^en[-_]gb/i.test(v.lang) ? 40 : (/^en/i.test(v.lang) ? 20 : 0);
  if (/(natural|neural|online|premium)/i.test(name)) score += 100;
  if (/(female|woman|sonia|libby|serena|kate|samantha|jenny|aria|ava|zira)/i.test(name)) score += 35;
  if (/google.*english/i.test(name)) score += 15;
  return score;
}
function voiceKey(v) { return v.voiceURI || `${v.name || ''}|${v.lang || ''}`; }
function getEnglishVoices() {
  if (!window.speechSynthesis) return [];
  const voices = speechSynthesis.getVoices().filter(v => /^en(?:[-_]|$)/i.test(v.lang));
  return [...new Map(voices.map(v => [voiceKey(v), v])).values()];
}
function pickVoice() {
  const voices = getEnglishVoices();
  return voices.find(v => v.voiceURI === preferredVoiceURI) || [...voices].sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
}
function loadVoiceOptions() {
  const select = $('#voiceSelect');
  if (!select) return;
  if (!window.speechSynthesis) {
    select.innerHTML = '<option>Browser speech unavailable</option>';
    select.disabled = true;
    return;
  }
  const voices = getEnglishVoices().sort((a, b) => voiceScore(b) - voiceScore(a));
  if (!voices.length) {
    select.innerHTML = '<option value="">Loading English voices…</option>';
    select.disabled = true;
    return;
  }
  const chosen = voices.find(v => v.voiceURI === preferredVoiceURI) || voices[0];
  preferredVoiceURI = chosen.voiceURI;
  select.innerHTML = voices.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name)} · ${esc(v.lang)}${v.voiceURI === chosen.voiceURI ? ' · recommended' : ''}</option>`).join('');
  select.value = preferredVoiceURI;
  select.disabled = false;
  if (store.voiceURI !== preferredVoiceURI) { store.voiceURI = preferredVoiceURI; save(); }
}
if (window.speechSynthesis) {
  speechSynthesis.onvoiceschanged = loadVoiceOptions;
  loadVoiceOptions();
  setTimeout(loadVoiceOptions, 300);
}
function voiceGender(v) {
  const name = (v.name || '').toLowerCase();
  if (/(female|woman|girl|sonia|libby|serena|kate|samantha|jenny|aria|ava|zira)/i.test(name)) return 'feminine';
  if (/(male|man|boy|david|george|daniel|ryan|mark|james|tom|liam)/i.test(name)) return 'masculine';
  return '';
}
function roleGender(role) {
  return /\b(anna|woman|female|girl|mother|mum)\b/i.test(role) ? 'feminine' : '';
}
function dialogueVoiceMap(turns) {
  const roles = [...new Set(turns.map(t => t.speaker))];
  const voices = getEnglishVoices().sort((a, b) => voiceScore(b) - voiceScore(a));
  const used = new Set(), map = new Map();
  function assign(role) {
    let pool = voices.filter(v => !used.has(voiceKey(v)));
    const gender = roleGender(role);
    if (gender) {
      const matched = pool.filter(v => voiceGender(v) === gender);
      if (matched.length) pool = matched;
    }
    const chosen = pool.find(v => v.voiceURI === preferredVoiceURI) || pool[0] || voices.find(v => v.voiceURI === preferredVoiceURI) || voices[0] || null;
    if (chosen) used.add(voiceKey(chosen));
    map.set(role, chosen);
  }
  roles.filter(role => roleGender(role)).forEach(assign);
  roles.filter(role => !roleGender(role)).forEach(assign);
  return map;
}
function dialogueTurns(text) {
  const matches = [...String(text).matchAll(/([A-Z][A-Za-z'’-]*):\s*/g)];
  if (matches.length < 2) return null;
  const turns = matches.map((match, i) => ({
    speaker: match[1],
    text: String(text).slice(match.index + match[0].length, i + 1 < matches.length ? matches[i + 1].index : String(text).length).trim()
  })).filter(turn => turn.text);
  return turns.length > 1 ? turns : null;
}
function stopSpeak() {
  speechRun++;
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function speak(text, rate) {
  if (!soundOn) { toast('Включи звук кнопкой 🔊'); return; }
  if (!window.speechSynthesis) { toast('Озвучка не поддерживается в этом браузере'); return; }
  stopSpeak();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) { u.voice = v; u.lang = v.lang; }
  else u.lang = 'en-GB';
  u.rate = rate || ttsRate;
  u.pitch = 1;
  speechSynthesis.speak(u);
}
function speakDialogue(turns) {
  if (!soundOn) { toast('Включи звук кнопкой 🔊'); return; }
  if (!window.speechSynthesis) { toast('Озвучка не поддерживается в этом браузере'); return; }
  stopSpeak();
  const run = speechRun;
  const voices = dialogueVoiceMap(turns);
  let index = 0;
  const nextTurn = () => {
    if (run !== speechRun || index >= turns.length) return;
    const turn = turns[index++];
    const u = new SpeechSynthesisUtterance(turn.text);
    const v = voices.get(turn.speaker) || pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; }
    else u.lang = 'en-GB';
    u.rate = ttsRate;
    u.pitch = 1;
    const continueAfterTurn = () => { if (run === speechRun) setTimeout(nextTurn, 420); };
    u.onend = continueAfterTurn;
    u.onerror = continueAfterTurn;
    speechSynthesis.speak(u);
  };
  nextTurn();
}
$('#voiceSelect').addEventListener('change', e => {
  preferredVoiceURI = e.target.value;
  store.voiceURI = preferredVoiceURI;
  save();
  speak('Hello! I enjoy learning English and I want to keep learning.', 0.9);
});
$('#voiceTestBtn').addEventListener('click', () => speak('Hello! I enjoy learning English and I want to keep learning.', 0.9));

/* ================= navigation ================= */
function showView(name) {
  stopSpeak();
  $$('.view').forEach(v => v.classList.remove('active'));
  const el = $('#v-' + name); if (el) el.classList.add('active');
  $$('#mainNav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$('#mainNav').addEventListener('click', e => {
  const b = e.target.closest('button[data-view]'); if (!b) return;
  showView(b.dataset.view);
});
document.addEventListener('click', e => {
  const g = e.target.closest('[data-goto]'); if (!g) return;
  showView(g.dataset.goto);
});
$$('.subtabs').forEach(group => {
  group.addEventListener('click', e => {
    const b = e.target.closest('button[data-sub]'); if (!b) return;
    const scope = group.closest('.view');
    $$('.subtabs button', scope).forEach(x => x.classList.toggle('active', x === b));
    $$('.sub', scope).forEach(s => s.classList.toggle('active', s.dataset.sub === b.dataset.sub));
  });
});
$('#soundBtn').addEventListener('click', () => {
  soundOn = !soundOn; store.sound = soundOn; save();
  $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
  if (!soundOn) stopSpeak();
  toast(soundOn ? 'Звук включён' : 'Звук выключен');
});
$('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
$('#resetProgress').addEventListener('click', () => {
  store.stars = 0; store.done = {}; store.best = {}; save();
  renderStars(); renderTiles(); renderHeroStats();
  toast('Прогресс сброшен');
});

/* ================= tiles & hero stats ================= */
const TILES = [
  { view: 'learn', cls: 't-learn', icon: '📖', title: 'LEARN', sub: 'Charts · verbs · meaning', badge: 'theory' },
  { view: 'which', cls: 't-which', icon: '🎯', title: 'WHICH ONE', sub: 'to find or finding?', badge: D.whichOne.length + ' q' },
  { view: 'listening', cls: 't-listen', icon: '🎧', title: 'LISTENING', sub: '3 tracks + Listen & Choose', badge: '26 tasks' },
  { view: 'cloze', cls: 't-cloze', icon: '📝', title: 'Open Cloze Reading', sub: 'Bernardo · Rights · Pip', badge: '3 texts' },
  { view: 'speaking', cls: 't-speak', icon: '🗣️', title: 'OPEN QUESTIONS', sub: 'Speak aloud', badge: D.openQuestions.length + ' q' },
  { view: 'correct', cls: 't-correct', icon: '✅', title: 'Correct or Wrong', sub: 'Find & fix mistakes', badge: D.correctWrong.length + ' q' },
  { view: 'test', cls: 't-test', icon: '📋', title: 'TEST', sub: 'Final quiz', badge: D.test.length + ' q' },
  { view: 'battle', cls: 't-battle', icon: '⚔️', title: 'BATTLE ROUND', sub: 'Spotlight 11 · Module 3', badge: D.battle.length + ' q' }
];
function renderTiles() {
  $('#tiles').innerHTML = TILES.map(t =>
    `<button class="tile ${t.cls}" data-goto="${t.view}"><span class="tile-badge">${esc(t.badge)}</span><span class="tile-icon">${t.icon}</span><span class="tile-title">${esc(t.title)}</span><span class="tile-sub">${esc(t.sub)}${store.done[t.view] ? ' · ✓ done' : ''}</span></button>`
  ).join('');
}
function renderHeroStats() {
  const doneCount = Object.keys(store.done).length;
  $('#heroStats').innerHTML =
    `<span class="hstat">⭐ ${store.stars} stars</span>` +
    `<span class="hstat">🏁 ${doneCount} rounds done</span>` +
    `<span class="hstat">🎯 Which One: ${D.whichOne.length} questions</span>` +
    `<span class="hstat">🎧 Listening: 26 tasks</span>` +
    `<span class="hstat">⚔️ Battle: ${D.battle.length} questions</span>`;
}

/* ================= LEARN ================= */
function renderLearn() {
  $('#infVerbs').innerHTML = D.infinitiveVerbs.map(v => `<button class="verb-chip" data-say="${esc(v)}">${esc(v)}</button>`).join('');
  $('#gerVerbs').innerHTML = D.gerundVerbs.map(v => `<button class="verb-chip" data-say="${esc(v)}">${esc(v)}</button>`).join('');
  $('#meaningTable').innerHTML =
    `<div class="meaning-head"><div>Verbs that change meaning</div><div>INFINITIVE</div><div>GERUND</div></div>` +
    D.meaningChange.map(m =>
      `<div class="meaning-row"><div class="meaning-verb">${esc(m.verb)}</div>` +
      `<div class="meaning-cell"><b>${esc(m.inf.label)}</b><i>${esc(m.inf.ex)}</i></div>` +
      `<div class="meaning-cell"><b>${esc(m.ger.label)}</b><i>${esc(m.ger.ex)}</i></div></div>`
    ).join('');
  $('#similarVerbs').innerHTML = D.similarVerbs.map(v => `<button class="similar-chip" data-say="${esc(v)}">${esc(v)}</button>`).join('');
  $('#vocabGrid').innerHTML = D.vocab.map(v =>
    `<button class="vocab-card" data-say="${esc(v.w)}"><span class="vw">${esc(v.w)}</span><span class="vru">${esc(v.ru)}</span><span class="vex">${esc(v.ex)}</span></button>`
  ).join('');
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-say]'); if (!s) return;
  speak(s.dataset.say, 0.85);
});

/* ================= WHICH ONE (24) ================= */
let which = { order: [], idx: 0, score: 0, locked: false };
function startWhich() {
  which = { order: shuffle(D.whichOne), idx: 0, score: 0, locked: false };
  renderWhich();
}
function renderWhich() {
  const total = which.order.length;
  $('#whichBar').style.width = (which.idx / total * 100) + '%';
  $('#whichCount').textContent = which.idx + ' / ' + total;
  $('#whichScore').textContent = which.score;
  const box = $('#whichBox');
  if (which.idx >= total) {
    const pct = Math.round(which.score / total * 100);
    box.innerHTML = `<div class="test-result"><span style="font-size:64px">🏆</span><div class="big-score">${which.score} / ${total}</div><div class="grade">${pct >= 90 ? 'Excellent! ⭐⭐⭐' : pct >= 70 ? 'Great job! ⭐⭐' : pct >= 50 ? 'Good — keep practising ⭐' : 'Try again — review the charts!'}</div><p class="muted">Ты набрал ${pct}% в раунде Which One (${total} вопросов).</p><div class="btn-row" style="justify-content:center"><button class="btn pk" id="whichAgain">↺ Play again</button><button class="btn g" data-goto="listening">🎧 Go to Listening</button></div></div>`;
    if (pct >= 60) { addStars(3); markDone('which'); fanfare(); }
    $('#whichAgain').addEventListener('click', startWhich);
    return;
  }
  const q = which.order[which.idx];
  const sentence = esc(q.s).replace('______', `<span class="which-blank">______</span>`);
  const visual = q.img ? `<img class="which-image" src="${esc(q.img)}" alt="${esc(q.alt || q.hint)}">` : `<span class="which-emoji">${esc(q.hint)}</span>`;
  box.innerHTML = `<div class="which-wrap">${visual}<div class="which-sentence">${sentence}</div><div class="which-opts"><button class="which-btn" data-pick="0">${esc(q.a)}</button><button class="which-btn" data-pick="1">${esc(q.b)}</button></div><div id="whichFb"></div></div>`;
  $$('.which-btn', box).forEach(btn => btn.addEventListener('click', () => {
    if (which.locked) return;
    which.locked = true;
    const pick = +btn.dataset.pick;
    const ok = pick === q.c;
    btn.classList.add(ok ? 'good' : 'bad');
    if (!ok) $$('.which-btn', box)[q.c].classList.add('good');
    $$('.which-btn', box).forEach(b => b.disabled = true);
    if (ok) { which.score++; goodSnd(); } else badSnd();
    $('#whichScore').textContent = which.score;
    $('#whichFb').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${ok ? '✅ Correct!' : '❌ Not quite.'}<span class="fb-why">${esc(q.why)} Answer: <b>${esc(q.c === 0 ? q.a : q.b)}</b></span></div><div class="btn-row" style="justify-content:center"><button class="btn pk" id="whichNext">${which.idx + 1 < total ? 'Next ▶' : 'Finish 🏁'}</button></div>`;
    $('#whichNext').addEventListener('click', () => { which.idx++; which.locked = false; renderWhich(); });
  }));
}

/* ================= LISTENING tracks (18) ================= */
let listenState = { trackIdx: 0, answers: {}, done: {} };
function renderTrackTabs() {
  $('#trackTabs').innerHTML = D.listening.map((t, i) =>
    `<button class="track-tab ${i === listenState.trackIdx ? 'active' : ''}" data-track="${i}">${t.emoji} ${esc(t.title)}${listenState.done[t.id] ? ' ✓' : ''}</button>`
  ).join('');
  $$('#trackTabs .track-tab').forEach(b => b.addEventListener('click', () => {
    listenState.trackIdx = +b.dataset.track;
    listenState.answers = {};
    renderTrackTabs(); renderListening();
  }));
}
function transcriptMarkup(text, turns) {
  if (!turns) return esc(text);
  const roles = [...new Set(turns.map(turn => turn.speaker))];
  return `<div class="dialogue-note">🎭 Диалог разбит по репликам; разные английские голоса назначаются ролям автоматически, если они доступны в браузере.</div>` +
    `<div class="dialogue-lines">${turns.map(turn => {
      const roleIndex = roles.indexOf(turn.speaker);
      return `<div class="dialogue-turn role-${roleIndex % 2}"><span class="speaker-label">${esc(turn.speaker)}</span><span class="speaker-line">${esc(turn.text)}</span></div>`;
    }).join('')}</div>`;
}
function renderListening() {
  const t = D.listening[listenState.trackIdx];
  const turns = dialogueTurns(t.transcript);
  const box = $('#listenBox');
  const answered = Object.keys(listenState.answers).length;
  box.innerHTML =
    `<div class="listen-player"><h3>${t.emoji} ${esc(t.title)}</h3><div class="lp-level">${esc(t.level)} · ${t.questions.length} questions · Answered: ${answered}/${t.questions.length}</div>` +
    `<div class="listen-controls"><button class="play-btn" id="lpPlay">▶ ${turns ? 'Play dialogue' : 'Play'}</button><button class="play-btn" id="lpStop" style="background:#fff">⏹ Stop</button>` +
    `<button class="speed-btn ${ttsRate === 0.75 ? 'active' : ''}" data-speed="0.75">0.75×</button>` +
    `<button class="speed-btn ${ttsRate === 0.92 ? 'active' : ''}" data-speed="0.92">0.92×</button>` +
    `<button class="speed-btn ${ttsRate === 1.05 ? 'active' : ''}" data-speed="1.05">1.05×</button>` +
    `<button class="speed-btn" id="lpText">📄 Transcript</button></div>` +
    `<div class="listen-transcript" id="lpTranscript">${transcriptMarkup(t.transcript, turns)}</div></div>` +
    t.questions.map((q, qi) => {
      const ans = listenState.answers[qi];
      return `<div class="listen-q"><h4>${qi + 1}. ${esc(q.q)}</h4><div class="listen-opts">` +
        q.opts.map((o, oi) => {
          let cls = 'listen-opt';
          if (ans !== undefined) { if (oi === q.c) cls += ' good'; else if (oi === ans) cls += ' bad'; }
          return `<button class="${cls}" data-q="${qi}" data-o="${oi}" ${ans !== undefined ? 'disabled' : ''}>${String.fromCharCode(65 + oi)}. ${esc(o)}</button>`;
        }).join('') + `</div><div class="listen-why ${ans !== undefined ? 'show' : ''}">${ans !== undefined ? esc(q.why) : ''}</div></div>`;
    }).join('') +
    `<div id="listenFinish"></div>`;
  $('#lpPlay').addEventListener('click', () => turns ? speakDialogue(turns) : speak(t.transcript));
  $('#lpStop').addEventListener('click', stopSpeak);
  $('#lpText').addEventListener('click', () => $('#lpTranscript').classList.toggle('show'));
  $$('.speed-btn[data-speed]', box).forEach(b => b.addEventListener('click', () => { ttsRate = +b.dataset.speed; renderListening(); }));
  $$('.listen-opt', box).forEach(b => b.addEventListener('click', () => {
    const qi = +b.dataset.q, oi = +b.dataset.o;
    if (listenState.answers[qi] !== undefined) return;
    listenState.answers[qi] = oi;
    if (oi === t.questions[qi].c) goodSnd(); else badSnd();
    renderListening();
    checkListenFinish(t);
  }));
  checkListenFinish(t, true);
}
function checkListenFinish(t, silent) {
  if (Object.keys(listenState.answers).length < t.questions.length) return;
  const score = t.questions.filter((q, i) => listenState.answers[i] === q.c).length;
  const el = $('#listenFinish');
  if (el && !el.dataset.done) {
    el.dataset.done = '1';
    el.innerHTML = `<div class="feedback ${score >= 4 ? 'good' : 'bad'}">🎧 Track finished: ${score} / ${t.questions.length} correct.${score >= 4 ? ' Great listening!' : ' Listen again and try once more.'}</div>`;
    if (score >= 4 && !listenState.done[t.id]) { listenState.done[t.id] = true; addStars(2); markDone('listening'); fanfare(); renderTrackTabs(); }
    if (!silent) toast(`Listening: ${score}/${t.questions.length}`);
  }
}

/* ================= LISTEN & CHOOSE (8) ================= */
let lc = { order: [], idx: 0, score: 0, locked: false };
function startLC() { lc = { order: shuffle(D.listenChoose), idx: 0, score: 0, locked: false }; renderLC(); }
function renderLC() {
  const total = lc.order.length;
  $('#lcBar').style.width = (lc.idx / total * 100) + '%';
  $('#lcCount').textContent = lc.idx + ' / ' + total;
  $('#lcScore').textContent = lc.score;
  const box = $('#lcBox');
  if (lc.idx >= total) {
    box.innerHTML = `<div class="test-result"><span style="font-size:64px">👂</span><div class="big-score">${lc.score} / ${total}</div><div class="grade">${lc.score >= 6 ? 'Super ears! ⭐⭐⭐' : lc.score >= 4 ? 'Good listening! ⭐⭐' : 'Listen again — press ▶ and try!'}</div><div class="btn-row" style="justify-content:center"><button class="btn pk" id="lcAgain">↺ Play again</button></div></div>`;
    if (lc.score >= 5) { addStars(2); markDone('listening'); fanfare(); }
    $('#lcAgain').addEventListener('click', startLC);
    return;
  }
  const q = lc.order[lc.idx];
  box.innerHTML = `<div class="which-wrap"><span class="which-emoji">🎧</span><div class="which-sentence">Listen and choose the form you hear:</div><div class="btn-row" style="justify-content:center;margin-bottom:16px"><button class="play-btn" id="lcPlay">▶ Play sentence</button></div><div class="which-opts"><button class="which-btn" data-pick="0">${esc(q.a)}</button><button class="which-btn" data-pick="1">${esc(q.b)}</button></div><div id="lcFb"></div></div>`;
  $('#lcPlay').addEventListener('click', () => speak(q.audio));
  $$('.which-btn', box).forEach(btn => btn.addEventListener('click', () => {
    if (lc.locked) return;
    lc.locked = true;
    const pick = +btn.dataset.pick, ok = pick === q.c;
    btn.classList.add(ok ? 'good' : 'bad');
    if (!ok) $$('.which-btn', box)[q.c].classList.add('good');
    $$('.which-btn', box).forEach(b => b.disabled = true);
    if (ok) { lc.score++; goodSnd(); } else badSnd();
    $('#lcScore').textContent = lc.score;
    $('#lcFb').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${ok ? '✅ Correct!' : '❌ Not quite.'}<span class="fb-why">“${esc(q.audio)}” — ${esc(q.why)}</span></div><div class="btn-row" style="justify-content:center"><button class="btn pk" id="lcNext">${lc.idx + 1 < total ? 'Next ▶' : 'Finish 🏁'}</button></div>`;
    $('#lcNext').addEventListener('click', () => { lc.idx++; lc.locked = false; renderLC(); });
  }));
}

/* ================= CLOZE (3 texts) ================= */
let clozeState = { idx: 0, picks: {}, open: null, finished: {} };
function renderClozeTabs() {
  $('#clozeTabs').innerHTML = D.cloze.map((t, i) =>
    `<button class="story-tab ${i === clozeState.idx ? 'active' : ''}" data-cloze="${i}">${esc(t.title)}${clozeState.finished[t.id] ? ' ✓' : ''}</button>`
  ).join('');
  $$('#clozeTabs .story-tab').forEach(b => b.addEventListener('click', () => {
    clozeState.idx = +b.dataset.cloze; clozeState.picks = {}; clozeState.open = null;
    renderClozeTabs(); renderCloze();
  }));
}
function renderCloze() {
  const t = D.cloze[clozeState.idx];
  const blanks = t.parts.filter(p => p.v);
  const picked = Object.keys(clozeState.picks).length;
  const box = $('#clozeBox');
  let bi = -1;
  const html = t.parts.map(p => {
    if (p.t) return esc(p.t);
    bi++;
    const pick = clozeState.picks[bi];
    const isOpen = clozeState.open === bi;
    let btnCls = 'cloze-box-btn';
    let label = p.v;
    if (pick !== undefined) { btnCls += pick === p.c ? ' good' : ' bad'; label = pick === 0 ? p.a : p.b; }
    return `<span class="cloze-blank"><button class="${btnCls}" data-blank="${bi}">${esc(label)}</button>` +
      `<span class="cloze-opts ${isOpen && pick === undefined ? 'show' : ''}"><button class="cloze-opt" data-blank="${bi}" data-pick="0">${esc(p.a)}</button><button class="cloze-opt" data-blank="${bi}" data-pick="1">${esc(p.b)}</button></span></span>`;
  }).join('');
  const score = blanks.filter((p, i) => clozeState.picks[i] === p.c).length;
  box.innerHTML = `<div class="panel-head"><div class="pill"><span class="ico">📝</span>${esc(t.title)}</div><span class="hint">${esc(t.level)} · ${esc(t.intro)} · Filled: ${picked}/${blanks.length}</span><span class="spacer"></span><button class="btn sm ghost" id="clozeReset">↺ Reset</button></div><div class="cloze-text">${html}</div><div id="clozeFinish"></div>`;
  $$('.cloze-box-btn', box).forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.blank;
    if (clozeState.picks[i] !== undefined) return;
    clozeState.open = clozeState.open === i ? null : i;
    renderCloze();
  }));
  $$('.cloze-opt', box).forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.blank, pick = +b.dataset.pick;
    clozeState.picks[i] = pick; clozeState.open = null;
    if (pick === blanks[i].c) goodSnd(); else badSnd();
    renderCloze();
  }));
  $('#clozeReset').addEventListener('click', () => { clozeState.picks = {}; clozeState.open = null; renderCloze(); });
  if (picked === blanks.length) {
    const pct = Math.round(score / blanks.length * 100);
    $('#clozeFinish').innerHTML = `<div class="feedback ${pct >= 70 ? 'good' : 'bad'}" style="margin-top:16px">📝 Text finished: ${score} / ${blanks.length} correct (${pct}%).${pct >= 70 ? ' Excellent reading!' : ' Check the charts and try again.'}</div>`;
    if (pct >= 70 && !clozeState.finished[t.id]) { clozeState.finished[t.id] = true; addStars(3); markDone('cloze'); fanfare(); renderClozeTabs(); }
  }
}

/* ================= OPEN QUESTIONS (12) ================= */
let openTimers = {};
function renderOpen() {
  $('#openList').innerHTML = D.openQuestions.map((o, i) =>
    `<div class="open-card"><span class="oq-num">${i + 1}</span><h3>${esc(o.q)}</h3>` +
    `<div class="open-actions"><button class="btn sm y" data-open-say="${i}">🔊 Hear model</button><button class="btn sm g" data-open-timer="${i}">⏱ 30 sec</button><span class="timer-chip" id="ot-${i}">30</span><button class="btn sm ghost" data-open-show="${i}" style="background:#fff">💡 Show model answer</button></div>` +
    `<div class="open-model" id="om-${i}"><b>Model:</b> ${esc(o.model)}<div class="open-tip">💡 ${esc(o.tip)}</div></div></div>`
  ).join('');
  $$('[data-open-say]').forEach(b => b.addEventListener('click', () => speak(D.openQuestions[+b.dataset.openSay].model)));
  $$('[data-open-show]').forEach(b => b.addEventListener('click', () => {
    $('#om-' + b.dataset.openShow).classList.toggle('show');
    addStars(1);
  }));
  $$('[data-open-timer]').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.openTimer;
    clearInterval(openTimers[i]);
    let left = 30;
    const chip = $('#ot-' + i); chip.textContent = left;
    openTimers[i] = setInterval(() => {
      left--; chip.textContent = left;
      if (left <= 0) { clearInterval(openTimers[i]); chip.textContent = '⏰'; tone([880], .15, 'triangle'); }
    }, 1000);
  }));
}

/* ================= CORRECT OR WRONG (16) ================= */
let cw = { idx: 0, score: 0, revealed: false };
function renderCW() {
  const total = D.correctWrong.length;
  $('#cwBar').style.width = (cw.idx / total * 100) + '%';
  $('#cwCount').textContent = cw.idx + ' / ' + total;
  $('#cwScore').textContent = cw.score;
  const box = $('#cwBox');
  if (cw.idx >= total) {
    box.innerHTML = `<div class="test-result"><span style="font-size:64px">✅</span><div class="big-score">${cw.score} / ${total}</div><div class="grade">${cw.score >= 13 ? 'Grammar master! ⭐⭐⭐' : cw.score >= 9 ? 'Great! ⭐⭐' : 'Review the charts and retry!'}</div><div class="btn-row" style="justify-content:center"><button class="btn pk" id="cwAgain">↺ Play again</button></div></div>`;
    if (cw.score >= 9) { addStars(3); markDone('correct'); fanfare(); }
    $('#cwAgain').addEventListener('click', () => { cw = { idx: 0, score: 0, revealed: false }; renderCW(); });
    return;
  }
  const item = D.correctWrong[cw.idx];
  box.innerHTML = `<p class="muted" style="margin-top:0">Find and fix the mistakes in the sentence, if there are any. Think first — then REVEAL ANSWER.</p><div class="cw-sentence">${esc(item.s)}</div><div class="cw-answer" id="cwAns"><b>${item.ok ? '✅ Correct — no mistake!' : '✏️ Fixed:'}</b> ${esc(item.fix)}<span class="cw-why">${esc(item.why)}</span></div><div id="cwActions"><button class="reveal-btn" id="cwReveal">REVEAL ANSWER</button></div>`;
  $('#cwReveal').addEventListener('click', () => {
    $('#cwAns').classList.add('show');
    $('#cwActions').innerHTML = `<div class="btn-row" style="justify-content:center"><button class="btn g" id="cwGot">✓ I found it</button><button class="btn ghost" id="cwMissed">✗ I missed it</button></div>`;
    $('#cwGot').addEventListener('click', () => { cw.score++; goodSnd(); cw.idx++; renderCW(); });
    $('#cwMissed').addEventListener('click', () => { badSnd(); cw.idx++; renderCW(); });
  });
}

/* ================= TEST (20) ================= */
let test = { order: [], idx: 0, score: 0, locked: false, answers: [] };
function renderTestStart() {
  $('#testBox').innerHTML = `<div class="test-start"><h3>Infinitive vs. Gerund<br>TEST</h3><p>20 questions · grammar + Module 3 vocabulary<br>Click the “Start Quiz” button to proceed</p><button class="btn b" id="testStartBtn" style="font-size:22px;padding:14px 34px">START QUIZ ›</button></div>`;
  $('#testStartBtn').addEventListener('click', () => {
    test = { order: shuffle(D.test), idx: 0, score: 0, locked: false, answers: [] };
    renderTestQ();
  });
}
function renderTestQ() {
  const total = test.order.length;
  if (test.idx >= total) { renderTestResult(); return; }
  const q = test.order[test.idx];
  $('#testBox').innerHTML = `<div class="round-head"><div class="progress-wrap"><div class="progress-bar"><i style="width:${test.idx / total * 100}%"></i></div><span>${test.idx + 1} / ${total}</span></div><div class="score-chip">Score: <b>${test.score}</b></div></div><div class="test-q"><h3>${test.idx + 1}. ${esc(q.q)}</h3><div class="test-opts">${q.opts.map((o, i) => `<button class="test-opt" data-o="${i}">${esc(o)}</button>`).join('')}</div><div id="testFb"></div></div>`;
  $$('.test-opt').forEach(b => b.addEventListener('click', () => {
    if (test.locked) return;
    test.locked = true;
    const pick = +b.dataset.o, ok = pick === q.c;
    test.answers.push({ q, pick, ok });
    b.classList.add(ok ? 'good' : 'bad');
    if (!ok) $$('.test-opt')[q.c].classList.add('good');
    $$('.test-opt').forEach(x => x.disabled = true);
    if (ok) { test.score++; goodSnd(); } else badSnd();
    $('#testFb').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${ok ? '✅ Correct!' : '❌ Wrong.'}<span class="fb-why">${esc(q.why)}</span></div><div class="btn-row"><button class="btn pk" id="testNext">${test.idx + 1 < total ? 'Next ▶' : 'See result 🏁'}</button></div>`;
    $('#testNext').addEventListener('click', () => { test.idx++; test.locked = false; renderTestQ(); });
  }));
}
function renderTestResult() {
  const total = test.order.length;
  const pct = Math.round(test.score / total * 100);
  const grade = pct >= 90 ? '5 — Excellent!' : pct >= 75 ? '4 — Great!' : pct >= 55 ? '3 — Good' : '2 — Keep practising';
  $('#testBox').innerHTML = `<div class="test-result"><span style="font-size:64px">📋</span><div class="big-score">${test.score} / ${total}</div><div class="grade">${grade} (${pct}%)</div><div class="btn-row" style="justify-content:center"><button class="btn pk" id="testAgain">↺ Try again</button><button class="btn g" data-goto="battle">⚔️ Battle Round</button></div><div class="test-review">${test.answers.map((a, i) => `<div class="review-item ${a.ok ? 'good' : 'bad'}"><b>${i + 1}.</b> ${esc(a.q.q)}<br>Your answer: <b>${esc(a.q.opts[a.pick])}</b>${a.ok ? '' : ` · Correct: <b>${esc(a.q.opts[a.q.c])}</b>`}<br><small>${esc(a.q.why)}</small></div>`).join('')}</div></div>`;
  if (pct >= 55) { addStars(4); markDone('test'); fanfare(); }
  $('#testAgain').addEventListener('click', renderTestStart);
}

/* ================= BATTLE ROUND (24) ================= */
let battle = null;
function renderBattleSetup() {
  $('#battleBox').innerHTML = `<div class="battle-setup"><span style="font-size:56px">⚔️</span><h3>Battle Round — Spotlight 11 · Module 3</h3><p class="muted">24 questions · Grammar + Vocabulary (Responsibility) + Listening + Reading.<br>12 questions per team · 15 seconds per question · streak bonus +50 · 50/50 lifeline once per team.</p><div class="battle-names"><label>🔴 Team A (pink)<input id="btNameA" maxlength="16" value="Team A"></label><label>🔵 Team B (teal)<input id="btNameB" maxlength="16" value="Team B"></label></div><div class="battle-mode"><button class="mode-btn active" data-mode="2p">👥 2 players · one device</button><button class="mode-btn" data-mode="cpu">🤖 Solo vs Computer</button></div><div class="btn-row" style="justify-content:center"><button class="btn pk" id="btStart" style="font-size:22px;padding:14px 34px">⚔️ START BATTLE</button></div></div>`;
  let mode = '2p';
  $$('.mode-btn').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; $$('.mode-btn').forEach(x => x.classList.toggle('active', x === b)); }));
  $('#btStart').addEventListener('click', () => {
    const a = ($('#btNameA').value || 'Team A').trim() || 'Team A';
    const bName = mode === 'cpu' ? 'Computer 🤖' : ($('#btNameB').value || 'Team B').trim() || 'Team B';
    battle = { order: shuffle(D.battle), idx: 0, turn: 0, scores: [0, 0], streaks: [0, 0], names: [a, bName], mode, locked: false, timer: null, timeLeft: 15, lifelines: [true, true], cpuTimer: null };
    renderBattleQ();
  });
}
function battleScoreboard() {
  return `<div class="battle-scoreboard"><div class="battle-team a ${battle.turn === 0 ? 'turn' : ''}"><span class="bt-name">🔴 ${esc(battle.names[0])}</span><span class="bt-score">${battle.scores[0]}</span><span class="bt-streak">${battle.streaks[0] >= 2 ? '🔥 streak ×' + battle.streaks[0] : ''}</span></div><div class="battle-vs">VS<br><small style="font-size:14px">Q ${Math.min(battle.idx + 1, battle.order.length)} / ${battle.order.length}</small></div><div class="battle-team b ${battle.turn === 1 ? 'turn' : ''}"><span class="bt-name">🔵 ${esc(battle.names[1])}</span><span class="bt-score">${battle.scores[1]}</span><span class="bt-streak">${battle.streaks[1] >= 2 ? '🔥 streak ×' + battle.streaks[1] : ''}</span></div></div>`;
}
function renderBattleQ() {
  clearInterval(battle.timer); clearTimeout(battle.cpuTimer);
  if (battle.idx >= battle.order.length) { renderBattleResult(); return; }
  const q = battle.order[battle.idx];
  battle.locked = false; battle.timeLeft = 15;
  const isCpuTurn = battle.mode === 'cpu' && battle.turn === 1;
  $('#battleBox').innerHTML = battleScoreboard() +
    `<div class="battle-timer"><i id="btTimerBar"></i></div>` +
    `<span class="battle-cat">${esc(q.cat)} · ${battle.turn === 0 ? '🔴 ' + esc(battle.names[0]) : '🔵 ' + esc(battle.names[1])} to answer</span>` +
    `<div class="test-q"><h3>${esc(q.q)}</h3>` +
    (q.audio ? `<div class="btn-row"><button class="play-btn" id="btAudio">▶ Listen</button></div>` : '') +
    `<div class="battle-opts">${q.opts.map((o, i) => `<button class="battle-opt" data-o="${i}">${esc(o)}</button>`).join('')}</div><div id="btFb"></div>` +
    `<div class="lifeline-row"><button class="btn sm y" id="btFifty" ${battle.lifelines[battle.turn] ? '' : 'disabled'}>🎲 50/50 ${battle.lifelines[battle.turn] ? '' : '(used)'}</button></div></div>`;
  if (q.audio) {
    $('#btAudio').addEventListener('click', () => speak(q.audio));
    setTimeout(() => speak(q.audio), 300);
  }
  const fifty = $('#btFifty');
  if (fifty) fifty.addEventListener('click', () => {
    if (!battle.lifelines[battle.turn] || battle.locked) return;
    battle.lifelines[battle.turn] = false;
    const wrongs = q.opts.map((_, i) => i).filter(i => i !== q.c);
    const hide = shuffle(wrongs).slice(0, 2);
    hide.forEach(i => { const el = $(`.battle-opt[data-o="${i}"]`); if (el) el.style.display = 'none'; });
    fifty.disabled = true;
  });
  $$('.battle-opt').forEach(b => b.addEventListener('click', () => battleAnswer(+b.dataset.o)));
  battle.timer = setInterval(() => {
    battle.timeLeft -= 0.2;
    const bar = $('#btTimerBar'); if (bar) bar.style.width = Math.max(0, battle.timeLeft / 15 * 100) + '%';
    if (battle.timeLeft <= 0) { clearInterval(battle.timer); if (!battle.locked) battleAnswer(-1); }
  }, 200);
  if (isCpuTurn) {
    battle.cpuTimer = setTimeout(() => {
      if (battle.locked) return;
      const pick = Math.random() < 0.62 ? q.c : Math.floor(Math.random() * q.opts.length);
      battleAnswer(pick);
    }, 1800 + Math.random() * 1500);
  }
}
function battleAnswer(pick) {
  if (battle.locked) return;
  battle.locked = true;
  clearInterval(battle.timer); clearTimeout(battle.cpuTimer);
  const q = battle.order[battle.idx];
  const ok = pick === q.c;
  $$('.battle-opt').forEach(b => {
    b.disabled = true;
    const i = +b.dataset.o;
    if (i === q.c) b.classList.add('good');
    else if (i === pick) b.classList.add('bad');
  });
  let pts = 0;
  if (ok) {
    pts = 100 + Math.round(battle.timeLeft * 4) + (battle.streaks[battle.turn] >= 2 ? 50 : 0);
    battle.scores[battle.turn] += pts;
    battle.streaks[battle.turn]++;
    goodSnd();
  } else {
    battle.streaks[battle.turn] = 0;
    badSnd();
  }
  const fb = $('#btFb');
  if (fb) fb.innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${pick === -1 ? '⏰ Time is up!' : ok ? `✅ Correct! +${pts} pts` : '❌ Wrong.'}<span class="fb-why">${esc(q.why)}</span></div><div class="btn-row"><button class="btn pk" id="btNext">Next ▶</button></div>`;
  const nx = $('#btNext');
  if (nx) nx.addEventListener('click', () => {
    battle.idx++;
    battle.turn = battle.turn === 0 ? 1 : 0;
    renderBattleQ();
  });
}
function renderBattleResult() {
  clearInterval(battle.timer);
  const [sa, sb] = battle.scores;
  const winner = sa === sb ? -1 : sa > sb ? 0 : 1;
  $('#battleBox').innerHTML = battleScoreboard() +
    `<div class="battle-result"><span class="trophy">${winner === -1 ? '🤝' : '🏆'}</span><h3>${winner === -1 ? 'Draw!' : esc(battle.names[winner]) + ' wins!'}</h3><p class="muted">${esc(battle.names[0])}: ${sa} pts · ${esc(battle.names[1])}: ${sb} pts · ${battle.order.length} questions</p><div class="btn-row" style="justify-content:center"><button class="btn pk" id="btAgain">↺ Battle again</button><button class="btn g" data-goto="test">📋 Go to Test</button></div></div>`;
  if (winner !== -1) { addStars(4); markDone('battle'); fanfare(); }
  $('#btAgain').addEventListener('click', renderBattleSetup);
}

/* ================= PRINT / PDF ================= */
function buildPrint() {
  const whichList = D.whichOne.slice(0, 16).map(q => `<li>${esc(q.s).replace('______', '<span class="blank"></span>')} <small>(${esc(q.v)})</small></li>`).join('');
  $('#printArea').innerHTML =
    `<h1>Infinitive vs Gerund — Spotlight 11 · Module 3 (Responsibility)</h1><p>Learn from the charts. Take notes to study later.</p>` +
    `<h2>1. Forms</h2><p><b>Infinitive:</b> to + verb (to eat, to leave, to run) — unreal, abstract, future. <b>Gerund:</b> verb + -ing (eating, leaving, running) — real, fixed, completed. Gerund as subject: Running is good exercise. Prepositions + gerund (except but): I'm afraid of going.</p>` +
    `<h2>2. Verb lists</h2><div class="p-cols"><div><b>Verbs + infinitive:</b><br>${D.infinitiveVerbs.join(', ')}</div><div><b>Verbs + gerund:</b><br>${D.gerundVerbs.join(', ')}</div></div>` +
    `<h2>3. Verbs that change meaning</h2><table><tr><th>Verb</th><th>Infinitive</th><th>Gerund</th></tr>${D.meaningChange.map(m => `<tr><td><b>${esc(m.verb)}</b></td><td>${esc(m.inf.label)} — ${esc(m.inf.ex)}</td><td>${esc(m.ger.label)} — ${esc(m.ger.ex)}</td></tr>`).join('')}</table><p><b>Similar meaning:</b> ${D.similarVerbs.join(', ')}</p>` +
    `<h2>4. Module 3 Vocabulary — Responsibility</h2><table><tr><th>Word</th><th>Translation</th><th>Example</th></tr>${D.vocab.map(v => `<tr><td><b>${esc(v.w)}</b></td><td>${esc(v.ru)}</td><td>${esc(v.ex)}</td></tr>`).join('')}</table>` +
    `<h2>5. Worksheet — Which One (16 questions, no answers)</h2><p>Choose: to + verb or verb-ing. Write your answer in the blank.</p><ol>${whichList}</ol>` +
    `<p style="margin-top:20px">Name: ______________________ &nbsp; Class: _______ &nbsp; Date: ___________ &nbsp; Score: _____ / 16</p>`;
}
$('#printBtn').addEventListener('click', () => { buildPrint(); window.print(); });

/* ================= init ================= */
renderStars();
renderTiles();
renderHeroStats();
renderLearn();
startWhich();
renderTrackTabs();
renderListening();
startLC();
renderClozeTabs();
renderCloze();
renderOpen();
renderCW();
renderTestStart();
renderBattleSetup();
})();
