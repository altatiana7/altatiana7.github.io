/* Spotlight 11 · Module 3 — Responsibility — Infinitive vs Gerund — data */
window.TRAINER_DATA = {
  meta: {
    title: "Infinitive vs Gerund",
    subtitle: "Spotlight 11 · Module 3 — Responsibility",
    level: "11 класс · B2",
    grammar: "Infinitive (to + verb) vs Gerund (verb + -ing)"
  },

  /* ---------- LEARN: verb lists (from the charts) ---------- */
  infinitiveVerbs: [
    "agree", "appear", "ask", "be able", "care", "decide", "deserve", "expect",
    "fail", "get", "happen", "have", "hope", "hurry", "intend", "learn",
    "leave", "mean", "offer", "pay", "plan", "prepare", "promise", "refuse",
    "say", "use", "wait", "want", "would like"
  ],
  gerundVerbs: [
    "admit", "advise", "appreciate", "avoid", "can't help", "complete",
    "consider", "delay", "deny", "detest", "discuss", "dislike", "enjoy",
    "escape", "excuse", "finish", "forbid", "get through", "imagine", "keep",
    "mind", "miss", "permit", "postpone", "practice", "quit", "recall",
    "recommend", "report", "suggest"
  ],
  similarVerbs: ["can't stand", "continue", "hate", "like", "love", "prefer", "start"],

  meaningChange: [
    {
      verb: "forget",
      inf: { label: "About the future", ex: "Don't forget to lock the door." },
      ger: { label: "About the past", ex: "I'll never forget going to Disney the first time." }
    },
    {
      verb: "need",
      inf: { label: "It is necessary", ex: "He needs to call his parents." },
      ger: { label: "Passive voice", ex: "The house needs cleaning." }
    },
    {
      verb: "regret",
      inf: { label: "To tell bad news", ex: "We regret to tell you that the flight is canceled." },
      ger: { label: "Not happy about a past action", ex: "I regret being late to class." }
    },
    {
      verb: "remember",
      inf: { label: "About the future", ex: "Remember to water the plants." },
      ger: { label: "About the past", ex: "I remember leaving my phone in the taxi." }
    },
    {
      verb: "stop",
      inf: { label: "In order to do something", ex: "I stopped to use the restroom." },
      ger: { label: "To end an activity", ex: "I stopped eating junk food." }
    },
    {
      verb: "try",
      inf: { label: "Do something not easy", ex: "I will try to lose weight." },
      ger: { label: "Test or experiment", ex: "I tried taking aspirin, but it didn't help." }
    }
  ],

  /* ---------- Spotlight 11 Module 3: Responsibility vocabulary ---------- */
  vocab: [
    { w: "responsibility", ru: "ответственность", ex: "You have a responsibility to help others." },
    { w: "responsible", ru: "ответственный", ex: "She is responsible for the project." },
    { w: "irresponsible", ru: "безответственный", ex: "It is irresponsible to break the rules." },
    { w: "duty", ru: "обязанность", ex: "It is your duty to obey the law." },
    { w: "right", ru: "право", ex: "Everyone has the right to education." },
    { w: "crime", ru: "преступление", ex: "Stealing is a crime." },
    { w: "criminal", ru: "преступник", ex: "The criminal was caught by the police." },
    { w: "victim", ru: "жертва", ex: "The victim reported the theft." },
    { w: "steal", ru: "красть", ex: "He tried to steal a bike." },
    { w: "theft", ru: "кража", ex: "The theft happened on the bus." },
    { w: "rob", ru: "грабить", ex: "They tried to rob the bank." },
    { w: "robbery", ru: "ограбление", ex: "The robbery was reported to the police." },
    { w: "burglar", ru: "взломщик, вор-домушник", ex: "A burglar broke into the house." },
    { w: "police", ru: "полиция", ex: "The police arrived quickly." },
    { w: "law", ru: "закон", ex: "You must obey the law." },
    { w: "legal", ru: "законный", ex: "It is legal to drive at 18." },
    { w: "illegal", ru: "незаконный", ex: "Speeding is illegal." },
    { w: "court", ru: "суд", ex: "The case went to court." },
    { w: "judge", ru: "судья", ex: "The judge listened to the witness." },
    { w: "prison", ru: "тюрьма", ex: "He was sent to prison." },
    { w: "guilty", ru: "виновный", ex: "The court found him guilty." },
    { w: "innocent", ru: "невиновный", ex: "She is innocent — she didn't do it." },
    { w: "witness", ru: "свидетель", ex: "A witness saw the thief." },
    { w: "evidence", ru: "доказательства", ex: "The police found new evidence." },
    { w: "report", ru: "сообщать, заявлять", ex: "Please report the theft to the police." },
    { w: "take responsibility", ru: "брать на себя ответственность", ex: "He took responsibility for the mistake." },
    { w: "be responsible for", ru: "отвечать за", ex: "You are responsible for your homework." },
    { w: "have the right to", ru: "иметь право", ex: "You have the right to speak." },
    { w: "break the law", ru: "нарушать закон", ex: "Don't break the law." },
    { w: "protect", ru: "защищать", ex: "We must protect our rights." }
  ],

  /* ---------- WHICH ONE: 24 questions (to + verb vs verb-ing) ---------- */
  whichOne: [
    { s: "They want ______ gold in the mountains.", v: "find", a: "to find", b: "finding", c: 0, hint: "⛏️", img: "img/gold-panning.jpg", alt: "Two people panning for gold in a mountain stream", why: "want + to-infinitive: want to find." },
    { s: "She enjoys ______ books in the evening.", v: "read", a: "to read", b: "reading", c: 1, hint: "📚", why: "enjoy + gerund: enjoy reading." },
    { s: "He decided ______ on a diet.", v: "go", a: "to go", b: "going", c: 0, hint: "🥗", why: "decide + to-infinitive: decide to go." },
    { s: "We avoided ______ in the rain.", v: "walk", a: "to walk", b: "walking", c: 1, hint: "☔", why: "avoid + gerund: avoid walking." },
    { s: "I hope ______ you again soon.", v: "see", a: "to see", b: "seeing", c: 0, hint: "👋", why: "hope + to-infinitive: hope to see." },
    { s: "They finished ______ their homework.", v: "do", a: "to do", b: "doing", c: 1, hint: "✏️", why: "finish + gerund: finish doing." },
    { s: "She promised ______ me with the project.", v: "help", a: "to help", b: "helping", c: 0, hint: "🤝", why: "promise + to-infinitive: promise to help." },
    { s: "He suggested ______ to the park.", v: "go", a: "to go", b: "going", c: 1, hint: "🌳", why: "suggest + gerund: suggest going." },
    { s: "We plan ______ our holiday in July.", v: "spend", a: "to spend", b: "spending", c: 0, hint: "🏖️", why: "plan + to-infinitive: plan to spend." },
    { s: "I don't mind ______ late.", v: "work", a: "to work", b: "working", c: 1, hint: "⏰", why: "mind + gerund: mind working." },
    { s: "She refused ______ the truth.", v: "tell", a: "to tell", b: "telling", c: 0, hint: "🤐", why: "refuse + to-infinitive: refuse to tell." },
    { s: "He keeps ______ his room clean.", v: "tidy", a: "to tidy", b: "tidying", c: 1, hint: "🧹", why: "keep + gerund: keep tidying." },
    { s: "They learned ______ a bike.", v: "ride", a: "to ride", b: "riding", c: 0, hint: "🚲", why: "learn + to-infinitive: learn to ride." },
    { s: "I can't help ______ when I'm nervous.", v: "laugh", a: "to laugh", b: "laughing", c: 1, hint: "😂", why: "can't help + gerund: can't help laughing." },
    { s: "We expect ______ the results tomorrow.", v: "get", a: "to get", b: "getting", c: 0, hint: "📊", why: "expect + to-infinitive: expect to get." },
    { s: "She considered ______ a new job.", v: "take", a: "to take", b: "taking", c: 1, hint: "💼", why: "consider + gerund: consider taking." },
    { s: "He failed ______ the test.", v: "pass", a: "to pass", b: "passing", c: 0, hint: "📝", why: "fail + to-infinitive: fail to pass." },
    { s: "I look forward to ______ you.", v: "meet", a: "to meet", b: "meeting", c: 1, hint: "💛", why: "look forward to + gerund: look forward to meeting." },
    { s: "They stopped ______ fast food.", v: "eat", a: "to eat", b: "eating", c: 1, hint: "🍔", why: "stop + gerund = end an activity: stop eating." },
    { s: "She agreed ______ the contract.", v: "sign", a: "to sign", b: "signing", c: 0, hint: "✍️", why: "agree + to-infinitive: agree to sign." },
    { s: "He denied ______ the money.", v: "take", a: "to take", b: "taking", c: 1, hint: "💵", why: "deny + gerund: deny taking." },
    { s: "We need ______ our parents.", v: "call", a: "to call", b: "calling", c: 0, hint: "📞", why: "need + to-infinitive = it is necessary: need to call." },
    { s: "I remember ______ my keys at home.", v: "leave", a: "to leave", b: "leaving", c: 1, hint: "🔑", why: "remember + gerund = about the past: remember leaving." },
    { s: "Don't forget ______ the door.", v: "lock", a: "to lock", b: "locking", c: 0, hint: "🚪", why: "forget + to-infinitive = about the future: forget to lock." }
  ],

  /* ---------- LISTENING: 3 tracks x 6 questions = 18 ---------- */
  listening: [
    {
      id: "police",
      title: "Track 1 · At the Police Station",
      emoji: "🚓",
      level: "A2–B1 · диалог",
      transcript: "Officer: Good morning. How can I help you? Anna: Hello. I want to report a theft. Someone stole my bag on the bus. Officer: When did it happen? Anna: This morning at eight. I was going to school. Officer: Did you see the thief? Anna: No, I didn't. But I remember seeing a man in a black jacket. Officer: Thank you. We will try to find your bag. Please don't forget to come to the station tomorrow. Anna: I promise to come. Thank you for helping.",
      questions: [
        { q: "What does Anna want to do?", opts: ["report a theft", "buy a bag", "go to school"], c: 0, why: "She says: I want to report a theft." },
        { q: "When did the theft happen?", opts: ["in the evening", "this morning at eight", "yesterday"], c: 1, why: "This morning at eight." },
        { q: "Where was Anna?", opts: ["at home", "on the bus", "at the station"], c: 1, why: "Someone stole my bag on the bus." },
        { q: "Did Anna see the thief?", opts: ["yes, clearly", "no", "yes, his face"], c: 1, why: "No, I didn't. But I remember seeing a man…" },
        { q: "What does the officer promise?", opts: ["to find the bag", "to forget", "to go to school"], c: 0, why: "We will try to find your bag." },
        { q: "What does Anna promise?", opts: ["to come tomorrow", "to forget", "to steal"], c: 0, why: "I promise to come." }
      ]
    },
    {
      id: "rights",
      title: "Track 2 · My Rights and Duties",
      emoji: "⚖️",
      level: "B1 · интервью",
      transcript: "Interviewer: What are your rights at school? Student: I have the right to learn in a safe place. I also have the right to be listened to. Interviewer: And your duties? Student: I must respect my teachers and classmates. I must not break the school rules. I am responsible for my homework. Interviewer: Do you enjoy studying? Student: Yes, I enjoy learning new things. I don't mind doing difficult tasks. I want to get good marks and go to university.",
      questions: [
        { q: "What right does the student have?", opts: ["to learn in a safe place", "to break rules", "to be late"], c: 0, why: "I have the right to learn in a safe place." },
        { q: "What must the student do?", opts: ["respect teachers", "break rules", "steal"], c: 0, why: "I must respect my teachers and classmates." },
        { q: "Is the student responsible for homework?", opts: ["yes", "no", "sometimes"], c: 0, why: "I am responsible for my homework." },
        { q: "Does the student enjoy learning?", opts: ["yes", "no", "a little"], c: 0, why: "Yes, I enjoy learning new things." },
        { q: "What does the student want to do?", opts: ["get good marks", "leave school", "break rules"], c: 0, why: "I want to get good marks and go to university." },
        { q: "What doesn't the student mind?", opts: ["doing difficult tasks", "learning", "respecting"], c: 0, why: "I don't mind doing difficult tasks." }
      ]
    },
    {
      id: "bernardo",
      title: "Track 3 · Bernardo's New Life",
      emoji: "🥗",
      level: "B1 · монолог",
      transcript: "My friend Bernardo wanted to eat hamburgers every day. But he was gaining weight, so he decided to go on a diet. He stopped eating fast food and learned to buy more fruit and vegetables. He considered dropping more weight. I suggested joining a gym. Bernardo disliked exercising, but he agreed to try it. Now he exercises every day and he is looking forward to losing more weight.",
      questions: [
        { q: "What did Bernardo want to eat?", opts: ["hamburgers", "fruit", "vegetables"], c: 0, why: "He wanted to eat hamburgers every day." },
        { q: "Why did he go on a diet?", opts: ["he was gaining weight", "he was hungry", "he liked diets"], c: 0, why: "He was gaining weight." },
        { q: "What did he stop doing?", opts: ["eating fast food", "exercising", "buying fruit"], c: 0, why: "He stopped eating fast food." },
        { q: "What did he learn to do?", opts: ["buy fruit and vegetables", "eat hamburgers", "gain weight"], c: 0, why: "He learned to buy more fruit and vegetables." },
        { q: "What did Bernardo dislike?", opts: ["exercising", "eating fruit", "going to the gym"], c: 0, why: "Bernardo disliked exercising, but he agreed to try it." },
        { q: "What is he looking forward to?", opts: ["losing more weight", "eating hamburgers", "stopping"], c: 0, why: "He is looking forward to losing more weight." }
      ]
    }
  ],

  /* Listen & Choose: hear the form (8) */
  listenChoose: [
    { audio: "I want to swim.", a: "to swim", b: "swimming", c: 0, why: "want + to-infinitive." },
    { audio: "I enjoy swimming.", a: "to swim", b: "swimming", c: 1, why: "enjoy + gerund." },
    { audio: "She decided to leave.", a: "to leave", b: "leaving", c: 0, why: "decide + to-infinitive." },
    { audio: "He finished reading.", a: "to read", b: "reading", c: 1, why: "finish + gerund." },
    { audio: "We plan to travel.", a: "to travel", b: "traveling", c: 0, why: "plan + to-infinitive." },
    { audio: "They avoid talking.", a: "to talk", b: "talking", c: 1, why: "avoid + gerund." },
    { audio: "I hope to see you.", a: "to see", b: "seeing", c: 0, why: "hope + to-infinitive." },
    { audio: "She keeps smiling.", a: "to smile", b: "smiling", c: 1, why: "keep + gerund." }
  ],

  /* ---------- CLOZE READING: 3 texts ---------- */
  cloze: [
    {
      id: "bernardo",
      title: "Bernardo's Diet",
      level: "B1",
      intro: "Choose infinitive or gerund for the verbs in the boxes.",
      parts: [
        { t: "My friend Bernardo wants " }, { v: "eat", a: "to eat", b: "eating", c: 0 },
        { t: " McDonald's hamburgers. But he had a problem. He was gaining weight. He decided " }, { v: "go", a: "to go", b: "going", c: 0 },
        { t: " on a diet. He stopped " }, { v: "get", a: "to get", b: "getting", c: 1 },
        { t: " fast food and learned " }, { v: "buy", a: "to buy", b: "buying", c: 0 },
        { t: " more fruit and vegetables. After a month, he had lost a few pounds. But he considered " }, { v: "drop", a: "to drop", b: "dropping", c: 1 },
        { t: " more. I suggested " }, { v: "join", a: "to join", b: "joining", c: 1 },
        { t: " a gym. Bernardo disliked " }, { v: "exercise", a: "to exercise", b: "exercising", c: 1 },
        { t: ", but he agreed " }, { v: "try", a: "to try", b: "trying", c: 0 },
        { t: " it. Now he exercises every day, and he looks better. He's looking forward to " }, { v: "lose", a: "to lose", b: "losing", c: 1 },
        { t: " more weight." }
      ]
    },
    {
      id: "responsibility",
      title: "Rights and Duties",
      level: "B1 · Spotlight 11 Module 3",
      intro: "Choose infinitive or gerund for the verbs in the boxes.",
      parts: [
        { t: "Every teenager wants " }, { v: "have", a: "to have", b: "having", c: 0 },
        { t: " rights, but also duties. At school, you need " }, { v: "respect", a: "to respect", b: "respecting", c: 0 },
        { t: " your teachers. You should try " }, { v: "keep", a: "to keep", b: "keeping", c: 0 },
        { t: " the classroom clean. If you see a problem, you plan " }, { v: "report", a: "to report", b: "reporting", c: 0 },
        { t: " it to a teacher. Don't forget " }, { v: "bring", a: "to bring", b: "bringing", c: 0 },
        { t: " your homework. Remember " }, { v: "be", a: "to be", b: "being", c: 0 },
        { t: " responsible for your actions. If you make a mistake, admit " }, { v: "make", a: "to make", b: "making", c: 1 },
        { t: " it. Enjoy " }, { v: "learn", a: "to learn", b: "learning", c: 1 },
        { t: " new things and don't avoid " }, { v: "do", a: "to do", b: "doing", c: 1 },
        { t: " your best. I hope " }, { v: "help", a: "to help", b: "helping", c: 0 },
        { t: " you understand." }
      ]
    },
    {
      id: "pip",
      title: "Pip's Dream (after Dickens)",
      level: "B1–B2 · Literature",
      intro: "Choose infinitive or gerund for the verbs in the boxes.",
      parts: [
        { t: "Pip wanted " }, { v: "be", a: "to be", b: "being", c: 0 },
        { t: " a gentleman. He hoped " }, { v: "meet", a: "to meet", b: "meeting", c: 0 },
        { t: " Miss Havisham. He didn't mind " }, { v: "wait", a: "to wait", b: "waiting", c: 1 },
        { t: " for her. He tried " }, { v: "speak", a: "to speak", b: "speaking", c: 0 },
        { t: " politely. He stopped " }, { v: "cry", a: "to cry", b: "crying", c: 1 },
        { t: " and smiled. He promised " }, { v: "come", a: "to come", b: "coming", c: 0 },
        { t: " again. He considered " }, { v: "leave", a: "to leave", b: "leaving", c: 1 },
        { t: " the house, but he decided " }, { v: "stay", a: "to stay", b: "staying", c: 0 },
        { t: ". He enjoyed " }, { v: "read", a: "to read", b: "reading", c: 1 },
        { t: " books in the library. He refused " }, { v: "tell", a: "to tell", b: "telling", c: 0 },
        { t: " anyone his secret." }
      ]
    }
  ],

  /* ---------- OPEN QUESTIONS (speaking) ---------- */
  openQuestions: [
    { q: "What have you stopped doing recently?", model: "I have stopped eating junk food. I stopped drinking cola last month.", tip: "stop + -ing = end an activity" },
    { q: "What do you want to do on your next vacation?", model: "I want to travel to the mountains. I hope to see the sea.", tip: "want / hope + to-infinitive" },
    { q: "Have you ever refused to help someone?", model: "Yes, I once refused to help a stranger because I was in a hurry.", tip: "refuse + to-infinitive" },
    { q: "What is something you are thinking of doing next year?", model: "I am thinking of joining a sports club next year.", tip: "think of + -ing" },
    { q: "What do you enjoy doing in your free time?", model: "I enjoy reading books and playing football with my friends.", tip: "enjoy + -ing" },
    { q: "What are you responsible for at home?", model: "I am responsible for washing the dishes and tidying my room.", tip: "be responsible for + -ing / noun" },
    { q: "Have you ever forgotten to do something important?", model: "Yes, I forgot to bring my homework yesterday. I remember leaving it at home.", tip: "forget to do = future · remember doing = past" },
    { q: "What do you plan to do after school?", model: "I plan to do my homework and then go for a walk.", tip: "plan + to-infinitive" },
    { q: "What don't you mind doing?", model: "I don't mind helping my classmates with difficult tasks.", tip: "mind + -ing" },
    { q: "What would you like to learn?", model: "I would like to learn to play the guitar.", tip: "would like + to-infinitive" },
    { q: "Have you ever tried doing something difficult?", model: "Yes, I tried taking part in a competition. It was not easy, but I didn't give up.", tip: "try + -ing = test / experiment" },
    { q: "What do you want to avoid doing?", model: "I want to avoid breaking the school rules and being late.", tip: "avoid + -ing" },
    { q: "What do you hope to achieve this year?", model: "I hope to improve my English and to get better marks.", tip: "hope + to-infinitive" },
    { q: "What are you looking forward to doing this weekend?", model: "I'm looking forward to meeting my friends and watching a film.", tip: "look forward to + -ing" },
    { q: "Have you ever regretted saying something?", model: "Yes, I regret telling a secret because it hurt my friend's feelings.", tip: "regret + -ing = feel sorry about a past action" },
    { q: "What should people avoid doing online?", model: "People should avoid sharing private information and posting unkind comments.", tip: "avoid + -ing" }
  ],

  /* ---------- CORRECT OR WRONG: 16 ---------- */
  correctWrong: [
    { s: "Lisa is walking to the store to buying some groceries.", ok: false, fix: "Lisa is walking to the store to buy some groceries.", why: "to + verb for purpose: to buy." },
    { s: "She enjoys to read books.", ok: false, fix: "She enjoys reading books.", why: "enjoy + gerund." },
    { s: "He decided going home.", ok: false, fix: "He decided to go home.", why: "decide + to-infinitive." },
    { s: "I don't mind to wait.", ok: false, fix: "I don't mind waiting.", why: "mind + gerund." },
    { s: "They want finding gold.", ok: false, fix: "They want to find gold.", why: "want + to-infinitive." },
    { s: "He suggested to go to the park.", ok: false, fix: "He suggested going to the park.", why: "suggest + gerund (no to)." },
    { s: "We plan spending our holiday in July.", ok: false, fix: "We plan to spend our holiday in July.", why: "plan + to-infinitive." },
    { s: "She promised helping me.", ok: false, fix: "She promised to help me.", why: "promise + to-infinitive." },
    { s: "I look forward to meet you.", ok: false, fix: "I look forward to meeting you.", why: "look forward to + gerund (to is a preposition here)." },
    { s: "He keeps to tidy his room.", ok: false, fix: "He keeps tidying his room.", why: "keep + gerund." },
    { s: "She refused to tell the truth.", ok: true, fix: "She refused to tell the truth.", why: "Correct! refuse + to-infinitive." },
    { s: "They finished doing their homework.", ok: true, fix: "They finished doing their homework.", why: "Correct! finish + gerund." },
    { s: "I can't help to laugh.", ok: false, fix: "I can't help laughing.", why: "can't help + gerund." },
    { s: "He denied to take the money.", ok: false, fix: "He denied taking the money.", why: "deny + gerund." },
    { s: "We expect getting the results tomorrow.", ok: false, fix: "We expect to get the results tomorrow.", why: "expect + to-infinitive." },
    { s: "She considered to take a new job.", ok: false, fix: "She considered taking a new job.", why: "consider + gerund." }
  ],

  /* ---------- TEST: 20 MCQ ---------- */
  test: [
    { q: "She enjoys ______ in the park.", opts: ["to run", "running", "run", "runs"], c: 1, why: "enjoy + gerund." },
    { q: "They decided ______ the museum.", opts: ["to visit", "visiting", "visit", "visits"], c: 0, why: "decide + to-infinitive." },
    { q: "I don't mind ______ late.", opts: ["to help", "help", "helping", "helps"], c: 2, why: "mind + gerund." },
    { q: "He promised ______ the truth.", opts: ["telling", "to tell", "tell", "tells"], c: 1, why: "promise + to-infinitive." },
    { q: "We look forward to ______ you.", opts: ["to see", "see", "seeing", "sees"], c: 2, why: "look forward to + gerund." },
    { q: "She refused ______ the door.", opts: ["opening", "to open", "open", "opens"], c: 1, why: "refuse + to-infinitive." },
    { q: "He keeps ______ his bike.", opts: ["to clean", "clean", "cleaning", "cleans"], c: 2, why: "keep + gerund." },
    { q: "I remember ______ my phone at home.", opts: ["to leave", "leave", "leaving", "leaves"], c: 2, why: "remember + gerund = past." },
    { q: "Don't forget ______ your homework.", opts: ["doing", "do", "to do", "does"], c: 2, why: "forget + to-infinitive = future." },
    { q: "They suggested ______ a taxi.", opts: ["to take", "take", "taking", "takes"], c: 2, why: "suggest + gerund." },
    { q: "I stopped ______ junk food.", opts: ["to eat", "eat", "eating", "eats"], c: 2, why: "stop + gerund = quit." },
    { q: "He agreed ______ the contract.", opts: ["signing", "to sign", "sign", "signs"], c: 1, why: "agree + to-infinitive." },
    { q: "A person who steals is a ______.", opts: ["victim", "witness", "thief", "judge"], c: 2, why: "thief = вор." },
    { q: "You have the ______ to education.", opts: ["crime", "right", "prison", "theft"], c: 1, why: "right = право." },
    { q: "To break the law is ______.", opts: ["legal", "illegal", "responsible", "innocent"], c: 1, why: "illegal = незаконный." },
    { q: "A person who sees a crime is a ______.", opts: ["witness", "criminal", "victim", "burglar"], c: 0, why: "witness = свидетель." },
    { q: "The opposite of guilty is ______.", opts: ["innocent", "responsible", "illegal", "lazy"], c: 0, why: "innocent = невиновный." },
    { q: "You ______ for your homework.", opts: ["are guilty", "are responsible", "are illegal", "are thieves"], c: 1, why: "be responsible for = отвечать за." },
    { q: "I stopped to smoke. It means…", opts: ["I quit smoking", "I paused in order to smoke", "I never smoked", "I want to smoke"], c: 1, why: "stop + to-infinitive = in order to do something." },
    { q: "The house needs cleaning. It means…", opts: ["someone needs to clean it", "it needs to be cleaned", "cleaning is a hobby", "the house is clean"], c: 1, why: "need + gerund = passive voice." }
  ],

  /* ---------- BATTLE ROUND: 24 (Spotlight 11 Module 3) ---------- */
  battle: [
    { cat: "Grammar", q: "She enjoys ______ in the park.", opts: ["to run", "running", "run", "runs"], c: 1, why: "enjoy + gerund." },
    { cat: "Grammar", q: "They decided ______ the museum.", opts: ["to visit", "visiting", "visit", "visits"], c: 0, why: "decide + to-infinitive." },
    { cat: "Grammar", q: "I don't mind ______ late.", opts: ["to help", "help", "helping", "helps"], c: 2, why: "mind + gerund." },
    { cat: "Grammar", q: "He promised ______ the truth.", opts: ["telling", "to tell", "tell", "tells"], c: 1, why: "promise + to-infinitive." },
    { cat: "Grammar", q: "We look forward to ______ you.", opts: ["to see", "see", "seeing", "sees"], c: 2, why: "look forward to + gerund." },
    { cat: "Grammar", q: "She refused ______ the door.", opts: ["opening", "to open", "open", "opens"], c: 1, why: "refuse + to-infinitive." },
    { cat: "Grammar", q: "He keeps ______ his bike.", opts: ["to clean", "clean", "cleaning", "cleans"], c: 2, why: "keep + gerund." },
    { cat: "Grammar", q: "I remember ______ my phone at home.", opts: ["to leave", "leave", "leaving", "leaves"], c: 2, why: "remember + gerund = past." },
    { cat: "Grammar", q: "Don't forget ______ your homework.", opts: ["doing", "do", "to do", "does"], c: 2, why: "forget + to-infinitive = future." },
    { cat: "Grammar", q: "They suggested ______ a taxi.", opts: ["to take", "take", "taking", "takes"], c: 2, why: "suggest + gerund." },
    { cat: "Grammar", q: "I stopped ______ junk food.", opts: ["to eat", "eat", "eating", "eats"], c: 2, why: "stop + gerund = quit." },
    { cat: "Grammar", q: "He agreed ______ the contract.", opts: ["signing", "to sign", "sign", "signs"], c: 1, why: "agree + to-infinitive." },
    { cat: "Vocabulary", q: "A person who steals is a ______.", opts: ["victim", "witness", "thief", "judge"], c: 2, why: "thief = вор." },
    { cat: "Vocabulary", q: "You have the ______ to education.", opts: ["crime", "right", "prison", "theft"], c: 1, why: "right = право." },
    { cat: "Vocabulary", q: "To break the law is ______.", opts: ["legal", "illegal", "responsible", "innocent"], c: 1, why: "illegal = незаконный." },
    { cat: "Vocabulary", q: "A person who sees a crime is a ______.", opts: ["witness", "criminal", "victim", "burglar"], c: 0, why: "witness = свидетель." },
    { cat: "Vocabulary", q: "The opposite of guilty is ______.", opts: ["innocent", "responsible", "illegal", "lazy"], c: 0, why: "innocent = невиновный." },
    { cat: "Vocabulary", q: "You ______ for your homework.", opts: ["are guilty", "are responsible", "are illegal", "are thieves"], c: 1, why: "be responsible for = отвечать за." },
    { cat: "Vocabulary", q: "A burglar ______ into houses.", opts: ["breaks", "reports", "enjoys", "promises"], c: 0, why: "break into = врываться." },
    { cat: "Vocabulary", q: "Evidence helps the judge find the ______ person.", opts: ["guilty", "innocent", "responsible", "legal"], c: 0, why: "guilty = виновный." },
    { cat: "Listening", q: "Listen: “I want to report a theft.” What does the speaker want?", opts: ["report a theft", "buy a bag", "go home"], c: 0, why: "I want to report a theft.", audio: "I want to report a theft." },
    { cat: "Listening", q: "Listen: “She enjoys reading.” What form is used?", opts: ["gerund", "infinitive", "past simple"], c: 0, why: "reading = gerund after enjoy.", audio: "She enjoys reading." },
    { cat: "Reading", q: "“He stopped to use the restroom.” Why did he stop?", opts: ["in order to use it", "to end eating", "to buy food"], c: 0, why: "stop + to-infinitive = in order to do something." },
    { cat: "Reading", q: "“The house needs cleaning.” What does it mean?", opts: ["it needs to be cleaned", "he needs to clean", "cleaning is his hobby"], c: 0, why: "need + gerund = passive." }
  ]
};
