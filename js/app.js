/* app.js
   الواجهة: بتربط القضية (case.js) بالمحرك (engine.js) وبالصفحة (index.html).

   رحلة كل مرحلة فيها 3 خطوات:
     write  اللاعب بيكتب الـ query
     pick   النتيجة طلعت صح، وبيدوس على السطر اللي فيه الدليل
     solved الدليل اتسجل، ومستنيين المرحلة اللي بعدها                      */

/* ---------- 1) أدوات صغيرة ---------- */

const $ = id => document.getElementById(id);

/* بتعمل عنصر HTML. مثال: el('p', { className: 'small' }, 'كلام') */
function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

/* الإنجليزي جوه الكلام العربي لازم يتعزل، وإلا COUNT(*) هتظهر معكوسة */
const ENGLISH = /(?:'[\w -]*'|[A-Za-z_]\w*(?:\.\w+)*(?:\(\*?\))?)(?:\s+(?:'[\w -]*'|[A-Za-z_]\w*(?:\.\w+)*(?:\(\*?\))?|\*|\d+))*/g;
function plain(text) {
  const nodes = [];
  let last = 0;
  for (const m of text.matchAll(ENGLISH)) {
    nodes.push(text.slice(last, m.index), el('bdi', { dir: 'ltr', className: 'en', textContent: m[0] }));
    last = m.index + m[0].length;
  }
  return [...nodes, text.slice(last)];
}

/* الكلام اللي بين `العلامتين` بيتحول لزرار، ولو دُست عليه بيتكتب في المحرر */
function rich(text) {
  return text.split('`').flatMap((part, i) => i % 2 ? [codeButton(part)] : plain(part));
}
function codeButton(word) {
  return el('button', { type: 'button', className: 'code', textContent: word, onclick(event) {
    insert(word);
    event.currentTarget.classList.add('sent');
    setTimeout(target => target.classList.remove('sent'), 450, event.currentTarget);
  } });
}

/* كود متلوّن. نفس الدالة بتلوّن المحرر والأمثلة */
function colored(sql) {
  return tokenize(sql).flatMap(t => {
    const span = (text, className) => el('span', { className, textContent: text });
    if (t.type === 'string' && t.text.includes('____'))          // فراغ جوه علامات التنصيص: '____'
      return t.text.split(/(____)/).filter(Boolean).map(part => span(part, part === '____' ? 'blank' : 's'));
    return [span(t.text, colorOf(t))];
  });
}
function colorOf(token) {
  if (token.type === 'word') {
    if (/^_+$/.test(token.text)) return 'blank';
    if (KEYWORDS.includes(token.up)) return 'k';
    if (FUNCTIONS.includes(token.up)) return 'f';
    return token.text.toLowerCase() in CASE.tables ? 't' : '';
  }
  return { string: 's', number: 'n', comment: 'c' }[token.type] || '';
}

/* ---------- 2) حالة اللعبة، وبتتحفظ في المتصفح ---------- */

const STORE = 'who-stole-the-sun';
const LAST = CASE.stages.length;      // بعد آخر مرحلة بييجي اللعب الحر

const newGame = () => ({ version: 1, stage: 0, step: 'write', drafts: [], answers: [], hints: CASE.stages.map(() => 0), tries: 0, finished: false });
let game = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && saved.version === 1) return saved;
  } catch { /* الحفظ مقفول في المتصفح ده: نبدأ لعبة جديدة */ }
  return newGame();
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(game)); } catch { /* اللعبة شغالة من غير حفظ */ }
}

const isFree = () => game.stage >= LAST;
const stage = () => CASE.stages[game.stage];
const started = () => game.stage > 0 || game.tries > 0 || Boolean(game.drafts[0]);

/* ---------- 3) التنقل بين الشاشات ---------- */

function show(view) {
  for (const id of ['intro', 'play', 'ending']) $(id).hidden = id !== view;
  if (view === 'intro') {
    $('start').textContent = playLabel($('start'));
    $('again').hidden = !started();
  }
  scrollTo(0, 0);
}
const playLabel = button => button.id === 'free' ? 'كمّل في قاعدة البيانات' : started() ? 'كمّل التحقيق' : 'ابدأ التحقيق';

/* قاعدة البيانات حجمها حوالي نص ميجا، فبتحمّل في الخلفية واللاعب بيقرا الغلاف */
let engineReady = null;
function loadEngine() {
  engineReady = new Promise((done, failed) => {
    document.head.append(el('script', { src: 'vendor/sql-wasm-inline.js', onload: done, onerror: failed }));
  }).then(() => Engine.load(initSqlJs));
  engineReady.catch(() => { engineReady = null; });      // المحاولة الجاية هتحمّل من الأول
}

async function openPlay(event) {
  const button = event.currentTarget;
  const slow = setTimeout(() => { button.textContent = 'بنجهّز قاعدة البيانات…'; }, 300);
  button.disabled = true;
  try {
    if (!engineReady) loadEngine();
    await engineReady;
  } catch {
    button.textContent = 'قاعدة البيانات ماحمّلتش. جرّب تاني';
    return;
  } finally {
    clearTimeout(slow);
    button.disabled = false;
  }
  button.textContent = playLabel(button);
  openStage();
  City.light(cluesFound());
  show('play');
}

function openStage() {
  Engine.open(CASE, isFree() ? LAST : game.stage + 1);
  $('title').textContent = isFree() ? 'القاعدة كلها معاك' : stage().title;
  $('progress').replaceChildren(...CASE.stages.map((_, i) => el('i', { className: i < cluesFound() ? 'on' : '' })));
  $('progress').setAttribute('aria-label', isFree() ? 'كل المراحل خلصت' : `المرحلة ${game.stage + 1} من ${LAST}`);
  $('goal').replaceChildren(el('b', { textContent: isFree() ? 'لعب حر: ' : 'المطلوب: ' }), ...rich(isFree() ? 'اسأل قاعدة البيانات أي سؤال.' : stage().goal));

  renderMission(); renderTables(); renderNotes(); renderKeys(); renderHint();
  openTab('mission');

  $('sql').value = game.drafts[game.stage] || '';
  caret = $('sql').value.length;
  paint();
  $('reply').hidden = true;
  showResult(null);

  /* لو اللاعب رجع بعد ما قفل الصفحة، نرجّعه لنفس اللحظة */
  if (!isFree() && game.step !== 'write') {
    const checked = Engine.check(stage(), game.answers[game.stage]);
    if (game.step === 'pick') askToPick(checked);
    else { showResult(checked.result, checked.pickColumn); showSolved(); }
  }
}

const cluesFound = () => isFree() ? LAST : game.stage + (game.step === 'solved' ? 1 : 0);

/* ---------- 4) ملف القضية: المهمة، والجداول، والدفتر ---------- */

function openTab(name) {
  for (const id of ['mission', 'tables', 'notes']) {
    $(id).hidden = id !== name;
    $('tab-' + id).setAttribute('aria-selected', id === name);
  }
  if (name === 'notes') $('clues').classList.remove('new');
}

/* بندق وجنبه كلامه. mood: idle أو think أو happy أو oops */
function bondok(mood, ...content) {
  const face = el('div', { innerHTML: BONDOK });
  face.dataset.mood = mood;
  return el('div', { className: 'says' }, face, el('div', {}, ...content));
}

function renderMission() {
  if (isFree()) {
    $('mission').replaceChildren(
      bondok('happy', el('p', {}, 'القضية خلصت والجداول كلها مفتوحة. لو عايز تتمرن، جرّب تجاوب على دول:')),
      ...CASE.ending.ideas.map(idea => el('div', { className: 'lesson' }, el('p', { textContent: idea.say }), el('small', {}, ...plain(idea.tip)))));
    return;
  }
  const s = stage();
  $('mission').replaceChildren(
    bondok('idle', el('p', {}, ...rich(s.story))),
    el('div', { className: 'lesson' },
      el('p', {}, ...rich(s.lesson)),
      el('pre', { className: 'sample' }, ...colored(s.example.sql)),
      el('small', { textContent: 'مثال: ' + s.example.says })),
    ...hintsOf(s).slice(0, game.hints[game.stage]).map(hintCard));
}

function renderTables() {
  $('tables').replaceChildren(...Object.entries(CASE.tables).map(([name, table]) => {
    if (!(name in Engine.tables)) return el('p', { className: 'locked', textContent: `جدول مقفول. هيتفتح في المرحلة ${table.stage}.` });
    return el('details', { className: 'table', open: !isFree() && stage().uses.includes(name) },
      el('summary', {}, el('bdi', { className: 'en', textContent: name }), el('small', { textContent: table.about })),
      ...Object.entries(table.columns).map(([column, meaning]) => el('div', {}, codeButton(column), el('small', { textContent: meaning }))));
  }));
}

function clueCard(clue) {
  return el('div', { className: 'clue' },
    el('h3', { textContent: clue.title }),
    el('p', {}, ...plain(clue.text)),
    ...(clue.values.length ? [el('div', { className: 'values' }, ...clue.values.map(codeButton))] : []));
}

function renderNotes() {
  const found = CASE.stages.slice(0, cluesFound()).map(s => s.clue);
  $('clues').textContent = found.length;
  $('notes').replaceChildren(...(found.length
    ? found.map(clueCard)
    : [el('p', { textContent: 'الدفتر لسه فاضي. كل مرحلة تحلها بتسجل فيه دليل.' })]));
}

/* ---------- 5) المحرر ---------- */

let caret = 0;                        // مكان الكتابة، حتى لو الكيبورد مقفول
const typing = () => document.activeElement === $('sql');

/* بيرسم الكود الملوّن تحت الـ textarea الشفاف */
function paint() {
  const text = $('sql').value, cursor = () => el('i', { className: 'cursor' });
  const nodes = [];
  let position = 0;
  for (const span of colored(text)) {
    const at = caret - position, length = span.textContent.length;
    if (at === 0) nodes.push(cursor());
    if (at > 0 && at < length) {
      const rest = span.cloneNode();
      rest.textContent = span.textContent.slice(at);
      span.textContent = span.textContent.slice(0, at);
      nodes.push(span, cursor(), rest);
    } else nodes.push(span);
    position += length;
  }
  if (caret >= position) nodes.push(cursor());
  $('paint').replaceChildren(...nodes, ' ');
}

function edited() {
  if (typing()) caret = $('sql').selectionStart;
  game.drafts[game.stage] = $('sql').value;
  save();
  paint();
}

/* بتبدّل حتة من النص، وبتحافظ على Ctrl+Z لو اللاعب بيكتب بالكيبورد */
function replaceText(start, end, text, newCaret = start + text.length) {
  const box = $('sql');
  if (typing()) {
    box.setSelectionRange(start, end);
    if (!document.execCommand(text ? 'insertText' : 'delete', false, text)) box.setRangeText(text, start, end);
    box.setSelectionRange(newCaret, newCaret);
  } else box.setRangeText(text, start, end);
  caret = newCaret;
  edited();
}

/* بتكتب كلمة من الزراير، وبتظبط المسافات لوحدها */
function insert(word) {
  const box = $('sql'), text = box.value;
  let start = typing() ? box.selectionStart : caret, end = typing() ? box.selectionEnd : caret;

  const blank = text.indexOf('____');
  if (blank >= 0 && start === end) { start = blank; end = blank + 4; }

  const before = text.slice(0, start), after = text.slice(end);
  const insideQuotes = (before.match(/'/g) || []).length % 2 === 1;
  if (insideQuotes) return replaceText(start, end, word.replace(/'/g, ''));

  const glue = /^[,;.)]/.test(word) || !before || /[\s(.]$/.test(before);
  const tail = after && !/^[\s,;.)]/.test(after) ? ' ' : '';
  const piece = (glue ? '' : ' ') + word;
  replaceText(start, end, piece + tail, start + piece.length - (word === "''" ? 1 : 0));
}

/* بتمسح آخر كلمة قبل مكان الكتابة */
function erase() {
  const box = $('sql'), text = box.value;
  const at = typing() ? box.selectionStart : caret, stop = typing() ? box.selectionEnd : caret;
  if (stop > at) return replaceText(at, stop, '');
  if (text[at - 1] === "'" && text[at] === "'") return replaceText(at - 1, at + 1, '');
  const parts = tokenize(text.slice(0, at));
  while (parts.at(-1)?.type === 'space') parts.pop();
  parts.pop();
  while (parts.at(-1)?.type === 'space') parts.pop();
  replaceText(parts.map(t => t.text).join('').length, at, '');
}

/* زراير الكلمات: عشان تكتب من الموبايل من غير كيبورد */
const BASICS = ['SELECT', '*', ',', 'FROM'];

function renderKeys() {
  const fresh = isFree() ? [] : stage().words;
  const learned = CASE.stages.slice(0, game.stage).flatMap(s => s.words);
  const words = [...new Set([...BASICS, ...fresh, ...learned])];
  const names = isFree() ? Object.keys(CASE.tables) : stage().uses;
  const columns = [...new Set(names.flatMap(name => Object.keys(CASE.tables[name].columns)))].filter(c => c !== 'id');
  const key = (word, className = '') => el('button', { type: 'button', textContent: word, className, onclick: () => insert(word) });

  $('keys-words').replaceChildren(...words.map(w => key(w, fresh.includes(w) && !BASICS.includes(w) ? 'new' : '')));
  $('keys-data').replaceChildren(...names.map(w => key(w)), ...columns.map(w => key(w)), ...(isFree() ? [] : stage().values.map(w => key(w, 'value'))));
}

/* ---------- 6) التشغيل والردود ---------- */

function reply(mood, content, ...extra) {
  $('reply').replaceChildren(bondok(mood, ...content), ...extra);
  $('reply').hidden = false;
}
const line = text => el('p', {}, ...plain(text));

/* على الموبايل: لو فيه نتيجة تتشاف، الرد بيطلع لأول الشاشة والجدول يبان تحته.
   ولو فيه غلطة، بنتحرك أقل حاجة عشان المحرر يفضل قدام اللاعب */
function scrollToReply(showResult = false) {
  const phone = matchMedia('(max-width: 899px)').matches;
  $('reply').scrollIntoView({ block: showResult && phone ? 'start' : 'nearest', behavior: 'smooth' });
}

function run() {
  const sql = $('sql').value;
  if (typing() && matchMedia('(pointer: coarse)').matches) $('sql').blur();   // نقفل كيبورد الموبايل عشان النتيجة تبان

  if (isFree() || game.step === 'solved') return explore(sql);

  const checked = Engine.check(stage(), sql);
  if (checked.result || checked.raw) game.tries++;

  if (checked.ok) {
    game.answers[game.stage] = sql;
    game.step = 'pick';
    save();
    if (stage().pick) askToPick(checked);
    else { showResult(checked.result); solve(); }
  } else {
    game.step = 'write';
    save();
    showResult(checked.result);
    reply(checked.result ? 'think' : 'oops', [line(checked.say), ...(checked.raw ? [el('p', { className: 'raw', textContent: 'SQLite: ' + checked.raw })] : [])]);
  }
  scrollToReply(checked.ok);
}

/* تشغيل من غير تصحيح: بعد ما المرحلة تتحل، وفي اللعب الحر */
function explore(sql) {
  const next = isFree() ? [] : [el('div', { className: 'buttons' }, nextButton())];
  try {
    const result = Engine.run(sql);
    showResult(result);
    reply('happy', [line(result.rows.length ? `رجعلك ${rowsText(result.rows.length)}.` : 'الـ query سليمة، بس مفيش ولا سطر ماشي مع الشروط.')], ...next);
  } catch (error) {
    if (!(error instanceof PlayerError)) throw error;
    showResult(null);
    reply('oops', [line(error.say)], ...next);
  }
  scrollToReply(Boolean($('result').firstChild));
}

/* جدول النتيجة. لو اللاعب مطلوب منه يختار، كل سطر بيبقى زرار */
const FIRST_ROWS = 12;

function showResult(result, pickColumn = -1) {
  if (!result) return $('result').replaceChildren();
  const picking = pickColumn >= 0 && game.step === 'pick';
  const direction = value => /[\u0600-\u06FF]/.test(value) ? 'rtl' : 'ltr';
  const cell = value => el('td', { textContent: value === null ? 'NULL' : value, dir: direction(value) });
  const row = values => {
    const tr = el('tr', {}, ...values.map(cell));
    if (picking) {
      Object.assign(tr, { tabIndex: 0, onclick: () => pickRow(tr, values[pickColumn]) });
      tr.setAttribute('role', 'button');
      tr.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); tr.click(); } };
    } else if (pickColumn >= 0 && values[pickColumn] === stage().pick.answer) tr.className = 'yes';
    return tr;
  };

  const body = el('tbody', { className: picking ? 'pick' : '' }, ...result.rows.slice(0, FIRST_ROWS).map(row));
  const sheet = el('div', { className: 'sheet' }, el('table', {}, el('thead', {}, el('tr', {}, ...result.columns.map(name => el('th', { textContent: name })))), body));
  if (result.rows.length) sheet.querySelectorAll('th').forEach((th, i) => { th.dir = direction(result.rows[0][i]); });
  const hidden = result.rows.length - FIRST_ROWS;
  if (hidden > 0) {
    sheet.append(el('button', { type: 'button', className: 'more', dir: 'rtl', textContent: `اعرض الباقي (${hidden})`, onclick(event) {
      body.append(...result.rows.slice(FIRST_ROWS).map(row));
      event.currentTarget.remove();
    } }));
  }
  const note = el('p', { className: 'count', textContent: result.more ? `أول ${MAX_ROWS} سطر بس` : result.rows.length ? rowsText(result.rows.length) : 'مفيش سطور' });
  $('result').replaceChildren(sheet, note);
  if (sheet.scrollWidth > sheet.clientWidth + 1) note.append('. الجدول عريض: اسحبه بالجنب عشان تشوف باقي الأعمدة');
}

function askToPick(checked) {
  const { ask, show: old } = stage().pick;
  showResult(checked.result, checked.pickColumn);
  reply('happy', [el('p', {}, el('strong', { textContent: 'النتيجة صح. ' }), ...plain(ask)), ...(checked.note ? [line(checked.note)] : [])], ...oldClue(old));
}

/* دليل قديم بيظهر مع السؤال، عشان اللاعب مايطلعش للدفتر وينزل تاني */
const oldClue = index => index === undefined ? [] : [clueCard({ ...CASE.stages[index].clue, values: [] })];

function pickRow(row, value) {
  if (game.step !== 'pick') return;
  const { answer, wrong } = stage().pick;
  if (value === answer) { row.className = 'yes'; return solve(); }
  row.className = 'no';
  reply('oops', [line(wrong[value] || wrong.other)], ...oldClue(stage().pick.show));
  scrollToReply();
}

/* ---------- 7) الدليل اتلقى ---------- */

function solve() {
  game.step = 'solved';
  save();
  renderNotes();
  $('clues').classList.add('new');
  document.querySelector('#result .pick')?.classList.remove('pick');
  showSolved();
  scrollToReply(true);
}

function nextButton() {
  const next = CASE.stages[game.stage + 1];
  return el('button', { type: 'button', className: 'go', textContent: next ? `المرحلة اللي بعدها: ${next.title}` : 'رجّع الشمس مكانها', onclick: nextStage });
}

function showSolved() {
  const s = stage();
  reply('happy', [el('p', {}, el('strong', { textContent: s.clue.cheer || 'دليل جديد اتسجل في الدفتر.' }))],
    clueCard({ ...s.clue, values: [] }),
    el('div', { className: 'learned' },
      line(s.learned.replace(/`/g, '')),
      el('dl', {}, el('dt', {}, 'في ', ...plain('SQL Server')), el('dd', {}, ...plain(s.server)))),
    el('div', { className: 'buttons' }, nextButton()));
}

function nextStage() {
  const lit = stage().light;
  game.stage++;
  game.step = 'write';
  if (isFree()) return finish();
  save();
  const before = game.stage - 1;
  openStage();
  scrollTo(0, 0);

  /* النور بيرجع قدام عين اللاعب، مش وهو بيقرا تحت */
  City.light(before);
  setTimeout(() => { City.light(game.stage); news('النور رجع ' + (lit.startsWith('ال') ? 'لل' + lit.slice(2) : 'ل' + lit)); }, 500);
}

let newsTimer;
function news(text) {
  $('news').textContent = text;
  $('news').classList.add('show');
  clearTimeout(newsTimer);
  newsTimer = setTimeout(() => $('news').classList.remove('show'), 4000);
}

/* ---------- 8) التلميحات ---------- */

const hintsOf = s => [...s.hints, { say: 'ده الحل كامل. اقراه كلمة كلمة قبل ما تشغّله:', sql: s.solution }];

function hintCard(hint) {
  return el('div', { className: 'lesson hint' }, el('p', {}, ...plain(hint.say)),
    ...(hint.sql ? [el('pre', { className: 'sample' }, ...colored(hint.sql)),
      el('button', { type: 'button', textContent: 'حطه في المحرر', onclick: () => {
        $('sql').blur();
        replaceText(0, $('sql').value.length, hint.sql, hint.sql.includes('____') ? hint.sql.indexOf('____') : hint.sql.length);
        $('goal').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } })] : []));
}

function renderHint() {
  $('hint').hidden = isFree();
  if (isFree()) return;
  const used = game.hints[game.stage];
  $('hint').textContent = ['تلميح', 'تلميح تاني', 'ورّيني الحل', 'الحل تاني'][used];
}

function giveHint() {
  const list = hintsOf(stage()), used = game.hints[game.stage];
  if (used < list.length) game.hints[game.stage]++;
  save();
  const hint = list[Math.min(used, list.length - 1)];
  $('reply').replaceChildren(bondok('think', ...hintCard(hint).childNodes));
  $('reply').hidden = false;
  renderHint(); renderMission();
  scrollToReply();
}

/* ---------- 9) النهاية ---------- */

/* الليل والنهار: class واحدة بتغيّر كل الألوان اللي في style.css */
function setDay(on) {
  document.documentElement.classList.toggle('day', on);
  document.querySelector('meta[name=theme-color]').content = on ? '#2fa9bd' : '#1c0a18';
}

function finish() {
  game.finished = true;
  save();
  renderEnding();
  show('ending');
  City.light(LAST - 1);
  setTimeout(() => { setDay(true); City.light(LAST); }, 700);   // الشروق
}

function score() {
  const hints = game.hints.reduce((sum, n) => sum + n, 0);
  return {
    rank: CASE.ending.ranks.find(r => hints <= r.hints).name,
    stats: `حليتها في ${count(game.tries, 'محاولة واحدة', 'محاولتين', 'محاولات', 'محاولة')}، ` + (hints ? `واستخدمت ${count(hints, 'تلميح واحد', 'تلميحين', 'تلميحات', 'تلميح')}.` : 'ومن غير ولا تلميح.')
  };
}

function renderEnding() {
  const { rank, stats } = score();
  $('end-title').textContent = CASE.ending.title;
  $('end-text').replaceChildren(...CASE.ending.lines.map(line));
  $('end-rank').textContent = rank;
  $('end-stats').textContent = stats;
}

async function share() {
  const { rank, stats } = score();
  const link = window.top === window ? '\n' + location.href.split('#')[0] : '';
  const text = `حليت قضية «مين سرق الشمس؟» بالـ SQL.\nرتبتي: ${rank}. ${stats}${link}`;
  try { await navigator.clipboard.writeText(text); $('share').textContent = 'اتنسخت'; }
  catch { $('end-stats').textContent = text; $('share').textContent = 'انسخها من فوق'; }
}

function restart() {
  game = newGame();
  save();
  setDay(false);
  City.light(0);
  show('intro');
}

/* زرار بيمسح حاجة: أول دوسة بتسأل، والتانية بتنفّذ */
function askFirst(button, action) {
  const label = button.textContent;
  let sure = false;
  const reset = () => { sure = false; button.textContent = label; };
  button.onclick = () => {
    if (sure) { reset(); return action(); }
    sure = true;
    button.textContent = 'متأكد؟ تقدمك هيتمسح';
    setTimeout(reset, 4000);
  };
}

/* ---------- 10) البداية ---------- */

for (const id of ['intro', 'play', 'end']) City.draw($('scene-' + id), id);

$('start').onclick = openPlay;
$('home').onclick = () => show(game.finished ? 'ending' : 'intro');
askFirst($('again'), restart);
askFirst($('replay'), restart);
$('free').onclick = openPlay;
$('share').onclick = share;
$('run').onclick = run;
$('hint').onclick = giveHint;
$('erase').onclick = erase;
for (const id of ['mission', 'tables', 'notes']) $('tab-' + id).onclick = () => openTab(id);

$('sql').addEventListener('input', edited);
$('sql').addEventListener('keydown', event => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); run(); } });
for (const type of ['keyup', 'click', 'blur']) $('sql').addEventListener(type, () => { caret = $('sql').selectionStart; paint(); });

/* الدوس على زراير الكتابة مايقفلش الكيبورد ومايفتحوش */
for (const id of ['keys-words', 'keys-data', 'erase']) $(id).addEventListener('pointerdown', event => event.preventDefault());

setDay(game.finished);
if (game.finished) { renderEnding(); City.light(LAST); show('ending'); }
else { City.light(cluesFound()); show('intro'); }

loadEngine();
