/* editor.js
   المحرر: textarea شفاف للكتابة، وتحته pre بيرسم نفس الكلام متلوّن.
   وتحتهم زراير بالكلمات، عشان تكتب من الموبايل من غير كيبورد                   */

const $ = id => document.getElementById(id);

/* بتعمل عنصر HTML. مثال: el('p', { className: 'small' }, 'كلام') */
function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

/* ---------- التلوين ---------- */

function colored(sql) {
  return tokenize(sql).flatMap(token => {
    const span = (text, className) => el('span', { className, textContent: text });
    if (token.type === 'string' && token.text.includes('____'))          // فراغ جوه علامات التنصيص: '____'
      return token.text.split(/(____)/).filter(Boolean).map(part => span(part, part === '____' ? 'blank' : 's'));
    return [span(token.text, colorOf(token))];
  });
}
function colorOf(token) {
  if (token.type === 'word') {
    if (/^_+$/.test(token.text)) return 'blank';
    if (KEYWORDS.includes(token.up)) return 'k';
    if (FUNCTIONS.includes(token.up)) return 'f';
    return token.text.toLowerCase() in current().tables ? 't' : '';
  }
  return { string: 's', number: 'n', comment: 'c' }[token.type] || '';
}

/* ---------- الكتابة ---------- */

let caret = 0;                        // مكان الكتابة، حتى لو الكيبورد مقفول
const typing = () => document.activeElement === $('sql');

/* بيرسم الكود الملوّن تحت الـ textarea الشفاف */
function paint() {
  const cursor = () => el('i', { className: 'cursor' }), nodes = [];
  let position = 0;
  for (const span of colored($('sql').value)) {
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

function setEditor(text) {
  $('sql').value = text;
  caret = text.length;
  paint();
}

function edited() {
  if (typing()) caret = $('sql').selectionStart;
  drafts()[place()] = $('sql').value;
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

/* الكلمات اللي بتبدأ سطر جديد لوحدها، عشان الـ query تطلع مترتبة */
const NEW_LINE = /^(SELECT|SELECT 1|FROM|WHERE|AND|GROUP BY|HAVING|ORDER BY|LIMIT|JOIN|LEFT JOIN|ON|UNION|UNION ALL|EXCEPT|SET|ELSE|AND NOT EXISTS|INSERT INTO|UPDATE|COMMIT;)$/;

/* آخر قوس مفتوح لسه ماتقفلش: مكانه، وكام قوس مفتوح */
function lastOpen(text) {
  const open = [];
  for (const token of tokenize(text)) if (token.text === '(') open.push(token.at); else if (token.text === ')') open.pop();
  return { at: open.at(-1) ?? -1, depth: open.length };
}

/* بتكتب كلمة من الزراير، وبتظبط المسافات والسطور لوحدها */
function insert(word) {
  const box = $('sql'), text = box.value;
  let start = typing() ? box.selectionStart : caret, end = typing() ? box.selectionEnd : caret;

  const blank = text.indexOf('____');
  if (blank >= 0 && start === end) { start = blank; end = blank + 4; }

  const before = text.slice(0, start), after = text.slice(end);
  const insideQuotes = (before.match(/'/g) || []).length % 2 === 1;
  if (insideQuotes) return replaceText(start, end, word.replace(/'/g, ''));

  const { at, depth } = lastOpen(before), closing = word[0] === ')';
  const sameLine = /\bOVER\s*$/i.test(before.slice(0, Math.max(at, 0))) || /\bBETWEEN\s+\S+$/i.test(before) || !before.trim() || /\n\s*$/.test(before);
  const breaks = blank < 0 && (closing ? before[at + 1] === '\n' : NEW_LINE.test(word) && !sameLine);      // القوس بيقفل على سطر لوحده لو اتفتح كده
  const glued = /^[,;.)]/.test(word) || !before || /[\s(.]$/.test(before);                                // لازقة في اللي قبلها
  const lead = breaks ? '\n' + '  '.repeat(closing ? depth - 1 : depth) : glued ? '' : ' ';
  const tail = after && !/^[\s,;.)]/.test(after) ? ' ' : '';
  const piece = lead + word;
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
  replaceText(parts.map(token => token.text).join('').length, at, '');
}

/* ---------- الزراير ---------- */

let moreWords = false;                // اللاعب فاتح «كلمات تانية»؟

function renderKeys() {
  const c = current(), now = task(), level = CASES.indexOf(c);
  const before = [...CASES.slice(0, level).flatMap(x => x.stages), ...(inDrills() ? c.stages : c.stages.slice(0, my().stage))].flatMap(s => s.words);   // كل اللي اتعلمه
  const basics = ['SELECT', '*', ',', 'FROM', ...['WHERE', '=', "''", 'AND'].filter(w => before.includes(w))];
  const fresh = now.words || [];
  const main = [...new Set([...basics, ...fresh, ...before.slice(-4)])];                                                                               // الأساسي، والجديد، وآخر حاجة
  const rest = [...new Set(before)].filter(w => !main.includes(w));

  const key = (word, className = '') => el('button', { type: 'button', textContent: word, className, onclick: () => insert(word) });
  const toggle = el('button', { type: 'button', dir: 'auto', className: 'more-words', textContent: t('moreWords'), onclick() { moreWords = !moreWords; renderKeys(); } });
  toggle.setAttribute('aria-expanded', moreWords);

  $('keys-words').replaceChildren(
    ...main.map(w => key(w, before.includes(w) || ['SELECT', '*', ',', 'FROM'].includes(w) ? '' : 'new')),
    ...(rest.length ? [toggle] : []),
    ...(moreWords ? rest.map(w => key(w)) : []));

  const columns = [...new Set(now.uses.flatMap(name => Object.keys(c.tables[name].columns)))];
  $('keys-data').replaceChildren(...now.uses.map(w => key(w, 'table-name')), ...columns.map(w => key(w)), ...(now.values || []).filter(w => !columns.includes(w)).map(w => key(w, 'value')));
}

/* ---------- تشغيل المحرر ---------- */

$('sql').addEventListener('input', edited);
for (const type of ['keyup', 'click', 'blur']) $('sql').addEventListener(type, () => { caret = $('sql').selectionStart; paint(); });
$('erase').onclick = erase;

/* الدوس على زراير الكتابة مايقفلش الكيبورد ومايفتحوش */
for (const id of ['keys-words', 'keys-data', 'erase']) $(id).addEventListener('pointerdown', event => event.preventDefault());
