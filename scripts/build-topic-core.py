#!/usr/bin/env python3
"""Build topic-core/data.js from TOPIC CORE book chapters (A..Q .gz, JSON inside gzip).

Source chapters live in the EGE-train-for-teacher repo:
  program/topic-core/A.gz .. Q.gz   (each: gzip-compressed JSON {title, sections, notes})
Download them into scripts/topic-core-src/ and run:
  python3 scripts/build-topic-core.py

Output: topic-core/data.js  (window.TOPIC_CORE = {...})
All tasks are transferred with answers where the book's key provides them;
the full answer-key text of every topic is kept as fallback.
"""
import gzip, json, re, sys, os, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'scripts', 'topic-core-src')
OUT = os.path.join(ROOT, 'topic-core', 'data.js')

PART_LABELS = {
    1: 'Чтение и ключевые идеи',
    2: 'Лексический банк',
    3: 'Словообразование',
    4: 'Лексическая практика',
    5: 'Говорение',
    6: 'Письмо',
    7: 'Topic Break',
    8: 'Ключи',
}

CYR = re.compile(r'[\u0400-\u04FF]')


def load_topic(letter):
    with gzip.open(os.path.join(SRC, f'{letter}.gz'), 'rb') as fh:
        return json.loads(fh.read())


def full_text(d):
    seen, pages = set(), []
    for sec in d.get('sections', []):
        for blk in sec:
            if not blk:
                continue
            key = (blk[0], blk[1])
            if key in seen:
                continue
            seen.add(key)
            pages.append(blk)
    pages.sort(key=lambda b: b[0])
    return pages


SECTION_MARKERS = [
    (1, re.compile(r'^\s*(?:READING\s*(?:&|AND)\s*KEY\s*IDEAS)\s*(?:[·:].*)?$', re.I)),
    (2, re.compile(r'^\s*(?:ESSENTIAL\s+VOCABULARY|VOCABULARY\s+BANK)\s*(?:[·:].*)?$', re.I)),
    (3, re.compile(r'^\s*WORD\s+FORMATION(?:\s+PATTERNS)?\s*$', re.I)),
    (4, re.compile(r'^\s*LEXICAL\s+PRACTICE(?:\s*[·:].*)?$', re.I)),
    (5, re.compile(r'^\s*SPEAKING(?:\s+TASK.*)?\s*$', re.I)),
    (6, re.compile(r'^\s*WRITING(?:\s+TASK.*)?\s*$', re.I)),
    (7, re.compile(r'^\s*TOPIC\s+BREAK(?:\s*[·:].*)?\s*$', re.I)),
    (8, re.compile(r'^\s*ANSWER\s+KEY(?:\s*&.*)?\s*$', re.I)),
]


def split_parts(pages):
    """Return {1..8: text} split on the book's part headers.

    Header formats vary between chapters:
      "T O P I C E · PA R T 0 4", "PA R T 0 4", "01 / READING & KEY IDEAS",
      or plain section lines like "WORD FORMATION PATTERNS", "ANSWER KEY".
    """
    text = '\n\n'.join(b[1] for b in pages)
    marks = []
    for m in re.finditer(r'(?:^|\n)\s*(?:T\s*O\s*P\s*I\s*C\s*[A-Z]?\s*·\s*)?PA\s*R\s*T\s*0\s*(\d)', text):
        marks.append((int(m.group(1)), m.start()))
    for m in re.finditer(r'(?:^|\n)\s*PART\s*(\d)\s*[·.\u00b7\u2013-]', text):
        marks.append((int(m.group(1)), m.start()))
    for m in re.finditer(r'(?:^|\n)\s*0(\d)\s*/\s*[A-Z]', text):
        marks.append((int(m.group(1)), m.start()))
    # "ANSWER KEY" broken across lines ("ANSWER" ... "KEY")
    for m in re.finditer(r'(?m)^\s*ANSWER\s*$', text):
        if re.search(r'KEY', text[m.end():m.end() + 160]):
            marks.append((8, m.start()))
    for i, line in enumerate(re.finditer(r'(?m)^[^\n]{0,80}$', text)):
        for num, rx in SECTION_MARKERS:
            if rx.match(line.group(0)):
                marks.append((num, line.start()))
                break
    if not marks:
        return {1: text}
    marks.sort(key=lambda x: x[1])
    # keep only markers with increasing part numbers (later sub-headings of a part are ignored)
    dedup = []
    for n, pos in marks:
        if dedup and n <= dedup[-1][0]:
            continue
        dedup.append((n, pos))
    parts = {}
    for i, (n, pos) in enumerate(dedup):
        end = dedup[i + 1][1] if i + 1 < len(dedup) else len(text)
        chunk = text[pos:end]
        if n in parts:
            parts[n] += '\n\n' + chunk
        else:
            parts[n] = chunk
    return parts


def split_key_parts(key_text):
    """Answer-key section -> {part_number: fragment_text}."""
    out = {}
    marks = []
    for m in re.finditer(r'(?im)^\s*PART\s*(\d)\b', key_text):
        marks.append((int(m.group(1)), m.start()))
    if marks:
        for i, (n, pos) in enumerate(marks):
            end = marks[i + 1][1] if i + 1 < len(marks) else len(key_text)
            out.setdefault(n, '')
            out[n] += key_text[pos:end] + '\n'
    else:
        out[0] = key_text
    return out


KEY_LABEL = r'(?:Task|Exercise|Practice|Text|Round|Mission|Case|Vocabulary matching|Vocabulary|Reading comprehension|Collocations|Translation|Prepositions|Word [Ff]ormation|Lexical [Pp]ractice|Clues|\u0415\u0413\u042d\s*30[\u2013-]36|30[\u2013-]36|25[\u2013-]29)'


def parse_key_lists(fragment):
    """Collect answer-list fragments: 'Task 2 - 1 maintain; 2 ...' / 'Exercise 1: a, b, c' / '1 A, 2 D, ...'.
    Labels: any 'Word(s):' line start, or bare known headings like 'Reading comprehension'.
    Returns list of (label, [answers]) in order of appearance."""
    fragment = re.sub(r'(?im)^\s*(?:sample|suggested)\s+(?:answers?|translations?|ideas)\s*[:\u2013-]?\s*', '', fragment)
    colon_rx = re.compile(r'(?m)^\s*[A-Z\u0410-\u042f\d][^\n:]{0,50}:\s*')
    dash_rx = re.compile(r'(?im)^\s*(?:Task|Exercise|Practice|Text|Round|Mission|Case|Part)\b[^\n:]{0,30}?\s[-\u2013]\s+')
    # inline known labels ("...misunderstandings. Task 2: ...") and bare numbers ("...injury. 2: competitive")
    mid_rx = re.compile(r'(?i)\b(?:Task|Exercise|Practice|Text|Round|Mission|Case|Part)\s+\d?[^\n:]{0,24}[:\-]\s*')
    num_rx = re.compile(r'(?m)(?:^|[.;]\s)(\d{1,2})\s*[:\-]\s*')
    head_rx = re.compile(r'(?im)^\s*(Reading|Vocabulary|Task|Exercise|Practice|Text|Collocations|'
                         r'Translation|Prepositions|Correction|Lexical|Word|Complete|Choose|Fill|'
                         r'Put|Match|Translate|Find|Guess|Build|Upgrade)\b[^\n:.]{0,40}$')
    mids = [m for m in mid_rx.finditer(fragment)]
    nums = [m for m in num_rx.finditer(fragment)
            if not re.match(r'\s*\d\s*[.):]', fragment[m.end():m.end() + 8])]
    matches = sorted(list(colon_rx.finditer(fragment)) + list(head_rx.finditer(fragment)) +
                     list(dash_rx.finditer(fragment)) + mids + nums,
                     key=lambda m: (m.start(), m.end()))
    # drop matches nested inside a previous match span
    spans, last_end = [], -1
    for m in matches:
        if m.start() < last_end:
            continue
        spans.append((m.start(), m.end()))
        last_end = m.end()
    lists = []
    for i, (ms, me) in enumerate(spans):
        end = spans[i + 1][0] if i + 1 < len(spans) else min(len(fragment), me + 700)
        body = fragment[me:end].strip()
        answers = extract_answers(body)
        if answers:
            lists.append((fragment[ms:me].strip(), answers))
    return lists


def extract_answers(body):
    """Pull answers out of a key fragment body."""
    body = body.replace('(sample answers)', '').replace('(suggested)', '').replace('(sample translations)', '')
    body = body.replace('(memorization also accepted)', '').replace('(suggested ideas)', '')
    body = re.sub(r'(?i)^(?:sample|suggested|possible)\s+(?:answers?|translations?|ideas?)\s*[:\u2013-]\s*', '', body.strip())
    # "30: 3 (taking), 31: 1 (keep)" / "30 – 1 (deal)"
    paren = re.findall(r'\d{2}\s*[:\u2013-]\s*\d\s*\(([^)]+)\)', body)
    if len(paren) >= 3:
        return [p.strip() for p in paren]
    # numbered items: "1 fitness; 2 inactivity." / "1. foo. 2. bar." / "25 inactivity; 26 fitness;"
    items = []
    for m in re.finditer(r'(?:^|[;.\n])\s*(\d{1,2})\s*[.:)]?\s*([^;.\n]+)', body):
        val = m.group(2).strip()
        mm = re.match(r'^\(?([A-D]|\d{1,2})\)?\s*\(([^)]+)\)', val)
        if mm:
            val = mm.group(2)
        val = re.sub(r'\s*\([^)]*\)\s*$', '', val).strip().rstrip('.')
        if val and not val.endswith(':'):
            items.append((int(m.group(1)), val))
    if len(items) >= 3:
        items.sort(key=lambda x: x[0])
        return [t for _, t in items]
    # plain sequence of letters (30–36 keys): "2, 1, 4, 3, 1, 3, 3."
    seq = re.fullmatch(r'\s*[\dA-D](\s*[,;]\s*[\dA-D]){2,}\s*\.?\s*', body)
    if seq:
        return [x.strip() for x in re.split(r'[,;]', body.strip().rstrip('.')) if x.strip()]
    # comma/semicolon-separated words: "meet, build, recharge, seek" / "in; at; for; on"
    # prefer ';' when present — commas often live INSIDE one answer ("punctuality, listening and respect")
    sep = ';' if ';' in body else ','
    words = [re.sub(r'^(?:\d{1,2}|\(?[a-d]\)?)\s+', '', w.strip()) for w in body.strip().rstrip('.').split(sep) if w.strip()]
    if len(words) >= 3 and all(len(w) < 60 for w in words) and not CYR.search(body):
        return words
    return []


# ---------------- task extractors ----------------

def find_blocks(text, header_re):
    """Find exercise blocks: header line + following lines until next header/blank-blank."""
    blocks = []
    lines = text.split('\n')
    for i, ln in enumerate(lines):
        m = re.match(header_re, ln.strip())
        if m:
            blocks.append((m, i))
    return lines, blocks


EX_HEADERS = re.compile(r'^(?:EXERCISE|TASK|PRACTICE|ROUND|MISSION|CASE)\s*(\d+)?\s*[.:·\-]?\s*(.*)$', re.I)


def parse_form_word(text):
    """Items like '1. ... ______ ... COMMUNICATE' or '1. ... ______. (EDUCATE)'."""
    items = []
    for m in re.finditer(r'(?m)^\s*(\d{1,2})\.\s*(.+?)_{3,}(.+?)\s*(?:\(([A-Z]{3,})\)|([A-Z]{3,}))\s*$', text):
        items.append({'n': int(m.group(1)), 'before': m.group(2).strip() + ' ___',
                      'after': m.group(3).strip(), 'root': (m.group(4) or m.group(5)).title()})
    return items


def parse_choice_pairs(text):
    """Items like '1. She ___ from her mistakes. (learned / studied)' or '1. ... independence / independently.'
    Also bullet style: 'She suffered a knee injury / illness during the match.'"""
    items = []
    for m in re.finditer(r'(?m)^\s*(\d{1,2})\.\s*(.+?)(?:_{2,}|\.{2,})?\s*\(?([a-zA-Z’\'\- ]+?)\s*/\s*([a-zA-Z’\'\- ]+?)\)?\.?\s*$', text):
        before, a, b = m.group(2).strip(), m.group(3).strip(), m.group(4).strip()
        if not re.search(r'_{2,}|\.{2,}', before):
            before += ' ___'
        items.append({'n': int(m.group(1)), 'before': before, 'after': '', 'options': [a, b]})
    if not items:
        for raw in text.split('\n'):
            line = raw.strip().lstrip('•\u2022\u25aa ').strip()
            if not line or line.count('/') != 1:
                continue
            m = re.match(r"^(.+?)\s+([A-Za-z'’()\-]+)\s*/\s*([A-Za-z'’()\-]+)\s*(.*)$", line)
            if not m:
                continue
            before, a, b, tail = m.group(1), m.group(2), m.group(3), (m.group(4) or '').strip()
            root = None
            mroot = re.search(r'\(([A-Z]{2,})\)\s*$', tail)
            if mroot:
                root = mroot.group(1).title()
                tail = tail[:mroot.start()].strip()
            if re.match(r"^[A-Za-z'’()\-]+$", a) and re.match(r"^[A-Za-z'’()\-]+$", b):
                it = {'before': re.sub(r'\s*\(\s*$', '', before) + ' ___', 'after': tail, 'options': [a, b]}
                if root:
                    it['root'] = root
                items.append(it)
    return items


def parse_mc(text):
    """Numbered question + line of 'A) x B) y C) z D) w'."""
    items = []
    lines = text.split('\n')
    for i, ln in enumerate(lines):
        q = re.match(r'^\s*(\d{1,2})\.\s*(.+?)(?:_{2,}|\.{2,}|…)\s*$', ln.strip())
        if not q:
            q2 = re.match(r'^\s*(\d{1,2})\.\s*(.+?)\s*$', ln.strip())
            if q2 and i + 1 < len(lines) and re.search(r'A\)\s*\S', lines[i + 1]):
                q = q2
            else:
                continue
        opts_line = ''
        for j in range(i + 1, min(i + 3, len(lines))):
            if re.search(r'A\)\s*\S', lines[j]):
                opts_line = lines[j]
                break
        if not opts_line:
            continue
        opts = re.findall(r'([A-D])\)\s*([^A-D]+?)(?=\s*[A-D]\)|$)', opts_line)
        if len(opts) >= 4:
            items.append({'n': int(q.group(1)), 'q': re.sub(r'_{2,}|\.{2,}', '___', q.group(2)).strip(),
                          'options': [o[1].strip() for o in opts[:4]]})
    return items


def parse_preps(text):
    """'1. interested ___ history' / '1. She is close ______ her grandparents.'"""
    items = []
    for m in re.finditer(r'(?m)^\s*(\d{1,2})\.\s*(.+?)_{3,}(.+?)\.?\s*$', text):
        seg = m.group(2) + ' ___ ' + m.group(3)
        if len(seg) < 160:
            items.append({'n': int(m.group(1)), 'before': m.group(2).strip() + ' ___', 'after': m.group(3).strip().rstrip('.')})
    return items


def parse_gap_bullets(text):
    """Unnumbered bullet lines with '______' gaps, optional trailing hint '(give)'."""
    items = []
    for raw in text.split('\n'):
        line = raw.strip().lstrip('\u2022\u25aa ').strip()
        if not line or not re.search(r'_{3,}', line) or re.match(r'^\d{1,2}\.', line):
            continue
        if re.search(r'\(\d{2}\)\s*_{3,}', line):   # exam gaps handled by parse_exam_gaps
            continue
        m = re.match(r'^(.*?)_{3,}(.*)$', line)
        if not m:
            continue
        before, after = m.group(1).strip(), m.group(2).strip()
        root = None
        mroot = re.search(r'\(([A-Za-z]{2,})\)\s*$', after)
        if mroot:
            root = mroot.group(1)
            after = after[:mroot.start()].strip()
        it = {'before': before + ' ___', 'after': after.rstrip('.')}
        if root:
            it['root'] = root
        items.append(it)
    return items


def parse_exam_gaps(text, lo, hi):
    """25-29 style: lines like 'Schools provide (25) ______ opportunities. EDUCATE'."""
    text = re.sub(r'\)\s*\n\s*(_{3,})', r') \1', text)
    items = []
    for m in re.finditer(r'(?m)^\s*(.+?)\((\d{2})\)\s*_{3,}(.+?)\s+([A-Z]{3,})\s*$', text):
        n = int(m.group(2))
        if lo <= n <= hi:
            items.append({'n': n, 'before': norm(m.group(1)) + ' ___',
                          'after': norm(m.group(3)).rstrip('.').strip(),
                          'root': m.group(4).title()})
    return items


def split_runs(items):
    """Split gap items into runs when the numbering resets or jumps (two texts 30..36, 30..36)."""
    runs, cur, prev = [], [], None
    for it in items:
        if prev is not None and cur and (it['n'] <= prev or it['n'] - prev > 5):
            runs.append(cur)
            cur = []
        cur.append(it)
        prev = it['n']
    if cur:
        runs.append(cur)
    return runs


def parse_exam_text(text, lo, hi):
    """Passages with '(30) ______' gaps, options rows '30  1 making 2 writing 3 taking 4 producing'.
    Returns one passage dict per detected text (numbering reset = new text)."""
    text = re.sub(r'\)\s*\n\s*(_{3,})', r') \1', text)
    # all gap markers with line starts
    lines = text.split('\n')
    line_of, acc = {}, 0
    for i, ln in enumerate(lines):
        line_of[i] = acc
        acc += len(ln) + 1
    gap_line = []
    for i, ln in enumerate(lines):
        for g in re.finditer(r'\((\d{2})\)\s*_{3,}', ln):
            n = int(g.group(1))
            if lo <= n <= hi:
                gap_line.append((n, i))
    if not gap_line:
        return []
    # runs by numbering reset
    runs, cur, prev = [], [], None
    for n, i in gap_line:
        if prev is not None and n <= prev and cur:
            runs.append(cur)
            cur = []
        cur.append((n, i))
        prev = n
    if cur:
        runs.append(cur)
    # option rows ('30  1 over 2 out ...' or '30  1) over 2) out ...')
    opt_rows = {}
    for m in re.finditer(r'(?m)^\s*(\d{2})\s+1\)?\s+(\S+)\s+2\)?\s+(\S+)\s+3\)?\s+(\S+)\s+4\)?\s+(\S+)', text):
        opt_rows[int(m.group(1))] = [m.group(2).strip('),.'), m.group(3).strip('),.'),
                                      m.group(4).strip('),.'), m.group(5).strip('),.')]
    passages = []
    stop_line = re.compile(r'^\s*(?:\d{2}\s+1\s+\S+|[\u2022\u25aa\uf0b7]|EXERCISE|TASK|PRACTICE|ROUND|MISSION|CASE|PA\s*R\s*T\s*0|PART\s*\d)')
    starts = []
    for ri, run in enumerate(runs):
        first_line = run[0][1]
        lower = runs[ri - 1][-1][1] + 1 if ri > 0 else 0
        b = first_line
        while b > lower and lines[b - 1].strip() and not stop_line.match(lines[b - 1]) and not re.search(r'\(\d{2}\)\s*_{3,}', lines[b - 1]):
            b -= 1
        starts.append(b)
    for ri, run in enumerate(runs):
        start = starts[ri]
        end = starts[ri + 1] if ri + 1 < len(runs) else len(lines)
        seg_lines = lines[start:end]
        body = '\n'.join(seg_lines)
        title = ''
        t = re.match(r'^\s*(?:[A-Z\u0410-\u042f0-9][A-Z\u0410-\u042f0-9 \u2013\u2019\':,.\-/]{6,}|.*\bTEXT\s*\d.*)$', seg_lines[0] if seg_lines else '')
        if t and not seg_lines[0].rstrip().endswith('.'):
            title = norm(seg_lines[0])
            body = '\n'.join(seg_lines[1:])
        ptext = re.sub(r'(?m)^\s*\d{2}\s+1\)?\s+\S+\s+2\)?\s+\S+\s+3\)?\s+\S+\s+4\)?\s+\S+.*$', '', body)
        ptext = re.sub(r'\n{3,}', '\n\n', ptext).strip()
        passages.append({'title': re.sub(r'\s+', ' ', title).strip(' :'),
                         'text': ptext,
                         'items': [{'n': n, 'options': opt_rows.get(n, [])} for n, _ in run]})
    return passages


def parse_qa(text, start_re, end_re):
    """Numbered open questions between two markers (or to end)."""
    m = re.search(start_re, text)
    if not m:
        return []
    seg = text[m.end():]
    m2 = re.search(end_re, seg)
    if m2:
        seg = seg[:m2.start()]
    items = []
    for q in re.finditer(r'(?m)^\s*(\d{1,2})\.\s*(.+?)\??\s*$', seg):
        qtext = q.group(2).strip()
        if len(qtext) > 8 and not qtext.endswith(':'):
            items.append({'n': int(q.group(1)), 'q': qtext if qtext.endswith('?') else qtext + '?'})
    return items


def parse_prompts(seg):
    """Open mission/round prompts: blocks of text after ROUND/MISSION headers."""
    prompts = []
    lines = seg.split('\n')
    cur = None
    for ln in lines:
        h = re.match(r'^\s{0,4}(ROUND|MISSION|CASE)\s*(\d*)\s*[.:·\-]?\s*(.*)$', ln.strip())
        if h:
            if cur:
                prompts.append(cur)
            cur = {'title': (h.group(1).title() + ' ' + (h.group(2) or '')).strip() + ('. ' + h.group(3).strip() if h.group(3) else ''), 'body': ''}
        elif cur is not None:
            cur['body'] += ln.strip() + ' '
    if cur:
        prompts.append(cur)
    for p in prompts:
        p['body'] = re.sub(r'\s+', ' ', p['body']).strip()
    return prompts


# ---------------- vocabulary bank ----------------

def parse_vocab_bank(seg):
    """Columnar EN / RU lines grouped under numbered thematic headings."""
    groups, cur = [], None
    lines = seg.split('\n')
    i = 0
    while i < len(lines):
        ln = lines[i]
        h = re.match(r'^\s*(\d)\.\s*([A-Z][A-Za-z &/\u2013-]{3,50})\s*$', ln.strip())
        if h and not CYR.search(ln):
            cur = {'name': re.sub(r'\s+', ' ', h.group(2)).strip(), 'pairs': []}
            groups.append(cur)
            i += 1
            continue
        if CYR.search(ln) and cur is not None:
            ru_cols = [re.sub(r'\s+', ' ', c).strip() for c in re.split(r'\s{3,}', ln.strip()) if c.strip()]
            # gather EN from previous non-empty line(s)
            en_line = ''
            j = i - 1
            while j >= 0 and not lines[j].strip():
                j -= 1
            if j >= 0 and not CYR.search(lines[j]):
                en_cols = [re.sub(r'\s+', ' ', c).strip() for c in re.split(r'\s{3,}', lines[j].strip()) if c.strip()]
                # continuation line above (wrapped cell)
                k = j - 1
                while k >= 0 and lines[k].strip() and not CYR.search(lines[k]) and re.match(r'^\s{6,}', lines[k]):
                    extra = [re.sub(r'\s+', ' ', c).strip() for c in re.split(r'\s{3,}', lines[k].strip()) if c.strip()]
                    if len(extra) == len(en_cols):
                        en_cols = [e + ' ' + x for e, x in zip(extra, en_cols)]
                    k -= 1
                # wrapped RU continuation below
                j2 = i + 1
                while j2 < len(lines) and lines[j2].strip() and CYR.search(lines[j2]) and re.match(r'^\s{6,}', lines[j2]):
                    extra = [re.sub(r'\s+', ' ', c).strip() for c in re.split(r'\s{3,}', lines[j2].strip()) if c.strip()]
                    if len(extra) == len(ru_cols):
                        ru_cols = [r + ' ' + x for r, x in zip(ru_cols, extra)]
                    j2 += 1
                for e, r in zip(en_cols, ru_cols):
                    e = re.sub(r'^[\U0001F300-\U0001FAFF\u2600-\u27BF]\s*', '', e).strip()
                    if e and r:
                        cur['pairs'].append([e, r])
        i += 1
    return [g for g in groups if g['pairs']]


# ---------------- per-topic assembly ----------------

def norm(s):
    return re.sub(r'\s+', ' ', s or '').strip()


def build_topic(letter):
    d = load_topic(letter)
    pages = full_text(d)
    parts = split_parts(pages)
    key_text = norm_key = parts.get(8, '')
    key_parts = split_key_parts(key_text)

    topic = {'id': letter, 'title': d['title'], 'pages': f"{pages[0][0]}\u2013{pages[-1][0]}",
             'parts': [], 'keyText': re.sub(r'\n{3,}', '\n\n', key_text.strip())}

    for n in range(1, 8):
        seg = parts.get(n, '')
        if not seg.strip():
            continue
        part = {'n': n, 'label': PART_LABELS[n], 'tasks': [], 'text': re.sub(r'\n{3,}', '\n\n', seg.strip())}

        # ---- part 1: reading + QA ----
        if n == 1:
            rm = re.search(r'(?is)(?:READING\s*(?:&|AND)\s*KEY\s*IDEAS|READING)(.*?)(?=READING COMPREHENSION|READING CHECK|TASK\s*1[.:]?\s*CHECK|VOCABULARY IN CONTEXT|TASK\s*2[.:]?\s*VOCABULARY|VOCABULARY BANK|$)', seg)
            if rm:
                body = re.sub(r'\n{3,}', '\n\n', rm.group(1).strip())
                body = re.sub(r'^\s*Read the (?:informative )?article\.?[^\n]*\n', '', body)
                if len(body) > 200:
                    part['reading'] = body
            qs = parse_qa(seg, r'(?i)READING COMPREHENSION|TASK\s*1\.?\s*CHECK YOUR UNDERSTANDING', r'(?i)VOCABULARY IN CONTEXT|TASK\s*2\.?\s*VOCABULARY|THINK')
            if qs:
                part['tasks'].append({'type': 'qa', 'title': 'Reading comprehension', 'items': qs})
            vs = parse_qa(seg, r'(?i)VOCABULARY IN CONTEXT|TASK\s*2\.?\s*VOCABULARY IN CONTEXT', r'(?i)THINK\s*&?\s*DISCUSS|READING CHECK')
            if vs:
                part['tasks'].append({'type': 'qa', 'title': 'Vocabulary in context', 'items': vs})
            tm = re.search(r'(?is)THINK\s*&?\s*DISCUSS(.*?)(?:\n\n\Z|$)', seg)
            if tm:
                bullets = [norm(b.lstrip('\u2022\u25aa ')) for b in tm.group(1).split('\n') if b.strip().startswith(('\u2022', '\u25aa', '\u25cf'))]
                if bullets:
                    part['tasks'].append({'type': 'prompt', 'title': 'Think & discuss',
                                          'items': [{'title': 'Discuss', 'body': b} for b in bullets]})
            # checkbox reading checks ("\u25a1 ...")
            cm = re.search(r'(?is)READING CHECK(.*?)(?=\n\n\[\[PAGE|$)', seg)
            if cm:
                items = []
                for b in re.finditer(r'\u25a1\s*([^\u25a1\n]+(?:\n[^\u25a1\n]+)*)', cm.group(1)):
                    t = norm(b.group(1))
                    if len(t) > 10:
                        items.append({'title': 'Reading check', 'body': t})
                if items:
                    part['tasks'].append({'type': 'prompt', 'title': 'Reading check', 'items': items})

        # ---- part 2: vocabulary bank + practice ----
        if n == 2:
            bm = re.search(r'(?is)(VOCABULARY BANK|Vocabulary Bank)(.*?)(?:VOCABULARY PRACTICE|USEFUL COLLOCATIONS|Exercise\s*1|$)', seg)
            if bm:
                groups = parse_vocab_bank(bm.group(2))
                if groups:
                    part['tasks'].append({'type': 'cards', 'title': 'Vocabulary bank', 'items': groups})
            cm = re.search(r'(?is)USEFUL COLLOCATIONS(.*?)(?:VOCABULARY PRACTICE|Exercise\s*1|$)', seg)
            if cm:
                pairs = []
                for b in re.finditer(r'\u2022\s*([^-]+?)\s*-\s*([^\u2022\n]+)', cm.group(1)):
                    pairs.append([norm(b.group(1)), norm(b.group(2))])
                if pairs:
                    part['tasks'].append({'type': 'cards', 'title': 'Useful collocations',
                                          'items': [{'name': 'Collocations', 'pairs': pairs}]})
            # practice exercises
            for ex in iter_exercise_blocks(seg, 2):
                part['tasks'].append(ex)

        # ---- part 3: word formation ----
        if n == 3:
            for ex in iter_exercise_blocks(seg, 3):
                part['tasks'].append(ex)
            if not part['tasks']:
                runs = split_runs(parse_form_word(seg))
                cursor = 0
                for run in runs:
                    title = '\u0415\u0413\u042d 25\u201329' if run[0].get('n', 0) >= 25 else 'Form the word'
                    mm = re.search(r'(?m)^\s*' + re.escape(str(run[0]['n'])) + r'\.\s', seg[cursor:])
                    if mm:
                        zone = seg[:cursor + mm.start()]
                        cursor += mm.end()
                        for hl in re.finditer(r'(?m)^\s*([A-Z\u0410-\u042f][^\n]{3,60}?)\s*$', zone):
                            cand = hl.group(1).strip()
                            if not cand.endswith(('.', ',')) and not re.match(r'^\d', cand) \
                                    and not (CYR.search(cand) and not cand.startswith('\u0415\u0413\u042d')):
                                title = cand
                    part['tasks'].append({'type': 'gap', 'title': title, 'items': run})

        # ---- part 4: lexical practice ----
        if n == 4:
            # confusing words / phrasal verbs -> cards
            for cm, cname in ((re.search(r'(?is)CONFUSING WORDS(.*?)(?:PHRASAL VERBS|PREPOSITION|EXERCISE|$)', seg), 'Confusing words'),
                              (re.search(r'(?is)PHRASAL VERBS(.*?)(?:PREPOSITION|EXERCISE|$)', seg), 'Phrasal verbs')):
                if cm:
                    pairs = []
                    body = cm.group(1)
                    for m in re.finditer(r'(?m)^\s*([a-z][a-zA-Z \u2019\'-]{2,30}?)\s{2,}(.+)$', body):
                        left = norm(re.sub(r'^[\U0001F300-\U0001FAFF\u2600-\u27BF]\s*', '', m.group(1)))
                        if left and CYR.search(m.group(2)) and not CYR.search(left):
                            pairs.append([left, norm(m.group(2))])
                    if pairs:
                        part['tasks'].append({'type': 'cards', 'title': cname, 'items': [{'name': cname, 'pairs': pairs}]})
            pm = re.search(r'(?is)PREPOSITION (?:TRAPS|PRACTICE)(.*?)(?:EXERCISE|$)', seg)
            if pm:
                chips = [norm(x) for x in re.split(r'[·\n]', pm.group(1)) if len(norm(x)) < 60 and re.search(r'[a-z]+ (at|in|for|on|to|from|with|of)\b', norm(x))]
                if chips:
                    part['tasks'].append({'type': 'prompt', 'title': 'Preposition traps',
                                          'items': [{'title': 'Выучи', 'body': c} for c in chips]})
            for ex in iter_exercise_blocks(seg, 4):
                part['tasks'].append(ex)

        # ---- exam texts 25-29 / 30-36 anywhere ----
        for lo, hi, kind, ttl in ((25, 29, 'gap', '\u0415\u0413\u042d 25\u201329'), (30, 36, 'mc', '\u0415\u0413\u042d 30\u201336')):
            passages = parse_exam_text(seg, lo, hi)
            for p in passages:
                if any(it['options'] for it in p['items']) and kind == 'mc':
                    ct = re.sub(r'^\s*\u0415\u0413\u042d\s*30\s*[-\u2013]\s*36\.?\s*[:\u00b7\u2013-]?\s*', '', p['title'], flags=re.I)
                    title = ttl + (('\u00b7 ' + ct) if ct else '')
                    for run in split_runs(p['items']):
                        part['tasks'].append({'type': 'mc', 'title': title, 'text': p['text'], 'items': run})
            if kind == 'gap':
                for run in split_runs(parse_exam_gaps(seg, lo, hi)):
                    part['tasks'].append({'type': 'gap', 'title': ttl, 'items': run})

        # ---- parts 5-7: prompts ----
        if n in (5, 6, 7):
            for pm in parse_prompts(seg):
                if pm['body']:
                    part['tasks'].append({'type': 'prompt', 'title': pm['title'], 'items': [{'title': pm['title'], 'body': pm['body']}]})
            # also generic task blocks with model answers
            for ex in iter_exercise_blocks(seg, n):
                if ex['type'] in ('gap', 'choice', 'mc'):
                    part['tasks'].append(ex)
            if not part['tasks']:
                body = re.sub(r'\n{3,}', '\n\n', seg.strip())
                body = re.sub(r'\n_{6,}[^\n]*', '', body)   # drop writing lines
                if len(norm(body)) > 60:
                    part['tasks'].append({'type': 'prompt', 'title': PART_LABELS[n],
                                          'items': [{'title': PART_LABELS[n], 'body': re.sub(r'\n{2,}', '\n', body)}]})

        # bind answers from the key section of the same part
        bind_answers(part, key_parts.get(n, '') or key_parts.get(0, ''), n)
        topic['parts'].append(part)

    # append key part
    if key_text.strip():
        topic['parts'].append({'n': 8, 'label': PART_LABELS[8], 'tasks': []})
    return topic


def iter_exercise_blocks(seg, part_n):
    """Extract typed exercises after EXERCISE/TASK/PRACTICE headers inside a part."""
    out = []
    lines = seg.split('\n')
    heads = []
    for i, ln in enumerate(lines):
        m = re.match(r'^\s{0,6}((?:EXERCISE|TASK|PRACTICE)\s*\d*)\s*[.:·\-]?\s*([^\n]{0,80})$', ln.strip())
        if m and (m.group(2) or m.group(1)):
            heads.append((i, norm(m.group(1) + ' ' + m.group(2))))
    for k, (i, title) in enumerate(heads):
        end = heads[k + 1][0] if k + 1 < len(heads) else len(lines)
        body = '\n'.join(lines[i + 1:end])
        low = title.lower()
        if any(w in low for w in ('understanding', 'vocabulary in context', 'reading aloud', 'reading comprehension')):
            continue
        fw = parse_form_word(body)
        bg = parse_gap_bullets(body)
        ch = parse_choice_pairs(body)
        mc = parse_mc(body)
        pr = parse_preps(body)
        if 'correct the' in low or 'error' in low or 'mistake' in low:
            sents = re.findall(r'(?m)^\s*(\d{1,2})\.\s*(.+?)\.?\s*$', body)
            items = [{'n': int(a), 'q': b.strip().rstrip('.') + '.'} for a, b in sents if len(b) > 15]
            if items:
                out.append({'type': 'qa', 'title': title, 'items': [{'n': it['n'], 'q': it['q'], 'a': ''} for it in items]})
        elif 'form' in low or 'word formation' in low or (fw and not ch and not mc):
            if fw:
                out.append({'type': 'gap', 'title': title, 'items': fw})
        elif 'choose' in low or 'correct form' in low or (ch and not mc):
            if ch:
                out.append({'type': 'choice', 'title': title, 'items': ch})
        elif mc and ('30' in low or 'choose' in low or 'lexical' in low or 'multiple' in low or len(mc) >= 4):
            out.append({'type': 'mc', 'title': title, 'items': mc})
        elif 'preposition' in low or (pr and not fw and not ch and not mc):
            if pr:
                out.append({'type': 'gap', 'title': title, 'items': pr})
        elif bg:
            out.append({'type': 'gap', 'title': title, 'items': bg})
    return out


def set_answer(t, it, a):
    """Write answer into item, mapping digit/letter answers to option text where possible."""
    opts = it.get('options') or []
    if opts and re.fullmatch(r'[1-4]', str(a).strip()):
        idx = int(a.strip()) - 1
        if idx < len(opts):
            it['a'] = opts[idx]
            return
    if opts and re.fullmatch(r'[A-D]', str(a).strip()):
        idx = ord(a.strip().upper()) - 65
        if idx < len(opts):
            it['a'] = opts[idx]
            return
    it['a'] = a


def bind_answers(part, key_frag, part_n):
    """Attach answers from the key fragment to tasks of a part, best effort."""
    if not key_frag:
        return
    lists = parse_key_lists(key_frag)
    # reading comprehension & vocabulary in context answers
    for m in re.finditer(r'(?i)(Reading comprehension|Vocabulary)\s*(?:\([^)]*\))?\s*[:\-]\s*', key_frag):
        start = m.end()
        nxt = re.search(r'(?i)(?:Task|Exercise|Practice|Text|Round|Mission|Vocabulary|Reading)\b[^:\n]{0,30}[:\-]', key_frag[start + 5:])
        end = start + 5 + nxt.start() if nxt else len(key_frag)
        body = key_frag[start:end]
        answers = extract_answers(body)
        kind = 'Reading comprehension' if 'reading' in m.group(1).lower() else 'Vocabulary in context'
        for t in part['tasks']:
            if t['type'] == 'qa' and t['title'] == kind and answers:
                for i, a in enumerate(answers):
                    if i < len(t['items']):
                        t['items'][i]['a'] = a

    def unbound(t):
        return t.get('items') and not any(isinstance(it, dict) and it.get('a') for it in t['items'])

    used = [False] * len(lists)
    typed = [t for t in part['tasks'] if t['type'] in ('gap', 'choice', 'mc') and unbound(t)]

    stop = {'task', 'exercise', 'practice', 'text', 'answer', 'answers', 'sample', 'suggested',
            'part', 'round', 'mission', 'case', 'word', 'words', 'your', 'the', 'and', 'key'}

    def toks(s):
        out = set()
        for w in re.findall(r'[a-z\u0430-\u044f\u0451]{4,}', (s or '').lower()):
            if w not in stop:
                out.add(w)
        return out

    def match(a, b):
        return any(x == y or (len(x) >= 4 and y.startswith(x)) or (len(y) >= 4 and x.startswith(y))
                   for x in a for y in b)

    # pass 0: keyword overlap between the list label and the task title
    for i, (label, answers) in enumerate(lists):
        lt = toks(label)
        if not lt:
            continue
        for t in typed:
            if unbound(t) and len(answers) == len(t['items']) and match(lt, toks(t['title'])):
                for it, a in zip(t['items'], answers):
                    set_answer(t, it, a)
                used[i] = True
                break
    # pass 1: labelled lists in order -> typed tasks in order
    ti = 0
    for i, (label, answers) in enumerate(lists):
        if ti >= len(typed):
            break
        t = typed[ti]
        if len(answers) == len(t['items']) or (len(answers) == 1 and len(t['items']) == 1):
            for it, a in zip(t['items'], answers):
                set_answer(t, it, a)
            used[i] = True
            ti += 1
    # pass 2: remaining lists -> any typed task with the same item count
    scoped = bool(re.search(r'PART\s*\d', key_frag))
    for i, (label, answers) in enumerate(lists):
        if used[i]:
            continue
        for t in typed:
            if unbound(t) and len(answers) == len(t['items']):
                for it, a in zip(t['items'], answers):
                    set_answer(t, it, a)
                used[i] = True
                break
    # pass 3: remaining lists -> qa tasks (keyword match; count match when scoped)
    for i, (label, answers) in enumerate(lists):
        if used[i]:
            continue
        lt = toks(label)
        hit = False
        for t in part['tasks']:
            if t['type'] == 'qa' and unbound(t) and len(answers) == len(t['items']) and lt and match(lt, toks(t['title'])):
                for it, a in zip(t['items'], answers):
                    set_answer(t, it, a)
                used[i] = True
                hit = True
                break
        if hit or not scoped:
            continue
        for t in part['tasks']:
            if t['type'] == 'qa' and unbound(t) and len(answers) == len(t['items']):
                for it, a in zip(t['items'], answers):
                    set_answer(t, it, a)
                used[i] = True
                break
    # fallback: single unlabelled numeric sequences for mc with no answers yet
    typed = [t for t in part['tasks'] if t['type'] in ('gap', 'choice', 'mc') and unbound(t)]
    seqs = re.findall(r'(?m)^\s*([\dA-D](?:\s*[,;]\s*[\dA-D]){2,})\s*\.?\s*$', key_frag)
    for seq in seqs:
        if not typed:
            break
        ans = [x.strip() for x in re.split(r'[,;]', seq) if x.strip()]
        t = typed.pop(0)
        if len(ans) == len(t['items']):
            for it, a in zip(t['items'], ans):
                set_answer(t, it, a)



# --- Targeted fixups for converter mis-parses (verified against the book text and Answer Keys) ---
FIXUPS = {
    ('A', 4, 'TASK 3 WORD CHOICE'): [
        {'n': 1, 'before': 'We had a friendly', 'after': ' about our holiday plans, simply exchanging information without disagreeing.', 'options': ['argument', 'discussion'], 'a': 'discussion'},
        {'n': 2, 'before': 'My mother', 'after': ' me to try new things.', 'options': ['supports', 'encourages'], 'a': 'encourages'},
        {'n': 3, 'before': 'My grandfather is', 'after': ' and makes practical decisions.', 'options': ['sensible', 'sensitive'], 'a': 'sensible'},
        {'n': 4, 'before': 'I', 'after': ' my teacher for her outstanding achievements.', 'options': ['ignore', 'admire'], 'a': 'admire'},
        {'n': 5, 'before': 'Can you', 'after': ' me to call Grandma?', 'options': ['remember', 'remind'], 'a': 'remind'},
    ],
    ('J', 3, 'TASK 2 CHOOSE'): [
        {'n': 1, 'before': 'The team worked', 'after': '.', 'options': ['effective', 'effectively'], 'a': 'effectively'},
        {'n': 2, 'before': 'They reached an', 'after': '.', 'options': ['agreement', 'agreeable'], 'a': 'agreement'},
        {'n': 3, 'before': 'He behaved', 'after': '.', 'options': ['professional', 'professionally'], 'a': 'professionally'},
    ],
    ('D', 6, 'EXERCISE 4 FIND A SOLUTION'): [
        {'n': 1, 'before': 'Alex: spends eight hours a day using a laptop and smartphone; reports tired eyes and headaches. Problem & solution:', 'after': ''},
        {'n': 2, 'before': 'Emma: goes to bed after midnight scrolling social media; feels exhausted in morning lessons. Problem & solution:', 'after': ''},
        {'n': 3, 'before': 'Daniel: rarely exercises because of exam preparation; gets tired quickly during activity. Problem & solution:', 'after': ''},
        {'n': 4, 'before': 'Olivia: skips breakfast and frequently buys fast food; struggles with regular meals. Problem & solution:', 'after': ''},
        {'n': 5, 'before': 'Sophie: worries about exams and finds it difficult to relax even at weekends. Problem & solution:', 'after': ''},
        {'n': 6, 'before': 'Noah: listens to very loud music through headphones and sometimes notices ringing in his ears. Problem & solution:', 'after': ''},
    ],
}


def apply_fixups(letter, topic):
    for part in topic['parts']:
        for task in part['tasks']:
            items = FIXUPS.get((letter, part['n'], task.get('title', '')))
            if items is not None:
                task['items'] = [dict(it) for it in items]


def main():
    if not os.path.isdir(SRC):
        sys.exit(f'Source dir not found: {SRC}')
    topics = []
    for letter in 'ABCDEFGHIJKLMNOPQ':
        path = os.path.join(SRC, f'{letter}.gz')
        if not os.path.exists(path):
            print(f'  ! {letter}.gz missing, skipped')
            continue
        t = build_topic(letter)
        apply_fixups(letter, t)
        n_tasks = sum(len(p['tasks']) for p in t['parts'])
        n_items = sum(len(task.get('items', [])) for p in t['parts'] for task in p['tasks'])
        print(f"  {letter} {t['title']}: {len(t['parts'])} parts, {n_tasks} tasks, {n_items} items")
        topics.append(t)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('/* Generated by scripts/build-topic-core.py — TOPIC CORE · @kate.ege. Do not edit by hand. */\n')
        fh.write('window.TOPIC_CORE=')
        json.dump({'topics': topics}, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write(';\n')
    print('written', OUT, os.path.getsize(OUT), 'bytes')


if __name__ == '__main__':
    main()
