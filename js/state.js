/* state.js
   تقدم اللاعب في كل قضية. بيتحفظ في المتصفح بتاعه هو بس، من غير سيرفر ولا حساب */

const STORE = 'who-stole-the-sun';

/* step فيها 3 قيم:
     write  اللاعب بيكتب الـ query
     pick   النتيجة طلعت صح، وبيدوس على السطر اللي فيه الدليل
     solved الدليل اتسجل، ومستنيين المرحلة اللي بعدها                        */
const newCase = () => ({ stage: 0, step: 'write', drafts: [], answers: [], hints: [], misses: 0, tries: 0, finished: false, drill: 0, drills: [], drillDrafts: [], drillHints: [] });

let game = load();
let mode = 'story';                   // story القصة، أو drills التحديات السريعة

function load() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE)); } catch { /* الحفظ مقفول في المتصفح ده */ }
  const fresh = { version: 2, lang: null, current: 'sun', cases: {} };
  if (saved?.version === 1) return { ...fresh, current: saved.finished ? 'hour' : 'sun', cases: { sun: fromFirstVersion(saved) } };
  return saved?.version === 2 && CASES.some(c => c.id === saved.current) ? saved : fresh;
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(game)); } catch { /* اللعبة شغالة من غير حفظ */ }
}

/* أول نسخة من اللعبة كانت قضية واحدة فيها 5 مراحل، ودلوقتي بقوا 8. واللي كان مخلصها بيلاقي القضية اللي بعدها مستنياه */
function fromFirstVersion(old) {
  if (old.finished) return { ...newCase(), stage: 8, finished: true, tries: old.tries, hints: old.hints };
  return { ...newCase(), stage: [0, 1, 3, 4, 6][old.stage] || 0 };
}

const current = () => CASES.find(c => c.id === game.current);
const my = (id = game.current) => game.cases[id] ||= newCase();                       // تقدم اللاعب في القضية دي
const inDrills = () => mode === 'drills';
const total = () => current().stages.length;
const solved = (id = game.current) => my(id).finished ? total() : my(id).stage + (my(id).step === 'solved' ? 1 : 0);
const task = () => inDrills() ? current().drills[my().drill] : current().stages[my().stage];
const place = () => inDrills() ? my().drill : my().stage;
const drafts = () => inDrills() ? my().drillDrafts : my().drafts;
const hintsUsed = () => inDrills() ? my().drillHints : my().hints;
