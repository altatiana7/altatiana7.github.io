(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const app = $('#app');
  const modal = $('#modal');
  const storageKey = 'little-mysteries-spotlight9-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_) {}
  const state = {view:'home', story:0, page:0, practice:'words', answers: saved.answers || {}, read: saved.read || {}};
  const word = (text, meaning) => `<button class="word" data-action="word" data-meaning="${meaning}">${text}</button>`;
  const stories = [
    { title:'The lake creature', place:'LOCH NESS · SCOTLAND', image:'assets/lake.png', short:'A ripple, a shadow & a surprise', pages:[
      [
        ` <span class="speaker">Mia:</span> Have you ever heard <b>of</b> the Loch Ness Monster? My cousin and I went to the lake last weekend. It was getting dark, and mist was crawling across the water.`,
        ` <span class="speaker">Leo:</span> Really? Did you see a ${word('creature','существо')}?`,
        ` <span class="speaker">Mia:</span> Well, we came ${word('across','came across = случайно наткнулись на')} a huge ${word('shadow','тень')} in the water. I caught a ${word('glimpse','мельком увидела')} of a long neck!`
      ],[
        ` <span class="speaker">Leo:</span> That sounds mysterious! Were you nervous <b>about</b> it?`,
        ` <span class="speaker">Mia:</span> A little. Something moved silently towards us. Then the “monster” came closer. It was a swan with a scarf around its neck!`,
        ` <span class="speaker">Leo:</span> Your imagination played tricks on you!`,
        ` <span class="speaker">Mia:</span> Maybe. But we came ${word('up with','came up with = придумали')} a great name for it: Nessie the Fashion Queen.`
      ]], questions:[
        {q:'What did Mia see in the water?',options:['A shadow with a long neck','A boat with a flag','A giant fish'],answer:0,explain:'Mia caught a glimpse of a long neck.'},
        {q:'What was the “monster” really?',options:['A mythical creature','A swan wearing a scarf','Leo in a costume'],answer:1,explain:'It was a swan with a scarf.'}
      ]},
    { title:'The friendly ghost', place:'AN OLD HOUSE · ENGLAND', image:'assets/house.png', short:'A strange sound & a new friend', pages:[
      [
        ` <span class="speaker">Leo:</span> My turn! Have you heard <b>about</b> the old house on our street? People say it’s ${word('haunted','населённый привидениями')}.`,
        ` <span class="speaker">Mia:</span> No way! What happened?`,
        ` <span class="speaker">Leo:</span> My sister and I walked down the ${word('corridor','коридор')} and heard a strange noise. The lights flickered, and a door creaked behind us. Then a white ${word('figure','фигура, силуэт')} appeared!`
      ],[
        ` <span class="speaker">Mia:</span> Was it a ghost?`,
        ` <span class="speaker">Leo:</span> The figure slowly turned towards us. Just our neighbour in a white sheet! She was getting ready for a party. We all laughed.`,
        ` <span class="speaker">Mia:</span> Did you succeed <b>in</b> solving the mystery?`,
        ` <span class="speaker">Leo:</span> Yes! And the neighbourhood newsletter came ${word('out','came out = вышло, появилось')} the next day. Her party invitation was in it: “Friendly ghosts welcome!”`
      ]], questions:[
        {q:'Where did Leo hear a strange noise?',options:['In the garden','In the corridor','At the lake'],answer:1,explain:'Leo and his sister were in the corridor.'},
        {q:'Who was the white figure?',options:['A neighbour in a sheet','A real monster','Mia’s sister'],answer:0,explain:'The neighbour was getting ready for a party.'}
      ]}
  ];
  const exercises = {
    words:[
      {q:'A dark shape made when light is blocked is a …',options:['shadow','glimpse','corridor'],answer:0,explain:'A shadow is a dark shape.'},
      {q:'A quick look is a …',options:['creature','glimpse','figure'],answer:1,explain:'Catch a glimpse = see something briefly.'},
      {q:'A house with ghosts is …',options:['similar','haunted','extinct'],answer:1,explain:'Haunted means inhabited by ghosts.'},
      {q:'A dragon is a mythical …',options:['corridor','shadow','creature'],answer:2,explain:'A creature is a living being, real or imaginary.'},
      {q:'A long passage inside a building is a …',options:['corridor','creature','glimpse'],answer:0,explain:'A corridor connects rooms.'},
      {q:'Mia saw a dark ___ in the water.',options:['shadow','newsletter','corridor'],answer:0,explain:'A shadow is a dark shape.'},
      {q:'The white ___ appeared in the old house.',options:['figure','glimpse','idea'],answer:0,explain:'A figure is the shape of a person.'},
      {q:'A creature from legends is …',options:['mythical','nervous','similar'],answer:0,explain:'Mythical = existing in myths and legends.'}
    ],
    phrases:[
      {q:'We came ___ an old photo by chance.',options:['across','up with','out'],answer:0,explain:'Come across = find by chance.'},
      {q:'She came ___ a clever idea.',options:['across','up with','out'],answer:1,explain:'Come up with = think of an idea.'},
      {q:'The new magazine comes ___ next week.',options:['over','across','out'],answer:2,explain:'Come out = be published or appear.'},
      {q:'Have you heard ___ the Loch Ness Monster?',options:['of','in','at'],answer:0,explain:'Hear of = know that something exists.'},
      {q:'Mia was nervous ___ the strange shadow.',options:['in','about','of'],answer:1,explain:'Be nervous about something.'},
      {q:'They succeeded ___ solving the mystery.',options:['about','of','in'],answer:2,explain:'Succeed in doing something.'},
      {q:'I came ___ a strange photo while cleaning.',options:['across','up with','out'],answer:0,explain:'Come across something by chance.'},
      {q:'We need to come ___ a title for our story.',options:['out','up with','across'],answer:1,explain:'Come up with an idea or a title.'},
      {q:'Have you heard ___ the party next week?',options:['about','in','at'],answer:0,explain:'Hear about an event = learn information about it.'},
      {q:'She is nervous ___ speaking in public.',options:['at','of','about'],answer:2,explain:'Be nervous about doing something.'}
    ],
    detective:[
      {q:'Mia saw the monster for just a second. She caught a …',options:['glimpse','corridor','figure'],answer:0,explain:'Catch a glimpse means see briefly.'},
      {q:'The house has ghosts. It is …',options:['haunted','extinct','giant'],answer:0,explain:'A haunted house has ghosts.'},
      {q:'Leo found an old door by chance. He came ___ it.',options:['out','across','up with'],answer:1,explain:'Come across = find by chance.'},
      {q:'We thought of a good plan. We came ___ it.',options:['up with','across','out'],answer:0,explain:'Come up with = think of an idea.'},
      {q:'The new story will be published tomorrow. It comes ___ tomorrow.',options:['across','out','up with'],answer:1,explain:'Come out = be published.'},
      {q:'I know this legend exists. I have heard ___ it.',options:['in','of','at'],answer:1,explain:'Hear of = know that something exists.'},
      {q:'I feel worried ___ the strange noise.',options:['in','about','at'],answer:1,explain:'Nervous or worried about something.'},
      {q:'They managed to solve it. They succeeded ___ solving it.',options:['in','of','about'],answer:0,explain:'Succeed in doing something.'}
    ]
  };
  function save(){ try {localStorage.setItem(storageKey, JSON.stringify({answers:state.answers,read:state.read}));} catch (_) {} }
  function image(s){return `background-image:url('${s.image}')`;}
  function nav(){document.querySelectorAll('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===state.view || (state.view==='quiz' && el.dataset.nav==='reading')));}
  function home(){
    const count = Object.keys(state.read).length;
    return `<div class="home-layout"><section class="home-main"><div class="intro"><div><div class="eyebrow">A LITTLE ENGLISH ADVENTURE &nbsp; / &nbsp; VOL. 01</div><h1>Little Mysteries<span style="color:#d89927">.</span></h1><p>Две истории, которыми друзья делятся друг с другом.<br>Загадочные тени и скрип дверей — с неожиданной доброй развязкой.</p></div><div class="stamp">YOUR ENGLISH<br><strong>40 min</strong>ADVENTURE</div></div><div class="story-grid">${stories.map((s,i)=>`<button class="story-card" style="${image(s)}" data-action="story" data-index="${i}"><div class="card-top"><span class="tag">STORY 0${i+1}</span><span class="tag">${state.read[i]?'✓ READ':'2 PAGES'}</span></div><div class="card-bottom"><small>${s.place}</small><h2>${s.title}</h2><p>${s.short}</p><span class="card-arrow">↗</span></div></button>`).join('')}</div><div class="home-footer"><span><strong>${count} of 2</strong> stories explored &nbsp; · &nbsp; Tap a story to begin</span><button class="utility" data-action="glossary">✦ Открыть словарь</button></div></section><aside class="sidebar"><div class="eyebrow gold">YOUR LESSON PLAN</div><h2>Ready to<br>investigate?</h2><p>Сначала слушайте, затем откройте текст, читайте по ролям и обсуждайте.</p><ol class="lesson-list"><li><i>01</i> Warm-up <b>4 min</b></li><li><i>02</i> Two stories <b>16 min</b></li><li><i>03</i> Practice <b>8 min</b></li><li><i>04</i> Speaking <b>7 min</b></li><li><i>05</i> Wrap-up <b>5 min</b></li></ol><div class="sidebar-note"><strong>✳ Для учителя</strong><br>Нажмите «?» для подробного плана урока. Работает без интернета.</div></aside></div>`;
  }
  function reading(){
    const s=stories[state.story];
    const audio=`assets/${state.story===0?'lake':'house'}-${state.page+1}.mp3`;
    return `<div class="reading-layout"><aside class="story-image" style="${image(s)}"><div class="image-caption"><div class="eyebrow gold">STORY 0${state.story+1} &nbsp; / &nbsp; PAGE ${state.page+1} OF 2</div><h1>${s.title}</h1><p>${s.place}</p></div></aside><section class="reading-panel"><div class="reading-top"><div><div class="eyebrow">LISTEN FIRST</div><div class="page-count" style="margin-top:6px">Mia & Leo · Page ${state.page+1} of 2</div></div><div class="page-dots"><i class="on"></i><i class="${state.page?'on':''}"></i></div></div><div class="listen-box"><div><strong>▶ &nbsp; Listen to the story</strong><small>Сначала послушайте, затем откройте текст</small></div><audio controls preload="metadata" src="${audio}">Ваш браузер не поддерживает аудио.</audio></div><details class="story-details"><summary>📖 &nbsp; Открыть текст <span>Show text ↓</span></summary><div class="dialogue">${s.pages[state.page].map(line=>`<p>${line}</p>`).join('')}</div><div class="word-hint" id="word-hint" aria-live="polite">✦ Нажмите на зелёное слово, чтобы увидеть перевод.</div></details><div class="panel-actions"><button class="btn btn-secondary" data-action="back-reading">← Назад</button><button class="utility" data-action="glossary">Словарь</button><button class="btn btn-primary" data-action="next-reading">${state.page===0?'Next page':'Check the story'} &nbsp; →</button></div></section></div>`;
  }
  function cards(items,prefix){return items.map((item,i)=>{const key=prefix+i, selected=state.answers[key];return `<article class="q-card"><div class="eyebrow">QUESTION ${i+1}</div><h2>${item.q}</h2><div class="answers">${item.options.map((option,j)=>`<button class="answer ${selected===j?(j===item.answer?'correct':'wrong'):''}" data-action="answer" data-key="${key}" data-choice="${j}"><span class="letter">${'ABC'[j]}</span>${option}</button>`).join('')}</div><p class="feedback" aria-live="polite">${selected===undefined?'':selected===item.answer?'✓ Correct! '+item.explain:'Not quite. Try again!'}</p></article>`}).join('');}
  function quiz(){const s=stories[state.story];return `<section class="content-panel question-panel"><div class="section-heading"><div><div class="eyebrow">STORY 0${state.story+1} / QUICK CHECK</div><h1>Did you catch that?</h1><p>Обсудите и выберите ответ. Если ошиблись, попробуйте ещё раз.</p></div><div class="counter">${s.title.toUpperCase()}</div></div><div class="question-grid">${cards(s.questions,'s'+state.story+'-')}</div><div class="panel-actions"><button class="btn btn-secondary" data-action="quiz-back">← Back to story</button><button class="btn btn-primary" data-action="quiz-next">${state.story===0?'Next story':'Practice'} &nbsp; →</button></div></section>`;}
  function practice(){const items=exercises[state.practice];const prefix=state.practice+'-';const correct=items.filter((q,i)=>state.answers[prefix+i]===q.answer).length;return `<section class="content-panel question-panel"><div class="section-heading"><div><div class="eyebrow">THE LANGUAGE LAB</div><h1>Crack the clues<span style="color:#cb8b20">.</span></h1><p>Выберите правильный вариант. Объясните свой выбор классу.</p></div><div class="counter">${correct} / ${items.length} CORRECT</div></div><div class="exercise-tabs"><button class="${state.practice==='words'?'active':''}" data-action="practice-tab" data-tab="words">01 &nbsp; Vocabulary</button><button class="${state.practice==='phrases'?'active':''}" data-action="practice-tab" data-tab="phrases">02 &nbsp; Phrasal verbs & prepositions</button><button class="${state.practice==='detective'?'active':''}" data-action="practice-tab" data-tab="detective">03 &nbsp; Detective challenge</button><button class="utility" data-action="glossary">Словарь ↗</button></div><div class="question-grid ${state.practice!=='words'?'three':''}">${cards(items,prefix)}</div><div class="panel-actions"><button class="btn btn-secondary" data-action="home">← Stories</button><button class="btn btn-primary" data-action="${state.practice==='words'?'phrases':state.practice==='phrases'?'detective':'speaking'}">${state.practice==='words'?'Phrasal verbs & prepositions':state.practice==='phrases'?'Detective challenge':'Let’s talk'} &nbsp; →</button></div></section>`;}
  function speaking(){return `<section class="content-panel question-panel"><div class="section-heading"><div><div class="eyebrow">YOUR TURN TO SHARE</div><h1>Now, tell your story<span style="color:#cb8b20">.</span></h1><p>Работайте в парах. Задайте вопросы и придумайте свою добрую загадку.</p></div><div class="counter">7 MIN · PAIR WORK</div></div><div class="speaking-grid"><article class="speak-card"><div class="eyebrow">01 / ASK A FRIEND</div><h2>What do you think?</h2><ul><li>Have you ever heard of a mysterious creature?</li><li>Have you ever come across something unusual?</li><li>Which story was more surprising? Why?</li></ul><span class="phrase">I think …</span><span class="phrase">In my opinion …</span><span class="phrase">What about you?</span></article><article class="speak-card"><div class="eyebrow">02 / MAKE IT UP</div><h2>A mystery with a smile</h2><p>Вместе придумайте историю из 3–4 предложений: странная находка, неожиданное объяснение и добрая концовка.</p><p><b>Use at least two:</b></p><span class="phrase">came across</span><span class="phrase">came up with</span><span class="phrase">shadow</span><span class="phrase">nervous about</span></article></div><div class="panel-actions"><button class="btn btn-secondary" data-action="practice">← Practice</button><button class="btn btn-primary" data-action="finish">Finish lesson &nbsp; ✓</button></div></section>`;}
  function render(focus=false){nav();app.innerHTML=state.view==='home'?home():state.view==='reading'?reading():state.view==='quiz'?quiz():state.view==='practice'?practice():speaking();if(focus){window.scrollTo(0,0);app.focus({preventScroll:true});}}
  function showModal(content){modal.innerHTML=`<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><div class="eyebrow">LITTLE MYSTERIES</div><h2 id="modal-title">${content.title}</h2></div><button class="close" data-action="close" aria-label="Закрыть">×</button></div>${content.body}</div>`;modal.hidden=false;$('.close',modal).focus();}
  const glossary={title:'Word bank',body:`<p>Слова и выражения из историй и заданий.</p><div class="glossary"><p><b>creature</b> — существо</p><p><b>shadow</b> — тень</p><p><b>glimpse</b> — короткий взгляд</p><p><b>haunted</b> — с привидениями</p><p><b>corridor</b> — коридор</p><p><b>figure</b> — фигура, силуэт</p><p><b>come across</b> — случайно найти</p><p><b>come up with</b> — придумать</p><p><b>come out</b> — выйти, появиться</p><p><b>hear of / about</b> — слышать о</p><p><b>nervous about</b> — тревожиться из-за</p><p><b>succeed in</b> — преуспеть в</p></div>`};
  const help={title:'План урока · 40 минут',body:`<ol><li><b>Warm-up · 4 мин.</b> Спросите: Have you heard of a mysterious creature? What about a haunted house?</li><li><b>Two stories · 16 мин.</b> По 8 минут на каждую: прослушайте диалог, откройте текст, прочитайте по ролям, нажмите на зелёные слова и ответьте на два вопроса.</li><li><b>Practice · 8 мин.</b> Выберите задания из Vocabulary и Phrasal verbs & prepositions. Detective challenge — дополнительные задания, если останется время или для повторения.</li><li><b>Speaking · 7 мин.</b> Обсудите вопросы в парах и придумайте свою короткую добрую историю.</li><li><b>Wrap-up · 5 мин.</b> Каждая пара рассказывает историю; назовите 2 новых слова и 1 фразовый глагол.</li></ol><p><b>Для интерактивной доски:</b> включите звук, нажмите ▶ для прослушивания, затем «Открыть текст». Нажимайте на ответы и зелёные слова. Разделы доступны в любом порядке. Прогресс сохраняется в браузере, если это разрешено.</p><p><b>Без интернета:</b> сохраните папку <b>spotlight-9-mystery</b> целиком вместе с папкой assets и откройте index.html в браузере.</p><button class="btn btn-secondary" data-action="reset">↺ Сбросить прогресс</button>`};
  function findQuestion(key){if(key.startsWith('s')){const m=key.match(/^s(\d+)-(\d+)$/);return m && stories[+m[1]].questions[+m[2]];} const m=key.match(/^(words|phrases|detective)-(\d+)$/);return m && exercises[m[1]][+m[2]];}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
    if(a==='word'){const hint=$('#word-hint');hint.innerHTML=`<strong>${b.textContent}</strong> — ${b.dataset.meaning}`;return;}
    if(a==='close'){modal.hidden=true;return;}
    if(a==='glossary'){showModal(glossary);return;}
    if(a==='help'){showModal(help);return;}
    if(a==='reset'){if(confirm('Сбросить все ответы и отметки о прочтении?')){state.answers={};state.read={};save();modal.hidden=true;state.view='home';render(true);}return;}
    if(a==='answer'){const q=findQuestion(b.dataset.key);if(!q)return;state.answers[b.dataset.key]=+b.dataset.choice;save();render();return;}
    if(a==='story'){state.story=+b.dataset.index;state.page=0;state.view='reading';}
    else if(a==='home'){state.view='home';}
    else if(a==='reading'){state.view='reading';}
    else if(a==='practice'){state.view='practice';}
    else if(a==='speaking'){state.view='speaking';}
    else if(a==='practice-tab'){state.practice=b.dataset.tab;}
    else if(a==='phrases'){state.practice='phrases';}
    else if(a==='detective'){state.practice='detective';}
    else if(a==='back-reading'){if(state.page)state.page--;else state.view='home';}
    else if(a==='next-reading'){if(!state.page)state.page=1;else{state.read[state.story]=true;save();state.view='quiz';}}
    else if(a==='quiz-back'){state.view='reading';state.page=1;}
    else if(a==='quiz-next'){if(state.story===0){state.story=1;state.page=0;state.view='reading';}else{state.view='practice';state.practice='words';}}
    else if(a==='finish'){showModal({title:'Well done!',body:'<p>Вы прочитали две истории, потренировали лексику и поделились своей загадкой. Отличная работа!</p><p><b>Exit ticket:</b> назовите два новых слова и один фразовый глагол.</p><button class="btn btn-primary" data-action="finish-home">Back to stories →</button>'});return;}
    else if(a==='finish-home'){modal.hidden=true;state.view='home';}
    else return;render(true);
  });
  modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)modal.hidden=true;});
  render();
})();
