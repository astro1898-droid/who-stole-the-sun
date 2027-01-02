/* check-cases.js
   بتتأكد إن كل القضايا سليمة بالعربي وبالإنجليزي، قبل ما حد يلعبها. من فولدر المشروع:
     node tests/check-cases.js                                                       */

const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), caseFiles = fs.readdirSync(path.join(root, 'js/cases')).filter(f => f.endsWith('.js')).sort();
let savedGame = null;                                                  // بدل حفظ المتصفح
globalThis.localStorage = { getItem: () => savedGame, setItem() {} };
for (const file of ['js/text.js', ...caseFiles.map(f => 'js/cases/' + f), 'js/engine.js', 'js/explain.js', 'js/state.js', 'js/scene.js'])
  vm.runInThisContext(fs.readFileSync(path.join(root, file), 'utf8'), file);
const speak = vm.runInThisContext('language => { lang = language; }');
const answers = require('./answers.js');
const initSqlJs = require('../vendor/sql-wasm-inline.js');

let passed = 0, failed = 0;
function test(name, ok, extra = '') {
  if (ok) return passed++;
  failed++;
  console.log(`  FAIL  ${name}${extra ? '\n        ' + extra : ''}`);
}
const ARABIC = /[\u0600-\u06FF]/, short = sql => sql.replace(/\s+/g, ' ');
const inBoth = fn => { for (const language of ['ar', 'en']) { speak(language); fn(language); } speak('ar'); };
const answerList = pick => Array.isArray(pick.answer) && typeof pick.answer[0] === 'string' ? [say(pick.answer)] : [pick.answer].flat();
const replyFor = (pick, value) => pick.wrong.find(([match]) => match === '*' || (Array.isArray(match) ? say(match) : match) === value);

/* كل نص لازم يبقى [عربي، إنجليزي] */
function translated(name, text) {
  const ok = Array.isArray(text) && text.length === 2 && text.every(t => typeof t === 'string' && t.trim()) && ARABIC.test(text[0]) && !ARABIC.test(text[1]);
  test(`${name} is in both languages`, ok, JSON.stringify(text));
  if (ok) test(`${name} has the same code words in both languages`, text.map(t => (t.match(/`[^`]+`/g) || []).sort().join()).every((t, _, all) => t === all[0]), JSON.stringify(text));
}

initSqlJs({ useOldExtensionFunctions: false }).then(SQL => {
  Engine.SQL = SQL;

  /* ---------- 1) كل قضية كاملة وأدلتها متسقة ---------- */
  for (const c of CASES) {
    console.log(c.id);
    const stageCount = c.stages.length;
    translated(`${c.id} level`, c.level); translated(`${c.id} title`, c.title); translated(`${c.id} ending`, c.ending.title);
    [...c.intro, ...c.ending.lines].forEach((text, i) => translated(`${c.id} paragraph ${i + 1}`, text));
    for (const [name, table] of Object.entries(c.tables)) {
      translated(`${name}`, table.about);
      for (const [column, meaning] of Object.entries(table.columns)) translated(`${name}.${column}`, meaning);
    }
    test(`${c.id} has 8 stages and 8 challenges`, stageCount === 8 && c.drills.length === 8);

    c.stages.forEach((s, i) => {
      const at = `${c.id} ${i + 1}`;
      for (const key of ['title', 'story', 'goal', 'lesson', 'learned', 'server']) translated(`${at} ${key}`, s[key]);
      translated(`${at} example`, s.example.says); translated(`${at} clue`, s.clue.title); translated(`${at} clue text`, s.clue.text);
      if (s.clue.cheer) translated(`${at} cheer`, s.clue.cheer);
      s.hints.forEach((hint, n) => translated(`${at} hint ${n + 1}`, hint.say));
      if (i < stageCount - 1) translated(`${at} news`, s.news); else translated(`${at} next`, s.next);
      if (s.pick) translated(`${at} pick`, s.pick.ask);
      for (const [, ar, en] of [...(s.wrong || []), ...(s.pick?.wrong || [])]) translated(`${at} reply`, [ar, en]);

      /* الهيكل اللي فيه فراغات لازم يطلع الحل نفسه لما يتملى */
      const skeleton = s.hints.at(-1).sql, pattern = skeleton.split('____').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]+?)');
      test(`${at} skeleton fits the solution`, skeleton.includes('____') && new RegExp(`^${pattern}$`).test(s.solution), skeleton);

      inBoth(language => {
        Engine.open(c, i + 1);
        const r = Engine.check(s, s.solution);
        test(`${at} solution passes (${language})`, r.ok, r.say);
        for (const name of s.uses) test(`${at} table ${name} is open`, name in Engine.tables || Boolean(s.change));
        if (!s.pick) return;
        const values = r.result.rows.map(row => row[r.pickColumn]), good = answerList(s.pick);
        test(`${at} the right row is there (${language})`, good.every(v => values.includes(v)), JSON.stringify(values));
        for (const v of values) if (!good.includes(v)) test(`${at} has a reply for ${v}`, Boolean(replyFor(s.pick, v)));
      });

      /* المثال على جداول من الخيال، فالمفروض الغلطة الوحيدة فيه إن الجدول مش موجود */
      let problem = '';
      try { new SQL.Database().exec(s.example.sql); } catch (error) { problem = error.message; }
      test(`${at} example is written right`, /no such table/.test(problem) || /^CREATE VIEW/.test(s.example.sql) && !problem, problem);

      /* البداية الجاهزة في المحرر مش الحل، وليها رد بيقول يكمّل إزاي */
      if (s.starter) inBoth(language => {
        Engine.open(c, i + 1);
        const r = Engine.check(s, s.starter);
        test(`${at} starter is not the answer (${language})`, !r.ok && r.say.length > 10);
      });

      /* أي كلمة بين `العلامتين` لازم تبقى حاجة حقيقية */
      Engine.open(c, i + 1);
      for (const word of [s.story, s.goal].flatMap(text => [...text[0].matchAll(/`([^`]+)`/g)].map(m => m[1]))) {
        const real = word in Engine.tables || Engine.columnNames().includes(word) || Engine.values.includes(word.replace(/'/g, '')) || /^[\d.-]+$/.test(word)
          || wordsOf(word).every(w => [...KEYWORDS, ...FUNCTIONS].includes(w.up) || w.type !== 'word') || s.solution.includes(word.replace(/`/g, ''));
        test(`${at} text mentions something real: ${word}`, real);
      }
    });

    /* التحديات: كل الجداول مفتوحة */
    c.drills.forEach((d, i) => {
      const at = `${c.id} challenge ${i + 1}`;
      translated(`${at} goal`, d.goal); translated(`${at} hint`, d.hint);
      inBoth(language => {
        Engine.open(c, stageCount + 1);
        const r = Engine.check(d, d.solution);
        test(`${at} solution passes (${language})`, r.ok, r.say);
        test(`${at} shows what it asks for`, r.result && d.need.every(name => r.result.columns.includes(name)), JSON.stringify(r.result?.columns));
      });
    });
  }

  /* ---------- 2) حقايق مكتوبة في القصة ---------- */
  console.log('facts');
  for (const [id, sql, expected, stage = 9] of answers.facts) {
    Engine.open(CASES.find(c => c.id === id), stage);
    const rows = JSON.stringify(Engine.run(sql).rows);
    test(`${id}: ${short(sql)}`, rows === JSON.stringify(expected), rows);
  }

  /* ---------- 3) كل الطرق الصح بتعدّي، وكل غلطة ليها شرحها ---------- */
  console.log('answers');
  for (const [id, list] of Object.entries(answers.stages)) {
    const c = CASES.find(x => x.id === id);
    for (const [where, { right = [], wrong = [] }] of Object.entries(list)) {
      const drill = where.startsWith('drill'), n = Number(where.replace(/\D/g, '')), target = (drill ? c.drills : c.stages)[n - 1];
      inBoth(language => {
        const check = sql => { Engine.open(c, drill ? 9 : n); return Engine.check(target, sql); };
        for (const sql of right) { const r = check(sql); test(`${id} ${where} accepts (${language}): ${short(sql)}`, r.ok, `${r.say} ${r.raw || ''}`); }
        for (const [sql, expected] of wrong) {
          const r = check(sql), good = !r.ok && r.say && (language === 'en' ? !ARABIC.test(r.say) || ARABIC.test(sql) : r.say.includes(expected));
          test(`${id} ${where} rejects (${language}): ${short(sql)}`, good, `says: ${r.say} ${r.raw ? '[' + r.raw + ']' : ''}\n        expected: ${expected}`);
        }
      });
    }
  }

  /* ---------- 4) محدش يقدر يغيّر البيانات بره مراحل التعديل ---------- */
  for (const c of CASES) {
    Engine.open(c, 9);
    const table = Object.keys(c.tables)[0];
    let blocked = false;
    try { Engine.db.exec(`DELETE FROM ${table}`); } catch { blocked = true; }
    test(`${c.id} is read-only`, blocked);
  }

  /* ---------- 5) الواجهة: كل جملة ليها ترجمة ---------- */
  for (const [name, text] of Object.entries(TEXT)) {
    if (name === 'ranks') text.forEach(r => translated('rank', r.name));
    else if (name === 'otherLanguage') continue;
    else if (Array.isArray(text[0])) text.forEach((one, i) => translated(`${name} ${i}`, one));
    else translated(name, text);
  }

  /* ---------- 6) رسمة البرج زي قاعدة البيانات بالظبط ---------- */
  const tower = CASES.find(c => c.id === 'tower');
  for (let done = 0; done <= 8; done++) {
    Engine.open(tower, done + 1);
    const key = rows => rows.map(b => [b.name, b.x, b.floors].join()).sort().join('|');
    test(`the drawn city after ${done} stages`, key(City.rowsAfter(done)) === key(Engine.city()));
    for (const b of Engine.city()) test(`${b.name} has a shape`, b.name === 'sun_tower' || b.name in City.looks);
  }

  /* ---------- 7) اللي لعب النسخة القديمة يكمّل من مكانه ---------- */
  const oldSave = extra => JSON.stringify({ version: 1, stage: 0, step: 'write', drafts: [], answers: [], hints: [0, 0, 0, 0, 0], tries: 0, finished: false, ...extra });
  const loaded = text => { savedGame = text; return load(); };
  for (const [old, now] of [[0, 0], [1, 1], [2, 3], [3, 4], [4, 6]]) test(`old stage ${old + 1} continues at ${now + 1}`, loaded(oldSave({ stage: old })).cases.sun.stage === now);
  const old = loaded(oldSave({ stage: 5, finished: true, tries: 9, hints: [1, 2, 0, 0, 0] })), finished = old.cases.sun;
  test('a finished game stays finished', finished.finished && finished.stage === 8 && finished.tries === 9 && old.current === 'hour');
  test('a broken save starts a new game', loaded('{not json').version === 2 && loaded(null).current === 'sun' && loaded('{"version":2,"current":"gone"}').current === 'sun');

  /* ---------- 8) الصفحتين اللي محركات البحث بتقراهم ---------- */
  const page = file => fs.readFileSync(path.join(root, file), 'utf8'), arabic = page('index.html'), english = page('en/index.html');
  const meta = (html, name) => (new RegExp(`<meta name="${name}" content="([^"]+)"`).exec(html) || [])[1] || '';
  test('en/index.html is up to date', english === require('../tools/build-en.js')(), 'شغّل: node tools/build-en.js');
  test('the English page has no Arabic left', !ARABIC.test(english.replaceAll(TEXT.otherLanguage[1], '')));
  for (const [html, n] of [[arabic, 0], [english, 1]]) {
    test('page title is the one in text.js', html.includes(`<title>${TEXT.siteTitle[n]}</title>`));
    test('page shows the first case', [CASES[0].title, ...CASES[0].intro].every(text => html.includes(`>${text[n]}<`)) && CASES[0].teaches.every(word => html.includes(`>${word}</bdi>`)));
    test('title and description fit in a search result', TEXT.siteTitle[n].length <= 60 && meta(html, 'description').length >= 70 && meta(html, 'description').length <= 165, meta(html, 'description').length);
  }
  const site = /rel="canonical" href="([^"]+)"/.exec(arabic)[1];
  test('robots.txt and sitemap.xml use the same address', page('robots.txt').includes(`${site}sitemap.xml`) && ['', 'en'].every(name => page('sitemap.xml').includes(`<loc>${site}${name}</loc>`)) && english.includes(`rel="canonical" href="${site}en"`));

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
});
