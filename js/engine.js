/* engine.js
   المحرك: بيشغّل SQLite جوه المتصفح (من غير سيرفر)، وبيعمل حاجتين:
     run    يشغّل الـ query ويرجّع النتيجة
     check  يقارن نتيجة اللاعب بنتيجة الحل
   شرح الأخطاء للاعب موجود في explain.js                                       */

const KEYWORDS = ['SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'LIKE', 'BETWEEN', 'IS', 'NULL',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS', 'NATURAL',
  'ON', 'USING', 'AS', 'WITH', 'RECURSIVE', 'UNION', 'ALL', 'EXCEPT', 'INTERSECT', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'EXISTS',
  'OVER', 'PARTITION', 'ROWS', 'PRECEDING', 'FOLLOWING', 'CURRENT', 'ROW',
  'UPDATE', 'SET', 'DELETE', 'INSERT', 'INTO', 'VALUES', 'CREATE', 'VIEW', 'BEGIN', 'COMMIT', 'ROLLBACK', 'TRANSACTION'];
const FUNCTIONS = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'UPPER', 'LOWER', 'LENGTH', 'LAG', 'LEAD', 'RANK', 'DENSE_RANK', 'ROW_NUMBER',
  'NTILE', 'STRFTIME', 'DATE', 'JULIANDAY', 'IFNULL', 'COALESCE', 'SUBSTR'];
const WRITES = ['INSERT', 'UPDATE', 'DELETE', 'CREATE', 'BEGIN', 'COMMIT', 'ROLLBACK', 'REPLACE'];       // مسموحة في مراحل التعديل بس
const NEVER = ['DROP', 'ALTER', 'TRUNCATE', 'PRAGMA', 'ATTACH', 'DETACH', 'VACUUM'];                     // ممنوعة دايمًا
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
    return { type: TYPES[i], text: m[0], up: m[0].toUpperCase(), at: m.index };
  });
}
const wordsOf = sql => tokenize(sql).filter(t => t.type !== 'space' && t.type !== 'comment');

/* شكل الـ query من غير نصوص ولا مسافات زيادة، عشان نسأل: فيها GROUP BY ولا لأ؟ */
const codeOf = words => words.filter(t => t.type !== 'string').map(t => t.up).join(' ');

/* '[عربي|English]' جوه الجداول بتتحول للغة اللاعب */
const localize = sql => sql.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, ar, en) => L(ar, en).replace(/'/g, "''"));

/* recursion غلط ممكن تلف للأبد. فبنحط لها حد أقصى جوه القوسين بتوعها */
function boundRecursion(sql) {
  const words = wordsOf(sql);
  if (!words.some(w => w.up === 'WITH')) return sql;
  const cuts = [];
  words.forEach((w, i) => {
    if (w.up !== 'AS' || words[i + 1]?.text !== '(') return;
    let depth = 0, union = false, limited = false;
    for (let j = i + 1; j < words.length; j++) {
      if (words[j].text === '(') depth++;
      if (words[j].text === ')' && --depth === 0) { if (union && !limited) cuts.push(words[j].at); return; }
      if (depth === 1 && words[j].up === 'UNION') union = true;
      if (depth === 1 && words[j].up === 'LIMIT') limited = true;
    }
  });
  return cuts.reverse().reduce((text, at) => text.slice(0, at) + ' LIMIT 1000 ' + text.slice(at), sql);
}

/* أرقام الكسور بتتقارن بعد التقريب لرقم عشري واحد، عشان ROUND تبقى مقبولة */
const plainValue = v => typeof v === 'number' && !Number.isInteger(v) ? Number(v.toFixed(1)) : v;

/* ---------- المحرك ---------- */

const Engine = {
  SQL: null,      // مكتبة sql.js
  db: null,       // قاعدة البيانات الحالية، قراءة بس
  tables: {},     // الجداول المفتوحة وأعمدتها
  values: [],     // كل القيم النصية، عشان نقترح الصح لو اللاعب كتبها غلط
  task: null,     // المرحلة أو التحدي اللي بيتصحح دلوقتي

  async load(initSqlJs) {
    this.SQL = await initSqlJs({ useOldExtensionFunctions: false });
  },

  /* بتبني قاعدة بيانات جديدة زي ما المفروض تبقى في أول المرحلة دي:
     الجداول المسموحة، وعليها تعديلات المراحل اللي فاتت */
  build(stageNumber, withThisStage = false) {
    const db = new this.SQL.Database(), { tables, stages } = this.case;
    for (const table of Object.values(tables)) if (table.stage <= stageNumber) db.exec(localize(table.sql));
    for (const s of stages.slice(0, withThisStage ? stageNumber : stageNumber - 1)) if (s.change) db.exec(s.solution);
    return db;
  },

  open(gameCase, stageNumber, withThisStage = false) {
    this.case = gameCase;
    this.stageNumber = stageNumber;
    if (this.db) this.db.close();
    this.db = this.build(stageNumber, withThisStage);
    this.tables = {};
    this.values = [];
    for (const [name, table] of Object.entries(gameCase.tables)) {
      if (table.stage > stageNumber) continue;
      this.tables[name] = Object.keys(table.columns);
      for (const column of this.tables[name])
        for (const [value] of this.db.exec(`SELECT DISTINCT ${column} FROM ${name}`)[0].values)
          if (typeof value === 'string' && /^[a-z][a-z_0-9]*$/.test(value) && !this.values.includes(value)) this.values.push(value);
    }
    this.db.run('PRAGMA query_only = ON');   // قراءة بس: محدش يلعب في الأدلة
  },

  columnNames() { return [...new Set(Object.values(this.tables).flat())]; },

  /* بتشغّل query واحدة، وبترجّع { columns, rows, more } */
  run(rawSql, db = this.db) {
    const sql = normalize(rawSql);
    guard(sql, false);
    let statement;
    try {
      statement = db.prepare(boundRecursion(sql));
      const columns = statement.getColumnNames(), rows = [];
      while (rows.length < MAX_ROWS && statement.step()) rows.push(statement.get());
      return { columns, rows, more: rows.length === MAX_ROWS };
    } catch (error) {
      const raw = String(error.message || error);
      throw new PlayerError(explainError(raw, sql), raw);
    } finally {
      if (statement) statement.free();
    }
  },

  /* ---------- مقارنة إجابة اللاعب بالحل ---------- */
  check(stage, rawSql) {
    const sql = normalize(rawSql);
    this.task = stage;                                       // explain.js بيبص عليها عشان الشرح يبقى أدق
    try {
      if (stage.change && wordsOf(sql).some(w => WRITES.includes(w.up))) return this.checkChange(stage, sql);
      if (stage.change) {                                    // SELECT عادية في مرحلة تعديل: نعرضها بس
        const result = this.run(sql);
        return { ok: false, result, say: whyWrong(stage, this.describe(sql, result, result), [], result) };
      }
      return this.checkQuery(stage, sql);
    } catch (error) {
      if (!(error instanceof PlayerError)) throw error;
      return { ok: false, say: error.say, raw: error.raw };
    }
  },

  checkQuery(stage, sql) {
    const result = this.run(sql), target = this.run(stage.solution);
    const q = this.describe(sql, result, target);
    const missing = stage.need.filter(name => q.find(name) < 0);

    if (!missing.length && this.sameRows(stage, q, result, target)) {
      const notYet = mustSay(stage, q) || (stage.only && result.columns.length > stage.need.length
        ? L('السطور صح، بس فيه أعمدة زيادة. هات المطلوب بس.', 'The rows are right, but there are extra columns. Show only what was asked.') : '');
      if (notYet) return { ok: false, result, say: notYet };
      return { ok: true, result, pickColumn: stage.pick ? q.find(stage.pick.column) : -1, note: dialectNote(sql) };
    }
    return { ok: false, result, say: whyWrong(stage, q, missing, target) };
  },

  /* مراحل التعديل: بنشغّل أوامر اللاعب على نسخة، والحل على نسخة تانية، ونقارن الجدولين */
  checkChange(stage, sql) {
    guard(sql, true);
    const mine = this.build(this.stageNumber), right = this.build(this.stageNumber);
    const value = (db, text) => db.exec(text)[0]?.values[0][0];
    const probe = db => { try { return JSON.stringify(db.exec(stage.change)); } catch { return 'failed'; } };
    try {
      const before = value(mine, 'SELECT total_changes()'), old = this.city(mine);
      try { mine.exec(boundRecursion(sql)); }
      catch (error) { const raw = String(error.message || error); throw new PlayerError(explainError(raw, sql), raw); }

      const q = { ...this.describe(sql, { columns: [], rows: [] }, { columns: [], rows: [] }), changed: value(mine, 'SELECT total_changes()') - before };
      try { mine.exec('ROLLBACK'); q.open = true; } catch { q.open = false; }        // لو نجحت، يبقى فيه معاملة ماتقفلتش
      right.exec(stage.solution);

      let result = null;
      try { result = this.run(stage.show, mine); } catch { /* الـ View مش موجودة أو اسمها غلط */ }
      const now = this.city(mine), city = JSON.stringify(old) === JSON.stringify(now) ? null : { before: old, after: now };
      let same = probe(mine) === probe(right);
      if (same && stage.also) {                                                       // تجربة في السر: هل الحل شغال لو البيانات اتغيرت؟
        mine.exec(stage.also); right.exec(stage.also);
        same = probe(mine) === probe(right);
        try { q.afterRows = mine.exec(stage.change)[0]?.values.length || 0; } catch { q.afterRows = 0; }
      }
      q.probeFailed = probe(mine) === 'failed';
      const notYet = same ? mustSay(stage, q) : whyWrong(stage, q, [], null);
      if (!notYet) this.open(this.case, this.stageNumber, true);
      return { ok: !notYet, result, city, say: notYet, note: '', pickColumn: -1 };
    } finally { mine.close(); right.close(); }
  },

  /* المباني زي ما هي في القاعدة، عشان scene.js يرسمها */
  city(db = this.db) {
    if (!this.case.tables.buildings?.columns.floors) return null;
    return (db.exec('SELECT name, x, floors FROM buildings')[0]?.values || []).map(([name, x, floors]) => ({ name, x, floors }));
  },

  /* معلومات عن محاولة اللاعب. ملفات القضايا بتستخدمها في اختيار الرد المناسب (خانة wrong) */
  describe(sql, result, target) {
    const words = wordsOf(sql), code = codeOf(words);
    const clean = s => s.replace(/\s/g, '').toUpperCase();
    const real = this.columnNames().map(clean);

    /* بتدوّر على العمود بالاسم. ولو اللاعب غيّر اسمه بـ AS بتعرفه من القيم اللي جواه */
    const find = name => {
      const byName = result.columns.findIndex(c => clean(c) === clean(name));
      if (byName >= 0 || !result.rows.length) return byName;
      const at = target.columns.findIndex(c => clean(c) === clean(name));
      const allowed = new Set(target.rows.map(row => plainValue(row[at])));
      return result.columns.findIndex((c, i) => !real.includes(clean(c)) && result.rows.every(row => allowed.has(plainValue(row[i]))));
    };
    return {
      words, code, find,
      has: text => new RegExp(`\\b${text}\\b`).test(code),
      shows: name => find(name) >= 0,
      rows: result.rows.length,
      more: result.more,
      value: result.rows.length === 1 && result.columns.length === 1 ? result.rows[0][0] : undefined,
      strings: words.filter(w => w.type === 'string').map(w => w.text.slice(1, -1)),
      tables: Object.keys(this.tables).filter(name => words.some(w => w.text.toLowerCase() === name))
    };
  },

  sameRows(stage, q, result, target) {
    const project = (r, indexes) => r.rows.map(row => JSON.stringify(indexes.map(i => plainValue(row[i]))));
    const column = name => target.columns.indexOf(name);
    const mine = project(result, stage.need.map(q.find)), right = project(target, stage.need.map(column));

    /* لو المرحلة ترتيب، أول كام سطر بـ LIMIT إجابة صح برضه. إلا لو الحل نفسه فيه LIMIT */
    const limited = stage.ordered && q.has('LIMIT') && !/LIMIT/.test(stage.solution) && mine.length > 0;
    if (limited ? mine.length > right.length : mine.length !== right.length) return false;
    if (stage.ordered) {
      const order = project(result, stage.ordered.map(q.find)), expected = project(target, stage.ordered.map(column));
      if (!order.every((value, i) => value === expected[i])) return false;
    }
    if (limited) return mine.every(row => right.includes(row));
    mine.sort(); right.sort();
    return mine.every((row, i) => row === right[i]);
  }
};
