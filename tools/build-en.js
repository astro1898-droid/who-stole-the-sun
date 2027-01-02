/* build-en.js
   بيعمل en/index.html (الصفحة الإنجليزي) من index.html، عشان مايبقاش فيه صفحتين نعدّل فيهم بإيدنا.
   شغّله بعد أي تعديل في index.html، من فولدر المشروع:
     node tools/build-en.js                                                                       */

const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), read = file => fs.readFileSync(path.join(root, file), 'utf8');

/* الكلام اللي في أول الصفحة، وموجود هناك بس. باقي الترجمة جاية من text.js ومن القضية الأولى */
const HEAD = [
  ['اتعلم SQL بالعربي وإنت بتلعب محقق: 4 قضايا في القاهرة سنة 2190، من أول SELECT لحد الـ window functions. مجانًا ومن المتصفح، من غير تسطيب ولا تسجيل.',
    'Learn SQL by playing detective: four cases in Cairo, 2190, from your first SELECT to window functions. Free, in your browser, with nothing to install and no sign-up.'],
  ['4 قضايا في القاهرة سنة 2190، من السهل للخبير. كل دليل بتوصله بـ SQL حقيقي.', 'Four detective cases in Cairo, 2190, from easy to expert. Every clue takes a real SQL query.'],
  ['4 قضايا: شمس ناقصة فوق البرج، وساعة ناقصها حتة، ونيل ميّته قليلة، وبرج مرسوم بالطباشير', 'Four cases: a tower with no sun, a clock with a missing slice, a low Nile, and a tower drawn in chalk'],
  ['اللعبة محتاجة JavaScript. فعّله من إعدادات المتصفح وافتح الصفحة تاني.', 'The game needs JavaScript. Turn it on in your browser settings and open the page again.'],
  ['ar_EG', 'en_US'], ['/cover.png', '/cover-en.png']
];

function build() {
  const sandbox = vm.createContext({});
  const { TEXT, first } = vm.runInContext(`${read('js/text.js')}\n${read('js/cases/1-sun.js')}\n;({ TEXT, first: CASES[0] })`, sandbox);
  const site = /<link rel="canonical" href="([^"]+)">/.exec(read('index.html'))[1];

  let html = read('index.html')
    .replace(/\n? *<!--[\s\S]*?-->/g, '')                                                          // التعليقات العربي
    .replace(/ *<script type="application\/ld\+json">.*\n/, '')                                    // اسم الموقع بيتكتب في الصفحة الرئيسية بس
    .replace('<html lang="ar" dir="rtl"', '<html lang="en" dir="ltr"')
    .replace('<a class="language" href="en" hreflang="en" lang="en"', '<a class="language" href="../" hreflang="ar" lang="ar"')
    .replace(`<link rel="canonical" href="${site}">`, `<link rel="canonical" href="${site}en">`)
    .replace(`property="og:url" content="${site}"`, `property="og:url" content="${site}en"`)
    .replace(/(src|href)="(css|js|icons|manifest)/g, '$1="../$2')                                  // الملفات برّه فولدر en
    .replace(/(data-t="(\w+)"[^>]*>)[^<]*/g, (_, tag, name) => tag + TEXT[name][1]);
  for (const [ar, en] of [TEXT.siteTitle, ...HEAD, ...first.intro, first.title, TEXT.hintSteps[0]]) html = html.replaceAll(ar, en);
  return html.replace('<head>', '<head>\n  <!-- Made from index.html by tools/build-en.js. Edit that file, not this one -->');
}

module.exports = build;
if (require.main === module) {
  fs.mkdirSync(path.join(root, 'en'), { recursive: true });
  fs.writeFileSync(path.join(root, 'en/index.html'), build());
  console.log('en/index.html جاهزة');
}
