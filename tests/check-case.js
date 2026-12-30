/* check-case.js
   بتتأكد إن القضية سليمة قبل ما حد يلعبها. شغّلها من فولدر المشروع:
     node tests/check-case.js                                              */

const CASE = require('../js/case.js');
const { Engine } = require('../js/engine.js');
const initSqlJs = require('../vendor/sql-wasm-inline.js');

let passed = 0, failed = 0;
function test(name, ok, extra = '') {
  if (ok) passed++;
  else { failed++; console.log(`  FAIL  ${name}${extra ? '\n        ' + extra : ''}`); }
}

const [S1, S2, S3, S4, S5] = CASE.stages;
const at = (n, fn) => { Engine.open(CASE, n); return fn(); };
const all = sql => Engine.run(sql).rows;

/* إجابة صح لازم تعدّي */
const right = (n, sql) => at(n, () => {
  const r = Engine.check(CASE.stages[n - 1], sql);
  test(`stage ${n} accepts: ${sql.replace(/\s+/g, ' ')}`, r.ok, r.say);
});
/* غلطة لازم تترفض، والشرح يبقى فيه الكلام ده */
const wrong = (n, sql, expected) => at(n, () => {
  const r = Engine.check(CASE.stages[n - 1], sql);
  test(`stage ${n} rejects: ${sql.replace(/\s+/g, ' ')}`, !r.ok && r.say.includes(expected), `say: ${r.say}${r.raw ? '  [' + r.raw + ']' : ''}\n        expected: ${expected}`);
});

initSqlJs().then(SQL => {
  Engine.SQL = SQL;

  /* ---------- 1) الأدلة متسقة مع بعضها ---------- */
  console.log('1) evidence');
  CASE.stages.forEach((stage, i) => at(i + 1, () => {
    const r = Engine.check(stage, stage.solution);
    test(`solution ${i + 1} passes`, r.ok, r.say);
    if (stage.pick) {
      const values = r.result.rows.map(row => row[r.pickColumn]);
      test(`stage ${i + 1} has exactly one right row`, values.filter(v => v === stage.pick.answer).length === 1);
      for (const v of values) if (v !== stage.pick.answer)
        test(`stage ${i + 1} has a reply for ${v}`, !!(stage.pick.wrong[v] || stage.pick.wrong.other));
    }
    const filled = { 2: ['sun_tower', '3'], 3: ['temp', 'DESC'], 4: ['bakery', 'card_id'], 5: ['card_id', 'card_id', 'sun_tower', '3'], 1: ['reports'] }[i + 1];
    let n = 0;
    const skeleton = stage.hints.at(-1).sql.replace(/____/g, () => filled[n++]);
    test(`skeleton ${i + 1} filled in passes`, Engine.check(stage, skeleton).ok, skeleton);
    for (const word of stage.uses) test(`stage ${i + 1} table ${word} is open`, word in Engine.tables);
  }));

  Engine.open(CASE, 5);
  test('suspects are 104, 117, 122', JSON.stringify(all("SELECT card_id FROM gate_log WHERE gate='sun_tower' AND hour=3 ORDER BY card_id")) === '[[104],[117],[122]]');
  test('temperatures are all different', all('SELECT temp FROM heat GROUP BY temp HAVING COUNT(*) > 1').length === 0);
  test('bakery is hottest at 61', JSON.stringify(all('SELECT place, temp FROM heat ORDER BY temp DESC LIMIT 1')) === '[["bakery",61]]');
  test('117 went to the bakery 5 times', all("SELECT COUNT(*) FROM rides WHERE to_place='bakery' AND card_id=117")[0][0] === 5);
  test('104 went once, 122 never', all("SELECT COUNT(*) FROM rides WHERE to_place='bakery' AND card_id=104")[0][0] === 1 && all("SELECT COUNT(*) FROM rides WHERE to_place='bakery' AND card_id=122")[0][0] === 0);
  test('140 went most, but was elsewhere at 3', all("SELECT card_id FROM rides WHERE to_place='bakery' GROUP BY card_id ORDER BY COUNT(*) DESC LIMIT 1")[0][0] === 140 && all("SELECT * FROM gate_log WHERE card_id=140 AND gate='sun_tower'").length === 0);
  test('thief rides tower then bakery at 3', JSON.stringify(all('SELECT to_place FROM rides WHERE card_id=117 AND hour=3 ORDER BY id')) === '[["sun_tower"],["bakery"]]');
  test('every card has an owner', all('SELECT card_id FROM gate_log WHERE card_id NOT IN (SELECT card_id FROM people) UNION SELECT card_id FROM rides WHERE card_id NOT IN (SELECT card_id FROM people)').length === 0);
  test('no two owners per card', all('SELECT card_id FROM people GROUP BY card_id HAVING COUNT(*) > 1').length === 0);
  const gates = all('SELECT DISTINCT gate FROM gate_log').map(r => `'${r[0]}'`).join(',');
  const orphan = all(`SELECT r.id, r.card_id, r.to_place, r.hour FROM rides r WHERE r.to_place IN (${gates}) AND NOT EXISTS (SELECT 1 FROM gate_log g WHERE g.card_id=r.card_id AND g.gate=r.to_place AND g.hour=r.hour)`);
  test('every ride to a gated place opened that gate', orphan.length === 0, JSON.stringify(orphan));
  for (const t of ['reports', 'gate_log', 'heat', 'rides']) {
    const ids = all(`SELECT id FROM ${t}`).map(r => r[0]);
    test(`${t} ids run 1..n`, ids.every((id, i) => id === i + 1));
  }
  test('logs are in time order', ['gate_log', 'rides', 'reports'].every(t => { const h = all(`SELECT hour FROM ${t} ORDER BY id`).map(r => r[0]); return h.every((x, i) => !i || x >= h[i - 1]); }));

  /* أي أداة أو قيمة ظاهرة للاعب لازم تبقى موجودة فعلًا */
  CASE.stages.forEach((stage, i) => at(i + 1, () => {
    const codes = [stage.story, stage.goal].flatMap(t => [...t.matchAll(/`([^`]+)`/g)].map(m => m[1]));
    for (const c of codes) test(`stage ${i + 1} text mentions something real: ${c}`, c in Engine.tables || Engine.columnNames().includes(c) || Engine.values.includes(c), c);
  }));

  /* ---------- 2) كل الطرق الصح بتعدّي ---------- */
  console.log('2) right answers');
  right(1, 'select * from reports');
  right(1, 'SELECT id, place, hour, details FROM reports');
  right(1, 'SELECT * FROM REPORTS ORDER BY id DESC;');
  right(1, '-- my first query\nSELECT *\nFROM reports ;');
  right(2, "SELECT card_id FROM gate_log WHERE gate = 'sun_tower' AND hour = 3");
  right(2, "SELECT * FROM gate_log WHERE hour = 3 AND gate = 'sun_tower'");
  right(2, "SELECT * FROM gate_log WHERE gate = ‘sun_tower’ AND hour = ٣؛");
  right(2, "SELECT card_id AS card FROM gate_log WHERE gate LIKE 'sun%' AND hour BETWEEN 3 AND 3");
  right(2, 'SELECT * FROM gate_log WHERE gate = "sun_tower" AND hour == 3');
  right(3, 'SELECT place, temp FROM heat ORDER BY temp DESC');
  right(3, 'SELECT * FROM heat ORDER BY temp DESC LIMIT 1');
  right(3, 'SELECT temp, place FROM heat ORDER BY temp DESC, place');
  right(3, 'SELECT place AS p, temp AS t FROM heat ORDER BY temp DESC LIMIT 5');
  right(4, "SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id ORDER BY COUNT(*) DESC");
  right(4, "select card_id, count(id) as trips from rides where to_place='bakery' group by card_id");
  right(4, "SELECT COUNT( * ), card_id FROM rides WHERE to_place = 'bakery' GROUP BY rides.card_id");
  right(5, "SELECT name, job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower' AND hour = 3");
  right(5, "SELECT * FROM people INNER JOIN gate_log ON people.card_id = gate_log.card_id WHERE hour = 3 AND gate = 'sun_tower'");
  right(5, "SELECT p.name, p.job, g.card_id FROM gate_log g LEFT JOIN people p ON p.card_id = g.card_id WHERE g.gate = 'sun_tower' AND g.hour = 3 ORDER BY p.name");
  right(5, "SELECT name, job, card_id FROM gate_log JOIN people USING (card_id) WHERE gate = 'sun_tower' AND hour = 3");
  right(5, "SELECT name, job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id AND gate = 'sun_tower' AND hour = 3");

  /* ---------- 3) كل غلطة ليها شرحها ---------- */
  console.log('3) mistakes');
  wrong(1, '', 'المحرر فاضي');
  wrong(1, '   \n -- comment only', 'المحرر فاضي');
  wrong(1, 'SELECT', 'ناقصك FROM');
  wrong(1, 'SELECT *', 'ناقصك FROM');
  wrong(1, 'SELECT * reports', 'ناقصك FROM');
  wrong(1, 'SELECT FROM reports', 'بعد SELECT');
  wrong(1, '* FROM reports', 'بتبدأ بـ SELECT');
  wrong(1, 'reports', 'بتبدأ بـ SELECT');
  wrong(1, 'SELCT * FROM reports', 'تقصد SELECT');
  wrong(1, 'SELECT * FORM reports', 'تقصد FROM');
  wrong(1, 'SELECT * FROM', 'وقفت في النص');
  wrong(1, 'SELECT * FROM report', 'تقصد reports');
  wrong(1, 'SELECT * FROM repotrs', 'تقصد reports');
  wrong(1, 'SELECT * FROM cars', 'الجداول اللي معاك');
  wrong(1, 'SELECT * FROM people', 'هيتفتح في المرحلة 5');
  wrong(1, 'SELECT place FROM reports', 'النجمة *');
  wrong(1, 'SELECT id place hour details FROM reports', 'فاصلة');
  wrong(1, 'SELECT place hour FROM reports', 'فاصلة');
  wrong(1, 'SELECT id, place, FROM reports', 'فاصلة زيادة');
  wrong(1, 'SELECT * FROM reports LIMIT 3', 'بلاغات ناقصة');
  wrong(1, 'SELECT * FROM reports WHERE id = 4', 'بلاغات ناقصة');
  wrong(1, 'DROP TABLE reports', 'مايلمسش الأدلة');
  wrong(1, 'SELECT 1; DROP TABLE reports', 'query واحدة');
  wrong(1, 'SELECT * FROM ____;', 'فراغ');
  wrong(1, 'سثمثؤف * بقخة reports', 'الكيبورد عربي');
  wrong(1, 'SELECT id, place, hour, detials FROM reports', 'تقصد details');

  wrong(2, 'SELECT * FROM gate_log', 'الجدول كله');
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'sun_tower'", 'فاضل الساعة');
  wrong(2, 'SELECT * FROM gate_log WHERE hour = 3', 'فاضل تحدد برج الشمس');
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'sun_tower' OR hour = 3", 'AND');
  wrong(2, 'SELECT * FROM gate_log WHERE gate = sun_tower AND hour = 3', "'sun_tower'");
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'sun_tower AND hour = 3", 'ماتقفلتش');
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'Sun_Tower' AND hour = 3", "'sun_tower'");
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'sun tower' AND hour = 3", "'sun_tower'");
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'suntower' AND hour = 3", "'sun_tower'");
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'sun_tower', hour = 3", 'AND، مش بفاصلة');
  wrong(2, "SELECT * FROM gate_log WHERE gate = 'sun_tower' && hour = 3", 'مش &');
  wrong(2, "SELECT * FROM gate_log WHERE gates = 'sun_tower' AND hour = 3", 'تقصد gate');
  wrong(2, "SELECT * FROM gate_log WERE gate = 'sun_tower' AND hour = 3", 'تقصد WHERE');
  wrong(2, "SELECT * FROM gate_log WHERE", 'وقفت في النص');
  wrong(2, "SELECT * FROM gatelog WHERE hour = 3", 'تقصد gate_log');
  wrong(2, "SELECT * FROM reports WHERE place = 'sun_tower' AND hour = 3", 'جدول gate_log');
  wrong(2, "SELECT hour FROM gate_log WHERE gate = 'sun_tower' AND hour = 3", 'card_id');
  wrong(2, "SELECT * FROM gate_log WHERE place = 'sun_tower' AND hour = 3", 'reports');
  wrong(2, "WHERE gate = 'sun_tower' SELECT * FROM gate_log", 'بتبدأ بـ SELECT');

  wrong(3, 'SELECT * FROM heat', 'زوّد ORDER BY');
  wrong(3, 'SELECT * FROM heat ORDER BY temp', 'زوّد DESC');
  wrong(3, 'SELECT * FROM heat ORDER BY temp ASC', 'زوّد DESC');
  wrong(3, 'SELECT * FROM heat ORDER BY place DESC', 'عمود الحرارة');
  wrong(3, 'SELECT * FROM heat ORDER temp DESC', 'وراها BY');
  wrong(3, 'SELECT * FROM heat ORDER BY temp DSC', 'DESC');
  wrong(3, 'SELECT * FROM heat WHERE temp > 50', 'من غير WHERE');
  wrong(3, 'SELECT MAX(temp) FROM heat', 'أعلى حرارة');
  wrong(3, 'SELECT place, MAX(temp) FROM heat', 'أعلى حرارة');
  wrong(3, 'SELECT place FROM heat ORDER BY temp DESC', 'زوّد temp');
  wrong(3, 'SELECT temp FROM heat ORDER BY temp DESC', 'زوّد place');
  wrong(3, 'SELECT TOP 3 * FROM heat ORDER BY temp DESC', 'LIMIT');
  wrong(3, 'SELECT * FROM heat LIMIT 3 ORDER BY temp DESC', 'آخر حاجة');
  wrong(3, 'SELECT * FROM heat ORDER BY tmp DESC', 'تقصد temp');

  wrong(4, "SELECT * FROM rides", 'الأول صفّي');
  wrong(4, "SELECT * FROM rides WHERE to_place = 'bakery'", 'سطر سطر');
  wrong(4, "SELECT COUNT(*) FROM rides WHERE to_place = 'bakery'", 'لكل كارت لوحده');
  wrong(4, "SELECT card_id, COUNT(*) FROM rides GROUP BY card_id", 'لأي مكان');
  wrong(4, "SELECT card_id, COUNT(*) FROM rides GROUP BY card_id WHERE to_place = 'bakery'", 'WHERE مكانها');
  wrong(4, "SELECT COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'بتاع مين');
  wrong(4, "SELECT card_id FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'من غير عدد');
  wrong(4, "SELECT to_place, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY to_place", 'حسب عمود تاني');
  wrong(4, "SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP card_id", 'وراها BY');
  wrong(4, "SELECT card_id, COUNT(* FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'قوس');
  wrong(4, "SELECT card_id, COUNT(*) FROM rides WHERE COUNT(*) > 2 GROUP BY card_id", 'مش جوه WHERE');
  wrong(4, "SELECT card_id, CONT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'تقصد COUNT');
  wrong(4, "SELECT card_id COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'فاصلة');
  wrong(4, "SELECT COUNT(*) card_id FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'فاصلة');
  wrong(4, "SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id HAVING COUNT(*) > 2", 'HAVING');
  wrong(4, "SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakry' GROUP BY card_id", "'bakery'");

  wrong(5, "SELECT * FROM gate_log WHERE gate = 'sun_tower' AND hour = 3", 'اربطه بـ JOIN');
  wrong(5, 'SELECT * FROM people', 'ده في gate_log');
  wrong(5, "SELECT name, job, card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower' AND hour = 3", 'موجود في الجدولين');
  wrong(5, "SELECT name, job, gate_log.card_id FROM gate_log JOIN people WHERE gate = 'sun_tower' AND hour = 3", 'من غير ON');
  wrong(5, 'SELECT name, job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id', 'طول الليل');
  wrong(5, "SELECT name, job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower'", 'الساعة 3');
  wrong(5, "SELECT name, job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE hour = 3", 'تحدد البرج');
  wrong(5, "SELECT name FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower' AND hour = 3", 'زوّد job');
  wrong(5, "SELECT job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower' AND hour = 3", 'زوّد name');
  wrong(5, "SELECT name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower' AND hour = 3", 'gate_log.card_id');
  wrong(5, "SELECT name, job, gate_log.card_id FROM gate_log, people WHERE gate_log.card_id = people.card_id AND gate = 'sun_tower' AND hour = 3", 'من غير JOIN');
  wrong(5, "SELECT name, job, gate_log.card_id FROM gate_log WHERE gate = 'sun_tower' JOIN people ON gate_log.card_id = people.card_id", 'JOIN مكانها');
  wrong(5, "SELECT name, job, gate.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE hour = 3", 'تقصد gate_log');
  wrong(5, "SELECT name, job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card = people.card_id WHERE hour = 3", 'مافيهوش عمود');

  /* محدش يقدر يغيّر البيانات */
  Engine.open(CASE, 5);
  let blocked = false;
  try { Engine.db.exec('DELETE FROM people'); } catch { blocked = true; }
  test('database is read-only', blocked && all('SELECT COUNT(*) FROM people')[0][0] === 14);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
});
