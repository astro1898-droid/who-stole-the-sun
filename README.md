<div dir="rtl">

# مين سرق الشمس؟

![غلاف اللعبة: 4 قضايا، شمس ناقصة وساعة ناقصها حتة ونيل ميّته قليلة وبرج مرسوم بالطباشير](cover.png)

لعبة محقق بتتلعب بـ SQL حقيقي، بالعربي وبالإنجليزي. القاهرة سنة 2190، وكل مرة حاجة كبيرة بتختفي من المدينة. مفيش كاميرات ولا بصمات، بس فيه قاعدة بيانات، وإنت اللي هتسألها.

**العبها دلوقتي: [who-stole-the-sun.vercel.app](https://who-stole-the-sun.vercel.app)**

| المستوى | القضية | بتتعلم |
|---|---|---|
| سهل | مين سرق الشمس؟ | `SELECT`، `WHERE`، `AND`، `ORDER BY`، `COUNT`، `GROUP BY`، `JOIN` |
| متوسط | مين سرق الساعة 5؟ | `DISTINCT`، `BETWEEN`، `CASE`، `LIKE`، `HAVING`، subquery، `LEFT JOIN` |
| متقدم | مين شرب النيل؟ | `LAG`، `WITH`، التواريخ، `PARTITION BY`، `SUM() OVER`، `ROW_NUMBER`، `RANK` |
| خبير | مين مسح البرج؟ | `EXCEPT`، `UPDATE`، `DELETE`، `WITH RECURSIVE`، `EXISTS`، `CREATE VIEW`، `BEGIN / COMMIT` |

كل مستوى فيه 8 مراحل و8 تحديات سريعة، منها أسئلة إنترفيو. في مستوى الخبير المدينة نفسها مرسومة من جدول: لو نسيت `WHERE` هتشوف المباني كلها بتتغير قدامك. ولو غلطت في أي حتة، اللعبة بتشرحلك الغلطة وتقولك الفرق بين اللي كتبته وبين SQL Server. والقصص والأسامي كلها من الخيال.

## شغّلها عندك

افتح `index.html` في المتصفح. مفيش تسطيب ولا سيرفر.

## إزاي شغالة من غير سيرفر؟

SQLite نفسها متحوّلة لـ WebAssembly وبتشتغل جوه المتصفح. اللعبة بتبني قاعدة البيانات عند اللاعب، وتشغّل الـ query بتاعته، وتقارن **النتيجة** بنتيجة الحل. يعني أي طريقة صح بتتقبل، مش صيغة واحدة محفوظة.

## الملفات، بترتيب القراءة

| الملف | فيه إيه |
|---|---|
| `js/cases/` | القضايا الأربعة: الجداول والمراحل والكلام كله. وجواه `README` بيشرح شكل الملف |
| `js/text.js` | اللغة، وكلام الواجهة بالعربي والإنجليزي |
| `js/engine.js` | المحرك: تشغيل الـ query ومقارنة النتيجة |
| `js/explain.js` | المدرّس: بيشرح كل غلطة |
| `js/state.js` | تقدم اللاعب، وبيتحفظ في المتصفح بتاعه |
| `js/editor.js` | المحرر الملوّن وزراير الكلمات |
| `js/app.js` | الشاشات: القضايا، واللعب، والنهاية |
| `js/scene.js` | الرسومات، وكلها متولّدة من الكود |
| `css/scenes.css` | ألوان كل قضية قبل الحل وبعده، والحركة |
| `css/style.css` | شكل الصفحة |
| `tests/` | أكتر من 3600 فحص، منهم 300 غلطة شائعة متجرّبة |
| `en/index.html` | الصفحة الإنجليزي. متولّدة من `index.html`، فماتعدّلش فيها بإيدك |
| `robots.txt` و `sitemap.xml` | بيعرّفوا جوجل إن فيه صفحتين: عربي وإنجليزي |

## بعد أي تعديل

الاتنين دول محتاجين Node. الأول بيجدد الصفحة الإنجليزي لو غيّرت في `index.html`، والتاني بيتأكد إن كل حاجة سليمة:

```
node tools/build-en.js
node tests/check-cases.js
```

## النشر على Vercel

1. من [vercel.com/new](https://vercel.com/new) اعمل Import للـ repo ده.
2. سيب كل الإعدادات زي ما هي ودوس Deploy.

بعدها أي push على `main` بينزل على الموقع لوحده.

</div>

---

## Who stole the sun?

![Game cover: four cases in Cairo, 2190](cover-en.png)

An SQL detective game in English and Egyptian Arabic. **[Play it in English](https://who-stole-the-sun.vercel.app/en)**

Four cases in Cairo, 2190, from your first `SELECT` to window functions, recursion and transactions. Each level has 8 stages and 8 quick challenges. Players write real queries against SQLite running in the browser (WebAssembly). In the expert level the city is drawn from a table, so an `UPDATE` without `WHERE` flattens every building on screen.

Vanilla JavaScript, with no framework, no backend and nothing to build before you play. (`en/index.html` is made from `index.html` by `node tools/build-en.js`.) Answers are checked by comparing result sets, so any correct query passes, and mistakes get a plain-language explanation. `node tests/check-cases.js` runs more than 3,600 checks over the cases, the answers and both languages.

Uses [sql.js](https://github.com/sql-js/sql.js) (MIT, license in `vendor/`) and the Changa, IBM Plex Sans Arabic and IBM Plex Mono fonts from Google Fonts.
