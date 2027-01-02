/* text.js
   اللغة، وكل كلام الواجهة بالعربي والإنجليزي جنب بعض.
   كلام القضايا نفسها مش هنا: كل قضية في ملفها جوه js/cases                    */

const CASES = [];                     // كل ملف قضية بيضيف نفسه هنا

let lang = 'ar';
const L = (ar, en) => lang === 'en' ? en : ar;                                        // L('عربي', 'English')
const say = text => Array.isArray(text) ? text[lang === 'en' ? 1 : 0] : text;         // say(['عربي', 'English'])

/* العربي ليه مفرد ومثنى وجمع: سطر واحد، سطرين، 5 سطور، 20 سطر */
function count(n, one, two, few, many, english) {
  if (lang === 'en') return `${n} ${english}${n === 1 ? '' : 's'}`;
  return n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
}
const rowsText = n => count(n, 'سطر واحد', 'سطرين', 'سطور', 'سطر', 'row');
const triesText = n => count(n, 'محاولة واحدة', 'محاولتين', 'محاولات', 'محاولة', 'run');
const hintsText = n => count(n, 'تلميح واحد', 'تلميحين', 'تلميحات', 'تلميح', 'hint');

/* كلام الواجهة. في index.html أي عنصر عليه data-t="start" بياخد الكلام اللي اسمه start */
const TEXT = {
  siteTitle: ['مين سرق الشمس؟ | لعبة محقق بالـ SQL', 'Who stole the sun? | An SQL detective game'],
  otherLanguage: ['English', 'عربي'],

  /* شاشة القضايا */
  levels: ['المستويات', 'Levels'],
  teaches: ['هتتعلم', 'You will learn'],
  start: ['ابدأ التحقيق', 'Start the case'],
  resume: ['كمّل التحقيق', 'Continue the case'],
  ending: ['شوف النهاية', 'See the ending'],
  drills: ['تحديات سريعة', 'Quick challenges'],
  again: ['ابدأ من الأول', 'Start over'],
  sure: ['متأكد؟ تقدمك هنا هيتمسح', 'Sure? Your progress here will be erased'],
  fiction: ['القصص والأسامي من الخيال.', 'The stories and names are fictional.'],
  loading: ['بنجهّز قاعدة البيانات…', 'Getting the database ready…'],
  loadFailed: ['قاعدة البيانات ماحمّلتش. جرّب تاني', 'The database did not load. Try again'],

  /* شاشة اللعب */
  home: ['القضايا', 'Cases'],
  caseFile: ['ملف القضية', 'Case file'],
  desk: ['مكتب المحقق', 'Detective’s desk'],
  mission: ['المهمة', 'Mission'],
  tables: ['الجداول', 'Tables'],
  notes: ['الدفتر', 'Notebook'],
  task: ['المطلوب: ', 'Your task: '],
  editor: ['اكتب الـ query هنا', 'Write your query here'],
  sqlWords: ['كلمات SQL', 'SQL words'],
  dataWords: ['الجداول والأعمدة', 'Tables and columns'],
  moreWords: ['كلمات تانية', 'More words'],
  run: ['شغّل', 'Run'],
  erase: ['امسح آخر كلمة', 'Delete the last word'],
  hintSteps: [['تلميح', 'Hint'], ['تلميح تاني', 'Another hint'], ['ورّيني الحل', 'Show the answer'], ['الحل تاني', 'The answer again']],
  solution: ['ده الحل كامل. اقراه كلمة كلمة قبل ما تشغّله:', 'This is the full answer. Read it word by word before you run it:'],
  putInEditor: ['حطه في المحرر', 'Put it in the editor'],
  stuck: ['لو وقفت، دوس على التلميح. ده مش غش.', 'If you are stuck, press the hint button. It is not cheating.'],
  example: ['مثال: ', 'Example: '],
  emptyNotebook: ['الدفتر لسه فاضي. كل مرحلة تحلها بتسجل فيه دليل.', 'The notebook is empty. Every stage you solve adds a clue.'],
  right: ['النتيجة صح. ', 'Correct. '],
  newClue: ['دليل جديد اتسجل في الدفتر.', 'A new clue is in your notebook.'],
  sqlServer: ['في SQL Server', 'In SQL Server'],
  nextStage: ['المرحلة اللي بعدها: ', 'Next stage: '],
  noRows: ['مفيش سطور', 'No rows'],
  noMatch: ['الـ query سليمة، بس مفيش ولا سطر ماشي مع الشروط.', 'The query is fine, but no row matches the conditions.'],
  wide: ['. الجدول عريض: اسحبه بالجنب عشان تشوف باقي الأعمدة', '. This table is wide: swipe it sideways to see the other columns'],
  cityNow: ['المدينة بعد الأمر بتاعك', 'The city after your command'],
  alreadyDone: ['التعديل ده اتنفذ خلاص، ومش محتاج يتعمل مرتين. كمّل للي بعده.', 'That change is already done, and does not need doing twice. Move on to the next one.'],

  /* التحديات */
  drillsIntro: ['كل الجداول مفتوحة ومفيش قصة. اختار أي تحدي، وجرّب أي query تيجي على بالك.', 'Every table is open and there is no story. Pick any challenge, and try any query that comes to mind.'],
  drillRight: ['صح! التحدي اتحل.', 'Correct! Challenge solved.'],
  nextDrill: ['التحدي اللي بعده', 'Next challenge'],
  allDrills: ['صح! كده خلصت كل تحديات المستوى ده.', 'Correct! That was the last challenge in this level.'],
  backToCases: ['ارجع للقضايا', 'Back to the cases'],

  /* النهاية */
  nextCase: ['القضية الجاية: ', 'Next case: '],
  share: ['انسخ نتيجتك', 'Copy your result'],
  shared: ['اتنسخت', 'Copied'],
  copyByHand: ['انسخها من فوق', 'Copy it from above'],
  ranks: [{ hints: 0, name: ['محقق أسطوري', 'Legendary detective'] }, { hints: 7, name: ['محقق شاطر', 'Sharp detective'] }, { hints: 99, name: ['محقق واعد', 'Promising detective'] }]
};
const t = name => say(TEXT[name]);
