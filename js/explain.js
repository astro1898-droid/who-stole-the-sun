/* explain.js
   المدرّس: بيشرح للاعب غلط فين، بالعربي أو بالإنجليزي.
     guard         يوقف الحاجات الممنوعة قبل ما توصل لقاعدة البيانات
     explainError  يترجم رسالة SQLite لكلام مفهوم
     whyWrong      الـ query اشتغلت، بس النتيجة مش هي المطلوبة: ليه؟            */

/* دوال موجودة في SQL Server ومش موجودة هنا، وبديل كل واحدة */
const ONLY_IN_SQL_SERVER = {
  YEAR: "strftime('%Y', …)", MONTH: "strftime('%m', …)", DAY: "strftime('%d', …)", DATEPART: "strftime('%H', …)", DATENAME: "strftime('%w', …)",
  DATEDIFF: 'julianday(…) - julianday(…)', DATEADD: "date(…, '+1 day')", GETDATE: "date('now')",
  LEN: 'LENGTH(…)', ISNULL: 'IFNULL(…)', CHARINDEX: 'INSTR(…)', CONVERT: 'CAST(… AS INTEGER)'
};

/* عدد التعديلات اللي تحوّل كلمة لكلمة تانية. بنعرف بيها إن FORM قصدها FROM */
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

/* أقرب كلمة من القايمة، أو null لو مفيش حاجة قريبة */
function closest(word, list, loose = true) {
  const w = word.toUpperCase();
  let best = null, score = w.length <= 4 ? 2 : 3;
  for (const item of list) {
    const n = distance(w, item.toUpperCase()) + (item[0].toUpperCase() === w[0] ? 0 : 0.5);
    if (n < score) { best = item; score = n; }
  }
  return best || (loose && w.length > 2 && list.find(item => item.toUpperCase().includes(w))) || null;
}

const join = list => list.join(L(' و ', ', '));
const didYouMean = guess => guess ? L(`تقصد ${guess}؟`, `Did you mean ${guess}?`) : '';

/* بتفكك الكلام لحتت: اللي بره، واللي جوه كل قوسين، واللي قبل وبعد UNION و ; */
function partsOf(words) {
  const parts = [], open = [[]];
  for (const w of words) {
    const part = open.at(-1);
    if (w.text === ')' && open.length > 1) { parts.push(open.pop()); open.at(-1).push(w); continue; }
    if (['UNION', 'EXCEPT', 'INTERSECT'].includes(w.up) || w.text === ';') { parts.push(part.splice(0)); continue; }
    part.push(w);
    if (w.text === '(') open.push([]);
  }
  return [...parts, ...open].filter(part => part.length);
}
const selectsOf = words => partsOf(words).map(part => part.slice(part.findIndex(w => w.up === 'SELECT'))).filter(part => part[0]?.up === 'SELECT');

/* ---------- 1) قبل التشغيل ---------- */

function guard(sql, canWrite) {
  const words = wordsOf(sql), stop = (ar, en) => { throw new PlayerError(L(ar, en)); };
  if (!words.length) stop('المحرر فاضي. اكتب الـ query الأول، وبعدين شغّلها.', 'The editor is empty. Write your query first, then run it.');
  if (sql.includes('____')) stop('لسه فيه فراغ ماتملاش. حط الكلمة الناقصة مكانه وشغّل تاني.', 'There is still a blank to fill. Put the missing part there and run it again.');

  const starts = words.filter((w, i) => i === 0 || words[i - 1].text === ';').map(w => w.up);
  const never = starts.find(up => NEVER.includes(up));
  if (never) stop(`${never} ممنوعة هنا. دي بتهد القاعدة نفسها.`, `${never} is not allowed here. It tears down the database itself.`);
  const write = !canWrite && starts.find(up => WRITES.includes(up));
  if (write && Engine.case.stages.some(s => s.change)) stop(`هنا بنسأل بس، من غير ${write}. ابدأ بـ SELECT.`, `Here we only ask, without ${write}. Start with SELECT.`);
  if (write) stop(`${write} بتغيّر البيانات، والمحقق مايلمسش الأدلة. استخدم SELECT بس.`, `${write} changes the data, and a detective never touches the evidence. Use SELECT only.`);

  const end = words.findIndex(w => w.text === ';');
  if (!canWrite && end >= 0 && end < words.length - 1) stop('فيه كلام بعد الفاصلة المنقوطة ; . شغّل query واحدة كل مرة.', 'There is more text after the semicolon ; . Run one query at a time.');
  const foreign = words.find(w => w.type === 'foreign');
  if (foreign && /[\u0600-\u06FF]/.test(foreign.text)) stop(`الكيبورد عربي عند «${foreign.text}». أوامر SQL بتتكتب إنجليزي.`, `There is Arabic text at “${foreign.text}”. SQL commands are written in English.`);
  if (foreign) stop(`فيه رمز غريب هنا: ${foreign.text}. امسحه وجرّب تاني.`, `There is a strange symbol here: ${foreign.text}. Delete it and try again.`);
}

/* ---------- 2) أخطاء الكتابة ---------- */

function explainError(raw, sql) {
  const words = wordsOf(sql), ups = words.map(w => w.up), has = word => ups.includes(word);
  const teaches = word => Engine.case.teaches.some(taught => taught.includes(word));
  let m;

  /* حاجات بتاعة SQL Server */
  if (has('TOP')) return L('TOP بتاعة SQL Server. هنا اكتب LIMIT والعدد في آخر الـ query.', 'TOP belongs to SQL Server. Here, write LIMIT and the number at the end of the query.');
  if (has('TRAN')) return L('هنا بتكتب BEGIN; بس، من غير TRAN.', 'Here you write just BEGIN; without TRAN.');
  const foreigner = ups.find((up, i) => up in ONLY_IN_SQL_SERVER && ups[i + 1] === '(');
  if (foreigner) return L(`${foreigner} بتاعة SQL Server. هنا بنكتب: ${ONLY_IN_SQL_SERVER[foreigner]}`, `${foreigner} belongs to SQL Server. Here we write: ${ONLY_IN_SQL_SERVER[foreigner]}`);

  return explainNames(raw, words, ups, teaches) || explainRules(raw, ups, has, teaches) || explainOrder(words, ups, has)
    || (/incomplete input/.test(raw) && ups[0] === 'WITH' && words.at(-1).text === ')' && L('الجزء اللي جوه WITH جاهز. فاضل SELECT بعده تسأله.', 'The part inside WITH is ready. Now it needs a SELECT after it that asks it.'))
    || (/incomplete input/.test(raw) && L(`الـ query وقفت في النص بعد ${words.at(-1).text}. كمّلها.`, `The query stops in the middle, after ${words.at(-1).text}. Finish it.`))
    || ((m = /near "([^"]*)"/.exec(raw)) && L(`فيه حاجة مش مظبوطة عند «${m[1]}». بص عليها وعلى اللي قبلها على طول.`, `Something is off at “${m[1]}”. Look at it, and at what comes right before it.`))
    || L('فيه حاجة مش مظبوطة في الكتابة. راجعها كلمة كلمة.', 'Something is not written right. Go over it word by word.');
}

/* اسم جدول أو عمود أو دالة مش موجود */
function explainNames(raw, words, ups, teaches) {
  const tables = Object.keys(Engine.tables), all = Engine.case.tables;
  let m;

  if ((m = /no such table: (\S+)/.exec(raw))) {
    const name = m[1].replace(/^main\./, ''), locked = all[name.toLowerCase()];
    if (locked && locked.stage > Engine.case.stages.length) return L(`جدول ${name} بيتفتح في التحديات السريعة بس.`, `The table ${name} only opens in the quick challenges.`);
    if (locked) return L(`جدول ${name} لسه مقفول. هيتفتح في المرحلة ${locked.stage}.`, `The table ${name} is still locked. It opens in stage ${locked.stage}.`);
    const guess = closest(name, tables);
    return L(`مفيش جدول اسمه ${name}. `, `There is no table named ${name}. `) + (didYouMean(guess)
      || (teaches('WITH') ? L(`لو ده اسم مؤقت، عرّفه في الأول: WITH ${name} AS ( … )`, `If it is a temporary name, define it first: WITH ${name} AS ( … )`)
        : L(`الجداول اللي معاك: ${join(tables)}.`, `The tables you have: ${join(tables)}.`)));
  }

  if ((m = /no such column: "?([^"\s]+)"?/.exec(raw))) {
    const [name, table] = m[1].split('.').reverse(), lower = name.toLowerCase();
    if (!table && Engine.task?.solution.includes(`'${name}'`)) return L(`${name} كلام مش عمود. حطه بين علامتين: '${name}'`, `${name} is text, not a column. Put it in quotes: '${name}'`);
    if (!table && Engine.values.includes(lower)) return L(`${name} قيمة مش عمود. حطها بين علامتين: '${lower}'`, `${name} is a value, not a column. Put it in quotes: '${lower}'`);
    if (table && Engine.tables[table.toLowerCase()]) return L(`جدول ${table} مافيهوش عمود اسمه ${name}. أعمدته: ${join(Engine.tables[table.toLowerCase()])}.`, `The table ${table} has no column named ${name}. Its columns: ${join(Engine.tables[table.toLowerCase()])}.`);
    if (table) {
      const guess = closest(table, tables);
      return L(`كتبت ${table} قبل النقطة، والاسم ده مش موجود بعد FROM أو JOIN. `, `You wrote ${table} before the dot, but that name is not after FROM or JOIN. `) + didYouMean(guess);
    }
    const owner = tables.find(t => Engine.tables[t].includes(lower));
    if (owner && !ups.includes(owner.toUpperCase())) return L(`عمود ${name} موجود في جدول ${owner}، بس الجدول ده مش في الـ query بتاعتك.`, `The column ${name} is in the table ${owner}, which is not in your query.`);
    if (owner) return L(`عمود ${name} مش باين في المكان ده. لو جوه WITH أو subquery، لازم يطلع منها الأول بعد SELECT.`, `The column ${name} cannot be seen from there. If it is inside WITH or a subquery, that part has to SELECT it first.`);
    return L(`مفيش عمود اسمه ${name}. `, `There is no column named ${name}. `) + (didYouMean(closest(name, Engine.columnNames()) || closest(name, [...KEYWORDS, ...FUNCTIONS].filter(k => k.length > 3), false)) || L('بص على أسماء الأعمدة في «الجداول».', 'Check the column names under Tables.'));
  }

  if ((m = /ambiguous column name: (\S+)/.exec(raw))) {
    const name = m[1].split('.').pop(), owners = tables.filter(t => ups.includes(t.toUpperCase()) && Engine.tables[t].includes(name.toLowerCase()));
    return L(`عمود ${name} موجود في أكتر من جدول، فلازم تقول من أنهي واحد. مثلًا: ${owners[0] || tables[0]}.${name}`, `The column ${name} is in more than one table, so say which one. For example: ${owners[0] || tables[0]}.${name}`);
  }

  if ((m = /no such function: (\S+)/.exec(raw))) return L(`مفيش دالة اسمها ${m[1]}. `, `There is no function named ${m[1]}. `) + didYouMean(closest(m[1], FUNCTIONS));
  if ((m = /wrong number of arguments to function (\w+)/.exec(raw))) return L(`اللي جوه قوسين ${m[1].toUpperCase()} ناقص أو زيادة.`, `What is inside the parentheses of ${m[1].toUpperCase()} is missing or too much.`);
  return '';
}

/* الكلمات كلها صح، بس القاعدة نفسها اتكسرت */
function explainRules(raw, ups, has, teaches) {
  let m;
  if (/unrecognized token: "?['"]/.test(raw)) return L("فيه علامة ' مفتوحة وماتقفلتش. كل نص محتاج علامة في أوله وعلامة في آخره.", "A quote ' was opened and never closed. Text needs one before it and one after it.");
  if (/misuse of (aliased )?aggregate/.test(raw)) return L('COUNT وأخواتها مش بيتكتبوا جوه WHERE. ', 'COUNT and its sisters cannot go inside WHERE. ') + (teaches('HAVING') || teaches('OVER')
    ? L('عشان تصفّي بالعدد أو المجموع، استخدم HAVING بعد GROUP BY.', 'To filter by a count or a total, use HAVING after GROUP BY.') : L('مكانهم بعد SELECT.', 'They belong after SELECT.'));
  if (/misuse of (aliased )?window/.test(raw)) {
    if (has('OVER')) return L('WHERE بتشتغل قبل ما OVER تتحسب. حط الـ query دي جوه WITH، وصفّي من بره.', 'WHERE runs before OVER is worked out. Put this query inside WITH, and filter from the outside.');
    const name = ups.find(up => ['LAG', 'LEAD', 'RANK', 'DENSE_RANK', 'ROW_NUMBER', 'NTILE'].includes(up)) || '';
    return L(`${name} لازم وراها OVER ( ORDER BY … )، عشان تعرف الترتيب.`, `${name} needs OVER ( ORDER BY … ) after it, so it knows the order.`);
  }
  if (/HAVING clause/.test(raw)) return L('HAVING بتيجي بعد GROUP BY بس. لو عايز تصفّي سطور استخدم WHERE.', 'HAVING only comes after GROUP BY. To filter rows, use WHERE.');
  if ((m = /SELECTs to the left and right of (.+?) do not/.exec(raw))) return L(`الـ SELECT اللي قبل ${m[1]} واللي بعدها لازم يبقى فيهم نفس عدد الأعمدة.`, `The SELECT before ${m[1]} and the one after it must have the same number of columns.`);
  if (/row value misused|sub-select returns/.test(raw)) return L('الـ subquery بترجّع أكتر من عمود. في المكان ده لازم عمود واحد بس.', 'The subquery returns more than one column. In this place it has to be exactly one.');
  if ((m = /has (\d+) columns but (\d+) values/.exec(raw))) return L(`الجدول فيه ${m[1]} أعمدة، واللي بتضيفه فيه ${m[2]}. استخدم SELECT *.`, `The table has ${m[1]} columns, but you are adding ${m[2]}. Use SELECT *.`);
  if (/circular reference|recursive reference/.test(raw)) return L('الـ query بتنادي على نفسها من غير بداية. اكتب نقطة البداية، وبعدها UNION ALL، وبعدها الخطوة.', 'The query calls itself without a starting point. Write the start, then UNION ALL, then the step.');
  if (/transaction within a transaction/.test(raw)) return L('كتبت BEGIN مرتين. المعاملة الواحدة ليها BEGIN واحدة و COMMIT واحدة.', 'You wrote BEGIN twice. One transaction has one BEGIN and one COMMIT.');
  if (/no transaction is active/.test(raw)) return L('مفيش معاملة مفتوحة. لازم BEGIN; في الأول، قبل أي أمر.', 'No transaction is open. BEGIN; has to come first, before any command.');
  if (/already exists|already another/.test(raw)) return L('الاسم ده مستخدم قبل كده. اختار اسم تاني.', 'That name is already taken. Choose another one.');
  if (/readonly|query_only/.test(raw)) return L('هنا بنسأل بس، ومابنغيّرش حاجة. استخدم SELECT.', 'Here we only ask, and change nothing. Use SELECT.');
  return '';
}

/* ترتيب الجملة نفسها. بنبص على كل SELECT لوحدها، عشان اللي جوه قوسين مايتلخبطش مع اللي بره */
function explainOrder(words, ups, has) {
  const tables = Object.keys(Engine.tables), columns = Engine.columnNames(), known = [...KEYWORDS, ...FUNCTIONS, ...NEVER, 'REPLACE', 'TABLE'];
  const opened = words.filter(w => w.text === '(').length, closed = words.filter(w => w.text === ')').length;

  /* كلمة مكتوبة غلط. الأسماء اللي اللاعب اخترعها بنفسه مش غلط */
  const invented = new Set(words.filter((w, i) => ups[i - 1] === 'AS' || ups[i - 1] === 'WITH' || ups[i - 1] === 'RECURSIVE' || ups[i - 1] === 'VIEW' || words[i + 1]?.text === '.').map(w => w.up));
  for (const w of words) {
    const lower = w.text.toLowerCase();
    if (w.type !== 'word' || lower.length < 3 || known.includes(w.up) || invented.has(w.up) || tables.includes(lower) || columns.includes(lower)) continue;
    const guess = closest(w.text, [...KEYWORDS, ...FUNCTIONS].filter(k => k.length > 2), false);
    if (guess) return L(`كلمة ${w.text} مكتوبة غلط. تقصد ${guess}؟`, `The word ${w.text} is misspelled. Did you mean ${guess}?`);
  }

  /* الأوامر اللي بتغيّر */
  const verb = words.find((w, i) => i && ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'COMMIT', 'ROLLBACK', 'CREATE'].includes(w.up) && w.up !== 'SELECT' && words[i - 1].text !== ';');
  if (verb) return L(`كل أمر لازم آخره ; قبل ما يبدأ اللي بعده. ناقصة قبل ${verb.up}.`, `Every command ends with ; before the next one starts. One is missing before ${verb.up}.`);
  if (words.some((w, i) => ['=', '<', '>', 'IN'].includes(ups[i - 1]) && w.up === 'SELECT')) return L('الـ SELECT اللي جوه query تانية لازم تبقى بين قوسين ( ).', 'A SELECT inside another query goes in parentheses ( ).');
  if (words.some((w, i) => w.text === '(' && ups[i + 1] === 'SELECT' && ['WITH', 'RECURSIVE'].includes(ups[i - 2]))) return L('ناقص AS بعد الاسم المؤقت: WITH … AS ( … )', 'AS is missing after the temporary name: WITH … AS ( … )');
  const after = (word, next, ar, en) => ups.some((up, i) => up === word && ups[i + 1] !== next) ? L(ar, en) : '';
  const shape = after('INSERT', 'INTO', 'INSERT لازم وراها INTO واسم الجدول.', 'INSERT needs INTO after it, then the table name.')
    || after('DELETE', 'FROM', 'DELETE وراها FROM على طول، من غير نجمة ولا أعمدة.', 'DELETE is followed by FROM right away, with no star and no columns.')
    || after('GROUP', 'BY', 'GROUP لازم يبقى وراها BY.', 'GROUP needs BY after it.')
    || after('ORDER', 'BY', 'ORDER لازم يبقى وراها BY.', 'ORDER needs BY after it.')
    || after('PARTITION', 'BY', 'PARTITION لازم يبقى وراها BY.', 'PARTITION needs BY after it.')
    || (has('UPDATE') && !has('SET') && L('ناقصك SET بعد اسم الجدول، وبعدها العمود والقيمة الجديدة.', 'SET is missing after the table name. Then comes the column and its new value.'))
    || (has('VIEW') && ups[ups.indexOf('VIEW') + 2] !== 'AS' && L('بعد اسم الـ View لازم AS، وبعدها الـ SELECT.', 'After the name of the view comes AS, then the SELECT.'));
  if (shape) return shape;

  if (!['SELECT', 'WITH', ...WRITES].includes(ups[0])) return L('أي query هنا بتبدأ بـ SELECT.', 'Every query here starts with SELECT.');
  if (ups.filter(up => up === 'CASE').length > ups.filter(up => up === 'END').length) return L('كل CASE لازم تخلص بـ END.', 'Every CASE has to finish with END.');
  if (has('WHEN') && !has('CASE')) return L('WHEN لازم تيجي جوه CASE. ابدأ العمود بـ CASE.', 'WHEN belongs inside CASE. Start the column with CASE.');
  if (has('WHEN') && !has('THEN')) return L('بعد شرط WHEN لازم THEN والقيمة اللي تطلع.', 'After the WHEN condition comes THEN, and the value to show.');
  if (ups.some((up, i) => up === 'BETWEEN' && !ups.slice(i, i + 5).includes('AND'))) return L('BETWEEN محتاجة AND بين أول رقم وآخر رقم.', 'BETWEEN needs AND between the first number and the last one.');
  if (ups.some((up, i) => up === 'LIKE' && words[i + 1] && words[i + 1].type !== 'string')) return L("الكلام بعد LIKE بيتكتب بين علامتين، والـ % جواهم: LIKE '%…%'", "The text after LIKE goes in quotes, with the % inside them: LIKE '%…%'");
  if (ups.some((up, i) => up === '=' && (ups[i + 1] === '>' || ups[i + 1] === '<'))) return L('علامة = بتيجي في الآخر: <= أو >=', 'The = sign comes last: <= or >=');

  const ends = i => !words[i] || /^[;)]$/.test(words[i].text) || (KEYWORDS.includes(ups[i]) && ups[i] !== 'CASE');      // مفيش حاجة بعد الكلمة
  const noTable = words.find((w, i) => ['FROM', 'JOIN', 'INTO'].includes(w.up) && words[i + 1] && ends(i + 1));
  if (noTable) return L(`بعد ${noTable.up} لازم اسم جدول.`, `After ${noTable.up} comes the name of a table.`);
  if (words.some((w, i) => w.up === 'BY' && words[i + 1] && ends(i + 1))) return L('بعد BY لازم اسم عمود.', 'After BY comes the name of a column.');

  for (const part of partsOf(words)) {
    const at = word => part.findIndex(w => w.up === word);
    if (at('PARTITION') > at('ORDER') && at('ORDER') >= 0) return L('جوه OVER: PARTITION BY الأول، وبعدها ORDER BY.', 'Inside OVER, PARTITION BY comes first, then ORDER BY.');
  }
  for (const part of selectsOf(words)) {
    const list = part.map(w => w.up), at = word => list.indexOf(word), from = at('FROM');
    const clauses = ['GROUP', 'ORDER', 'LIMIT', 'HAVING'].map(at).filter(i => i >= 0), where = at('WHERE');
    const inWhere = i => where >= 0 && i > where && !clauses.some(c => c < i);

    if (list.indexOf('DISTINCT') > 1) return L('DISTINCT مكانها بعد SELECT على طول.', 'DISTINCT goes right after SELECT.');
    if (from === 1 || list.length === 1) return L('قول عايز إيه بعد SELECT: أسماء أعمدة، أو * عشان كله.', 'Say what you want after SELECT: column names, or * for everything.');
    if (from < 0 && part.some(w => w.text === '*' || columns.includes(w.text.toLowerCase()) || tables.includes(w.text.toLowerCase()))) return L('ناقصك FROM وبعدها اسم الجدول.', 'FROM is missing, followed by the table name.');
    if (from > 0 && part[from - 1].text === ',') return L('فيه فاصلة زيادة قبل FROM. امسحها.', 'There is an extra comma before FROM. Delete it.');
    if (where > Math.min(...clauses)) return L('WHERE مكانها بعد FROM على طول، وقبل GROUP BY و ORDER BY.', 'WHERE goes right after FROM, before GROUP BY and ORDER BY.');
    if (list.lastIndexOf('JOIN') > where && where >= 0) return L('JOIN مكانها بعد FROM، و WHERE بتيجي بعدها.', 'JOIN goes after FROM, and WHERE comes after it.');
    if (list.lastIndexOf('WHERE') !== where) return L('WHERE بتتكتب مرة واحدة. الشرط التاني اربطه بـ AND.', 'WHERE is written once. Connect the second condition with AND.');
    if (at('HAVING') >= 0 && at('GROUP') > at('HAVING')) return L('HAVING بتيجي بعد GROUP BY.', 'HAVING comes after GROUP BY.');
    if (at('ORDER') >= 0 && Math.max(at('GROUP'), at('HAVING')) > at('ORDER')) return L('GROUP BY بتيجي قبل ORDER BY.', 'GROUP BY comes before ORDER BY.');
    if (at('LIMIT') >= 0 && at('ORDER') > at('LIMIT')) return L('LIMIT بتبقى آخر حاجة، بعد ORDER BY.', 'LIMIT comes last, after ORDER BY.');
    if (list.some((up, i) => up === '&' && inWhere(i))) return L('الشرطين بيتربطوا بكلمة AND، مش &.', 'Connect two conditions with the word AND, not &.');
    if (part.some((w, i) => inWhere(i) && w.type === 'word' && !KEYWORDS.includes(w.up) && /string|number/.test(part[i - 1].type))) return L('ناقص AND بين الشرطين.', 'AND is missing between the two conditions.');
    if (list.some((up, i) => up === ',' && inWhere(i))) return L('الشرطين بيتربطوا بكلمة AND، مش بفاصلة.', 'Connect two conditions with the word AND, not a comma.');
  }
  if (opened !== closed) return opened > closed ? L('فيه قوس ( مفتوح وماتقفلش.', 'A parenthesis ( was opened and never closed.') : L('فيه قوس ) زيادة.', 'There is an extra closing parenthesis ).');
  for (const part of selectsOf(words)) {
    const from = part.findIndex(w => w.up === 'FROM'), list = part.slice(1, from < 0 ? undefined : from), name = w => w.type === 'word' && !KEYWORDS.includes(w.up);
    if (list.some((w, i) => i && name(w) && (name(list[i - 1]) || list[i - 1].text === ')'))) return L('ناقص فاصلة , بين أسماء الأعمدة.', 'A comma , is missing between the column names.');
  }
  return '';
}

/* ---------- 3) النتيجة مش هي المطلوبة ---------- */

function whyWrong(stage, q, missing, target) {
  const sayRule = rule => L(rule[1], rule[2]), special = () => (stage.wrong || []).find(([matches]) => matches(q));

  /* مراحل التعديل: مفيش سطور نقارنها، فيه حاجات اتغيرت */
  if (stage.change) {
    const rule = special();
    if (rule) return sayRule(rule);
    const verb = stage.solution.match(/^(CREATE VIEW|DELETE FROM|\w+)/)[0];
    if (q.changed === undefined) return L(`SELECT بتعرض بس، مابتغيّرش. المرحلة دي محتاجة ${verb}.`, `SELECT only shows, it changes nothing. This stage needs ${verb}.`);
    if (!q.changed) return L('الأمر اشتغل، بس ماغيّرش ولا سطر. راجع الشرط.', 'The command ran, but it changed no rows. Check the condition.');
    return L(`اتغيّر ${rowsText(q.changed)}، بس النتيجة مش زي المطلوب. رجّعنا المدينة زي ما كانت.`, `${rowsText(q.changed)} changed, but not the way we need. We put the city back.`);
  }

  /* الجدول غلط من الأساس */
  const needed = stage.uses.filter(name => !q.tables.includes(name));
  if (stage.uses.length === 1 && needed.length) return q.tables.length
    ? L(`إنت بتسأل جدول ${q.tables[0]}، والمطلوب في جدول ${needed[0]}.`, `You are asking the table ${q.tables[0]}, but the answer is in ${needed[0]}.`)
    : L(`إنت ماسألتش أي جدول. المطلوب في جدول ${needed[0]}.`, `You did not ask any table. The answer is in ${needed[0]}.`);

  /* قيمة مكتوبة غلط، زي 'Sun Tower' بدل 'sun_tower' */
  if (q.rows === 0 || q.value === 0) for (const text of q.strings) {
    if (/%/.test(text) || Engine.values.includes(text) || Engine.values.filter(v => v.startsWith(text)).length > 1) continue;
    const guess = closest(text.trim().replace(/[\s-]+/g, '_'), Engine.values);
    if (guess) return L(`مفيش حاجة هنا اسمها '${text}'. القيمة الصح '${guess}'، بنفس الحروف بالظبط.`, `Nothing here is called '${text}'. The exact value is '${guess}'.`);
  }

  /* نص شرط: WHERE place = 'port' OR 'market' */
  if (q.words.some((w, i) => w.type === 'string' && q.words[i - 1]?.up === 'OR' && !/^(=|<|>|!|LIKE|IN|IS|NOT|BETWEEN)$/.test(q.words[i + 1]?.up)))
    return L('بعد OR اكتب الشرط كامل تاني: العمود، و = والقيمة.', 'After OR, write the whole condition again: the column, = and the value.');

  /* فاصلة ناقصة: SELECT name job معناها عمود واحد اسمه job */
  const columns = Engine.columnNames(), isColumn = w => columns.includes(w.text.toLowerCase());
  for (const part of selectsOf(q.words)) {
    const list = part.slice(1, part.findIndex(w => w.up === 'FROM'));
    if (list.some((w, i) => i && isColumn(w) && (list[i - 1].text === ')' || isColumn(list[i - 1])))) return L('ناقص فاصلة , بين أسماء الأعمدة.', 'A comma , is missing between the column names.');
  }

  const rule = special();
  if (rule) return sayRule(rule);
  if (q.rows === 0) return L('الـ query سليمة، بس مفيش ولا سطر ماشي مع الشروط. راجع القيم.', 'The query is fine, but no row matches the conditions. Check the values.');
  if (needed.length) return L(`محتاج جدول ${join(needed)} كمان.`, `You also need the table ${join(needed)}.`);

  const rows = target.rows.length, tip = suggestion(stage, q, rows);
  if (q.value !== undefined && rows === 1 && stage.need.length === 1) return L('ده رقم واحد، بس مش الرقم المطلوب. ', 'That is a single number, but not the one we need. ') + (tip || L('راجع إنت بتحسب إيه.', 'Check what you are working out.'));
  if (q.rows !== rows) return L(`رجعلك ${rowsText(q.rows)}، والمطلوب ${rowsText(rows)}. `, `You got ${rowsText(q.rows)}, and we need ${rowsText(rows)}. `)
    + (tip || (q.rows > rows ? L('محتاج تصفّي أكتر.', 'Filter a bit more.') : L('فيه شرط زيادة.', 'One condition is too strict.')));
  if (missing.length) return L(`قربت. ناقص يظهر: ${join(missing)}.`, `Close. Still missing from the result: ${join(missing)}.`);
  if (stage.ordered && !/ORDER BY/.test(q.code)) return L('السطور صح، بس مش مترتبة. زوّد ORDER BY.', 'The rows are right, but they are not sorted. Add ORDER BY.');
  if (stage.ordered && tip) return tip;
  return L('عدد السطور صح، بس اللي جواها لأ. ', 'The number of rows is right, but not what is in them. ') + (tip || L('اقرا المطلوب تاني كلمة كلمة.', 'Read the task again, word by word.'));
}

/* بنقارن كلمات الحل بكلمات اللاعب عشان نقترح عليه حاجة. اقتراح مش أمر، لأن فيه أكتر من طريقة صح.
   أول سطر شرطه متحقق هو اللي بيتقال */
function suggestion(stage, q, wanted) {
  const code = codeOf(wordsOf(stage.solution)), used = word => new RegExp(`\\b${word}\\b`).test(code), needs = word => used(word) && !q.has(word);
  const sum = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].find(needs);
  const tip = [
    [q.more && q.has('RECURSIVE'), 'الخطوة بتلف من غير ما تقف. زوّد WHERE جواها تقولها تقف إمتى.', 'The step never stops. Add a WHERE inside it that says when to end.'],
    [needs('RECURSIVE') && q.rows < wanted, 'كده خطوة واحدة بس. عشان تكمّل لحد الآخر محتاج WITH RECURSIVE.', 'That is only one step. To go all the way you need WITH RECURSIVE.'],
    [needs('LEFT JOIN') && q.has('JOIN'), 'JOIN العادية بتشيل اللي مالهوش مقابل. جرّب LEFT JOIN.', 'A plain JOIN drops rows that have no match. Try LEFT JOIN.'],
    [used('UNION') && !used('UNION ALL') && q.has('UNION ALL'), 'UNION ALL بتسيب المكرر. UNION لوحدها بتشيله.', 'UNION ALL keeps the repeats. UNION alone drops them.'],
    [needs('RANK') && q.has('ROW_NUMBER'), 'ROW_NUMBER بتسيب واحد بس من المتعادلين. جرّب RANK.', 'ROW_NUMBER keeps only one of a tied pair. Try RANK.'],
    [needs('OVER') && q.rows === 1 && wanted > 1, 'من غير OVER السطور كلها بتتلم في سطر واحد.', 'Without OVER, all the rows collapse into one.'],
    [needs('GROUP BY'), 'المطلوب رقم لكل مجموعة، وده شغل GROUP BY.', 'The task wants a number for each group, and that is what GROUP BY does.'],
    [needs('PARTITION BY'), 'الحساب لازم يبدأ من جديد مع كل مجموعة. جرّب PARTITION BY.', 'The calculation has to start over for each group. Try PARTITION BY.'],
    [needs('HAVING') && !q.has('WITH'), 'عشان تصفّي المجموعات نفسها، استخدم HAVING.', 'To filter the groups themselves, use HAVING.'],
    [sum, `المطلوب محتاج حساب بـ ${sum}.`, `This needs a calculation with ${sum}.`],
    [needs('DISTINCT'), 'فيه تكرار. DISTINCT بتشيله.', 'There are repeats. DISTINCT removes them.'],
    [needs('WHERE'), 'محتاج شرط بـ WHERE.', 'You need a condition with WHERE.'],
    [needs('ORDER BY'), 'رتّب النتيجة الأول بـ ORDER BY.', 'Sort the result first, with ORDER BY.'],
    [needs('DESC'), 'الترتيب معكوس. زوّد DESC.', 'The order is upside down. Add DESC.'],
    [q.has('DESC') && !used('DESC') && !q.has('OVER'), 'الترتيب معكوس. شيل DESC.', 'The order is upside down. Remove DESC.'],
    [needs('LIMIT') && q.rows > wanted, 'خد أول سطور بس، بـ LIMIT.', 'Take only the first rows, with LIMIT.']
  ].find(([applies]) => applies);
  return tip ? L(tip[1], tip[2]) : '';
}

/* النتيجة صح، بس المرحلة عايزة تعلّمه طريقة معينة */
function mustSay(stage, q) {
  if (!stage.must) return '';
  const [pattern, ar, en] = Array.isArray(stage.must) ? stage.must : [new RegExp(`\\b${stage.must}\\b`),
    `النتيجة صح، بس المطلوب هنا ${stage.must}. جرّب بيها.`, `The result is right, but this one is about ${stage.must}. Try it that way.`];
  return pattern.test(q.code) ? '' : L(ar, en);
}

/* حاجات بتشتغل هنا ومش هتشتغل في SQL Server */
function dialectNote(sql) {
  if (wordsOf(sql).some(w => w.type === 'string' && w.text[0] === '"')) return L("كتبت النص بين \"\". هنا مشيت، بس في SQL Server لازم '' .", "You put text inside \"\". It works here, but SQL Server needs '' .");
  if (/==/.test(sql)) return L('كتبت ==. هنا مشيت، بس في SQL Server علامة = واحدة بس.', 'You wrote ==. It works here, but SQL Server uses a single =.');
  return '';
}
