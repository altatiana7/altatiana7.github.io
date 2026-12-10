/* ============================================================
   Spotlight 9 · Module 4 — Technology — trainer data
   ============================================================ */
window.M4 = (function () {
  'use strict';

  /* ---------- vocabulary ---------- */
  const VOCAB = [
    /* tiny devices (cats: tech) */
    { w: 'a smartphone', ru: 'смартфон', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', img: 'smartphone', ex: 'I use my smartphone to send text messages and check my email.' },
    { w: 'a tablet', ru: 'планшет', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', img: 'tablet', ex: 'A tablet is a small computer with a touchscreen — perfect for reading and drawing.' },
    { w: 'an e-book reader', ru: 'электронная книга', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', img: 'e-reader', ex: 'I downloaded ten novels onto my e-book reader before the trip.' },
    { w: 'a smartwatch', ru: 'умные часы', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', img: 'smartwatch', ex: 'My smartwatch counts my steps and shows me messages.' },
    { w: 'a digital camera', ru: 'цифровой фотоаппарат', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', img: 'camera', ex: 'She takes her digital camera on every trip.' },
    { w: 'a games console', ru: 'игровая приставка', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', img: 'console', ex: 'He asked for a games console for his birthday.' },
    { w: 'a power bank', ru: 'внешний аккумулятор', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', em: '🔋', ex: 'Take a power bank with you in case your phone dies.' },
    { w: 'headphones', ru: 'наушники', g: 'Tiny Devices', cat: 'tech', dec: 'tiny', em: '🎧', ex: 'My headphones are wireless — no cables at all!' },

    /* big machines (cat: tech, dec: big) */
    { w: 'a laptop', ru: 'ноутбук', g: 'The Computer', cat: 'tech', dec: 'big', img: 'laptop', ex: 'Ben never goes anywhere without his laptop — it caters for all his needs.' },
    { w: 'a desktop computer', ru: 'настольный компьютер', g: 'The Computer', cat: 'tech', dec: 'big', em: '🖥️', ex: 'I edit videos on a desktop computer.' },
    { w: 'a microwave oven', ru: 'микроволновая печь', g: 'Big Machines', cat: 'tech', dec: 'big', img: 'microwave', ex: 'He reheats his lunch in the microwave oven.' },
    { w: 'a washing machine', ru: 'стиральная машина', g: 'Big Machines', cat: 'tech', dec: 'big', img: 'washing-machine', ex: 'A washing machine is my favourite household appliance!' },
    { w: 'a fridge', ru: 'холодильник', g: 'Big Machines', cat: 'tech', dec: 'big', img: 'fridge', ex: 'Soon a smart fridge will tell you when the milk is not fresh.' },
    { w: 'a robot vacuum cleaner', ru: 'робот-пылесос', g: 'Big Machines', cat: 'tech', dec: 'big', em: '🧹', ex: 'A robot vacuum cleaner cleans the carpets while you are at school.' },

    /* computer parts & software */
    { w: 'a keyboard', ru: 'клавиатура', g: 'Computer Parts', cat: 'comp', em: '⌨️', ex: 'A keyboard is the tool you use to type words onto the computer.' },
    { w: 'a mouse', ru: 'мышь', g: 'Computer Parts', cat: 'comp', em: '🖱️', ex: 'Use the mouse to click on things on the screen.' },
    { w: 'a monitor', ru: 'монитор', g: 'Computer Parts', cat: 'comp', em: '🖥️', ex: 'Another word for the computer screen is a monitor.' },
    { w: 'a printer', ru: 'принтер', g: 'Computer Parts', cat: 'comp', em: '🖨️', ex: 'The machine that lets you put documents on paper is a printer.' },
    { w: 'a scanner', ru: 'сканер', g: 'Computer Parts', cat: 'comp', em: '📠', ex: 'A scanner lets you put paper documents onto your computer.' },
    { w: 'a modem', ru: 'модем', g: 'Computer Parts', cat: 'comp', em: '📶', ex: 'Timothy can’t connect to the Internet because his computer doesn’t have a modem.' },
    { w: 'hardware', ru: 'аппаратное обеспечение', g: 'Computer Parts', cat: 'comp', em: '🧩', ex: 'Any physical part of a computer is called hardware.' },
    { w: 'software', ru: 'программное обеспечение', g: 'Computer Parts', cat: 'comp', em: '💾', ex: 'Any program on the computer is software.' },
    { w: 'a mousepad', ru: 'коврик для мыши', g: 'Computer Parts', cat: 'comp', em: '🔲', ex: 'Put the mouse on a mousepad.' },
    { w: 'a cursor', ru: 'курсор', g: 'Computer Parts', cat: 'comp', em: '➡️', ex: 'The object on your screen that lets you point at things is the cursor.' },

    /* internet & software */
    { w: 'an email account', ru: 'электронная почта (аккаунт)', g: 'Internet & Software', cat: 'comp', em: '✉️', ex: 'Creating an email account is quick and simple.' },
    { w: 'a broadband connection', ru: 'широкополосное подключение', g: 'Internet & Software', cat: 'comp', em: '🌐', ex: 'With a broadband connection you get fast access to the Net.' },
    { w: 'a server', ru: 'сервер', g: 'Internet & Software', cat: 'comp', em: '🗄️', ex: 'Try connecting to the Net later, when the servers aren’t so busy.' },
    { w: 'a search engine', ru: 'поисковая система', g: 'Internet & Software', cat: 'comp', em: '🔎', ex: 'Google is the most popular Internet search engine.' },
    { w: 'a subscription', ru: 'подписка', g: 'Internet & Software', cat: 'comp', em: '🎫', ex: 'John cancelled his monthly subscription to his Internet Service Provider.' },
    { w: 'a virus', ru: 'вирус', g: 'Internet & Software', cat: 'comp', em: '🦠', ex: 'A virus is a program that destroys your computer system.' },
    { w: 'anti-virus software', ru: 'антивирусная программа', g: 'Internet & Software', cat: 'comp', em: '🛡️', ex: 'Run a full scan with anti-virus software.' },
    { w: 'to download', ru: 'скачивать', g: 'Internet & Software', cat: 'comp', em: '⬇️', ex: 'I will not download the file until I have installed anti-virus software.' },
    { w: 'to reboot', ru: 'перезагружать', g: 'Internet & Software', cat: 'comp', em: '🔄', ex: 'Reboot the system so that the screen stops freezing.' },
    { w: 'to click', ru: 'щёлкать (мышью)', g: 'Internet & Software', cat: 'comp', em: '👆', ex: 'Click on this link to visit the online store.' },
    { w: 'a link', ru: 'ссылка', g: 'Internet & Software', cat: 'comp', em: '🔗', ex: 'Click on this link to go to the international site of the online store.' },

    /* problems */
    { w: 'the screen is freezing', ru: 'экран зависает', g: 'Computer Problems', cat: 'prob', em: '❄️', ex: 'My screen is freezing — I must reboot the system.' },
    { w: 'the computer has crashed', ru: 'компьютер завис / сломался', g: 'Computer Problems', cat: 'prob', em: '💥', ex: 'My computer has crashed again!' },
    { w: "can't connect to the Internet", ru: 'не удаётся подключиться к интернету', g: 'Computer Problems', cat: 'prob', em: '📡', ex: 'I can’t connect to the Internet — my modem isn’t working.' },
    { w: 'have a virus', ru: 'подхватить вирус', g: 'Computer Problems', cat: 'prob', em: '🦠', ex: 'You may have a virus — use anti-virus software to do a full scan.' },
    { w: 'lose files', ru: 'потерять файлы', g: 'Computer Problems', cat: 'prob', em: '🗂️', ex: 'He lost some files and was really upset.' },
    { w: 'delete a file', ru: 'удалить файл', g: 'Computer Problems', cat: 'prob', em: '🗑️', ex: 'Oh, no! I’ve accidentally deleted all the photos on my hard disk!' },
    { w: 'run out of ink', ru: 'закончились чернила', g: 'Computer Problems', cat: 'prob', em: '🖋️', ex: 'We are going to run out of ink — the printer isn’t printing well.' },
    { w: 'call an Internet service provider', ru: 'позвонить провайдеру', g: 'Computer Problems', cat: 'prob', em: '☎️', ex: 'Call your Internet service provider and ask for help.' },
    { w: 'take it to the computer service', ru: 'отнести в сервис', g: 'Computer Problems', cat: 'prob', em: '🔧', ex: 'The screen keeps freezing — take it to the computer service.' },

    /* robots & future */
    { w: 'a robot', ru: 'робот', g: 'Robots & Future', cat: 'robot', em: '🤖', ex: 'Robots in factories perform tasks that are dangerous for humans.' },
    { w: 'a household robot', ru: 'домашний робот', g: 'Robots & Future', cat: 'robot', em: '🏠', ex: 'A household robot could vacuum the carpets and mow the lawns.' },
    { w: 'an artificial brain', ru: 'искусственный мозг', g: 'Robots & Future', cat: 'robot', em: '🧠', ex: 'Scientists are working on creating an artificial brain.' },
    { w: 'figurative speech', ru: 'образная речь', g: 'Robots & Future', cat: 'robot', em: '💬', ex: 'Will robots ever understand idioms or other parts of figurative speech?' },
    { w: 'an emotional response', ru: 'эмоциональный отклик', g: 'Robots & Future', cat: 'robot', em: '❤️', ex: 'You can’t expect a robot to show an emotional response — it has no feelings!' },
    { w: 'to become a reality', ru: 'стать реальностью', g: 'Robots & Future', cat: 'robot', em: '✨', ex: 'Some experts believe robots with human intelligence will someday become a reality.' },
    { w: 'to perform a task', ru: 'выполнять задачу', g: 'Robots & Future', cat: 'robot', em: '⚙️', ex: 'There are robots which can perform tasks such as serving tea.' },
    { w: 'to overcome a problem', ru: 'преодолеть проблему', g: 'Robots & Future', cat: 'robot', em: '🧗', ex: 'One problem engineers must overcome is everyday language.' },
    { w: 'to cater for needs', ru: 'обеспечивать нужды', g: 'Robots & Future', cat: 'robot', em: '🛎️', ex: 'His laptop caters for all his business needs.' },
    { w: 'to vacuum the carpets', ru: 'пылесосить ковры', g: 'Robots & Future', cat: 'robot', em: '🧹', ex: 'Floors in homes will never be dirty again once robots vacuum the carpets.' },
    { w: 'to mow the lawn', ru: 'стричь газон', g: 'Robots & Future', cat: 'robot', em: '🌿', ex: 'I need a robot that can mow the lawn.' },
    { w: 'an invention', ru: 'изобретение', g: 'Robots & Future', cat: 'robot', em: '💡', ex: 'Computers and the Internet are two fascinating inventions of modern technology.' },
    { w: 'to invent', ru: 'изобретать', g: 'Robots & Future', cat: 'robot', em: '🔬', ex: 'Andy has invented a new gadget again; he loves making things.' }
  ];

  const RU = Object.fromEntries(VOCAB.map(v => [v.w.replace(/^an? /, ''), v.ru]));

  const KEYWORDS = [
    ['smartphone', 'smartphone'], ['tablet', 'tablet'], ['laptop', 'laptop'], ['camera', 'camera'],
    ['e-reader', 'e-reader'], ['console', 'console'], ['smartwatch', 'smartwatch'], ['microwave', 'microwave'],
    ['washing machine', 'washing-machine'], ['fridge', 'fridge'], ['robot', '🤖'], ['future', '🚀']
  ];

  const TILES = [
    { n: 1, t: 'Quizlet Cards', p: 'Learn & practise the words', art: 'laptop', go: ['vocab', 'cards'], k: 'cards' },
    { n: 2, t: 'Match It', p: 'Match words and meanings', art: 'smartphone', go: ['practice', 'match'], k: 'match' },
    { n: 3, t: 'Sentence Lab', p: 'Build correct sentences', art: 'tablet', go: ['practice', 'lab'], k: 'lab' },
    { n: 4, t: 'Word Wall (45 sec)', p: 'Remember as many words as you can', art: 'camera', go: ['practice', 'wall'], k: 'wall' },
    { n: 5, t: 'Future Tenses', p: 'will · be going to · Future Perfect', art: 'smartwatch', go: ['grammar', 'future'], k: 'future' },
    { n: 6, t: 'so that / in case', p: 'Clauses of purpose', art: 'microwave', go: ['grammar', 'purpose'], k: 'purpose' },
    { n: 7, t: 'Reading Stories', p: '3 texts + 15 questions', art: 'e-reader', go: ['reading'], k: 'reading' },
    { n: 8, t: 'Listening', p: 'Listen and choose (10 tasks)', em: '🎧', go: ['listening'], k: 'listening' },
    { n: 9, t: 'Gadget Shop', p: 'A robot for every need', art: 'console', go: ['final', 'shop'], k: 'shop' },
    { n: 10, t: 'Final Game Jeopardy', p: 'Teams · Questions · Points', em: '🏆', go: ['final', 'jeopardy'], k: 'jeopardy' }
  ];

  /* ---------- reading ---------- */
  const STORIES = [
    {
      who: 'sam', title: 'Sam’s blog', img: 'laptop',
      text: `Sam’s Blog\nHi! My name is Sam and I’m fourteen. I live in Manchester with my family. My laptop is my favourite gadget — it caters for all my needs! I use it to do homework, listen to music and talk to my friends.\nLast week my computer had a virus. The screen kept freezing and then it crashed. My dad rebooted the system, ran a full scan with anti-virus software and saved all my files. Now I always save my homework on a USB stick in case something goes wrong!`,
      gloss: [['cater', 'cater for = обеспечивать, удовлетворять'], ['virus', 'вирус'], ['freezing', 'freeze = зависать'], ['crashed', 'crash = сломаться, зависнуть'], ['reboot', 'reboot = перезагрузить'], ['in case', 'на случай, если']],
      qs: [
        { q: 'How old is Sam?', o: ['13', '14', '15'], a: 1 },
        { q: 'Sam’s laptop crashes because it is old.', o: ['True', 'False', 'Not stated'], a: 2 },
        { q: 'Who helped Sam with the virus?', o: ['his dad', 'his teacher', 'his friend'], a: 0 },
        { q: 'What does Sam save his homework on?', o: ['a USB stick', 'an email account', 'a games console'], a: 0 },
        { q: '“The screen kept freezing” means the screen…', o: ['stopped moving', 'was very bright', 'got very hot'], a: 0 }
      ]
    },
    {
      who: 'robots', title: 'Robots are coming!', img: 'console',
      text: `Robots are coming!\nYou can think so after watching the films “Robocop”, “AI” and “I, Robot”. There are robotic dogs that can walk and react to sound. But scientists can’t build a robot that would show an emotional response or understand figurative speech.\nIt is impossible to overcome the problem of giving robots intelligence or the power of reasoning. But perhaps in another hundred years we’ll have robots with an artificial brain doing all household chores, robots-pets instead of real cats and dogs, and even robotic friends. Robots will become a reality — or will they?`,
      gloss: [['react', 'react to = реагировать на'], ['emotional response', 'эмоциональный отклик'], ['figurative speech', 'образная речь'], ['overcome', 'преодолеть'], ['reasoning', 'мышление, рассуждение'], ['chores', 'домашние дела']],
      qs: [
        { q: 'Robotic dogs can walk and react to sound.', o: ['True', 'False', 'Not stated'], a: 0 },
        { q: 'Robots can already understand idioms.', o: ['True', 'False', 'Not stated'], a: 1 },
        { q: 'What can’t scientists build yet?', o: ['a robot with the power of reasoning', 'a robotic dog', 'a household robot'], a: 0 },
        { q: 'In the text, “chores” are…', o: ['homework tasks', 'household jobs', 'robot games'], a: 1 },
        { q: 'Which film is NOT mentioned?', o: ['Robocop', 'AI', 'Transformers'], a: 2 }
      ]
    },
    {
      who: 'maya', title: 'A week without my phone', img: 'smartphone',
      text: `A week without my phone\nLast month my parents told me I spent too much time on my smartphone. I felt that I needed it too much! So we made a deal: one week without it.\nOn Monday I felt lost. I couldn’t check text messages or listen to music on the way to school. But by Wednesday something strange happened — I started to enjoy it! I read a real book, played football with my brother and even mowed the lawn.\nOf course, phones are good for reasons of safety, so I carried an old phone for emergencies. But now I only spend short calls and one hour online a day. My eyes hurt less and I sleep much better!`,
      gloss: [['a deal', 'make a deal = договориться'], ['felt lost', 'feel lost = чувствовать себя потерянно'], ['emergencies', 'экстренные случаи'], ['short calls', 'короткие звонки'], ['mowed the lawn', 'mow = косить газон']],
      qs: [
        { q: 'Maya gave up her smartphone for a month.', o: ['True', 'False', 'Not stated'], a: 1 },
        { q: 'How did Maya feel on Monday?', o: ['excited', 'lost', 'angry'], a: 1 },
        { q: 'What did Maya do with her brother?', o: ['played football', 'read a book', 'watched a film'], a: 0 },
        { q: 'Why did Maya carry an old phone?', o: ['to listen to music', 'for reasons of safety', 'to text her friends'], a: 1 },
        { q: 'What is the result of the experiment?', o: ['she sleeps better', 'she buys a new phone', 'she reads no books'], a: 0 }
      ]
    }
  ];

  /* ---------- listening ---------- */
  const LISTEN = [
    { say: 'I use my smartphone to send text messages and check my email.', a: 'smartphone', o: [['smartphone', 'smartphone'], ['laptop', 'laptop'], ['tablet', 'tablet']] },
    { say: 'I downloaded ten novels onto it — now I can read anywhere, even in the sun.', a: 'e-reader', o: [['e-reader', 'e-book reader'], ['tablet', 'tablet'], ['smartphone', 'smartphone']] },
    { say: 'Ben never goes anywhere without it. It caters for all his business needs.', a: 'laptop', o: [['laptop', 'laptop'], ['desktop computer', 'desktop'], ['games console', 'console']] },
    { say: 'My little brother takes it on every trip — he loves taking photos.', a: 'camera', o: [['camera', 'digital camera'], ['tablet', 'tablet'], ['smartwatch', 'smartwatch']] },
    { say: 'He asked for it for his birthday so he can play games on the big TV.', a: 'console', o: [['games console', 'console'], ['desktop computer', 'desktop'], ['smartphone', 'smartphone']] },
    { say: 'It counts my steps and shows me messages, but I mostly use it to tell the time.', a: 'smartwatch', o: [['smartwatch', 'smartwatch'], ['e-reader', 'e-book reader'], ['tablet', 'tablet']] },
    { say: 'It reheats my lunch in two minutes when I get home from school.', a: 'microwave', o: [['microwave', 'microwave oven'], ['fridge', 'fridge'], ['washing machine', 'washing machine']] },
    { say: 'A smart one will soon tell you when the milk is not fresh.', a: 'fridge', o: [['fridge', 'fridge'], ['microwave', 'microwave oven'], ['washing machine', 'washing machine']] },
    { say: 'It cleans the carpets while I am at school — I never have to vacuum again!', a: 'vacuum', o: [['robot vacuum cleaner', 'robot vacuum'], ['washing machine', 'washing machine'], ['microwave', 'microwave oven']] },
    { say: 'This program destroys your computer system — it is called a…', a: 'virus', o: [['virus', 'virus'], ['broadband connection', 'broadband'], ['subscription', 'subscription']] }
  ];

  /* ---------- grammar: future ---------- */
  const FUTURE = [
    ['The computer has crashed again. I ', ['will call', 'am calling'], 0, ' someone to fix it.'],
    ['Don’t worry — he ', ['comes', 'will come'], 1, ' in a few minutes.'],
    ['The printer isn’t printing well. We ', ['are going to run', 'will run'], 0, ' out of ink.'],
    ['Since you ', ['will go', 'are going'], 1, ' to the shops tomorrow, can you buy some more ink?'],
    ['There is a great film on at the cinema. It ', ['starts', 'will start'], 0, ' at 9:00.'],
    ['It’s not worth it. By the time we get there, the film ', ['will start', 'will have started'], 1, '.'],
    ['Do you think John ', ['lends', 'will lend'], 1, ' me his laptop for a few days?'],
    ['I don’t know, but he ', ['will be', 'is being'], 0, ' here soon.'],
    ['Can I have a games console, mum? I promise I ', ['ask', 'won’t ask'], 1, ' you to buy me any more gadgets!'],
    ['OK, I ', ['am getting', 'will get'], 1, ' you the console, but you must keep your promise!'],
    ['Mr Higgins ', ['is giving', 'gives'], 0, ' a demonstration of the new robot tomorrow evening.'],
    ['The lecture ', ['will have started', 'starts'], 1, ' at 6 pm, so we have plenty of time to get there.'],
    ['This time next week, we ', ['’ll be attending', '’ll have attended'], 0, ' the technology exhibition in Boston.'],
    ['By the end of the year, Eric ', ['will be working', 'will have been working'], 1, ' on his new gadget for almost seven months.'],
    ['By this time next month, we ', ['will have completed', 'will be completing'], 0, ' our computer training course.'],
    ['The printer is making funny noises — it ', ['is going to break down', 'will break down'], 0, ', I’m sure.'],
    ['I will call you when I ', ['arrive', 'will arrive'], 0, ' in London.'],
    ['Are you buying Peter a new games console or ', ['will you buy', 'do you buy'], 0, ' him something else?']
  ];

  /* ---------- grammar: purpose / time / result ---------- */
  const PURPOSE = [
    ['Bob rebooted his computer ', ['so that', 'in case', 'so as'], 0, ' the screen would stop freezing.'],
    ['Christine saved her work on a disc ', ['so that', 'in order to', 'so as'], 0, ' she would have an extra copy.'],
    ['Daniel bought a used computer so as ', ['not to', 'to not', 'no to'], 0, ' spend all of his savings.'],
    ['I will not download the file ', ['by the time', 'until', 'while'], 1, ' I’ve installed anti-virus software.'],
    ['The scanner isn’t working. When ', ['do you call', 'will you call', 'have you called'], 1, ' someone to fix it?'],
    ['Richard is ', ['so', 'such', 'very'], 0, ' hooked on the Internet that he even does his shopping online.'],
    ['The robots of the future will have ', ['so', 'such', 'such an'], 1, ' amazing abilities that they can do almost anything.'],
    ['Anne called Frank ', ['so that', 'so as', 'to'], 2, ' ask him about her computer problem.'],
    ['I need a scanner ', ['so that', 'in order', 'in order to'], 2, ' I can transfer these photos to my PC.'],
    ['The IT teacher drew a diagram ', ['to illustrate', 'in case to illustrate', 'so as to illustrate'], 0, ' how a network works.'],
    ['Wendy went online ', ['in order that', 'so as', 'so that'], 1, ' to find some information about her project.'],
    ['Save your files on a USB stick every day ', ['so as', 'in case', 'so that not'], 1, ' something goes wrong with your computer.'],
    ['I’m taking a power bank with me ', ['in case', 'so as', 'until'], 0, ' my phone dies.'],
    ['Click on the link ', ['in order that', 'in order to', 'in case'], 1, ' go to the international site of the online store.'],
    ['Open the file ', ['so that', 'until', 'so as to'], 2, ' check the spelling before you print it.']
  ];

  /* ---------- games ---------- */
  const MATCH_ROUNDS = [
    { title: 'Round 1 · Gadgets: match the description', pairs: [
      ['the tool you use to type words onto a computer', 'a keyboard'],
      ['a machine that lets you put paper documents onto your computer', 'a scanner'],
      ['the most popular Internet search engine', 'Google'],
      ['a program that destroys your computer system', 'a virus'],
      ['an object on your screen that lets you point at things', 'a cursor'],
      ['what you use to click things on the screen', 'a mouse']
    ] },
    { title: 'Round 2 · Computer problems: find the solution', pairs: [
      ['have a virus', 'use anti-virus software to do a full scan'],
      ['can’t connect to the Internet', 'call your Internet service provider'],
      ['the screen is freezing', 'reboot the system'],
      ['lost some files', 'run a search'],
      ['run out of ink', 'buy colour cartridges'],
      ['the computer has crashed', 'take it to the computer service']
    ] },
    { title: 'Round 3 · Technology: word pairs', pairs: [
      ['artificial', 'brain'],
      ['figurative', 'speech'],
      ['emotional', 'response'],
      ['run a', 'search'],
      ['become a', 'reality'],
      ['cater', 'for your needs']
    ] },
    { title: 'Round 4 · Phrasal verbs: match the meaning', pairs: [
      ['break down', 'stop working'],
      ['break into', 'enter by force'],
      ['break up', 'end a relationship'],
      ['break out', 'start suddenly'],
      ['rely on', 'depend on'],
      ['catch on', 'become popular']
    ] }
  ];

  const LAB = [
    { words: ['A', 'keyboard', 'is', 'the', 'tool', 'you', 'use', 'to', 'type'], em: '⌨️' },
    { words: ['My', 'smartphone', 'has', 'a', 'very', 'small', 'screen'], em: '📱' },
    { words: ['Turn', 'the', 'computer', 'off', 'when', 'you', 'leave'], em: '🖥️' },
    { words: ['This', 'program', 'destroys', 'the', 'whole', 'computer', 'system'], em: '🦠' },
    { words: ['I', 'will', 'download', 'the', 'film', 'after', 'dinner'], em: '⬇️' },
    { words: ['Click', 'on', 'this', 'link', 'to', 'go', 'to', 'the', 'online', 'store'], em: '🔗' },
    { words: ['Soon', 'robots', 'will', 'do', 'the', 'household', 'chores'], em: '🤖' },
    { words: ['We', 'are', 'going', 'to', 'buy', 'a', 'new', 'printer'], em: '🖨️' },
    { words: ['Don’t', 'forget', 'to', 'recharge', 'your', 'tablet'], em: '🔋' },
    { words: ['She', 'has', 'just', 'deleted', 'all', 'the', 'files'], em: '🗂️' },
    { words: ['The', 'lecture', 'starts', 'at', 'six', 'pm'], em: '⏰' },
    { words: ['By', 'Friday', 'we', 'will', 'have', 'completed', 'the', 'project'], em: '📅' }
  ];

  const WALL_WORDS = ['smartphone', 'tablet', 'laptop', 'camera', 'e-reader', 'console', 'smartwatch', 'microwave',
    'keyboard', 'mouse', 'monitor', 'printer', 'scanner', 'modem', 'hardware', 'software', 'virus', 'download',
    'reboot', 'cursor', 'server', 'robot', 'invention', 'charger'];

  /* ---------- speaking ---------- */
  const SPEAK_CARDS = [
    { em: '📱', deck: 'Smartphones',
      qs: ['What do you use your smartphone for?', 'How many hours a day do you spend on it?', 'Are phones good for reasons of safety?'],
      model: 'I use my smartphone to send text messages, listen to music and check my email. I spend about two hours a day on it, which is quite a lot. I think phones are good for reasons of safety because you can always call your parents. However, teenagers can get distracted and waste a lot of time.' },
    { em: '💻', deck: 'Computers',
      qs: ['How often do you use a computer?', 'What do you use it for?', 'Do you think computers are good for education? Why (not)?'],
      model: 'I use a computer almost every day. I do my homework, run a search for information and watch videos. I think computers are good for education because you can find information quickly and study online. But you can also get distracted by games.' },
    { em: '🤖', deck: 'Robots',
      qs: ['Would you like to have a robot at home? Why (not)?', 'What household chores could a robot do?', 'Do you believe robots will become a reality?'],
      model: 'I would love to have a household robot because it could vacuum the carpets and mow the lawn. I think robots will become a reality: they will perform boring and dangerous tasks. But I don’t believe they will ever understand figurative speech or show an emotional response.' },
    { em: '🦠', deck: 'Computer problems',
      qs: ['What problems do you usually have with your gadgets?', 'What do you do when your computer crashes?', 'How do you protect your files?'],
      model: 'My gadgets often run out of battery or freeze. When my computer crashes, I reboot the system first. If it doesn’t work, I take it to the computer service. I always save my files on a USB stick in case something goes wrong.' },
    { em: '🏙️', deck: 'Technology & life',
      qs: ['How has technology changed our lives?', 'Do we depend on gadgets too much?', 'What new invention would you like to see?'],
      model: 'Technology has changed our lives a lot: we chat, study and shop online. I think we depend on gadgets too much — we feel lost without our phones. I would like to see an e-reader that never needs charging!' }
  ];

  /* ---------- final: gadget shop ---------- */
  const SHOP_TASKS = [
    { need: 'I want to read books in the sun without hurting my eyes. Something light I can take on holiday.', a: 'e-reader',
      o: ['e-reader', 'laptop', 'console'], emoji: '📖',
      why: 'An e-book reader has a paper-like screen — perfect for reading in the sun.' },
    { need: 'I need to type long documents and work at home and at school. It must be portable.', a: 'laptop',
      o: ['laptop', 'tablet', 'smartwatch'], emoji: '💻',
      why: 'A laptop is a portable computer — perfect for typing long documents anywhere.' },
    { need: 'I want fast Internet access for the whole family so we can watch films online.', a: 'broadband',
      o: ['broadband', 'modem', 'server'], emoji: '🌐',
      why: 'With a broadband connection you get fast access to the Net.' },
    { need: 'My computer has a virus and the screen keeps freezing. I need something to clean it safely.', a: 'antivirus',
      o: ['antivirus', 'scanner', 'power bank'], emoji: '🛡️',
      why: 'Anti-virus software does a full scan and removes the virus.' },
    { need: 'I need to print 40 pages for my project, but my printer has no ink!', a: 'ink',
      o: ['ink', 'paper', 'mousepad'], emoji: '🖨️',
      why: 'You need new ink cartridges before the printer runs out completely.' },
    { need: 'I want to play games on my big TV with my friends.', a: 'console',
      o: ['console', 'smartphone', 'e-reader'], emoji: '🎮',
      why: 'A games console connects to the TV and is made for gaming.' },
    { need: 'I always run out of battery on the way home and I can’t charge my phone.', a: 'power bank',
      o: ['power bank', 'charger', 'USB stick'], emoji: '🔋',
      why: 'A power bank recharges your phone anywhere, even without a socket.' },
    { need: 'I want to know how many steps I take and see my messages without taking out my phone.', a: 'smartwatch',
      o: ['smartwatch', 'robot vacuum', 'tablet'], emoji: '⌚',
      why: 'A smartwatch counts your steps and shows messages on your wrist.' },
    { need: 'Cleaning the carpets takes me two hours every weekend. I want to save time!', a: 'robot-vacuum',
      o: ['robot-vacuum', 'washing machine', 'fridge'], emoji: '🧹',
      why: 'A robot vacuum cleaner does the carpets while you relax.' },
    { need: 'I want to transfer old paper photos onto my computer.', a: 'scanner',
      o: ['scanner', 'printer', 'camera'], emoji: '📠',
      why: 'A scanner puts paper documents and photos onto your computer.' }
  ];

  /* ---------- final: jeopardy (5 categories × 4) ---------- */
  const JEO = [
    { cat: 'Gadgets', qs: [
      ['A small computer you use with a touchscreen, bigger than a phone.', 'a tablet'],
      ['You put ten novels on it and read anywhere.', 'an e-book reader'],
      ['It counts your steps and shows messages on your wrist.', 'a smartwatch'],
      ['Name TWO appliances you find in a kitchen.', 'a fridge, a microwave (oven)']
    ] },
    { cat: 'Computer', qs: [
      ['The tool you use to type words onto a computer.', 'a keyboard'],
      ['What is another word for the computer screen?', 'a monitor'],
      ['Any program on the computer.', 'software'],
      ['Name THREE parts of a computer.', 'keyboard, mouse, monitor, printer, scanner, modem, speakers']
    ] },
    { cat: 'Problems', qs: [
      ['Your screen stops working. It is…', 'freezing'],
      ['Turn it off and on again — in one word.', 'reboot'],
      ['You can’t connect to the Internet. Who do you call?', 'your Internet service provider'],
      ['Oh, no! I’ve accidentally ____ all my files!', 'deleted']
    ] },
    { cat: 'Future Tenses', qs: [
      ['Don’t worry, I ____ (help) you with the printer.', 'will help'],
      ['Look at those clouds! It ____ (rain).', 'is going to rain'],
      ['By 6 pm we ____ (finish) the project.', 'will have finished'],
      ['This time next week I ____ (sit) on a beach.', 'will be sitting']
    ] },
    { cat: 'Word building', qs: [
      ['invent (noun)', 'an invention / an inventor'],
      ['electric (noun)', 'electricity'],
      ['connect (noun)', 'a connection'],
      ['house (adjective) — as in ____ robot', 'household']
    ] }
  ];

  return { VOCAB, RU, KEYWORDS, TILES, STORIES, LISTEN, FUTURE, PURPOSE, MATCH_ROUNDS, LAB, WALL_WORDS, SPEAK_CARDS, SHOP_TASKS, JEO };
})();
