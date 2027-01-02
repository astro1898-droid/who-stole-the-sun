/* app.js
   الواجهة: بتربط القضايا (js/cases) بالمحرك (engine.js) وبالصفحة (index.html).
   فيها 3 شاشات: القضايا، واللعب، والنهاية                                       */

/* ---------- 1) الكلام ---------- */

/* كلمات الكود جوه الكلام بتاخد خط الكود. وفي العربي لازم تتعزل كمان، وإلا COUNT(*) هتظهر معكوسة */
const CODE = {
  ar: /(?:'[\w% -]*'|[A-Za-z_]\w*(?:\.\w+)*(?:\((?:\*|\w*)?\))?)(?:\s+(?:'[\w% -]*'|[A-Za-z_]\w*(?:\.\w+)*(?:\((?:\*|\w*)?\))?|\*|\d+))*/g,
  en: /'[\w% -]+'|\b[A-Za-z]\w*\((?:\*|[\w., ]*)\)|\b[a-z]\w+\.[a-z]\w+(?: = [\w.]+\w)?|\b[A-Za-z]+_\w+\b|\b(?!SQL\b)[A-Z][A-Z]+(?: [A-Z][A-Z]+)*\b/g
};
const codeText = word => el('bdi', { dir: 'ltr', className: 'en', textContent: word });

function plain(text) {
  const nodes = [];
  let last = 0;
  for (const m of text.matchAll(CODE[lang])) {
    nodes.push(text.slice(last, m.index), codeText(m[0]));
    last = m.index + m[0].length;
  }
  return [...nodes, text.slice(last)];
}

/* الكلام اللي بين `العلامتين` بيتحول لزرار، ولو دُست عليه بيتكتب في المحرر.
   والنقطة أو الفاصلة اللي بعده بتفضل لازقة فيه، عشان ماتنزلش على سطر لوحدها */
function rich(text, make = codeButton) {
  const parts = text.split('`'), stop = part => /^[.,:?!،؛؟)»”]*/.exec(part || '')[0];
  return parts.flatMap((part, i) => i % 2
    ? [el('span', { className: 'keep' }, make(part), stop(parts[i + 1]))]
    : plain(i ? part.slice(stop(part).length) : part));
}
function codeButton(word) {
  return el('button', { type: 'button', className: 'code', textContent: word, onclick(event) {
    insert(word);
    event.currentTarget.classList.add('sent');
    setTimeout(target => target.classList.remove('sent'), 450, event.currentTarget);
  } });
}
const line = text => el('p', {}, ...plain(text));

/* بندق وجنبه كلامه. mood: idle أو think أو happy أو oops */
function bondok(mood, ...content) {
  const face = el('div', { innerHTML: BONDOK });
  face.dataset.mood = mood;
  return el('div', { className: 'says' }, face, el('div', {}, ...content));
}

/* كل لغة ليها عنوان: العربي / والإنجليزي /en. فاللينك اللي بيتنسخ من فوق بيفتح بنفس اللغة */
const ROOT = new URL('..', document.currentScript.src || location.href);          // مكان اللعبة نفسها
const pageOf = language => new URL(language === 'en' ? 'en' : '.', ROOT).href;

/* بتغيّر لغة الصفحة كلها. أي عنصر عليه data-t بياخد كلامه من text.js */
function speak(language) {
  lang = game.lang = language;
  const other = lang === 'en' ? 'ar' : 'en';
  Object.assign(document.documentElement, { lang, dir: lang === 'en' ? 'ltr' : 'rtl' });
  document.title = t('siteTitle');
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', t(node.dataset.label));
  Object.assign(document.querySelector('a.language'), { href: pageOf(other), hreflang: other, lang: other });
  if (location.protocol.startsWith('http')) try { history.replaceState(history.state, '', pageOf(lang)); } catch { /* الصفحة جوه موقع تاني */ }
}
function switchLanguage(event) {
  event.preventDefault();                                  // من غير ما الصفحة تحمّل من الأول
  speak(lang === 'en' ? 'ar' : 'en');
  save();
  if (view === 'intro') renderCover();
  if (view === 'play') openTask();
  if (view === 'ending') renderEnding();
}

/* ---------- 2) التنقل بين الشاشات ---------- */

let view = 'intro', away = false;     // away: إحنا جوه قضية، وزرار الرجوع بتاع الموبايل المفروض يرجّعنا للقضايا

function show(name) {
  view = name;
  for (const id of ['intro', 'play', 'ending']) $(id).hidden = id !== name;
  if (name === 'intro') renderCover();
  scrollTo(0, 0);
}
function go(name) {
  if (!away) try { history.pushState(null, ''); away = true; } catch { /* من غير زرار الرجوع */ }
  show(name);
}
const leave = () => away ? history.back() : show('intro');
addEventListener('popstate', () => { away = false; show('intro'); });

/* ---------- 3) شاشة القضايا ---------- */

let drawn = null;                     // القضية المرسومة دلوقتي

/* ألوان القضية ورسمتها. day معناها إنها اتحلت */
function dress() {
  const html = document.documentElement;
  html.dataset.case = game.current;
  html.classList.toggle('day', my().finished);
  if (drawn !== game.current) for (const id of ['intro', 'play', 'end']) City.draw($('scene-' + id), id, game.current);
  drawn = game.current;
  City.progress(solved());
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(html).getPropertyValue('--sky1').trim();
}

function levelButton(c) {
  const done = solved(c.id), name = say(c.level);
  const button = el('button', { type: 'button', className: my(c.id).finished ? 'done' : '', onclick: () => choose(c.id) }, el('span', { textContent: name }), el('i'));
  button.style.setProperty('--part', done / c.stages.length);
  button.setAttribute('aria-pressed', c.id === game.current);
  button.setAttribute('aria-label', `${name}: ${L(`${done} من ${c.stages.length} مراحل`, `${done} of ${c.stages.length} stages`)}`);
  return button;
}
function choose(id) {
  game.current = id;
  save();
  renderCover();
}

function renderCover() {
  const c = current(), now = my(), started = now.stage > 0 || now.tries > 0 || now.drafts.some(Boolean);
  const drillsDone = now.drills.filter(Boolean).length;
  dress();
  $('levels').replaceChildren(...CASES.map(levelButton));
  $('case-title').textContent = say(c.title);
  $('case-intro').replaceChildren(...c.intro.map(text => el('p', {}, ...rich(say(text), codeText))));
  $('teaches').replaceChildren(el('span', { textContent: t('teaches') }), ...c.teaches.map(codeText));
  $('start').textContent = now.finished ? t('ending') : started ? t('resume') : t('start');
  $('drills').textContent = t('drills') + (drillsDone ? ` ${drillsDone}/${c.drills.length}` : '');
  $('again').textContent = t('again');
  $('again').hidden = !started && !drillsDone;
}

/* قاعدة البيانات حجمها حوالي نص ميجا، فبتحمّل في الخلفية واللاعب بيقرا الغلاف */
let engineReady = null;
function loadEngine() {
  engineReady = new Promise((done, failed) => {
    document.head.append(el('script', { src: new URL('vendor/sql-wasm-inline.js', ROOT), onload: done, onerror: failed }));
  }).then(() => Engine.load(initSqlJs));
  engineReady.catch(() => { engineReady = null; });      // المحاولة الجاية هتحمّل من الأول
}

async function openPlay(button, newMode) {
  const label = button.textContent, slow = setTimeout(() => { button.textContent = t('loading'); }, 300);
  button.disabled = true;
  try {
    if (!engineReady) loadEngine();
    await engineReady;
  } catch {
    button.textContent = t('loadFailed');
    return;
  } finally {
    clearTimeout(slow);
    button.disabled = false;
  }
  button.textContent = label;
  mode = newMode;
  if (inDrills() && my().drills[my().drill]) my().drill = nextDrill() ?? my().drill;
  openTask();
  go('play');
}

/* ---------- 4) ملف القضية: المهمة، والجداول، والدفتر ---------- */

/* بتفتح المرحلة أو التحدي الحالي */
function openTask() {
  const now = task(), n = inDrills() ? total() + 1 : my().stage + 1;
  Engine.open(current(), n, !inDrills() && my().step === 'solved');

  const marks = inDrills() ? current().drills.map((_, i) => my().drills[i]) : current().stages.map((_, i) => i < solved());
  $('title').textContent = inDrills() ? t('drills') : say(now.title);
  $('progress').replaceChildren(...marks.map((on, i) => el('i', { className: (on ? 'on' : '') + (i === place() ? ' now' : '') })));
  $('progress').setAttribute('aria-label', inDrills() ? L(`التحدي ${n - total() + my().drill} من ${marks.length}`, `Challenge ${my().drill + 1} of ${marks.length}`) : L(`المرحلة ${n} من ${total()}`, `Stage ${n} of ${total()}`));
  $('goal').replaceChildren(el('b', { textContent: t('task') }), ...rich(say(now.goal)));

  renderMission(); renderTables(); renderNotes(); renderKeys(); renderHint();
  openTab('mission');
  setEditor(drafts()[place()] ?? now.starter ?? '');
  $('reply').hidden = true;
  showResult(null);

  /* لو اللاعب رجع بعد ما قفل الصفحة، نرجّعه لنفس اللحظة */
  if (!inDrills() && my().step !== 'write') {
    const checked = Engine.check(now, my().answers[my().stage]);
    if (my().step === 'pick') askToPick(checked);
    else { showResult(checked); showSolved(checked); }
  }
}

function openTab(name) {
  for (const id of ['mission', 'tables', 'notes']) {
    $(id).hidden = id !== name;
    $('tab-' + id).setAttribute('aria-selected', id === name);
  }
  if (name === 'notes') $('clues').classList.remove('new');
}

function renderMission() {
  const now = task(), hints = hintsOf(now).slice(0, hintsUsed()[place()] || 0).map(hintCard);
  if (inDrills()) return $('mission').replaceChildren(bondok('idle', line(t('drillsIntro'))), drillGrid(), ...hints);
  $('mission').replaceChildren(
    bondok('idle', el('p', {}, ...rich(say(now.story)))),
    el('div', { className: 'lesson' },
      el('p', {}, ...rich(say(now.lesson))),
      el('pre', { className: 'sample' }, ...colored(now.example.sql)),
      el('small', { textContent: t('example') + say(now.example.says) })),
    ...hints);
}

/* 8 مربعات، واحد لكل تحدي */
function drillGrid() {
  return el('div', { className: 'numbers-grid' }, ...current().drills.map((_, i) => {
    const button = el('button', { type: 'button', textContent: i + 1, className: my().drills[i] ? 'done' : '', onclick: () => openDrill(i) });
    button.setAttribute('aria-pressed', i === my().drill);
    button.setAttribute('aria-label', L(`التحدي ${i + 1}${my().drills[i] ? '، محلول' : ''}`, `Challenge ${i + 1}${my().drills[i] ? ', solved' : ''}`));
    return button;
  }));
}
function openDrill(i) {
  my().drill = i;
  save();
  openTask();
  $('goal').scrollIntoView({ block: matchMedia('(max-width: 899px)').matches ? 'start' : 'nearest', behavior: 'smooth' });
}
function nextDrill() {
  const { drills } = current(), from = my().drill;
  return drills.map((_, i) => (from + 1 + i) % drills.length).find(i => !my().drills[i]);
}

function renderTables() {
  $('tables').replaceChildren(...Object.entries(current().tables).map(([name, table]) => {
    if (!(name in Engine.tables)) return el('p', { className: 'locked', textContent: table.stage > total()
      ? L('جدول مقفول. بيتفتح في التحديات السريعة.', 'Locked table. It opens in the quick challenges.')
      : L(`جدول مقفول. هيتفتح في المرحلة ${table.stage}.`, `Locked table. It opens in stage ${table.stage}.`) });
    return el('details', { className: 'table', open: task().uses.includes(name) },
      el('summary', {}, codeText(name), el('small', { textContent: say(table.about) })),
      ...Object.entries(table.columns).map(([column, meaning]) => el('div', {}, codeButton(column), el('small', { textContent: say(meaning) }))));
  }));
}

function clueCard(clue, withValues) {
  return el('div', { className: 'clue' },
    el('h3', { textContent: say(clue.title) }), line(say(clue.text)),
    ...(withValues && clue.values.length ? [el('div', { className: 'values' }, ...clue.values.map(codeButton))] : []));
}

function renderNotes() {
  const found = current().stages.slice(0, solved()).map(s => s.clue);
  $('clues').textContent = found.length;
  $('notes').replaceChildren(...(found.length ? found.map(clue => clueCard(clue, true)) : [el('p', { textContent: t('emptyNotebook') })]));
}

/* ---------- 5) التشغيل والردود ---------- */

function reply(mood, content, ...extra) {
  $('reply').replaceChildren(bondok(mood, ...content), ...extra);
  $('reply').hidden = false;
}

/* في مراحل التعديل: صورة المدينة بعد الأمر بتاع اللاعب */
const cityPicture = city => city ? [el('figure', { className: 'small-city', innerHTML: City.small(city.after, city.before) }, el('figcaption', { textContent: t('cityNow') }))] : [];

/* على الموبايل: لو فيه نتيجة تتشاف، الرد بيطلع لأول الشاشة والجدول يبان تحته.
   ولو فيه غلطة، بنتحرك أقل حاجة عشان المحرر يفضل قدام اللاعب */
function scrollToReply(resultMatters = false) {
  const phone = matchMedia('(max-width: 899px)').matches;
  $('reply').scrollIntoView({ block: resultMatters && phone ? 'start' : 'nearest', behavior: 'smooth' });
}

function run() {
  const sql = $('sql').value, now = my();
  if (typing() && matchMedia('(pointer: coarse)').matches) $('sql').blur();   // نقفل كيبورد الموبايل عشان النتيجة تبان
  if (!inDrills() && now.step === 'solved') return explore(sql);

  const checked = Engine.check(task(), sql);
  if (!inDrills() && (checked.result || checked.raw)) now.tries++;
  now.misses = checked.ok ? 0 : now.misses + 1;

  if (checked.ok && inDrills()) drillSolved(checked);
  else if (checked.ok) {
    now.answers[now.stage] = sql;
    now.step = 'pick';
    save();
    if (task().pick) askToPick(checked);
    else { showResult(checked); solve(checked); }
  } else {
    if (!inDrills()) now.step = 'write';
    save();
    showResult(checked);
    renderHint();
    reply(checked.result ? 'think' : 'oops', [line(checked.say),
      ...(checked.raw ? [el('p', { className: 'raw', textContent: 'SQLite: ' + checked.raw })] : []),
      ...(now.misses % 3 === 0 ? [line(t('stuck'))] : [])], ...cityPicture(checked.city));
  }
  scrollToReply(checked.ok || Boolean(checked.city));
}

/* تشغيل من غير تصحيح، بعد ما المرحلة تتحل */
function explore(sql) {
  const next = el('div', { className: 'buttons' }, nextButton());
  const changing = task().change && wordsOf(normalize(sql)).some(w => WRITES.includes(w.up));
  try {
    const result = changing ? null : Engine.run(sql);
    if (result) showResult({ result });
    reply('happy', [line(changing ? t('alreadyDone') : result.rows.length ? L(`رجعلك ${rowsText(result.rows.length)}.`, `You got ${rowsText(result.rows.length)}.`) : t('noMatch'))], next);
  } catch (error) {
    if (!(error instanceof PlayerError)) throw error;
    showResult(null);
    reply('oops', [line(error.say)], next);
  }
  scrollToReply(Boolean($('result').firstChild));
}

const isAnswer = (pick, value) => Array.isArray(pick.answer) && typeof pick.answer[0] === 'string' ? value === say(pick.answer) : [pick.answer].flat().includes(value);

/* جدول النتيجة. ولو اللاعب مطلوب منه يختار، كل سطر بيبقى زرار */
const FIRST_ROWS = 12;

function showResult(checked) {
  const { result, pickColumn = -1 } = checked || {};
  $('result').replaceChildren();
  if (!result) return;

  const picking = pickColumn >= 0 && my().step === 'pick';
  const direction = value => /[\u0600-\u06FF]/.test(value) ? 'rtl' : 'ltr';
  const cell = value => el('td', { textContent: value === null ? 'NULL' : value, className: value === null ? 'null' : '', dir: direction(value) });
  const row = values => {
    const tr = el('tr', {}, ...values.map(cell));
    if (picking) {
      Object.assign(tr, { tabIndex: 0, onclick: () => pickRow(tr, values[pickColumn]) });
      tr.setAttribute('role', 'button');
      tr.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); tr.click(); } };
    } else if (pickColumn >= 0 && isAnswer(task().pick, values[pickColumn])) tr.className = 'yes';
    return tr;
  };

  const body = el('tbody', { className: picking ? 'pick' : '' }, ...result.rows.slice(0, FIRST_ROWS).map(row));
  const sheet = el('div', { className: 'sheet' }, el('table', {}, el('thead', {}, el('tr', {}, ...result.columns.map(name => el('th', { textContent: name })))), body));
  if (result.rows.length) sheet.querySelectorAll('th').forEach((th, i) => { th.dir = direction(result.rows[0][i]); });
  const hidden = result.rows.length - FIRST_ROWS;
  if (hidden > 0) {
    sheet.append(el('button', { type: 'button', className: 'more', dir: 'auto', textContent: L(`اعرض الباقي (${hidden})`, `Show the rest (${hidden})`), onclick(event) {
      body.append(...result.rows.slice(FIRST_ROWS).map(row));
      event.currentTarget.remove();
    } }));
  }
  const note = el('p', { className: 'count', textContent: result.more ? L(`أول ${MAX_ROWS} سطر بس`, `Only the first ${MAX_ROWS} rows`) : result.rows.length ? rowsText(result.rows.length) : t('noRows') });
  $('result').append(sheet, note);
  if (sheet.scrollWidth > sheet.clientWidth + 1) note.append(t('wide'));
}

function askToPick(checked) {
  const { pick } = task();
  showResult(checked);
  reply('happy', [el('p', {}, el('strong', { textContent: t('right') }), ...plain(say(pick.ask))), ...(checked.note ? [line(checked.note)] : [])], ...oldClue(pick));
}

/* دليل قديم بيظهر مع السؤال، عشان اللاعب مايطلعش للدفتر وينزل تاني */
const oldClue = pick => pick.show === undefined ? [] : [clueCard(current().stages[pick.show].clue)];

function pickRow(row, value) {
  if (my().step !== 'pick') return;
  const { pick } = task();
  if (isAnswer(pick, value)) { row.className = 'yes'; return solve(); }
  row.className = 'no';
  const [, ar, en] = pick.wrong.find(([match]) => match === '*' || (Array.isArray(match) ? say(match) : match) === value);
  reply('oops', [line(L(ar, en))], ...oldClue(pick));
  scrollToReply();
}

/* ---------- 6) الدليل اتلقى ---------- */

function solve(checked) {
  my().step = 'solved';
  save();
  renderNotes();
  $('clues').classList.add('new');
  document.querySelector('#result .pick')?.classList.remove('pick');
  showSolved(checked);
  scrollToReply(true);
}

function nextButton() {
  const next = current().stages[my().stage + 1];
  return el('button', { type: 'button', className: 'go', textContent: next ? t('nextStage') + say(next.title) : say(task().next), onclick: nextStage });
}

/* اللي اتعلمه من المرحلة، وشكله في SQL Server */
const learned = s => el('div', { className: 'learned' }, line(say(s.learned)), el('dl', {}, el('dt', { textContent: t('sqlServer') }), el('dd', {}, ...plain(say(s.server)))));

function showSolved(checked) {
  const s = task();
  reply('happy', [el('p', {}, el('strong', { textContent: s.clue.cheer ? say(s.clue.cheer) : t('newClue') }))],
    ...cityPicture(checked?.city), clueCard(s.clue), learned(s), el('div', { className: 'buttons' }, nextButton()));
}

function nextStage() {
  const before = my().stage, text = task().news;
  Object.assign(my(), { stage: before + 1, step: 'write', misses: 0 });
  if (my().stage >= total()) return finish();
  save();
  openTask();
  scrollTo(0, 0);

  /* المدينة بتتغير قدام عين اللاعب، مش وهو بيقرا تحت */
  City.progress(before);
  setTimeout(() => { City.progress(solved()); news(say(text)); }, 500);
}

let newsTimer;
function news(text) {
  $('news').textContent = text;
  $('news').classList.add('show');
  clearTimeout(newsTimer);
  newsTimer = setTimeout(() => $('news').classList.remove('show'), 4000);
}

function drillSolved(checked) {
  my().drills[my().drill] = true;
  save();
  const next = nextDrill();
  showResult(checked);
  renderMission();
  $('progress').children[my().drill].classList.add('on');
  reply('happy', [el('p', {}, el('strong', { textContent: t(next === undefined ? 'allDrills' : 'drillRight') })), ...(checked.note ? [line(checked.note)] : [])],
    el('div', { className: 'buttons' }, el('button', { type: 'button', className: 'go', textContent: t(next === undefined ? 'backToCases' : 'nextDrill'), onclick: () => next === undefined ? leave() : openDrill(next) })));
}

/* ---------- 7) التلميحات ---------- */

const hintsOf = now => [...(now.hints || [{ say: now.hint }]), { say: TEXT.solution, sql: now.solution }];

function hintCard(hint) {
  return el('div', { className: 'lesson hint' }, line(say(hint.say)),
    ...(hint.sql ? [el('pre', { className: 'sample' }, ...colored(hint.sql)),
      el('button', { type: 'button', textContent: t('putInEditor'), onclick: () => {
        $('sql').blur();
        replaceText(0, $('sql').value.length, hint.sql, hint.sql.includes('____') ? hint.sql.indexOf('____') : hint.sql.length);
        $('goal').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } })] : []));
}

/* اسم الزرار بيقول التلميح الجاي هيبقى إيه */
function renderHint() {
  const used = hintsUsed()[place()] || 0, steps = TEXT.hintSteps.filter((_, i) => i !== 1 || !inDrills());
  $('hint').textContent = say(steps[used]);
  $('hint').classList.toggle('nudge', my().misses >= 3);
}

function giveHint() {
  const list = hintsOf(task()), used = hintsUsed()[place()] || 0;
  hintsUsed()[place()] = Math.min(used + 1, list.length);
  my().misses = 0;
  save();
  const [text, ...code] = hintCard(list[Math.min(used, list.length - 1)]).childNodes;
  reply('think', [text], ...code);
  renderHint(); renderMission();
  scrollToReply();
}

/* ---------- 8) النهاية ---------- */

function finish() {
  const html = document.documentElement;
  my().finished = true;
  save();
  renderEnding();
  show('ending');
  City.progress(total() - 1);
  setTimeout(() => {                                      // الشروق، أو الغروب، أو القمر
    html.classList.add('rising');
    dress();
    setTimeout(() => html.classList.remove('rising'), 2000);
  }, 700);
}

function score() {
  const hints = my().hints.reduce((sum, n) => sum + (n || 0), 0), { tries } = my();
  return {
    rank: say(TEXT.ranks.find(r => hints <= r.hints).name),
    stats: L(`حليتها في ${triesText(tries)}، ${hints ? `واستخدمت ${hintsText(hints)}` : 'ومن غير ولا تلميح'}.`, `Solved in ${triesText(tries)}, ${hints ? `with ${hintsText(hints)}` : 'without a single hint'}.`)
  };
}

function renderEnding() {
  const { rank, stats } = score(), c = current(), next = CASES[CASES.indexOf(c) + 1];
  $('end-title').textContent = say(c.ending.title);
  $('end-text').replaceChildren(...c.ending.lines.map(text => line(say(text))));
  $('end-rank').textContent = rank;
  $('end-stats').textContent = stats;
  $('next-case').hidden = !next;
  if (next) $('next-case').textContent = t('nextCase') + say(next.title);
  $('end-drills').classList.toggle('go', !next);
  $('share').textContent = t('share');
}

async function share() {
  const { rank, stats } = score(), c = current();
  const link = window.top === window && location.protocol.startsWith('http') ? '\n' + pageOf(lang) : '';
  const text = L(`حليت قضية «${say(c.title)}» بالـ SQL، مستوى ${say(c.level)}.\nرتبتي: ${rank}. ${stats}${link}`, `I solved “${say(c.title)}” with SQL, ${say(c.level)} level.\nMy rank: ${rank}. ${stats}${link}`);
  try { await navigator.clipboard.writeText(text); $('share').textContent = t('shared'); }
  catch { $('end-stats').textContent = text; $('share').textContent = t('copyByHand'); }
}

/* زرار بيمسح حاجة: أول دوسة بتسأل، والتانية بتنفّذ */
function askFirst(button, action) {
  let timer = null;
  button.onclick = () => {
    clearTimeout(timer);
    if (button.classList.toggle('sure')) {
      button.textContent = t('sure');
      timer = setTimeout(() => { button.classList.remove('sure'); button.textContent = t('again'); }, 4000);
    } else action();
  };
}

/* ---------- 9) البداية ---------- */

$('start').onclick = () => { if (!my().finished) return openPlay($('start'), 'story'); renderEnding(); go('ending'); };
$('drills').onclick = () => openPlay($('drills'), 'drills');
$('end-drills').onclick = () => openPlay($('end-drills'), 'drills');
$('next-case').onclick = () => { game.current = CASES[CASES.indexOf(current()) + 1].id; save(); leave(); };
$('home').onclick = $('end-home').onclick = leave;
askFirst($('again'), () => { game.cases[game.current] = newCase(); save(); renderCover(); });
for (const button of document.querySelectorAll('.language')) button.onclick = switchLanguage;
$('share').onclick = share;
$('run').onclick = run;
$('hint').onclick = giveHint;
$('sql').addEventListener('keydown', event => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); run(); } });
for (const id of ['mission', 'tables', 'notes']) $('tab-' + id).onclick = () => openTab(id);

/* الصفحة اللي اتفتحت هي اللي بتحدد: /en إنجليزي. غير كده آخر لغة اختارها، ولو أول مرة يبقى عربي */
speak(document.documentElement.lang === 'en' || location.search.includes('lang=en') ? 'en' : game.lang || 'ar');
show('intro');
loadEngine();
