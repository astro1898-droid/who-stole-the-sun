<div dir="rtl">

# مين سرق الشمس؟

![غلاف اللعبة: القاهرة 2190 والبرج من غير شمسه](cover.png)

لعبة محقق بالمصري بتتلعب بـ SQL حقيقي. القاهرة سنة 2190، والشمس الصناعية اللي منوّرة المدينة اتسرقت. مفيش كاميرات ولا بصمات، بس فيه قاعدة بيانات، وإنت اللي هتسألها.

**العبها دلوقتي: [who-stole-the-sun.vercel.app](https://who-stole-the-sun.vercel.app)**

كل مرحلة بتعلّمك حاجة واحدة: `SELECT` ثم `WHERE` ثم `ORDER BY` ثم `GROUP BY` ثم `JOIN`. ولو غلطت، اللعبة بتشرحلك الغلطة بالمصري وتقولك الفرق بينها وبين SQL Server.

## شغّلها عندك

افتح `index.html` في المتصفح. مفيش تسطيب ولا سيرفر.

## إزاي شغالة من غير سيرفر؟

SQLite نفسها متحوّلة لـ WebAssembly وبتشتغل جوه المتصفح. اللعبة بتبني قاعدة البيانات عند اللاعب، وتشغّل الـ query بتاعته، وتقارن **النتيجة** بنتيجة الحل. يعني أي طريقة صح بتتقبل، مش صيغة واحدة محفوظة.

## الملفات، بترتيب القراءة

| الملف | فيه إيه |
|---|---|
| `js/case.js` | القضية: الجداول، والمراحل، والكلام كله |
| `js/engine.js` | المحرك: تشغيل الـ query، والمقارنة، وشرح الأخطاء |
| `js/app.js` | الواجهة: المحرر، والدفتر، والتنقل، وحفظ التقدم |
| `js/scene.js` | رسم المدينة بالكود |
| `css/style.css` | الألوان والشكل، ومعاها تحويل الليل لنهار |
| `tests/check-case.js` | 191 فحص على القضية والمحرك |

## قضية جديدة

غيّر `js/case.js` بس، وبعدها اتأكد إن الأدلة سليمة (محتاج Node):

```
node tests/check-case.js
```

الفحوص مكتوبة على القضية دي، فلو غيّرت القصة غيّر معاها الأرقام اللي في الجزء الأول من الملف.

## النشر على Vercel

1. من [vercel.com/new](https://vercel.com/new) اعمل Import للـ repo ده.
2. سيب كل الإعدادات زي ما هي ودوس Deploy.

بعدها أي push على `main` بينزل على الموقع لوحده.

</div>

---

**[Who stole the sun?](https://who-stole-the-sun.vercel.app)** is an SQL detective game in Egyptian Arabic. Players solve a theft in Cairo, 2190, by writing real queries against SQLite running in the browser (WebAssembly). Vanilla JavaScript, no framework, no backend, no build step. Answers are checked by comparing result sets, and more than 80 common mistakes get a plain-language explanation.

Uses [sql.js](https://github.com/sql-js/sql.js) (MIT, license in `vendor/`) and the Changa, IBM Plex Sans Arabic and IBM Plex Mono fonts from Google Fonts.
