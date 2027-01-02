/* answers.js
   إجابات صح بأكتر من طريقة، وغلطات بيقع فيها الناس. check-cases.js بتجرّبهم كلهم.
   قدام كل غلطة: حتة من الرد اللي المفروض يظهر                                    */

exports.facts = [
  ['sun', "SELECT card_id FROM gate_log WHERE gate = 'sun_tower' AND hour = 3 ORDER BY card_id", [[104], [117], [122]]],
  ['sun', "SELECT COUNT(*) FROM gate_log WHERE gate = 'sun_tower'", [[9]]],
  ['sun', 'SELECT temp FROM heat GROUP BY temp HAVING COUNT(*) > 1', []],
  ['sun', 'SELECT place, temp FROM heat ORDER BY temp DESC LIMIT 1', [['bakery', 61]]],
  ['sun', "SELECT COUNT(*) FROM rides WHERE to_place = 'bakery'", [[16]]],
  ['sun', "SELECT COUNT(*) FROM rides WHERE to_place = 'bakery' AND card_id = 117", [[5]]],
  ['sun', "SELECT COUNT(*) FROM rides WHERE to_place = 'bakery' AND card_id = 104", [[1]]],
  ['sun', "SELECT COUNT(*) FROM rides WHERE to_place = 'bakery' AND card_id = 122", [[0]]],
  ['sun', "SELECT card_id FROM rides WHERE to_place = 'bakery' GROUP BY card_id ORDER BY COUNT(*) DESC LIMIT 1", [[140]]],
  ['sun', "SELECT COUNT(*) FROM gate_log WHERE card_id = 140 AND gate = 'sun_tower'", [[0]]],
  ['sun', 'SELECT to_place FROM rides WHERE card_id = 117 AND hour = 3 ORDER BY id', [['sun_tower'], ['bakery']]],
  ['sun', 'SELECT card_id FROM gate_log WHERE card_id NOT IN (SELECT card_id FROM people) UNION SELECT card_id FROM rides WHERE card_id NOT IN (SELECT card_id FROM people)', []],
  ['sun', 'SELECT r.id FROM rides r WHERE r.to_place IN (SELECT gate FROM gate_log) AND NOT EXISTS (SELECT 1 FROM gate_log g WHERE g.card_id = r.card_id AND g.gate = r.to_place AND g.hour = r.hour)', []],

  ['hour', 'SELECT COUNT(DISTINCT hour) FROM clock_log', [[7]]],
  ['hour', 'SELECT COUNT(*) FROM clock_log WHERE hour = 5', [[0]]],
  ['hour', 'SELECT person_id FROM sales GROUP BY person_id HAVING SUM(minutes) >= 60 ORDER BY person_id', [[202], [209], [210]]],
  ['hour', 'SELECT tasks.person_id FROM tasks LEFT JOIN submissions ON submissions.task_id = tasks.id WHERE submissions.id IS NULL ORDER BY 1', [[202], [208]]],
  ['hour', 'SELECT person_id FROM clues GROUP BY person_id ORDER BY COUNT(*) DESC LIMIT 1', [[202]]],

  ['nile', "SELECT COUNT(*) FROM pump_log WHERE strftime('%H', started_at) = '02'", [[4]]],
  ['nile', 'SELECT SUM(cubic) FROM stolen', [[3900]]],
  ['nile', "SELECT SUM(cubic) FROM stolen WHERE day <= '2190-03-11'", [[3100]]],
  ['nile', 'SELECT person_id FROM entries JOIN nights ON nights.day = entries.day WHERE station_id = 4 GROUP BY person_id HAVING COUNT(DISTINCT nights.day) = 4 ORDER BY 1', [[303], [305]]],

  ['tower', 'SELECT name FROM yesterday EXCEPT SELECT name FROM buildings', [['sun_tower']], 1],
  ['tower', 'SELECT name, COUNT(*) FROM buildings GROUP BY name HAVING COUNT(*) > 1 ORDER BY name', [['hotel', 3], ['mall', 3], ['school', 2]], 1],
  ['tower', 'SELECT name FROM buildings JOIN yesterday USING (id, name) WHERE buildings.floors <> yesterday.floors ORDER BY name', [['bank'], ['hospital'], ['library'], ['market'], ['museum'], ['studio']], 1],
  ['tower', "SELECT x, floors FROM buildings WHERE name = 'sun_tower'", [[690, 40]], 9],
  ['tower', 'SELECT COUNT(*) FROM yesterday', [[16]]],
  ['tower', "SELECT COUNT(*) FROM complaints WHERE about = 'sun_tower' AND person_id = 1", [[5]]],
  ['tower', "SELECT account_id FROM audit WHERE action = 'DELETE'", [[58]]],
  ['tower', 'SELECT COUNT(*) FROM audit WHERE building NOT IN (SELECT name FROM yesterday)', [[0]]],
  ['tower', 'SELECT id, name, district, x FROM yesterday EXCEPT SELECT id, name, district, x FROM buildings', [[12, 'sun_tower', 'zamalek', 800]], 7]
];

const CHAIN = where => `WITH RECURSIVE chain AS (SELECT id, username, created_by FROM accounts WHERE id = 58 UNION ALL SELECT a.id, a.username, a.created_by FROM accounts a JOIN chain ON ${where}) SELECT * FROM chain`;
const BRING = `INSERT INTO buildings SELECT * FROM yesterday WHERE name = 'sun_tower';`, MOVE = `UPDATE buildings SET x = 690 WHERE name = 'sun_tower';`;

exports.stages = {
  /* ============ سهل ============ */
  sun: {
    stage1: {
      right: ['select * from reports', 'SELECT id, place, hour, details FROM reports', 'SELECT * FROM REPORTS ORDER BY id DESC;', '-- my first query\nSELECT *\nFROM reports ;'],
      wrong: [
        ['', 'المحرر فاضي'], ['   \n -- comment only', 'المحرر فاضي'], ['SELECT', 'بعد SELECT'], ['SELECT *', 'ناقصك FROM'], ['SELECT * reports', 'ناقصك FROM'],
        ['SELECT FROM reports', 'بعد SELECT'], ['* FROM reports', 'بتبدأ بـ SELECT'], ['reports', 'بتبدأ بـ SELECT'], ['SELCT * FROM reports', 'تقصد SELECT'],
        ['SELECT * FORM reports', 'تقصد FROM'], ['SELECT * FROM', 'وقفت في النص'], ['SELECT * FROM report', 'تقصد reports'], ['SELECT * FROM repotrs', 'تقصد reports'],
        ['SELECT * FROM cars', 'الجداول اللي معاك'], ['SELECT * FROM people', 'هيتفتح في المرحلة 7'], ['SELECT place FROM reports', 'النجمة *'],
        ['SELECT id place hour details FROM reports', 'فاصلة'], ['SELECT place hour FROM reports', 'فاصلة'], ['SELECT id, place, FROM reports', 'فاصلة زيادة'],
        ['SELECT * FROM reports LIMIT 3', 'بلاغات ناقصة'], ['SELECT * FROM reports WHERE id = 4', 'بلاغات ناقصة'], ['DROP TABLE reports', 'ممنوعة هنا'],
        ['DELETE FROM reports', 'مايلمسش الأدلة'], ['SELECT 1; SELECT 2', 'query واحدة'], ['SELECT * FROM ____;', 'فراغ'], ['سثمثؤف * بقخة reports', 'الكيبورد عربي'],
        ['SELECT id, place, hour, detials FROM reports', 'تقصد details'], ['SELECT 1', 'ماسألتش أي جدول']
      ]
    },
    stage2: {
      right: ["SELECT * FROM gate_log WHERE gate = 'sun_tower'", "SELECT card_id, hour FROM gate_log WHERE gate LIKE 'sun%'", 'SELECT * FROM gate_log WHERE gate = ‘sun_tower’؛', 'SELECT * FROM gate_log WHERE gate = "sun_tower"', "SELECT * FROM gate_log WHERE gate == 'sun_tower' ORDER BY hour"],
      wrong: [
        ['SELECT * FROM gate_log', 'الجدول كله'], ['SELECT * FROM gate_log WHERE gate = sun_tower', "'sun_tower'"], ["SELECT * FROM gate_log WHERE gate = 'sun_tower", 'ماتقفلتش'],
        ["SELECT * FROM gate_log WHERE gate = 'Sun_Tower'", "'sun_tower'"], ["SELECT * FROM gate_log WHERE gate = 'sun tower'", "'sun_tower'"], ["SELECT * FROM gate_log WHERE gate = 'suntower'", "'sun_tower'"],
        ["SELECT * FROM gate_log WHERE gates = 'sun_tower'", 'تقصد gate'], ["SELECT * FROM gate_log WERE gate = 'sun_tower'", 'تقصد WHERE'], ['SELECT * FROM gate_log WHERE', 'وقفت في النص'],
        ["SELECT * FROM gatelog WHERE gate = 'sun_tower'", 'تقصد gate_log'], ["SELECT * FROM reports WHERE place = 'sun_tower'", 'جدول gate_log'], ["SELECT gate FROM gate_log WHERE gate = 'sun_tower'", 'card_id'],
        ["SELECT * FROM gate_log WHERE place = 'sun_tower'", 'reports'], ["WHERE gate = 'sun_tower' SELECT * FROM gate_log", 'بتبدأ بـ SELECT'], ["SELECT * FROM gate_log WHERE gate = 'sun_tower' AND hour = 3", 'في أي ساعة']
      ]
    },
    stage3: {
      right: ["SELECT card_id FROM gate_log WHERE hour = 3 AND gate = 'sun_tower'", "SELECT * FROM gate_log WHERE gate = ‘sun_tower’ AND hour = ٣؛", "SELECT card_id AS card FROM gate_log WHERE gate LIKE 'sun%' AND hour BETWEEN 3 AND 3"],
      wrong: [
        ["SELECT * FROM gate_log WHERE gate = 'sun_tower'", 'زوّد AND'], ['SELECT * FROM gate_log WHERE hour = 3', 'شرط البرج'], ["SELECT * FROM gate_log WHERE gate = 'sun_tower' OR hour = 3", 'AND'],
        ["SELECT * FROM gate_log WHERE gate = 'sun_tower', hour = 3", 'AND، مش بفاصلة'], ["SELECT * FROM gate_log WHERE gate = 'sun_tower' && hour = 3", 'مش &'], ["SELECT * FROM gate_log WHERE gate = 'sun_tower' hour = 3", 'ناقص AND'], ["SELECT * FROM gate_log WHERE hour = 3 gate = 'sun_tower'", 'ناقص AND'],
        ["SELECT * FROM gate_log WHERE gate = 'sun_tower' WHERE hour = 3", 'مرة واحدة'], ["SELECT * FROM gate_log WHERE gate = 'sun_tower' AND", 'وقفت في النص'], ["SELECT * FROM gate_log WHERE gate = 'sun_tower' AND hour = 33", 'ولا سطر']
      ]
    },
    stage4: {
      right: ['SELECT place, temp FROM heat ORDER BY temp DESC', 'SELECT * FROM heat ORDER BY temp DESC LIMIT 1', 'SELECT temp, place FROM heat ORDER BY temp DESC, place', 'SELECT place AS p, temp AS t FROM heat ORDER BY temp DESC LIMIT 5'],
      wrong: [
        ['SELECT * FROM heat', 'زوّد ORDER BY'], ['SELECT * FROM heat ORDER BY temp', 'زوّد DESC'], ['SELECT * FROM heat ORDER BY temp ASC', 'زوّد DESC'], ['SELECT * FROM heat ORDER BY place DESC', 'عمود الحرارة'],
        ['SELECT * FROM heat ORDER temp DESC', 'وراها BY'], ['SELECT * FROM heat ORDER BY temp DSC', 'DESC'], ['SELECT * FROM heat WHERE temp > 50', 'من غير WHERE'], ['SELECT MAX(temp) FROM heat', 'أعلى حرارة'],
        ['SELECT place FROM heat ORDER BY temp DESC', 'زوّد temp'], ['SELECT temp FROM heat ORDER BY temp DESC', 'زوّد place'], ['SELECT TOP 3 * FROM heat ORDER BY temp DESC', 'LIMIT'],
        ['SELECT * FROM heat LIMIT 3 ORDER BY temp DESC', 'آخر حاجة'], ['SELECT * FROM heat ORDER BY tmp DESC', 'تقصد temp']
      ]
    },
    stage5: {
      right: ["select count(*) from rides where to_place='bakery'", "SELECT COUNT(id) AS trips FROM rides WHERE to_place = 'bakery'"],
      wrong: [
        ['SELECT COUNT(*) FROM rides', 'كل الرحلات'], ["SELECT * FROM rides WHERE to_place = 'bakery'", 'COUNT(*) مكان النجمة'], ["SELECT COUNT(* FROM rides WHERE to_place = 'bakery'", 'قوس'],
        ["SELECT CONT(*) FROM rides WHERE to_place = 'bakery'", 'تقصد COUNT'], ["SELECT COUNT(*) FROM rides WHERE to_place = 'bakry'", "'bakery'"], ["SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'مرحلة الجاية']
      ]
    },
    stage6: {
      right: ["SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id ORDER BY COUNT(*) DESC", "select card_id, count(id) as trips from rides where to_place='bakery' group by card_id", "SELECT COUNT( * ), card_id FROM rides WHERE to_place = 'bakery' GROUP BY rides.card_id"],
      wrong: [
        ['SELECT * FROM rides', 'لمّها بـ GROUP BY'], ['SELECT card_id, COUNT(*) FROM GROUP BY card_id', 'لازم اسم جدول'], ["SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY;", 'لازم اسم عمود'], ["SELECT COUNT(*) FROM rides WHERE to_place = 'bakery'", 'على بعضه'], ['SELECT card_id, COUNT(*) FROM rides GROUP BY card_id', 'لأي مكان'],
        ["SELECT card_id, COUNT(*) FROM rides GROUP BY card_id WHERE to_place = 'bakery'", 'WHERE مكانها'], ["SELECT COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'بتاع مين'],
        ["SELECT card_id FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'من غير عدد'], ["SELECT to_place, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY to_place", 'حسب عمود تاني'],
        ["SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP card_id", 'وراها BY'], ["SELECT card_id, COUNT(*) FROM rides WHERE COUNT(*) > 2 GROUP BY card_id", 'جوه WHERE'],
        ["SELECT card_id COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'فاصلة'], ["SELECT COUNT(*) card_id FROM rides WHERE to_place = 'bakery' GROUP BY card_id", 'فاصلة'],
        ["SELECT card_id, COUNT(*) FROM rides WHERE to_place = 'bakery' GROUP BY card_id HAVING COUNT(*) > 2", 'HAVING']
      ]
    },
    stage7: {
      right: ['SELECT * FROM people INNER JOIN gate_log ON people.card_id = gate_log.card_id', 'SELECT g.card_id, p.name, p.job FROM gate_log g LEFT JOIN people p ON p.card_id = g.card_id', 'SELECT name, job, card_id FROM gate_log JOIN people USING (card_id)'],
      wrong: [
        ['SELECT gate_log.card_id, name, job FROM gate_log', 'people'], ['SELECT gate_log.card_id, name, job FROM gate_log JOIN people', 'من غير ON'], ['SELECT card_id, name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id', 'أكتر من جدول'],
        ['SELECT gate_log.card_id, name FROM gate_log JOIN people ON gate_log.card_id = people.card_id', 'زوّد job'], ['SELECT gate_log.card_id, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id', 'زوّد name'],
        ["SELECT gate_log.card_id, name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower'", 'مرحلة الجاية'], ['SELECT gate_log.card_id, name, job FROM gate_log JOIN people ON gate_log.card = people.card_id', 'مافيهوش عمود'],
        ['SELECT gate.card_id, name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id', 'تقصد gate_log'], ['SELECT gate_log.card_id, name, job FROM gate_log, people WHERE gate_log.card_id = people.card_id', 'JOIN']
      ]
    },
    stage8: {
      right: ["SELECT name, job, gate_log.card_id FROM gate_log JOIN people ON gate_log.card_id = people.card_id AND gate = 'sun_tower' AND hour = 3", "SELECT * FROM people JOIN gate_log ON people.card_id = gate_log.card_id WHERE hour = 3 AND gate = 'sun_tower'"],
      wrong: [
        ['SELECT gate_log.card_id, name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id', 'زوّد WHERE'], ["SELECT gate_log.card_id, name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower'", 'الساعة 3'],
        ['SELECT gate_log.card_id, name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE hour = 3', 'تحدد البرج'], ["SELECT gate_log.card_id, name, job FROM gate_log WHERE gate = 'sun_tower' JOIN people ON gate_log.card_id = people.card_id", 'JOIN مكانها'],
        ["SELECT gate_log.card_id, name, job FROM gate_log JOIN people ON gate_log.card_id = people.card_id WHERE gate = 'sun_tower' OR hour = 3", 'AND']
      ]
    },
    drill1: { right: ['SELECT job, name FROM people'], wrong: [['SELECT * FROM people', 'أعمدة زيادة'], ['SELECT name FROM people', 'ناقص يظهر: job'], ['SELECT name job FROM people', 'فاصلة']] },
    drill2: { right: ['SELECT place FROM heat WHERE temp < 10', 'SELECT * FROM heat WHERE temp <= 9'], wrong: [['SELECT place FROM heat', 'محتاج شرط'], ['SELECT place FROM heat WHERE temp > 10', 'والمطلوب'], ['SELECT place FROM heat WHERE temp =< 9', 'في الآخر']] },
    drill3: { right: ["SELECT * FROM rides WHERE to_place IN ('port', 'market')"], wrong: [["SELECT * FROM rides WHERE to_place = 'port' AND to_place = 'market'", 'ولا سطر'], ["SELECT * FROM rides WHERE to_place = 'port' OR 'market'", 'الشرط كامل']] },
    drill4: { right: ['SELECT * FROM heat ORDER BY temp ASC LIMIT 3'], wrong: [['SELECT place FROM heat ORDER BY temp', 'LIMIT'], ['SELECT place FROM heat ORDER BY temp DESC LIMIT 3', 'شيل DESC']] },
    drill5: { right: ['SELECT COUNT(id) AS n FROM gate_log WHERE hour = 0'], wrong: [['SELECT * FROM gate_log WHERE hour = 0', 'حساب بـ COUNT'], ['SELECT COUNT(*) FROM gate_log', 'محتاج شرط']] },
    drill6: { right: ['SELECT COUNT(*) AS n, gate FROM gate_log GROUP BY gate ORDER BY n DESC'], wrong: [['SELECT gate, COUNT(*) FROM gate_log', 'GROUP BY'], ['SELECT gate FROM gate_log', 'GROUP BY']] },
    drill7: { right: ['SELECT gate, COUNT(*) AS n FROM gate_log GROUP BY gate ORDER BY n DESC LIMIT 1'], wrong: [['SELECT gate, COUNT(*) FROM gate_log GROUP BY gate', 'بـ ORDER BY'], ['SELECT gate, COUNT(*) FROM gate_log GROUP BY gate ORDER BY COUNT(*) DESC', 'LIMIT'], ['SELECT gate, COUNT(*) FROM gate_log GROUP BY gate ORDER BY COUNT(*) LIMIT 1', 'DESC']] },
    drill8: { right: ["SELECT p.name, g.hour FROM people p JOIN gate_log g ON g.card_id = p.card_id WHERE g.gate = 'library'"], wrong: [["SELECT * FROM gate_log WHERE gate = 'library'", 'people'], ['SELECT name, hour FROM gate_log JOIN people ON gate_log.card_id = people.card_id', 'محتاج شرط']] }
  },

  /* ============ متوسط ============ */
  hour: {
    stage1: {
      right: ['SELECT DISTINCT hour FROM clock_log ORDER BY hour ASC', 'SELECT hour FROM clock_log GROUP BY hour ORDER BY hour', 'select distinct hour as h from clock_log order by 1'],
      wrong: [['SELECT hour FROM clock_log', 'DISTINCT'], ['SELECT hour DISTINCT FROM clock_log', 'بعد SELECT على طول'], ['SELECT DISTINCT * FROM clock_log ORDER BY hour', 'السطر كله'], ['SELECT DISTINCT hour FROM clock_log ORDER BY hour DESC', 'ORDER BY'], ['SELECT DISTINT hour FROM clock_log', 'تقصد DISTINCT']]
    },
    stage2: {
      right: ["SELECT * FROM visits WHERE place = 'clock_tower' AND hour >= 4 AND hour <= 6", "SELECT person_id, hour FROM visits WHERE hour IN (4, 5, 6) AND place = 'clock_tower'"],
      wrong: [['SELECT * FROM visits', 'الجدول كله'], ["SELECT * FROM visits WHERE place = 'clock_tower'", 'فاضل تحدد الساعة'], ['SELECT * FROM visits WHERE hour BETWEEN 4 AND 6', 'كل الأماكن'], ["SELECT * FROM visits WHERE place = 'clock_tower' AND hour BETWEEN 4 TO 6", 'BETWEEN محتاجة AND'], ["SELECT * FROM visits WHERE place = 'clock_tower' AND hour BETWEEN 6 AND 4", 'ولا سطر']]
    },
    stage3: {
      right: ["SELECT person_id, hour, CASE WHEN hour >= 5 THEN 'after' ELSE 'before' END FROM visits WHERE place = 'clock_tower'", "SELECT *, CASE WHEN hour < 5 THEN 'before' ELSE 'after' END AS moment FROM visits WHERE place = 'clock_tower'"],
      wrong: [
        ["SELECT person_id, hour FROM visits WHERE place = 'clock_tower'", 'فاضل العمود الجديد'], ["SELECT person_id, hour, CASE WHEN hour < 5 THEN 'before' ELSE 'after' AS side FROM visits WHERE place = 'clock_tower'", 'لازم تخلص بـ END'],
        ["SELECT person_id, hour, WHEN hour < 5 THEN 'before' ELSE 'after' END FROM visits WHERE place = 'clock_tower'", 'جوه CASE'], ["SELECT person_id, hour, CASE WHEN hour < 5 'before' ELSE 'after' END FROM visits WHERE place = 'clock_tower'", 'THEN'], ["SELECT person_id, hour, CASE WHEN hour < 5 THEN 'before' ELSE 'after' END AS side FROM visits", 'كل الأماكن'],
        ["SELECT person_id, hour, CASE WHEN hour > 5 THEN 'before' ELSE 'after' END AS side FROM visits WHERE place = 'clock_tower'", 'مش مظبوط'], ["SELECT person_id, hour, CASE WHEN hour < 5 THEN before ELSE after END AS side FROM visits WHERE place = 'clock_tower'", "علامتين: 'before'"]
      ]
    },
    stage4: {
      right: ["SELECT * FROM sales WHERE item LIKE 'jar_%'", "SELECT person_id, item FROM sales WHERE item IN ('jar_5', 'jar_15', 'jar_30')", "SELECT * FROM sales WHERE item LIKE '%jar%'"],
      wrong: [["SELECT * FROM sales WHERE item = 'jar'", 'LIKE'], ["SELECT * FROM sales WHERE item LIKE 'jar'", 'jar%'], ['SELECT * FROM sales WHERE item LIKE jar%', 'بين علامتين'], ['SELECT * FROM sales', 'صفّي على عمود item'], ["SELECT * FROM sales WHERE item = 'jar_15'", 'مقاس'], ["SELECT * FROM sales WHERE item = 'jar%'", 'LIKE']]
    },
    stage5: {
      right: ['SELECT person_id, SUM(minutes) AS total FROM sales GROUP BY person_id HAVING total >= 60', 'SELECT person_id, SUM(minutes) FROM sales GROUP BY person_id HAVING SUM(minutes) > 59'],
      wrong: [
        ['SELECT person_id, SUM(minutes) FROM sales GROUP BY person_id', 'زوّد HAVING'], ['SELECT person_id, SUM(minutes) FROM sales GROUP BY person_id HAVING SUM(minutes) > 60', '>= بدل >'], ['SELECT person_id, SUM(minutes) FROM sales WHERE SUM(minutes) >= 60 GROUP BY person_id', 'استخدم HAVING'],
        ['SELECT person_id, SUM(minutes) FROM sales HAVING SUM(minutes) >= 60 GROUP BY person_id', 'بعد GROUP BY'], ['SELECT person_id, COUNT(*) FROM sales GROUP BY person_id HAVING COUNT(*) >= 2', 'مجموع الدقايق'], ['SELECT person_id, SUM(minutes) AS total FROM sales WHERE total >= 60 GROUP BY person_id', 'استخدم HAVING']
      ]
    },
    stage6: {
      right: ['SELECT place FROM buildings WHERE minutes > (SELECT AVG(minutes) FROM buildings)', 'WITH a AS (SELECT AVG(minutes) AS m FROM buildings) SELECT place, minutes FROM buildings, a WHERE minutes > m', 'SELECT * FROM buildings WHERE (SELECT AVG(minutes) FROM buildings) < minutes'],
      wrong: [['SELECT * FROM buildings', 'بالمتوسط'], ['SELECT * FROM buildings WHERE minutes > AVG(minutes)', 'جوه WHERE'], ['SELECT * FROM buildings WHERE minutes > 1385', 'بإيدك'], ['SELECT * FROM buildings WHERE minutes > 100', 'بالمتوسط'], ['SELECT * FROM buildings WHERE minutes < (SELECT AVG(minutes) FROM buildings)', 'اقلب العلامة'], ['SELECT * FROM buildings WHERE minutes > (SELECT AVG(minutes) FROM buildings', 'قوس'], ['SELECT * FROM buildings WHERE minutes > (SELECT place, AVG(minutes) FROM buildings)', 'عمود واحد بس']]
    },
    stage7: {
      right: ['SELECT tasks.* FROM tasks LEFT JOIN submissions ON tasks.id = submissions.task_id WHERE submissions.task_id IS NULL', 'SELECT person_id, title, due FROM tasks WHERE id NOT IN (SELECT task_id FROM submissions)', 'SELECT * FROM tasks WHERE NOT EXISTS (SELECT 1 FROM submissions WHERE submissions.task_id = tasks.id)'],
      wrong: [
        ['SELECT person_id, title, due FROM tasks LEFT JOIN submissions ON submissions.task_id = tasks.id', 'صفّيها بـ WHERE'], ['SELECT person_id, title, due FROM tasks LEFT JOIN submissions ON submissions.task_id = tasks.id WHERE submissions.id = NULL', 'IS NULL'],
        ['SELECT person_id, title, due FROM tasks LEFT JOIN submissions ON submissions.task_id = tasks.id WHERE submissions.id IS NOT NULL', 'العكس'], ['SELECT person_id, title, due FROM tasks JOIN submissions ON submissions.task_id = tasks.id WHERE submissions.id IS NULL', 'LEFT JOIN'],
        ['SELECT title FROM tasks LEFT JOIN submissions ON submissions.task_id = tasks.id WHERE submissions.id IS NULL', 'زوّد person_id'], ['SELECT person_id, title, due FROM tasks LEFT JOIN submissions ON submissions.task_id = tasks.id WHERE id IS NULL', 'أكتر من جدول']
      ]
    },
    stage8: {
      right: ['SELECT name, job, COUNT(*) AS n FROM people JOIN clues ON people.id = clues.person_id GROUP BY people.id ORDER BY n DESC', 'SELECT name, job, COUNT(clue) FROM clues JOIN people ON clues.person_id = people.id GROUP BY name ORDER BY 3 DESC'],
      wrong: [['SELECT name, job, COUNT(*) FROM clues JOIN people ON clues.person_id = people.id', 'زوّد GROUP BY'], ['SELECT name, job, COUNT(*) FROM clues JOIN people ON clues.person_id = people.id GROUP BY name, job', 'ORDER BY'], ['SELECT name, job, COUNT(*) FROM clues JOIN people ON clues.person_id = people.id GROUP BY name, job ORDER BY COUNT(*)', 'DESC'], ['SELECT name, job, COUNT(*) FROM clues JOIN people ON clues.person_id = people.id ORDER BY COUNT(*) DESC GROUP BY name, job', 'قبل ORDER BY']]
    },
    drill1: { right: ["SELECT COUNT(*) FROM (SELECT DISTINCT person_id FROM visits WHERE place = 'library')"], wrong: [["SELECT COUNT(person_id) FROM visits WHERE place = 'library'", 'DISTINCT'], ["SELECT DISTINCT person_id FROM visits WHERE place = 'library'", 'حساب بـ COUNT']] },
    drill2: { right: ["SELECT * FROM visits WHERE place IN ('metro', 'hospital', 'port')"], wrong: [["SELECT * FROM visits WHERE place = 'port' OR place = 'metro' OR place = 'hospital'", 'IN'], ["SELECT * FROM visits WHERE place IN ('port')", 'والمطلوب']] },
    drill3: { right: ["SELECT MIN(hour) AS first, MAX(hour) AS last FROM visits WHERE place = 'hospital'"], wrong: [['SELECT MIN(hour), MAX(hour) FROM visits', 'محتاج شرط'], ["SELECT hour FROM visits WHERE place = 'hospital'", 'والمطلوب سطر واحد']] },
    drill4: { right: ['SELECT person_id, COUNT(*) AS n FROM visits GROUP BY person_id HAVING n >= 4'], wrong: [['SELECT person_id, COUNT(*) FROM visits GROUP BY person_id', 'HAVING'], ['SELECT person_id, COUNT(*) FROM visits GROUP BY person_id HAVING COUNT(*) >= 3', 'والمطلوب']] },
    drill5: { right: ['SELECT name FROM people WHERE id NOT IN (SELECT person_id FROM sales)', 'SELECT people.name FROM people LEFT JOIN sales ON people.id = sales.person_id WHERE sales.person_id IS NULL'], wrong: [['SELECT name FROM people JOIN sales ON sales.person_id = people.id WHERE sales.id IS NULL', 'ولا سطر'], ['SELECT name FROM people', 'sales']] },
    drill6: { right: ["SELECT item, price, CASE WHEN price < 25 THEN 'small' ELSE 'big' END FROM sales"], wrong: [['SELECT item, price FROM sales', 'size'], ["SELECT item, price, CASE WHEN price > 25 THEN 'big' ELSE 'small' END AS size FROM sales", 'اللي جواها لأ']] },
    drill7: { right: ['SELECT item, price FROM sales ORDER BY price DESC LIMIT 1', 'SELECT item, MAX(price) AS price FROM sales'], wrong: [['SELECT item, price FROM sales', 'والمطلوب سطر واحد'], ['SELECT MAX(price) FROM sales', 'item']] },
    drill8: { right: ['SELECT place, COUNT(DISTINCT person_id) AS people FROM visits GROUP BY place ORDER BY people DESC'], wrong: [['SELECT place, COUNT(*) FROM visits GROUP BY place ORDER BY COUNT(*) DESC', 'DISTINCT'], ['SELECT place, COUNT(DISTINCT person_id) FROM visits GROUP BY place', 'ORDER BY']] }
  },

  /* ============ متقدم ============ */
  nile: {
    stage1: {
      right: ['SELECT day, level - LAG(level, 1) OVER (ORDER BY day) FROM levels', 'SELECT *, level - LAG(level) OVER (ORDER BY day ASC) AS diff FROM levels ORDER BY day'],
      wrong: [
        ['SELECT * FROM levels', 'LAG(level)'], ['SELECT day, LAG(level) OVER (ORDER BY day) - level AS change FROM levels', 'معكوس'], ['SELECT day, LAG(level) OVER (ORDER BY day) AS change FROM levels', 'فاضل تطرحه'],
        ['SELECT day, level - LAG(level) AS change FROM levels', 'لازم وراها OVER'], ['SELECT day, level - LAG(level) OVER (ORDER BY day DESC) AS change FROM levels', 'شيل DESC'], ['SELECT day, level - LAG(level) OVER (ORDER day) AS change FROM levels', 'وراها BY'],
        ['SELECT day, level - LAG() OVER (ORDER BY day) AS change FROM levels', 'قوسين LAG']
      ]
    },
    stage2: {
      right: ['WITH c AS (SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels) SELECT * FROM c WHERE change < -10', 'SELECT * FROM (SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels) WHERE change <= -11'],
      wrong: [
        ['WITH changes AS (SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels)', 'فاضل SELECT'], ['WITH changes AS (SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels) SELECT * FROM changes', 'زوّد WHERE'],
        ['WITH changes AS (SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels) SELECT * FROM changes WHERE change > 10', 'بالسالب'], ['WITH changes AS (SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels) SELECT * FROM changes WHERE change > -10', 'استخدم <'],
        ['SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels WHERE change < -10', 'جوه WITH'], ['SELECT day, change FROM changes WHERE change < -10', 'WITH changes AS'], ['WITH changes (SELECT day, level - LAG(level) OVER (ORDER BY day) AS change FROM levels) SELECT * FROM changes WHERE change < -10', 'AS']
      ]
    },
    stage3: {
      right: ["SELECT strftime('%H', started_at), COUNT(*) FROM pump_log GROUP BY 1", "SELECT COUNT(*) AS runs, strftime('%H', started_at) AS h FROM pump_log GROUP BY h ORDER BY h", "SELECT substr(started_at, 12, 2) AS hour, COUNT(*) FROM pump_log GROUP BY hour"],
      wrong: [
        ['SELECT started_at, COUNT(*) FROM pump_log GROUP BY started_at', 'strftime'], ["SELECT strftime('%h', started_at) AS hour, COUNT(*) FROM pump_log GROUP BY hour", '%H'], ["SELECT strftime('%d', started_at) AS hour, COUNT(*) FROM pump_log GROUP BY hour", 'باليوم'],
        ["SELECT strftime('%H', started_at) AS hour, COUNT(*) FROM pump_log", 'زوّد GROUP BY'], ['SELECT DATEPART(hour, started_at), COUNT(*) FROM pump_log GROUP BY 1', 'بتاعة SQL Server'], ["SELECT strftime('%H', started_at) AS hour FROM pump_log GROUP BY hour", 'COUNT(*)']
      ]
    },
    stage4: {
      right: ['SELECT station_id, day, reading - LAG(reading) OVER (PARTITION BY station_id ORDER BY day) AS d FROM meters ORDER BY d DESC', 'SELECT *, reading - LAG(reading) OVER (PARTITION BY station_id ORDER BY day) AS used FROM meters ORDER BY used DESC LIMIT 5'],
      wrong: [
        ['SELECT station_id, day, reading - LAG(reading) OVER (ORDER BY day) AS used FROM meters ORDER BY used DESC', 'زوّد PARTITION BY'], ['SELECT station_id, day, reading - LAG(reading) OVER (ORDER BY day PARTITION BY station_id) AS used FROM meters ORDER BY used DESC', 'PARTITION BY الأول'],
        ['SELECT station_id, day, reading - LAG(reading) OVER (PARTITION BY station_id ORDER BY day) AS used FROM meters', 'ترتّب في الآخر'], ['SELECT station_id, day, reading - LAG(reading) OVER (PARTITION BY station_id ORDER BY day) AS used FROM meters ORDER BY used', 'زوّد DESC'],
        ['SELECT station_id, day, reading - LAG(reading) OVER (PARTITION BY day ORDER BY station_id) AS used FROM meters ORDER BY used DESC', 'قسمت بالأيام'], ['SELECT station_id, day, reading - LAG(reading) OVER (PARTITION station_id ORDER BY day) AS used FROM meters ORDER BY used DESC', 'وراها BY']
      ]
    },
    stage5: {
      right: ['SELECT *, SUM(cubic) OVER (ORDER BY day) FROM stolen', 'SELECT day, cubic, SUM(cubic) OVER (ORDER BY day ROWS UNBOUNDED PRECEDING) AS t FROM stolen'],
      wrong: [['SELECT day, cubic, SUM(cubic) AS total FROM stolen', 'زوّد OVER'], ['SELECT day, cubic, SUM(cubic) AS total FROM stolen GROUP BY day', 'لوحدها'], ['SELECT day, cubic, SUM(cubic) OVER () AS total FROM stolen', 'OVER فاضية'], ['SELECT day, cubic, SUM(cubic) OVER (ORDER BY day DESC) AS total FROM stolen', 'شيل DESC']]
    },
    stage6: {
      right: ['WITH x AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY day DESC, hour DESC) AS rn FROM entries) SELECT station_id, person_id FROM x WHERE rn = 1', 'SELECT station_id, person_id FROM (SELECT *, RANK() OVER (PARTITION BY station_id ORDER BY day DESC, hour DESC) AS r FROM entries) WHERE r = 1'],
      wrong: [
        ['SELECT station_id, person_id, day, hour, ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY day DESC, hour DESC) AS n FROM entries', 'لفّه في WITH'], ['WITH x AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY day DESC, hour DESC) AS n FROM entries) SELECT * FROM x', 'WHERE n = 1'],
        ['WITH x AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY day) AS n FROM entries) SELECT * FROM x WHERE n = 1', 'مش آخر واحد'], ['SELECT station_id, person_id, ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY day DESC, hour DESC) AS n FROM entries WHERE n = 1', 'جوه WITH']
      ]
    },
    stage7: {
      right: ['SELECT person_id, COUNT(*), RANK() OVER (ORDER BY COUNT(*) DESC) FROM entries WHERE station_id = 4 GROUP BY person_id', 'WITH v AS (SELECT person_id, COUNT(*) AS n FROM entries WHERE station_id = 4 GROUP BY person_id) SELECT person_id, n, RANK() OVER (ORDER BY n DESC) AS place FROM v'],
      wrong: [
        ['SELECT person_id, COUNT(*) AS visits FROM entries WHERE station_id = 4 GROUP BY person_id', 'RANK() OVER'], ['SELECT person_id, COUNT(*) AS visits, ROW_NUMBER() OVER (ORDER BY COUNT(*) DESC) AS place FROM entries WHERE station_id = 4 GROUP BY person_id', 'التعادل'],
        ['SELECT person_id, COUNT(*) AS visits, DENSE_RANK() OVER (ORDER BY COUNT(*) DESC) AS place FROM entries WHERE station_id = 4 GROUP BY person_id', 'DENSE_RANK'], ['SELECT person_id, COUNT(*) AS visits, RANK() OVER (ORDER BY COUNT(*)) AS place FROM entries WHERE station_id = 4 GROUP BY person_id', 'زوّد DESC'],
        ['SELECT person_id, COUNT(*) AS visits, RANK() OVER (ORDER BY COUNT(*) DESC) AS place FROM entries GROUP BY person_id', 'المحطة 4'], ['SELECT person_id, COUNT(*) AS visits, RANK() AS place FROM entries WHERE station_id = 4 GROUP BY person_id', 'لازم وراها OVER']
      ]
    },
    stage8: {
      right: ['SELECT people.name, people.job FROM people JOIN entries ON entries.person_id = people.id JOIN nights ON nights.day = entries.day WHERE entries.station_id = 4 GROUP BY people.id HAVING COUNT(DISTINCT entries.day) = (SELECT COUNT(*) FROM nights)', 'SELECT name, job FROM people WHERE NOT EXISTS (SELECT day FROM nights EXCEPT SELECT day FROM entries WHERE station_id = 4 AND person_id = people.id)'],
      wrong: [
        ['SELECT name, job FROM entries JOIN people ON people.id = entries.person_id JOIN nights ON nights.day = entries.day WHERE station_id = 4', 'جمّع لكل شخص'], ['SELECT name, job FROM entries JOIN people ON people.id = entries.person_id JOIN nights ON nights.day = entries.day WHERE station_id = 4 GROUP BY name, job', 'زوّد HAVING'],
        ['SELECT name, job FROM entries JOIN people ON people.id = entries.person_id JOIN nights ON nights.day = entries.day WHERE station_id = 4 GROUP BY name, job HAVING COUNT(DISTINCT nights.day) = 4', 'بإيدك']
      ]
    },
    drill1: { right: ['SELECT person_id, MIN(day) AS first FROM entries GROUP BY person_id'], wrong: [['SELECT MIN(day) FROM entries', 'GROUP BY'], ['SELECT person_id, MAX(day) FROM entries GROUP BY person_id', 'MIN(day)']] },
    drill2: { right: ['SELECT place, capacity FROM stations WHERE capacity = (SELECT MAX(capacity) FROM stations WHERE capacity < (SELECT MAX(capacity) FROM stations))', 'WITH r AS (SELECT place, capacity, DENSE_RANK() OVER (ORDER BY capacity DESC) AS n FROM stations) SELECT place, capacity FROM r WHERE n = 2'], wrong: [['SELECT place, capacity FROM stations ORDER BY capacity DESC LIMIT 2', 'والمطلوب سطر واحد'], ['SELECT place, capacity FROM stations ORDER BY capacity DESC LIMIT 1', 'اللي جواها لأ']] },
    drill3: { right: ['SELECT day, LEAD(level) OVER (ORDER BY day) FROM levels', 'SELECT day, LAG(level) OVER (ORDER BY day DESC) AS tomorrow FROM levels'], wrong: [['SELECT day, LAG(level) OVER (ORDER BY day) AS tomorrow FROM levels', 'اللي جواها لأ'], ['SELECT day, LEAD(level) FROM levels', 'لازم وراها OVER']] },
    drill4: { right: ['SELECT day FROM (SELECT day, level - LAG(level) OVER (ORDER BY day) AS d FROM levels) WHERE d > 0'], wrong: [['SELECT day FROM levels', 'والمطلوب'], ['SELECT day FROM levels WHERE level > LAG(level) OVER (ORDER BY day)', 'جوه WITH']] },
    drill5: { right: ['SELECT person_id, julianday(MAX(day)) - julianday(MIN(day)) FROM entries GROUP BY person_id'], wrong: [['SELECT person_id, DATEDIFF(day, MIN(day), MAX(day)) FROM entries GROUP BY person_id', 'julianday'], ['SELECT person_id, MAX(day) - MIN(day) AS days FROM entries GROUP BY person_id', 'اللي جواها لأ']] },
    drill6: { right: ['SELECT place, ROUND(100.0 * capacity / SUM(capacity) OVER (), 1) AS share FROM stations', 'SELECT place, ROUND(100.0 * capacity / (SELECT SUM(capacity) FROM stations), 2) AS share FROM stations'], wrong: [['SELECT place, capacity / SUM(capacity) OVER () AS share FROM stations', 'اللي جواها لأ'], ['SELECT place, 100.0 * capacity / SUM(capacity) AS share FROM stations', 'من غير OVER']] },
    drill7: { right: ['SELECT day, ROUND(AVG(level) OVER (ORDER BY day ROWS 2 PRECEDING), 2) AS average FROM levels', 'SELECT day, ROUND(AVG(level) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS average FROM levels'], wrong: [['SELECT day, AVG(level) OVER (ORDER BY day) AS average FROM levels', 'اللي جواها لأ'], ['SELECT day, AVG(level) AS average FROM levels', 'من غير OVER']] },
    drill8: { right: ['SELECT station_id, day, MAX(used) AS used FROM (SELECT station_id, day, reading - LAG(reading) OVER (PARTITION BY station_id ORDER BY day) AS used FROM meters) GROUP BY station_id'], wrong: [['SELECT station_id, day, reading - LAG(reading) OVER (PARTITION BY station_id ORDER BY day) AS used FROM meters', 'والمطلوب']] }
  },

  /* ============ خبير ============ */
  tower: {
    stage1: {
      right: ['SELECT name FROM yesterday EXCEPT SELECT name FROM buildings', 'SELECT id, name FROM yesterday EXCEPT SELECT id, name FROM buildings'],
      wrong: [
        ['SELECT name FROM buildings EXCEPT SELECT name FROM yesterday', 'معكوس'], ['SELECT * FROM yesterday EXCEPT SELECT * FROM buildings', 'عمود name بس'], ['SELECT name FROM yesterday', 'حط EXCEPT'], ['SELECT name FROM yesterday EXCEPT SELECT id, name FROM buildings', 'نفس عدد الأعمدة'],
        ['SELECT name FROM yesterday WHERE name NOT IN (SELECT name FROM buildings)', 'المطلوب هنا EXCEPT'], ["INSERT INTO buildings SELECT * FROM yesterday WHERE id = 12", 'هنا بنسأل بس'], ['SELECT name FROM yesterday EXEPT SELECT name FROM buildings', 'تقصد EXCEPT']
      ]
    },
    stage2: {
      right: ["update buildings set floors = 12 where name = 'library'", 'UPDATE buildings SET floors = 12 WHERE id = 1;', "UPDATE buildings SET floors = (SELECT floors FROM yesterday WHERE name = 'library') WHERE name = 'library'"],
      wrong: [
        ['UPDATE buildings SET floors = 12', 'نسيت WHERE'], ["UPDATE buildings SET floors = 12 WHERE name = 'Library'", 'راجع الاسم'], ["UPDATE buildings SET floors = 11 WHERE name = 'library'", 'مش زي المطلوب'], ["UPDATE buildings floors = 12 WHERE name = 'library'", 'ناقصك SET'],
        ['SELECT * FROM buildings', 'محتاجة UPDATE'], ["UPDATE SET floors = 12 WHERE name = 'library'", 'SET'], ['DROP TABLE buildings', 'ممنوعة'], ["UPDATE buildings SET floor = 12 WHERE name = 'library'", 'تقصد floors'], ["UPDAT buildings SET floors = 12 WHERE name = 'library'", 'تقصد UPDATE']
      ]
    },
    stage3: {
      right: ['DELETE FROM buildings WHERE id NOT IN (SELECT MIN(id) FROM buildings GROUP BY name)', 'DELETE FROM buildings WHERE EXISTS (SELECT 1 FROM buildings b WHERE b.name = buildings.name AND b.id < buildings.id)', 'DELETE FROM buildings WHERE id NOT IN (SELECT id FROM yesterday)', 'WITH keep AS (SELECT MIN(id) AS id FROM buildings GROUP BY name) DELETE FROM buildings WHERE id NOT IN (SELECT id FROM keep)'],
      wrong: [
        ['DELETE FROM buildings', 'كلها اتمسحت'], ['DELETE FROM buildings WHERE id IN (SELECT MIN(id) FROM buildings GROUP BY name)', 'NOT قبل IN'], ['DELETE FROM buildings WHERE id IN (4, 6, 9, 11, 18)', 'بإيدك'], ['DELETE * FROM buildings', 'DELETE وراها FROM'],
        ['SELECT MIN(id) FROM buildings GROUP BY name', 'لفّها في DELETE'], ["DELETE FROM buildings WHERE name = 'mall'", 'مش زي المطلوب'], ["DELETE FROM buildings WHERE name IN ('mall', 'hotel', 'school')", 'أكتر من اللازم'], ['DELETE FROM buildings WHERE id NOT IN (SELECT id, name FROM buildings)', 'عمود واحد بس']
      ]
    },
    stage4: {
      right: ['UPDATE buildings SET floors = (SELECT b.floors FROM yesterday b WHERE b.id = buildings.id)', 'UPDATE buildings SET floors = yesterday.floors FROM yesterday WHERE yesterday.id = buildings.id', 'UPDATE buildings SET floors = (SELECT floors FROM yesterday WHERE yesterday.name = buildings.name)'],
      wrong: [
        ['UPDATE buildings SET floors = (SELECT floors FROM yesterday)', 'مربوطة بالمبنى'], ["UPDATE buildings SET floors = 10 WHERE name = 'museum'", 'yesterday'], ['SELECT * FROM yesterday', 'محتاجة UPDATE'], ['UPDATE buildings SET floors = SELECT floors FROM yesterday WHERE yesterday.id = buildings.id', 'قوسين'],
        ['UPDATE buildings SET floors = CASE id WHEN 5 THEN 10 WHEN 8 THEN 16 WHEN 13 THEN 11 WHEN 17 THEN 17 WHEN 22 THEN 14 ELSE floors END', 'بإيدك']
      ]
    },
    stage5: {
      right: [CHAIN('a.id = chain.created_by'), 'WITH chain AS (SELECT * FROM accounts WHERE id = 58 UNION SELECT accounts.* FROM chain JOIN accounts ON accounts.id = chain.created_by) SELECT id, created_by FROM chain'],
      wrong: [
        [CHAIN('a.created_by = chain.id'), 'وقفت عند أول حساب'], [CHAIN('a.id = a.id'), 'لفّت'], ['WITH RECURSIVE chain AS (SELECT id, username, created_by FROM accounts WHERE id = 58) SELECT * FROM chain', 'أول حساب'], ['SELECT * FROM accounts', 'المطلوب'],
        ['WITH RECURSIVE chain AS (SELECT id, username, created_by FROM accounts WHERE id = 58 UNION ALL SELECT id FROM accounts JOIN chain ON accounts.id = chain.created_by) SELECT * FROM chain', 'أكتر من جدول']
      ]
    },
    stage6: {
      right: ["SELECT name, job FROM team WHERE id IN (SELECT person_id FROM complaints WHERE about = 'sun_tower') AND NOT EXISTS (SELECT 1 FROM night_log WHERE person_id = team.id)"],
      wrong: [
        ["SELECT name, job FROM team WHERE EXISTS (SELECT 1 FROM complaints WHERE complaints.person_id = team.id AND about = 'sun_tower')", 'AND NOT EXISTS'], ["SELECT name, job FROM team WHERE EXISTS (SELECT 1 FROM complaints WHERE complaints.person_id = team.id AND about = 'suntower')", "'sun_tower'"], ['SELECT name, job FROM team WHERE NOT EXISTS (SELECT 1 FROM night_log WHERE night_log.person_id = team.id)', 'الشرطين'],
        ["SELECT name, job FROM team WHERE EXISTS (SELECT 1 FROM complaints WHERE complaints.person_id = team.id AND about = 'sun_tower') AND NOT EXISTS (SELECT 1 FROM night_log)", 'مربوطة بالشخص'],
        ["SELECT name, job FROM team WHERE id IN (SELECT person_id FROM complaints WHERE about = 'sun_tower') AND id NOT IN (SELECT person_id FROM night_log)", 'المطلوب هنا EXISTS']
      ]
    },
    stage7: {
      right: ['CREATE VIEW alarm AS SELECT * FROM yesterday EXCEPT SELECT * FROM buildings', 'create view alarm as select b.* from yesterday b left join buildings c on c.id = b.id and c.name = b.name and c.district = b.district and c.x = b.x and c.floors = b.floors where c.id is null'],
      wrong: [
        ['SELECT * FROM yesterday EXCEPT SELECT * FROM buildings', 'تتحفظ باسم'], ['CREATE VIEW alarm AS SELECT name FROM yesterday EXCEPT SELECT name FROM buildings', 'كل الأعمدة'], ['CREATE VIEW alarm AS SELECT * FROM buildings EXCEPT SELECT * FROM yesterday', 'معكوس'],
        ['CREATE VIEW alert AS SELECT * FROM yesterday EXCEPT SELECT * FROM buildings', 'alarm بالظبط'], ['CREATE VIEW alarm SELECT * FROM yesterday EXCEPT SELECT * FROM buildings', 'لازم AS'], ['CREATE VIEW alarm AS SELECT * FROM yesterday WHERE name NOT IN (SELECT name FROM buildings)', 'كل الأعمدة'],
        ['CREATE TABLE alarm AS SELECT * FROM yesterday EXCEPT SELECT * FROM buildings', 'CREATE VIEW']
      ]
    },
    stage8: {
      right: [`BEGIN; ${BRING} ${MOVE} COMMIT;`, `BEGIN TRANSACTION; ${BRING} ${MOVE} COMMIT TRANSACTION`, `begin; insert into buildings select id, name, district, 690, floors from yesterday where name = 'sun_tower'; commit;`],
      wrong: [
        [`${BRING} ${MOVE}`, 'من غير معاملة'], [`BEGIN; ${BRING} ${MOVE}`, 'COMMIT; في الآخر'], [`BEGIN; ${BRING} ${MOVE} ROLLBACK;`, 'عايزين نثبّت'], [`BEGIN; ${BRING} UPDATE buildings SET x = 690; COMMIT;`, 'المدينة كلها'],
        [`BEGIN; ${BRING} COMMIT;`, 'مكانه القديم'], [`BEGIN; ${MOVE} COMMIT;`, 'مفيش برج'], [`BEGIN; INSERT INTO buildings SELECT * FROM yesterday; ${MOVE} COMMIT;`, 'مرتين'], [`${BRING} ${MOVE} COMMIT;`, 'BEGIN; في الأول'],
        [`BEGIN ${BRING} ${MOVE} COMMIT;`, 'ناقصة قبل INSERT'], [`BEGIN; ${BRING} ${MOVE.replace(';', '')} COMMIT;`, 'ناقصة قبل COMMIT'], [`BEGIN; INSERT buildings SELECT * FROM yesterday WHERE name = 'sun_tower'; ${MOVE} COMMIT;`, 'INTO'], [`BEGIN TRAN; ${BRING} ${MOVE} COMMIT;`, 'TRAN']
      ]
    },
    drill1: { right: ['SELECT DISTINCT person_id FROM (SELECT person_id FROM complaints UNION ALL SELECT person_id FROM night_log)'], wrong: [['SELECT person_id FROM complaints UNION ALL SELECT person_id FROM night_log', 'UNION لوحدها'], ['SELECT person_id FROM complaints', 'night_log']] },
    drill2: { right: ['WITH RECURSIVE c(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM c LIMIT 10) SELECT n FROM c', 'WITH RECURSIVE x AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM x WHERE n <= 9) SELECT * FROM x'], wrong: [['WITH RECURSIVE numbers AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM numbers) SELECT n FROM numbers', 'تقف إمتى'], ['WITH RECURSIVE numbers AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM numbers WHERE n < 11) SELECT n FROM numbers', 'والمطلوب'], ['WITH numbers AS (SELECT n + 1 AS n FROM numbers) SELECT n FROM numbers', 'من غير بداية']] },
    drill3: { right: ["SELECT account_id, COUNT(CASE WHEN action = 'INSERT' THEN 1 END), COUNT(CASE WHEN action = 'UPDATE' THEN 1 END), COUNT(CASE WHEN action = 'DELETE' THEN 1 END) FROM audit GROUP BY account_id", "SELECT account_id, SUM(action = 'INSERT') AS inserts, SUM(action = 'UPDATE') AS updates, SUM(action = 'DELETE') AS deletes FROM audit GROUP BY account_id"], wrong: [['SELECT account_id, action, COUNT(*) FROM audit GROUP BY account_id, action', 'والمطلوب'], ['SELECT account_id, COUNT(*) FROM audit GROUP BY account_id', 'ناقص يظهر']] },
    drill4: { right: ['SELECT MAX(g) FROM (SELECT minute - LAG(minute) OVER (ORDER BY minute) AS g FROM audit)'], wrong: [['SELECT MAX(minute) - MIN(minute) FROM audit', 'مش الرقم المطلوب'], ['SELECT MAX(minute - LAG(minute) OVER (ORDER BY minute)) FROM audit', 'جوه WITH']] },
    drill5: { right: ['WITH RECURSIVE t AS (SELECT id FROM accounts WHERE id = 12 UNION ALL SELECT a.id FROM accounts a JOIN t ON a.created_by = t.id) SELECT id FROM t WHERE id <> 12'], wrong: [['SELECT id FROM accounts WHERE created_by = 12', 'WITH RECURSIVE'], ['WITH RECURSIVE t AS (SELECT id FROM accounts WHERE id = 12 UNION ALL SELECT a.id FROM accounts a JOIN t ON a.created_by = t.id) SELECT id FROM t', 'والمطلوب']] },
    drill6: { right: ['WITH a AS (SELECT *, AVG(floors) OVER (PARTITION BY district) AS avg_floors FROM yesterday) SELECT name, district, floors FROM a WHERE floors > avg_floors', 'SELECT b.name, b.district, b.floors FROM yesterday b JOIN (SELECT district, AVG(floors) AS m FROM yesterday GROUP BY district) d ON d.district = b.district WHERE b.floors > d.m'], wrong: [['SELECT name, district, floors FROM yesterday WHERE floors > (SELECT AVG(floors) FROM yesterday)', 'والمطلوب'], ['SELECT name, district, floors FROM yesterday WHERE floors > AVG(floors) OVER (PARTITION BY district)', 'جوه WITH']] },
    drill7: { right: ['SELECT district, name, floors FROM yesterday b WHERE floors = (SELECT MAX(floors) FROM yesterday WHERE district = b.district)'], wrong: [['WITH r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY district ORDER BY floors DESC) AS n FROM yesterday) SELECT district, name, floors FROM r WHERE n = 1', 'جرّب RANK'], ['SELECT district, name, MAX(floors) AS floors FROM yesterday GROUP BY district', 'والمطلوب']] },
    drill8: { right: ['SELECT DISTINCT a.account_id FROM audit a WHERE (SELECT COUNT(*) FROM audit b WHERE b.account_id = a.account_id AND b.minute BETWEEN a.minute AND a.minute + 5) >= 3'], wrong: [['SELECT account_id FROM audit GROUP BY account_id HAVING COUNT(*) >= 3', 'والمطلوب']] }
  }
};
