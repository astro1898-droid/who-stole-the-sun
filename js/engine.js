/* engine.js
   المحرك: بيشغّل SQLite جوه المتصفح (من غير سيرفر)، وبيعمل 3 حاجات:
     1) run    يشغّل الـ query ويرجّع النتيجة
     2) check  يقارن نتيجة اللاعب بنتيجة الحل
     3) explain يترجم رسالة الخطأ لشرح بالمصري */

const KEYWORDS = ['SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'LIKE', 'BETWEEN', 'IS', 'NULL',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'JOIN', 'INNER', 'LEFT', 'CROSS', 'NATURAL',
  'ON', 'USING', 'AS', 'WITH', 'UNION', 'ALL', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'EXISTS'];
const FUNCTIONS = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'UPPER', 'LOWER', 'LENGTH'];
const FORBIDDEN = ['INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'CREATE', 'REPLACE', 'TRUNCATE', 'PRAGMA', 'ATTACH', 'VACUUM'];
const MAX_ROWS = 500;

/* خطأ معاه شرح جاهز للاعب */
class PlayerError extends Error {
  constructor(say, raw = '') { super(say); this.say = say; this.raw = raw; }
}

/* ---------- أدوات صغيرة ---------- */

/* كيبورد الموبايل بيغيّر حروف من نفسه (‘ ’ بدل '). هنا بنرجّعها لأصلها */
function normalize(sql) {
  return sql
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u0060\u00B4]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033\u00AB\u00BB]/g, '"')
    .replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x0660)
    .replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x06F0)
    .replace(/\u060C/g, ',').replace(/\u061B/g, ';')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u00A0\u2000-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, ' ');
}

/* بتقطّع الـ query لكلمات، وكل كلمة معاها نوعها. المحرر بيستخدمها في التلوين */
const TOKEN = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*'?|"(?:[^"]|"")*"?)|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^\x00-\x7F]+)|([\s\S])/g;
const TYPES = ['comment', 'string', 'number', 'word', 'space', 'foreign', 'symbol'];

function tokenize(sql) {
  return [...sql.matchAll(TOKEN)].map(m => {
    const i = TYPES.findIndex((_, n) => m[n + 1] !== undefined);
    return { type: TYPES[i], text: m[0], up: m[0].toUpperCase() };
  });
}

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
function closest(word, list) {
  const w = word.toUpperCase();
  let best = null, score = w.length <= 4 ? 2 : 3;
  for (const item of list) {
    const n = distance(w, item.toUpperCase()) + (item[0].toUpperCase() === w[0] ? 0 : 0.5);
    if (n < score) { best = item; score = n; }
  }
  return best || (w.length > 2 && list.find(item => item.toUpperCase().includes(w))) || null;
}

/* 1 سطر، 2 سطرين، 5 سطور، 20 سطر */
function count(n, one, two, few, many) {
  return n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
}
const rowsText = n => count(n, 'سطر واحد', 'سطرين', 'سطور', 'سطر');

/* ---------- المحرك ---------- */

const Engine = {
  SQL: null,      // مكتبة sql.js
  db: null,       // قاعدة البيانات الحالية
  tables: {},     // الجداول المفتوحة لحد المرحلة دي
  values: [],     // كل القيم النصية، عشان نقترح الصح لو اللاعب كتبها غلط

  async load(initSqlJs) {
    this.SQL = await initSqlJs();
  },

  /* بتبني قاعدة البيانات من الأول، بالجداول المسموحة في المرحلة دي بس */
  open(gameCase, stageNumber) {
    if (this.db) this.db.close();
    this.db = new this.SQL.Database();
    this.all = gameCase.tables;
    this.tables = {};
    this.values = [];
    for (const [name, table] of Object.entries(gameCase.tables)) {
      if (table.stage > stageNumber) continue;
      this.db.run(table.sql);
      this.tables[name] = Object.keys(table.columns);
    }
    for (const [name, columns] of Object.entries(this.tables))
      for (const column of columns)
        for (const [value] of this.db.exec(`SELECT DISTINCT ${column} FROM ${name}`)[0].values)
          if (/^[a-z_]+$/.test(value) && !this.values.includes(value)) this.values.push(value);
    this.db.run('PRAGMA query_only = ON');   // قراءة بس: محدش يلعب في الأدلة
  },

  columnNames() { return [...new Set(Object.values(this.tables).flat())]; },

  /* بتشغّل query واحدة، وبترجّع { columns, rows, more } */
  run(rawSql) {
    const sql = normalize(rawSql);
    this.guard(sql);
    let statement;
    try {
      statement = this.db.prepare(sql);
      const columns = statement.getColumnNames(), rows = [];
      while (rows.length < MAX_ROWS && statement.step()) rows.push(statement.get());
      return { columns, rows, more: rows.length === MAX_ROWS };
    } catch (error) {
      const raw = String(error.message || error);
      throw new PlayerError(this.explain(raw, sql), raw);
    } finally {
      if (statement) statement.free();
    }
  },

  /* الحاجات اللي بنوقفها قبل ما توصل لقاعدة البيانات */
  guard(sql) {
    const words = tokenize(sql).filter(t => t.type !== 'space' && t.type !== 'comment');
    if (!words.length) throw new PlayerError('المحرر فاضي. اكتب الـ query الأول، وبعدين شغّلها.');
    if (sql.includes('____')) throw new PlayerError('لسه فيه فراغ ماتملاش. حط الكلمة الناقصة مكانه وشغّل تاني.');
    if (FORBIDDEN.includes(words[0].up)) throw new PlayerError(`${words[0].up} بتغيّر البيانات، والمحقق مايلمسش الأدلة. استخدم SELECT بس.`);
    const end = words.findIndex(t => t.text === ';');
    if (end >= 0 && end < words.length - 1) throw new PlayerError('فيه كلام بعد الفاصلة المنقوطة ; . شغّل query واحدة كل مرة.');
    if (words.some(t => t.up === 'RECURSIVE')) throw new PlayerError('الـ query دي ممكن تلف للأبد. جرّب طريقة أبسط.');
    const foreign = words.find(t => t.type === 'foreign');
    if (foreign) throw new PlayerError(/[\u0600-\u06FF]/.test(foreign.text)
      ? `الكيبورد عربي عند «${foreign.text}». أوامر SQL بتتكتب إنجليزي.`
      : `فيه رمز غريب هنا: ${foreign.text}. امسحه وجرّب تاني.`);
  },

  /* ---------- شرح أخطاء الكتابة ---------- */
  explain(raw, sql) {
    const words = tokenize(sql).filter(t => t.type !== 'space' && t.type !== 'comment');
    const ups = words.map(t => t.up);
    const at = word => ups.indexOf(word);
    const tables = Object.keys(this.tables), columns = this.columnNames();
    const known = [...KEYWORDS, ...FUNCTIONS, ...FORBIDDEN, 'TOP', 'TABLE', 'VALUES', 'SET', 'INTO'];
    let m;

    if ((m = /no such table: (\S+)/.exec(raw))) {
      const name = m[1].replace(/^main\./, '');
      if (this.all[name]) return `جدول ${name} لسه مقفول. هيتفتح في المرحلة ${this.all[name].stage}.`;
      const guess = closest(name, tables);
      return `مفيش جدول اسمه ${name}. ` + (guess ? `تقصد ${guess}؟` : `الجداول اللي معاك: ${tables.join(' و ')}.`);
    }

    if ((m = /no such column: "?([^"\s]+)"?/.exec(raw))) {
      const [name, table] = m[1].split('.').reverse();
      const value = this.values.find(v => v === name.toLowerCase());
      if (value && !table) return `${name} قيمة مش عمود. حطها بين علامتين: '${value}'`;
      if (table && this.tables[table]) return `جدول ${table} مافيهوش عمود اسمه ${name}. أعمدته: ${this.tables[table].join(' و ')}.`;
      if (table && !tables.includes(table)) {
        const guess = closest(table, tables);
        return `كتبت ${table} قبل النقطة، والجدول ده مش موجود بعد FROM أو JOIN.` + (guess ? ` تقصد ${guess}؟` : '');
      }
      const owner = tables.find(t => this.tables[t].includes(name.toLowerCase()));
      if (owner) return `عمود ${name} موجود في جدول ${owner}، بس الجدول ده مش في الـ query بتاعتك.`;
      const guess = closest(name, columns);
      return `مفيش عمود اسمه ${name}. ` + (guess ? `تقصد ${guess}؟` : 'بص على أسماء الأعمدة في «الجداول».');
    }

    if ((m = /ambiguous column name: (\S+)/.exec(raw))) {
      const owners = tables.filter(t => ups.includes(t.toUpperCase()) && this.tables[t].includes(m[1].toLowerCase()));
      return `عمود ${m[1]} موجود في الجدولين، فلازم تقول من أنهي واحد. مثلًا: ${owners[0] || tables[0]}.${m[1]}`;
    }

    if (/no tables specified/.test(raw)) return 'ناقصك FROM وبعدها اسم الجدول.';
    if (/unrecognized token: "?['"]/.test(raw)) return "فيه علامة ' مفتوحة وماتقفلتش. كل نص محتاج علامة في أوله وعلامة في آخره.";
    if (/misuse of aggregate|misuse of window/.test(raw)) return 'COUNT وأخواتها مكانهم بعد SELECT، مش جوه WHERE.';
    if (/HAVING clause/.test(raw)) return 'HAVING بتيجي بعد GROUP BY بس. لو عايز تصفّي سطور استخدم WHERE.';
    if ((m = /no such function: (\S+)/.exec(raw))) {
      const guess = closest(m[1], FUNCTIONS);
      return `مفيش دالة اسمها ${m[1]}. ` + (guess ? `تقصد ${guess}؟` : '');
    }
    if (/readonly|query_only/.test(raw)) return 'المحقق مايلمسش الأدلة. استخدم SELECT بس.';

    /* من هنا ورايح: أخطاء في ترتيب الجملة نفسها */
    const inWhere = i => { const w = at('WHERE'); return w >= 0 && i > w && !ups.slice(w, i).some(u => u === 'GROUP' || u === 'ORDER' || u === 'LIMIT'); };

    for (const t of words) {
      if (t.type !== 'word' || t.text.length < 3 || known.includes(t.up)) continue;
      if (tables.includes(t.text.toLowerCase()) || columns.includes(t.text.toLowerCase())) continue;
      const guess = closest(t.text, [...KEYWORDS, ...FUNCTIONS].filter(k => k.length > 2 && !k.includes(t.up)));
      if (guess) return `كلمة ${t.text} مكتوبة غلط. تقصد ${guess}؟`;
    }
    if (at('TOP') > 0) return 'TOP بتاعة SQL Server. هنا اكتب LIMIT والعدد في آخر الـ query.';
    if (ups[0] !== 'SELECT' && ups[0] !== 'WITH') return 'أي query هنا بتبدأ بـ SELECT.';
    if (at('FROM') < 0) return 'ناقصك FROM وبعدها اسم الجدول.';
    if (words[at('FROM') - 1]?.text === ',') return 'فيه فاصلة زيادة قبل FROM. امسحها.';
    if (at('FROM') === 1) return 'قول عايز إيه بعد SELECT: أسماء أعمدة، أو * عشان كله.';
    for (const k of ['GROUP', 'ORDER']) if (at(k) >= 0 && ups[at(k) + 1] !== 'BY') return `${k} لازم يبقى وراها BY.`;
    const late = Math.min(...['GROUP', 'ORDER', 'LIMIT'].map(at).filter(i => i >= 0));
    if (at('WHERE') > late) return 'WHERE مكانها بعد FROM على طول، وقبل GROUP BY و ORDER BY.';
    if (at('JOIN') > at('WHERE') && at('WHERE') >= 0) return 'JOIN مكانها بعد FROM، و WHERE بتيجي بعدها.';
    if (at('ORDER') >= 0 && at('GROUP') > at('ORDER')) return 'GROUP BY بتيجي قبل ORDER BY.';
    if (at('LIMIT') >= 0 && at('ORDER') > at('LIMIT')) return 'LIMIT بتبقى آخر حاجة، بعد ORDER BY.';
    if (ups.some((u, i) => u === '&' && inWhere(i))) return 'الشرطين بيتربطوا بكلمة AND، مش &.';
    if (words.some((t, i) => t.text === ',' && inWhere(i) && !ups.slice(at('WHERE'), i).includes('IN'))) return 'الشرطين بيتربطوا بكلمة AND، مش بفاصلة.';
    const open = words.filter(t => t.text === '(').length, close = words.filter(t => t.text === ')').length;
    if (open !== close) return open > close ? 'فيه قوس ( مفتوح وماتقفلش.' : 'فيه قوس ) زيادة.';
    const list = words.slice(1, at('FROM'));
    if (list.some((t, i) => i && t.type === 'word' && list[i - 1].type === 'word' && !KEYWORDS.includes(t.up) && !KEYWORDS.includes(list[i - 1].up)))
      return 'ناقص فاصلة , بين أسماء الأعمدة.';
    if (/incomplete input/.test(raw)) return `الـ query وقفت في النص بعد ${words.at(-1).text}. كمّلها.`;
    m = /near "([^"]*)"/.exec(raw);
    return m ? `فيه حاجة مش مظبوطة عند «${m[1]}». بص عليها وعلى اللي قبلها على طول.` : 'فيه حاجة مش مظبوطة في الكتابة. راجعها كلمة كلمة.';
  },

  /* ---------- مقارنة إجابة اللاعب بالحل ---------- */
  check(stage, rawSql) {
    const sql = normalize(rawSql);
    let result;
    try { result = this.run(sql); }
    catch (error) {
      if (!(error instanceof PlayerError)) throw error;
      return { ok: false, say: error.say, raw: error.raw };
    }

    const target = this.run(stage.solution);
    const q = this.describe(sql, result, target);
    const missing = stage.need.filter(name => q.find(name) < 0);

    if (!missing.length && this.sameRows(stage, q, result, target)) {
      if (stage.must && !stage.must.word.test(q.code)) return { ok: false, result, say: stage.must.say };
      return { ok: true, result, pickColumn: stage.pick ? q.find(stage.pick.column) : -1, say: '', note: this.note(sql) };
    }
    return { ok: false, result, say: this.whyWrong(stage, q, missing, target) };
  },

  /* معلومات عن محاولة اللاعب، بنستخدمها في اختيار الرد المناسب */
  describe(sql, result, target) {
    const words = tokenize(sql).filter(t => t.type !== 'space' && t.type !== 'comment');
    const clean = s => s.replace(/\s/g, '').toUpperCase();
    const real = this.columnNames().map(clean);

    /* بتدوّر على العمود بالاسم. ولو اللاعب غيّر اسمه بـ AS بتعرفه من القيم اللي جواه */
    const find = name => {
      const byName = result.columns.findIndex(c => clean(c) === clean(name));
      if (byName >= 0 || !result.rows.length) return byName;
      const t = target.columns.findIndex(c => clean(c) === clean(name));
      const allowed = new Set(target.rows.map(row => row[t]));
      return result.columns.findIndex((c, i) => !real.includes(clean(c)) && result.rows.every(row => allowed.has(row[i])));
    };
    return {
      words, find,
      rows: result.rows.length,
      shows: name => find(name) >= 0,
      code: words.filter(t => t.type !== 'string').map(t => t.up).join(' '),
      strings: words.filter(t => t.type === 'string').map(t => t.text.slice(1, -1)),
      tables: Object.keys(this.tables).filter(t => words.some(w => w.text.toLowerCase() === t))
    };
  },

  sameRows(stage, q, result, target) {
    const pick = (r, indexes) => r.rows.map(row => JSON.stringify(indexes.map(i => row[i])));
    const mine = pick(result, stage.need.map(q.find));
    const right = pick(target, stage.need.map(name => target.columns.indexOf(name)));
    if (stage.ordered) {
      /* LIMIT مسموحة: أول كام سطر من الترتيب الصح إجابة صح */
      const limited = /\bLIMIT\b/.test(q.code) && mine.length > 0;
      return (limited ? mine.length <= right.length : mine.length === right.length) && mine.every((row, i) => row === right[i]);
    }
    return mine.length === right.length && mine.sort().every((row, i) => row === right.sort()[i]);
  },

  whyWrong(stage, q, missing, target) {
    /* 1) الجدول غلط من الأساس */
    if (stage.uses.length === 1 && !q.tables.includes(stage.uses[0]))
      return `إنت بتسأل جدول ${q.tables[0] || 'تاني'}، والمطلوب في جدول ${stage.uses[0]}.`;
    /* 2) ولا سطر: غالبًا القيمة مكتوبة غلط */
    if (q.rows === 0) {
      const odd = q.strings.find(s => !this.values.includes(s));
      const guess = odd !== undefined && closest(odd.trim().replace(/[\s-]+/g, '_'), this.values);
      if (guess) return `مفيش ولا سطر. كتبت '${odd}' والقيمة الصح '${guess}'، بنفس الحروف بالظبط.`;
      return 'الـ query سليمة، بس مفيش ولا سطر ماشي مع الشروط. راجع القيم اللي في WHERE.';
    }
    /* 3) فاصلة ناقصة: SELECT name job معناها عمود واحد اسمه job */
    const from = q.words.findIndex(t => t.up === 'FROM'), list = q.words.slice(1, from), columns = this.columnNames();
    if (list.some((t, i) => i && columns.includes(t.text.toLowerCase()) && (list[i - 1].text === ')' || columns.includes(list[i - 1].text.toLowerCase()))))
      return 'ناقص فاصلة , بين أسماء الأعمدة.';
    /* 4) الردود الخاصة بالمرحلة، وبعدها ردود عامة */
    const special = stage.wrong(q);
    if (special) return special;
    if (q.rows > target.rows.length) return `رجعلك ${rowsText(q.rows)}، والمطلوب ${rowsText(target.rows.length)}. محتاج تصفّي أكتر.`;
    if (q.rows < target.rows.length) return `رجعلك ${rowsText(q.rows)}، والمطلوب ${rowsText(target.rows.length)}. فيه شرط زيادة.`;
    if (missing.length) return `قربت. ناقص يظهر: ${missing.join(' و ')}.`;
    return 'قربت، بس النتيجة لسه مش هي. اقرا المطلوب تاني وقارنه باللي كتبته.';
  },

  /* حاجات بتشتغل هنا ومش هتشتغل في SQL Server */
  note(sql) {
    const words = tokenize(sql);
    if (words.some(t => t.type === 'string' && t.text[0] === '"')) return "كتبت النص بين \"\". هنا مشيت، بس في SQL Server لازم '' .";
    if (/==/.test(sql)) return 'كتبت ==. هنا مشيت، بس في SQL Server علامة = واحدة بس.';
    return '';
  }
};

if (typeof module !== 'undefined') module.exports = { Engine, PlayerError, normalize, tokenize, closest, count, rowsText, KEYWORDS, FUNCTIONS };
