/* القضية 4 (خبير): مين مسح البرج؟
   الفكرة: المدينة كلها مرسومة من جدول buildings. اللي يتمسح من الجدول بيختفي من الرسمة بجد.

   المراحل اللي فيها change بتسمح بالتعديل: اللعبة بتشغّل أوامر اللاعب على نسخة جديدة من القاعدة،
   وبعدها بتقارن الجدول الناتج بالجدول اللي بيطلع من الحل. لو غلط، كل حاجة بترجع زي ما كانت */

CASES.push({
  id: 'tower',
  level: ['خبير', 'Expert'],
  title: ['مين مسح البرج؟', 'Who deleted the tower?'],
  intro: [
    ['في القاهرة 2190، المدينة نفسها متسجلة في قاعدة بيانات: كل مبنى سطر. واللي يتمسح من الجدول بيختفي من الشارع. امبارح بالليل، حد مسح برج الشمس.',
     'In Cairo 2190 the city itself lives in a database: every building is a row. Delete a row, and the building is gone from the street. Last night someone deleted the sun tower.'],
    ['المرة دي معاك صلاحية تعديل. كل أمر هتكتبه هيغيّر المدينة قدامك، فخد بالك من `WHERE`.',
     'This time you have write access. Every command you run changes the city in front of you, so be careful with your `WHERE`.']
  ],
  teaches: ['EXCEPT', 'UPDATE', 'DELETE', 'WITH RECURSIVE', 'EXISTS', 'CREATE VIEW', 'BEGIN / COMMIT'],

  tables: {

    buildings: {
      stage: 1,
      about: ['المدينة زي ما هي دلوقتي: كل سطر مبنى', 'The city as it is now: one row per building'],
      columns: { id: ['رقم المبنى', 'building number'], name: ['المبنى', 'building'], district: ['الحي', 'district'], x: ['مكانه على الخريطة', 'position on the map'], floors: ['عدد الأدوار', 'number of floors'] },
      sql: `
        CREATE TABLE buildings (id INTEGER, name TEXT, district TEXT, x INTEGER, floors INTEGER);
        INSERT INTO buildings VALUES
          (1,  'library',  'shubra',  70,   1),  (2,  'mall',     'shubra',  140,  5),  (3,  'hotel',    'shubra',  232, 17),
          (4,  'mall',     'dokki',   612,  5),  (5,  'museum',   'dokki',   304,  2),  (6,  'hotel',    'zamalek', 690, 17),
          (7,  'school',   'dokki',   392,  9),  (8,  'bank',     'dokki',   474,  3),  (9,  'school',   'zamalek', 746,  9),
          (10, 'opera',    'zamalek', 540,  8),  (11, 'hotel',    'maadi',   820, 17),  (13, 'hospital', 'maadi',   906,  1),
          (14, 'station',  'maadi',   986, 11),  (15, 'bakery',   'maadi',   1072, 6),  (16, 'factory',  'helwan',  1140, 12),
          (17, 'studio',   'helwan',  1218, 4),  (18, 'mall',     'giza',    1530, 5),  (19, 'cinema',   'helwan',  1284, 10),
          (21, 'stadium',  'giza',    1356, 7),  (22, 'market',   'giza',    1458, 2);`
    },

    yesterday: {
      stage: 1,
      about: ['نسخة امبارح من نفس الجدول، قبل ما حد يلعب فيه', 'Yesterday’s copy of the same table, before anyone touched it'],
      columns: { id: ['رقم المبنى', 'building number'], name: ['المبنى', 'building'], district: ['الحي', 'district'], x: ['مكانه على الخريطة', 'position on the map'], floors: ['عدد الأدوار', 'number of floors'] },
      sql: `
        CREATE TABLE yesterday (id INTEGER, name TEXT, district TEXT, x INTEGER, floors INTEGER);
        INSERT INTO yesterday VALUES
          (1,  'library',  'shubra',  70,  12),  (2,  'mall',     'shubra',  140,  5),  (3,  'hotel',    'shubra',  232, 17),
          (5,  'museum',   'dokki',   304, 10),  (7,  'school',   'dokki',   392,  9),  (8,  'bank',     'dokki',   474, 16),
          (10, 'opera',    'zamalek', 540,  8),  (12, 'sun_tower', 'zamalek', 800, 40), (13, 'hospital', 'maadi',   906, 11),
          (14, 'station',  'maadi',   986, 11),  (15, 'bakery',   'maadi',   1072, 6),  (16, 'factory',  'helwan',  1140, 12),
          (17, 'studio',   'helwan',  1218, 17), (19, 'cinema',   'helwan',  1284, 10), (21, 'stadium',  'giza',    1356, 7),
          (22, 'market',   'giza',    1458, 14);`
    },

    accounts: {
      stage: 5,
      about: ['حسابات النظام، وكل حساب مين اللي عمله', 'System accounts, and which account created each one'],
      columns: { id: ['رقم الحساب', 'account number'], username: ['اسم المستخدم', 'username'], created_by: ['الحساب اللي عمله', 'created by account'] },
      sql: `
        CREATE TABLE accounts (id INTEGER, username TEXT, created_by INTEGER);
        INSERT INTO accounts VALUES
          (1,  'root',       NULL), (3,  'city_admin', 1),  (7,  'nora_m',   3),  (9,  'yasser_k', 3),
          (12, 'db_team',    NULL), (15, 'hany_f',     3),  (18, 'sara_t',   7),  (21, 'backup_bot', 12),
          (26, 'ghost_a',    12),   (29, 'ghost_b',    26), (33, 'map_bot',  21), (37, 'ghost_c',  29),
          (41, 'rana_s',     9),    (44, 'ghost_d',    37), (47, 'print_bot', 33), (51, 'ghost_e', 44),
          (54, 'adel_w',     15),   (58, 'ghost_f',    51), (60, 'guest',    1);`
    },

    team: {
      stage: 6,
      about: ['فريق قاعدة البيانات القديم، وكلهم معاهم حساب db_team', 'The old database team. They all share the db_team account'],
      columns: { id: ['رقم الشخص', 'person number'], name: ['الاسم', 'name'], job: ['بيعمل إيه دلوقتي', 'what they do now'] },
      sql: `
        CREATE TABLE team (id INTEGER, name TEXT, job TEXT);
        INSERT INTO team VALUES
          (1, '[تيتا قمر|Grandma Amar]', '[مبرمجة على المعاش|Retired programmer]'),
          (2, '[عزت سيرفر|Ezzat Server]', '[صاحب قهوة|Cafe owner]'),
          (3, '[سهير فهرس|Soheir Index]', '[أمينة أرشيف|Archivist]'),
          (4, '[فتحي كابل|Fathy Cable]', '[كهربائي|Electrician]'),
          (5, '[نبيل نسخة|Nabil Copy]', '[صاحب مطبعة|Print shop owner]');`
    },

    complaints: {
      stage: 6,
      about: ['الشكاوي اللي اتقدمت السنة دي', 'Complaints filed this year'],
      columns: { id: ['رقم الشكوى', 'complaint number'], person_id: ['من مين', 'filed by'], about: ['من إيه', 'about'] },
      sql: `
        CREATE TABLE complaints (id INTEGER, person_id INTEGER, about TEXT);
        INSERT INTO complaints VALUES
          (1, 1, 'sun_tower'), (2, 3, 'sun_tower'), (3, 1, 'sun_tower'), (4, 4, 'market'), (5, 5, 'sun_tower'),
          (6, 1, 'sun_tower'), (7, 2, 'metro'), (8, 1, 'sun_tower'), (9, 4, 'metro'), (10, 1, 'sun_tower');`
    },

    night_log: {
      stage: 6,
      about: ['مين كان متسجل في مكان عام ساعة المسح', 'Who was logged in a public place when it happened'],
      columns: { person_id: ['رقم الشخص', 'person number'], place: ['المكان', 'place'] },
      sql: `
        CREATE TABLE night_log (person_id INTEGER, place TEXT);
        INSERT INTO night_log VALUES (3, 'hospital'), (4, 'cinema'), (5, 'port');`
    },

    audit: {
      stage: 9,
      about: ['كل تعديل حصل الليلة دي', 'Every change made that night'],
      columns: { id: ['رقم الحركة', 'action number'], minute: ['بعد الساعة 2 بكام دقيقة', 'minutes after 2 a.m.'], account_id: ['الحساب', 'account'], action: ['الأمر', 'command'], building: ['المبنى', 'building'] },
      sql: `
        CREATE TABLE audit (id INTEGER, minute INTEGER, account_id INTEGER, action TEXT, building TEXT);
        INSERT INTO audit VALUES
          (1,  5,  7,  'UPDATE', 'bakery'),  (2,  9,  9,  'UPDATE', 'cinema'),   (3,  14, 58, 'INSERT', 'mall'),
          (4,  15, 58, 'INSERT', 'hotel'),   (5,  16, 58, 'INSERT', 'school'),   (6,  18, 51, 'INSERT', 'hotel'),
          (7,  19, 51, 'INSERT', 'mall'),    (8,  22, 44, 'UPDATE', 'library'),  (9,  23, 44, 'UPDATE', 'museum'),
          (10, 24, 44, 'UPDATE', 'bank'),    (11, 26, 44, 'UPDATE', 'hospital'), (12, 27, 51, 'UPDATE', 'studio'),
          (13, 29, 51, 'UPDATE', 'market'),  (14, 72, 58, 'DELETE', 'sun_tower'), (15, 80, 15, 'UPDATE', 'factory'),
          (16, 91, 7,  'UPDATE', 'stadium');`
    }
  },

  stages: [

    {
      key: 'EXCEPT',
      title: ['إيه اللي ناقص؟', 'What is missing?'],
      story: ['عندنا جدولين ليهم نفس الشكل: `buildings` المدينة دلوقتي، و `yesterday` زي ما كانت امبارح. اللي موجود في التاني ومش في الأول هو اللي اتمسح.',
              'We have two tables of the same shape: `buildings` is the city now, `yesterday` is how it was a day ago. Whatever is in the second but not the first was deleted.'],
      goal: ['هات الـ `name` اللي موجود في `yesterday` ومش موجود في `buildings`.', 'Show each `name` that is in `yesterday` but not in `buildings`.'],
      lesson: ['`EXCEPT` بتقف بين اتنين SELECT، وبتطرح: نتيجة الأولى ناقص نتيجة التانية.', '`EXCEPT` stands between two SELECTs and subtracts: the first result minus the second.'],
      example: { sql: 'SELECT model FROM old_cars\nEXCEPT\nSELECT model FROM new_cars;', says: ['الموديلات اللي كانت موجودة وبطّلت', 'Models that used to exist and no longer do'] },
      words: ['EXCEPT'],
      uses: ['yesterday', 'buildings'],
      solution: 'SELECT name FROM yesterday\nEXCEPT\nSELECT name FROM buildings;',
      need: ['name'],
      must: 'EXCEPT',
      wrong: [
        [q => q.has('EXCEPT') && q.rows === 0, 'الطرح معكوس: النهارده ناقص امبارح. ابدأ بـ yesterday.', 'The subtraction is backwards: today’s city minus the old one. Start with yesterday.'],
        [q => q.rows === 7, 'كده معاك اللي اتمسح واللي اتغيّر مع بعض. قارن عمود name بس.', 'That mixes what was deleted with what was changed. Compare only the name column.'],
        [q => q.rows === 16 || q.rows === 20, 'ده جدول واحد. حط EXCEPT، وبعدها SELECT من الجدول التاني.', 'That is only one table. Add EXCEPT, then a SELECT from the other table.']
      ],
      hints: [
        { say: ['اكتب SELECT name مرتين، مرة من كل جدول، وبينهم EXCEPT. والترتيب بيفرق.', 'Write SELECT name twice, once per table, with EXCEPT between them. The order matters.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT name FROM ____\nEXCEPT\nSELECT name FROM ____;' }
      ],
      clue: {
        title: ['البرج اتمسح', 'The tower is deleted'],
        text: ['المبنى الوحيد اللي اختفى خالص هو sun_tower. بس فيه مباني تانية اتلعب فيها.', 'The only building that is completely gone is sun_tower. But others were tampered with.'],
        values: ["'sun_tower'"]
      },
      learned: ['EXCEPT أسرع طريقة تقارن بيها نسختين من نفس البيانات: قبل وبعد، أو سيستم وسيستم.',
                'EXCEPT is the fastest way to compare two copies of the same data: before and after, or one system against another.'],
      server: ['نفس الكتابة بالظبط. ومعاها INTERSECT للمشترك بين الاتنين.', 'Exactly the same. It also has INTERSECT, for what both share.'],
      news: ['عرفنا إيه اللي ناقص', 'We know what is missing']
    },

    {
      key: 'UPDATE',
      change: 'SELECT * FROM buildings ORDER BY id',
      show: 'SELECT id, name, floors FROM buildings ORDER BY id',
      title: ['رجّع المكتبة', 'Fix the library'],
      story: ['أول تعديل ليك. المكتبة كانت 12 دور، وبقت دور واحد. بص على المدينة فوق النتيجة: هتتغير أول ما تشغّل.',
              'Your first change. The library had 12 floors and now has one. Watch the city above the result: it changes as soon as you run.'],
      goal: ['خلي الـ `floors` بتاعة `library` تبقى `12`.', 'Set the `floors` of `library` to `12`.'],
      lesson: ['`UPDATE` بتغيّر سطور موجودة: `SET` بتقول العمود وقيمته الجديدة، و `WHERE` بتقول أنهي سطور. ولو نسيت `WHERE`، الجدول كله هيتغير.',
               '`UPDATE` changes rows that exist: `SET` gives the column and its new value, `WHERE` says which rows. Forget `WHERE`, and the whole table changes.'],
      example: { sql: "UPDATE cars\nSET color = 'blue'\nWHERE id = 7;", says: ['ادهن العربية رقم 7 أزرق', 'Paint car number 7 blue'] },
      words: ['UPDATE', 'SET'],
      uses: ['buildings'],
      values: ["'library'", '12'],
      solution: "UPDATE buildings\nSET floors = 12\nWHERE name = 'library';",
      wrong: [
        [q => q.changed === 20, 'نسيت WHERE، فكل مباني المدينة بقت 12 دور! رجّعناها زي ما كانت. جرّب تاني.', 'You forgot WHERE, so every building in the city has 12 floors! We put it back. Try again.'],
        [q => q.changed === 0, 'الأمر اشتغل بس ماغيّرش ولا سطر. راجع الاسم اللي في WHERE.', 'The command ran but changed no rows. Check the name in WHERE.']
      ],
      hints: [
        { say: ['3 سطور: عدّل أنهي جدول، وأنهي عمود يبقى كام، وأنهي مبنى.', '3 lines: which table to update, which column becomes what, and which building.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "UPDATE buildings\nSET ____ = ____\nWHERE name = '____';" }
      ],
      clue: {
        title: ['المكتبة رجعت', 'The library is back'],
        text: ['المكتبة رجعت 12 دور. اللي عمل كده كان بيلخبط المدينة عشان نتلهي عن البرج.', 'The library has its 12 floors again. Whoever did this was scrambling the city to distract us from the tower.'],
        values: []
      },
      learned: ['قبل أي UPDATE أو DELETE في الشغل: شغّل SELECT بنفس الـ WHERE الأول، وشوف هتلمس كام سطر.',
                'Before any UPDATE or DELETE at work, run a SELECT with the same WHERE first, and see how many rows you are about to touch.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['المكتبة رجعت لحجمها', 'The library is back to size']
    },

    {
      key: 'DELETE',
      change: 'SELECT * FROM buildings ORDER BY id',
      show: 'SELECT id, name, x FROM buildings ORDER BY id',
      title: ['المباني المكررة', 'The clones'],
      story: ['فيه مباني ظهرت نسخ منها في أماكن غلط. الأصل هو السطر اللي رقمه أصغر. اللي في المحرر بيجيب أرقام الأصل: شغّلها وبص عليها.',
              'Some buildings have clones standing in the wrong places. The original is the row with the smallest id. The editor finds the originals: run it and have a look.'],
      goal: ['امسح من `buildings` كل نسخة مكررة، وسيب الأصل: أصغر `id` لكل `name`.', 'Delete every clone from `buildings`, and keep the original: the smallest `id` for each `name`.'],
      lesson: ['`DELETE FROM` بتمسح السطور اللي ماشية مع `WHERE`. و `NOT IN` مع subquery معناها: أي سطر مش في القايمة دي.',
               '`DELETE FROM` removes the rows that match `WHERE`. `NOT IN` with a subquery means: any row that is not on this list.'],
      example: { sql: 'DELETE FROM cars\nWHERE id NOT IN (\n  SELECT car_id FROM licenses\n);', says: ['امسح العربيات اللي مالهاش رخصة', 'Delete the cars that have no license'] },
      words: ['DELETE FROM', 'NOT IN', '(', ')', 'MIN(id)'],
      uses: ['buildings'],
      starter: 'SELECT MIN(id)\nFROM buildings\nGROUP BY name',
      solution: 'DELETE FROM buildings\nWHERE id NOT IN (\n  SELECT MIN(id)\n  FROM buildings\n  GROUP BY name\n);',
      must: [/\( SELECT\b|\bWITH\b/, 'المدينة اتظبطت، بس إنت كتبت الأرقام بإيدك. لو النسخ ألف مش هتعرف. خلي subquery تلاقيهم.', 'The city is fixed, but you typed the numbers by hand. With a thousand clones you could not. Let a subquery find them.'],
      wrong: [
        [q => !q.has('DELETE'), 'دي أرقام الأصل، اللي عايزين نسيبها. لفّها في DELETE: امسح أي id مش فيها.', 'Those are the originals, the ones to keep. Wrap it in a DELETE: remove every id that is not in it.'],
        [q => q.changed === 20, 'المدينة كلها اتمسحت! رجّعناها. لازم WHERE تقول أنهي سطور.', 'You deleted the whole city! We put it back. WHERE has to say which rows.'],
        [q => q.changed === 15, 'مسحت الأصل وسبت النسخ. محتاج NOT قبل IN.', 'You deleted the originals and kept the clones. You need NOT before IN.'],
        [q => q.changed > 5, 'مسحت أكتر من اللازم. النسخ 5 بس.', 'You deleted too much. There are only 5 clones.']
      ],
      hints: [
        { say: ['اللي في المحرر يدخل بين قوسين. وقبله: DELETE FROM الجدول، WHERE id NOT IN.', 'What is in the editor goes inside parentheses. Before it: DELETE FROM the table, WHERE id NOT IN.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'DELETE FROM ____\nWHERE id ____ (\n  SELECT MIN(id)\n  FROM buildings\n  GROUP BY name\n);' }
      ],
      clue: {
        title: ['النسخ اختفت', 'The clones are gone'],
        text: ['5 نسخ اتمسحوا، ومكان البرج فضي. دلوقتي الفراغ باين.', '5 clones are deleted, and the tower’s place is empty. Now the gap is plain to see.'],
        values: []
      },
      learned: ['تنضيف المكرر من أكتر الحاجات اللي هتعملها في الشغل، وسؤال ثابت في الإنترفيو.',
                'Cleaning up duplicates is one of the most common jobs with real data, and a standard interview question.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['النسخ اختفت من الشوارع', 'The clones are off the streets']
    },

    {
      key: 'UPDATE + subquery',
      change: 'SELECT * FROM buildings ORDER BY id',
      show: 'SELECT id, name, floors FROM buildings ORDER BY id',
      title: ['صلّح المدينة كلها', 'Fix the whole city'],
      story: ['لسه فيه 5 مباني متقصّرة. ممكن تصلّحهم واحد واحد، بس الأحسن كل مبنى ياخد عدد أدواره من نفس السطر في `yesterday`، بأمر واحد.',
              'Five buildings are still cut short. You could fix them one by one, but it is better for each building to take its floors from the same row in `yesterday`, in one command.'],
      goal: ['خلي `floors` في `buildings` لكل مبنى تساوي `floors` بتاعته في `yesterday`.', 'Make the `floors` of every building in `buildings` equal to its `floors` in `yesterday`.'],
      lesson: ['القيمة بعد `SET` ممكن تبقى subquery بتبص على السطر اللي بيتعدّل دلوقتي: `yesterday.id = buildings.id`. يعني بتشتغل مرة لكل مبنى.',
               'The value after `SET` can be a subquery that looks at the row being updated: `yesterday.id = buildings.id`. So it runs once for each building.'],
      example: { sql: 'UPDATE cars\nSET price = (\n  SELECT price FROM price_list\n  WHERE price_list.id = cars.id\n);', says: ['كل عربية تاخد سعرها من القايمة', 'Each car takes its price from the list'] },
      words: ['UPDATE', 'SET', '(', ')', '.'],
      uses: ['buildings', 'yesterday'],
      solution: 'UPDATE buildings\nSET floors = (\n  SELECT floors FROM yesterday\n  WHERE yesterday.id = buildings.id\n);',
      must: [/\bYESTERDAY\b/, 'الأدوار اتظبطت، بس إنت كتبتها بإيدك. خليها تيجي من yesterday بأمر واحد.', 'The floors are right, but you typed them by hand. Let them come from yesterday in one command.'],
      wrong: [
        [q => q.has('UPDATE') && !/WHERE YESTERDAY \. \w+ = BUILDINGS|WHERE BUILDINGS \. \w+ = YESTERDAY/.test(q.code), 'كل المباني خدت نفس الرقم! الـ subquery لازم تبقى مربوطة بالمبنى: WHERE yesterday.id = buildings.id', 'Every building got the same number! The subquery must be tied to the building: WHERE yesterday.id = buildings.id'],
        [q => q.changed === 0, 'ولا مبنى اتغير. محتاج UPDATE ومعاها SET.', 'No building changed. You need UPDATE with SET.']
      ],
      hints: [
        { say: ['زي UPDATE اللي فاتت، بس بدل الرقم حط SELECT بين قوسين بتجيب أدوار نفس المبنى.', 'Like the last UPDATE, but in place of the number put a SELECT in parentheses that gets the same building’s floors.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'UPDATE buildings\nSET floors = (\n  SELECT floors FROM ____\n  WHERE yesterday.id = ____\n);' }
      ],
      clue: {
        title: ['المدينة رجعت', 'The city is back'],
        text: ['كل المباني رجعت لطولها. مابقاش ناقص غير البرج، واللي مسحه.', 'Every building has its height back. Only the tower is missing now, and whoever deleted it.'],
        values: []
      },
      learned: ['دي اسمها correlated subquery: مربوطة بالسطر اللي بره. قوية، بس على جداول كبيرة ممكن تبقى بطيئة.',
                'This is a correlated subquery: it is tied to the row outside it. Powerful, but it can be slow on big tables.'],
      server: ['شغالة بنفس الكتابة. وفيه طريقة أشهر هناك: UPDATE مع FROM و JOIN.', 'It works the same way. There is also a more popular form there: UPDATE with FROM and JOIN.'],
      news: ['كل المباني رجعت لطولها', 'Every building has its height back']
    },

    {
      key: 'WITH RECURSIVE',
      title: ['سلسلة الحسابات الوهمية', 'The chain of fake accounts'],
      story: ['اللي مسح البرج هو الحساب 58. بس ده حساب وهمي، عمله حساب وهمي تاني، وده عمله تالت. لازم نمشي ورا `created_by` لحد الأول خالص.',
              'The tower was deleted by account 58. But that is a fake account, made by another fake, which was made by a third. We have to follow `created_by` all the way to the first one.'],
      goal: ['ابدأ من الحساب `58`، وهات كل سلسلة اللي عملوه لحد الآخر: `id` و `username` و `created_by`.', 'Start from account `58` and show the whole chain of creators to the end: `id`, `username` and `created_by`.'],
      lesson: ['`WITH RECURSIVE` بتنادي على نفسها: أول SELECT نقطة البداية، وبعد `UNION ALL` خطوة بتجيب اللي بعده من اللي فات. وبتقف لوحدها لما مايبقاش فيه جديد.',
               '`WITH RECURSIVE` calls itself: the first SELECT is the starting point, and after `UNION ALL` comes a step that finds the next row from the last one. It stops by itself when nothing new comes.'],
      example: { sql: 'WITH RECURSIVE family AS (\n  SELECT id, parent_id\n  FROM people\n  WHERE id = 9\n  UNION ALL\n  SELECT people.id, people.parent_id\n  FROM people\n  JOIN family ON people.id = family.parent_id\n)\nSELECT * FROM family;', says: ['الشخص 9، وأبوه، وجده، لحد الآخر', 'Person 9, then the parent, then the grandparent, to the end'] },
      words: ['WITH RECURSIVE', 'UNION ALL', 'JOIN', 'ON', '(', ')', '.'],
      uses: ['accounts'],
      values: ['chain', '58'],
      starter: 'WITH RECURSIVE chain AS (\n  SELECT id, username, created_by\n  FROM accounts\n  WHERE id = 58\n  UNION ALL\n  ____\n)\nSELECT * FROM chain;',
      solution: 'WITH RECURSIVE chain AS (\n  SELECT id, username, created_by\n  FROM accounts\n  WHERE id = 58\n  UNION ALL\n  SELECT accounts.id, accounts.username, accounts.created_by\n  FROM accounts\n  JOIN chain ON accounts.id = chain.created_by\n)\nSELECT * FROM chain;',
      need: ['id', 'created_by'],
      must: 'UNION',
      wrong: [
        [q => q.more || q.rows > 19, 'السلسلة لفّت حوالين نفسها. كل خطوة لازم تروح للحساب اللي عمل اللي قبله: accounts.id = chain.created_by', 'The chain went round in circles. Each step must go to the creator of the last one: accounts.id = chain.created_by'],
        [q => q.rows === 1, 'السلسلة وقفت عند أول حساب. دوّر على الحساب اللي رقمه يساوي created_by: ON accounts.id = chain.created_by', 'The chain stopped at the first account. Look for the account with a number equal to created_by: ON accounts.id = chain.created_by'],
        [q => q.rows === 2, 'دي خطوة واحدة بس. الخطوة لازم تتربط بـ chain نفسها مش بالرقم 58.', 'That is a single step. The step has to join to chain itself, not to the number 58.']
      ],
      hints: [
        { say: ['مكان الفراغ: SELECT نفس الأعمدة من accounts، ومعاها JOIN مع chain.', 'In the blank: SELECT the same columns from accounts, with a JOIN to chain.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'WITH RECURSIVE chain AS (\n  SELECT id, username, created_by\n  FROM accounts\n  WHERE id = 58\n  UNION ALL\n  SELECT accounts.id, accounts.username, accounts.created_by\n  FROM accounts\n  JOIN chain ON accounts.id = ____\n)\nSELECT * FROM ____;' }
      ],
      pick: {
        ask: ['كل الحسابات دي طالعة من حساب حقيقي واحد. دوس عليه.', 'All of these come from one real account. Tap it.'],
        column: 'id',
        answer: 12,
        wrong: [['*', 'الحساب ده عمله حساب تاني. كمّل لحد اللي created_by بتاعته NULL.', 'Another account created that one. Keep going until created_by is NULL.']]
      },
      clue: {
        title: ['أصل السلسلة', 'The root of the chain'],
        text: ['كل الحسابات الوهمية طالعة من الحساب 12: db_team. حساب قديم لفريق قاعدة البيانات، ومحدش قفله.', 'Every fake account leads back to account 12: db_team. An old account of the database team that nobody ever closed.'],
        values: ['12']
      },
      learned: ['أي حاجة جواها نفسها محتاجة recursion: مدير ومدير المدير، قسم وقسم فرعي، رد على رد.',
                'Anything that contains itself needs recursion: a manager’s manager, a category inside a category, a reply to a reply.'],
      server: ['من غير كلمة RECURSIVE: بتكتب WITH chain AS بس، والباقي زي ما هو.', 'Without the word RECURSIVE: you write just WITH chain AS, and the rest stays the same.'],
      news: ['وصلنا لأصل السلسلة', 'We reached the root of the chain']
    },

    {
      key: 'EXISTS',
      title: ['مين من الفريق؟', 'Which one of them?'],
      story: ['الحساب 12 كان مع 5 أشخاص في `team`. اللي عملها لازم يكون اشتكى من البرج في `complaints`، ومش متسجل في أي مكان تاني ساعتها في `night_log`. نص السؤال مكتوب.',
              'Account 12 was shared by 5 people in `team`. The one who did it must have filed a complaint about the tower in `complaints`, and not be logged anywhere else in `night_log`. Half the question is written.'],
      goal: ['هات `name` و `job` للي اشتكى من `sun_tower`، ومالوش ولا سطر في `night_log`.', 'Show the `name` and `job` of whoever complained about `sun_tower` and has no row in `night_log`.'],
      lesson: ['`EXISTS` بتسأل سؤال آه أو لأ: فيه ولو سطر واحد؟ وعكسها `NOT EXISTS`: مفيش ولا سطر. والـ subquery بتبقى مربوطة بالشخص اللي بره.',
               '`EXISTS` asks a yes or no question: is there at least one row? `NOT EXISTS` is the opposite: there is none. The subquery is tied to the person outside it.'],
      example: { sql: 'SELECT name\nFROM owners\nWHERE NOT EXISTS (\n  SELECT 1 FROM fines\n  WHERE fines.owner_id = owners.owner_id\n);', says: ['مين عمره ما خد مخالفة؟', 'Who has never had a fine?'] },
      words: ['AND NOT EXISTS', 'EXISTS', '(', ')', 'SELECT 1', '.'],
      uses: ['team', 'complaints', 'night_log'],
      values: ["'sun_tower'"],
      starter: "SELECT name, job\nFROM team\nWHERE EXISTS (\n  SELECT 1 FROM complaints\n  WHERE complaints.person_id = team.id\n  AND about = 'sun_tower'\n)",
      solution: "SELECT name, job\nFROM team\nWHERE EXISTS (\n  SELECT 1 FROM complaints\n  WHERE complaints.person_id = team.id\n  AND about = 'sun_tower'\n)\nAND NOT EXISTS (\n  SELECT 1 FROM night_log\n  WHERE night_log.person_id = team.id\n);",
      need: ['name', 'job'],
      must: 'EXISTS',
      wrong: [
        [q => q.rows === 3, 'دول اللي اشتكوا من البرج. فاضل تشيل اللي كان متسجل في مكان تاني: AND NOT EXISTS.', 'Those are the ones who complained. Now remove anyone logged somewhere else: AND NOT EXISTS.'],
        [q => q.rows === 2, 'واحد من الشرطين بس شغال. محتاج الاتنين مع بعض: اشتكى، ومش في night_log.', 'Only one of the conditions is working, or NOT is missing. You need both: complained, and not in night_log.'],
        [q => q.rows === 0, 'محدش طلع. اتأكد إن الـ subquery التانية مربوطة بالشخص: night_log.person_id = team.id', 'Nobody came out. Make sure the second subquery is tied to the person: night_log.person_id = team.id']
      ],
      hints: [
        { say: ['كرّر نفس شكل EXISTS، بس قبلها AND NOT، وعلى جدول night_log.', 'Repeat the same EXISTS shape, with AND NOT before it, on the night_log table.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "SELECT name, job\nFROM team\nWHERE EXISTS (\n  SELECT 1 FROM complaints\n  WHERE complaints.person_id = team.id\n  AND about = 'sun_tower'\n)\nAND NOT EXISTS (\n  SELECT 1 FROM ____\n  WHERE night_log.person_id = ____\n);" }
      ],
      clue: {
        cheer: ['لقيناها!', 'Found her!'],
        title: ['اللي مسحت البرج', 'Who deleted the tower'],
        text: ['تيتا قمر، 84 سنة. هي اللي كتبت قاعدة بيانات المدينة من 50 سنة. اشتكت من البرج 5 مرات ومحدش رد: كان مغطي على القمر من شباكها.', 'Grandma Amar, 84. She wrote the city’s database 50 years ago. She complained about the tower 5 times and nobody answered: it blocked the moon from her window.'],
        values: []
      },
      learned: ['EXISTS بتقف أول ما تلاقي سطر، فغالبًا أسرع من إنك تعدّ. وآمنة مع NULL، عكس NOT IN.',
                'EXISTS stops at the first row it finds, so it is often faster than counting. And it is safe with NULL, unlike NOT IN.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['عرفنا مين، وليه', 'We know who, and why']
    },

    {
      key: 'CREATE VIEW',
      change: 'SELECT * FROM alarm ORDER BY id',
      also: "UPDATE buildings SET floors = 1 WHERE name = 'bank'",
      show: 'SELECT * FROM alarm',
      title: ['جهاز إنذار', 'An alarm'],
      story: ['قبل ما نرجّع البرج، تيتا قمر نفسها اقترحت إنذار: query محفوظة باسم، تسألها في أي وقت فتقولك لو مبنى اتمسح أو اتغيّر.',
              'Before the tower returns, Grandma Amar herself suggested an alarm: a saved query with a name that you can ask at any time, and it tells you if a building was deleted or changed.'],
      goal: ['اعمل View اسمها `alarm` بتجيب أي سطر كامل موجود في `yesterday` ومش موجود زيه بالظبط في `buildings`.', 'Create a view named `alarm` that returns every full row in `yesterday` with no identical row in `buildings`.'],
      lesson: ['`CREATE VIEW` بتحفظ query باسم، وبعدها تسألها زي أي جدول. وهي مابتخزنش بيانات: كل مرة بتحسب من الأول.',
               '`CREATE VIEW` saves a query under a name, and then you can ask it like any table. It stores no data: it works everything out fresh each time.'],
      example: { sql: "CREATE VIEW red_cars AS\nSELECT *\nFROM cars\nWHERE color = 'red';", says: ['جدول وهمي فيه العربيات الحمرا دايمًا', 'A virtual table that always holds the red cars'] },
      words: ['CREATE VIEW', 'AS', 'EXCEPT'],
      uses: ['yesterday', 'buildings'],
      values: ['alarm'],
      solution: 'CREATE VIEW alarm AS\nSELECT * FROM yesterday\nEXCEPT\nSELECT * FROM buildings;',
      must: [/CREATE (TEMP |TEMPORARY )?VIEW/, 'عايزينها View عشان تفضل شغالة لوحدها. ابدأ بـ CREATE VIEW alarm AS.', 'It has to be a view, so it keeps working on its own. Start with CREATE VIEW alarm AS.'],
      wrong: [
        [q => !q.has('CREATE VIEW'), 'الـ query محتاجة تتحفظ باسم. ابدأ بـ CREATE VIEW alarm AS، وبعدها الـ SELECT.', 'The query needs to be saved under a name. Start with CREATE VIEW alarm AS, then the SELECT.'],
        [q => !/CREATE VIEW ALARM\b/.test(q.code), 'الـ View لازم يبقى اسمها alarm بالظبط.', 'The view must be named exactly alarm.'],
        [q => q.has('EXCEPT') && !/FROM YESTERDAY.*EXCEPT/.test(q.code), 'الطرح معكوس. ابدأ بـ yesterday، واطرح منها buildings.', 'The subtraction is backwards. Start with yesterday and take away buildings.'],
        [q => q.afterRows === 1 || q.probeFailed, 'الإنذار لقى البرج، بس لما جرّبنا نلعب في أدوار البنك مانبّهش. قارن كل الأعمدة: SELECT *.', 'The alarm found the tower, but when we changed the bank’s floors it stayed quiet. Compare every column: SELECT *.']
      ],
      hints: [
        { say: ['زي أول مرحلة بـ EXCEPT، بس بكل الأعمدة، وقبلها CREATE VIEW alarm AS.', 'Like the first stage with EXCEPT, but with every column, and CREATE VIEW alarm AS before it.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'CREATE VIEW alarm ____\nSELECT * FROM yesterday\n____\nSELECT * FROM buildings;' }
      ],
      clue: {
        title: ['الإنذار شغال', 'The alarm works'],
        text: ['جرّبنا نغيّر البنك من وراك، والإنذار مسكها. ودلوقتي بينبّه على حاجة واحدة بس: البرج الناقص.', 'We changed the bank behind your back, and the alarm caught it. Now it points at one thing only: the missing tower.'],
        values: []
      },
      learned: ['الـ View بتخبّي query صعبة ورا اسم سهل. وأغلب الداشبوردات بتقرا من Views مش من الجداول نفسها.',
                'A view hides a hard query behind an easy name. Most dashboards read from views, not from the tables themselves.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['الإنذار اشتغل', 'The alarm is on']
    },

    {
      key: 'BEGIN / COMMIT',
      change: 'SELECT * FROM buildings ORDER BY id',
      show: "SELECT id, name, x, floors FROM buildings WHERE district = 'zamalek'",
      title: ['رجّع البرج', 'Bring back the tower'],
      story: ['الاتفاق مع تيتا قمر: البرج يرجع من `yesterday`، وفي نفس اللحظة يتحرك لـ `x = 690`، عشان شباكها يشوف القمر. لو واحدة حصلت من غير التانية، المدينة هتتلخبط. فالاتنين لازم يبقوا خطوة واحدة.',
              'The deal with Grandma Amar: the tower comes back from `yesterday`, and in the same moment it moves to `x = 690`, so her window can see the moon. If one happens without the other, the city is a mess. So both must be a single step.'],
      goal: ['جوه معاملة واحدة: ضيف سطر `sun_tower` من `yesterday` لـ `buildings`، وخلي الـ `x` بتاعته `690`.', 'In one transaction: add the `sun_tower` row from `yesterday` to `buildings`, and set its `x` to `690`.'],
      lesson: ['`BEGIN` بتفتح معاملة، و `COMMIT` بتثبّت كل اللي جواها مرة واحدة. ولو حاجة غلطت، `ROLLBACK` بترجّع كله. و `INSERT INTO` ممكن تاخد سطورها من `SELECT`. وكل أمر آخره `;`.',
               '`BEGIN` opens a transaction, and `COMMIT` makes everything in it permanent at once. If something goes wrong, `ROLLBACK` undoes it all. `INSERT INTO` can take its rows from a `SELECT`. And every command ends with `;`.'],
      example: { sql: 'BEGIN;\nINSERT INTO cars\nSELECT * FROM old_cars WHERE id = 7;\nUPDATE owners SET cars = cars + 1\nWHERE id = 3;\nCOMMIT;', says: ['ضيف العربية وزوّد عدد عربيات صاحبها، أو ولا واحدة', 'Add the car and raise its owner’s count, or do neither'] },
      words: ['BEGIN;', 'COMMIT;', 'INSERT INTO', 'UPDATE', 'SET', ';'],
      uses: ['buildings', 'yesterday'],
      values: ["'sun_tower'", '690'],
      solution: "BEGIN;\nINSERT INTO buildings\nSELECT * FROM yesterday\nWHERE name = 'sun_tower';\nUPDATE buildings\nSET x = 690\nWHERE name = 'sun_tower';\nCOMMIT;",
      must: [/\bBEGIN\b.*\bCOMMIT\b/, 'البرج رجع، بس من غير معاملة. لو النور قطع بين الأمرين، هيقف في نص الشارع. لفّهم في BEGIN و COMMIT.', 'The tower is back, but without a transaction. If the power had failed between the two commands, it would stand in the middle of the street. Wrap them in BEGIN and COMMIT.'],
      wrong: [
        [q => q.open, 'فتحت معاملة وماثبتهاش، فكل اللي عملته راح. لازم COMMIT; في الآخر.', 'You opened a transaction and never committed it, so all of it was lost. It needs COMMIT; at the end.'],
        [q => q.has('ROLLBACK'), 'ROLLBACK رجّعت كل حاجة. المرة دي عايزين نثبّت: COMMIT.', 'ROLLBACK undid everything. This time we want to keep it: COMMIT.'],
        [q => q.has('UPDATE') && !/UPDATE.*WHERE/.test(q.code), 'UPDATE من غير WHERE حرّكت المدينة كلها! رجّعناها. حدد sun_tower.', 'An UPDATE without WHERE moved the whole city! We put it back. Name sun_tower.'],
        [q => q.has('INSERT') && !q.has('UPDATE'), 'البرج رجع مكانه القديم وغطى على القمر تاني. زوّد UPDATE تحرّكه لـ x = 690.', 'The tower is back in its old place, blocking the moon again. Add an UPDATE to move it to x = 690.'],
        [q => q.has('UPDATE') && !q.has('INSERT'), 'مفيش برج عشان تحرّكه. الأول رجّعه بـ INSERT INTO، وبعدين حرّكه.', 'There is no tower to move. First bring it back with INSERT INTO, then move it.'],
        [q => /INSERT INTO BUILDINGS SELECT \* FROM YESTERDAY ;/.test(q.code), 'كده كل المباني اتضافت مرتين. زوّد WHERE عشان ييجي البرج بس.', 'That added every building a second time. Add WHERE so that only the tower comes.']
      ],
      hints: [
        { say: ['4 أوامر بالترتيب: BEGIN، وبعدها INSERT INTO من SELECT، وبعدها UPDATE، وبعدها COMMIT. وكل واحد آخره ;', '4 commands in order: BEGIN, then INSERT INTO from a SELECT, then UPDATE, then COMMIT. Each one ends with ;'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "BEGIN;\nINSERT INTO ____\nSELECT * FROM ____\nWHERE name = 'sun_tower';\nUPDATE buildings\nSET x = ____\nWHERE name = 'sun_tower';\n____;" }
      ],
      clue: {
        cheer: ['البرج رجع! القضية اتحلت.', 'The tower is back! Case closed.'],
        title: ['الاتفاق', 'The deal'],
        text: ['البرج رجع، بس على بعد كام متر من مكانه. والقمر بقى ليه مكان.', 'The tower is back, a few meters from where it stood. And the moon has room again.'],
        values: []
      },
      learned: ['أي تحويل فلوس في أي بنك شغال كده: اسحب من هنا وحط هناك، في معاملة واحدة، يا الاتنين يا ولا واحدة.',
                'Every bank transfer in the world works like this: take from here, put there, in one transaction. Both, or neither.'],
      server: ['BEGIN TRANSACTION بدل BEGIN، والباقي زي ما هو.', 'BEGIN TRANSACTION instead of BEGIN, and the rest is the same.'],
      next: ['افتح شباك تيتا قمر', 'Open Grandma Amar’s window']
    }
  ],

  drills: [
    { goal: ['كل `person_id` موجود في `complaints` أو في `night_log`، من غير تكرار.', 'Every `person_id` that appears in `complaints` or in `night_log`, without repeats.'],
      uses: ['complaints', 'night_log'], words: ['UNION'], solution: 'SELECT person_id FROM complaints\nUNION\nSELECT person_id FROM night_log;', need: ['person_id'],
      hint: ['UNION بتجمع نتيجتين وبتشيل المكرر. و UNION ALL بتسيبه.', 'UNION joins two results and drops repeats. UNION ALL keeps them.'] },
    { goal: ['اعرض الأرقام من 1 لـ 10 في عمود اسمه `n`، من غير أي جدول.', 'Show the numbers from 1 to 10 in a column named `n`, without using any table.'],
      uses: [], values: ['numbers', 'n', '1', '10'], words: ['WITH RECURSIVE', 'AS', '(', ')', 'UNION ALL', '+', '<'], solution: 'WITH RECURSIVE numbers AS (\n  SELECT 1 AS n\n  UNION ALL\n  SELECT n + 1 FROM numbers\n  WHERE n < 10\n)\nSELECT n FROM numbers;', need: ['n'],
      hint: ['البداية SELECT 1 AS n، والخطوة n + 1 من نفس الاسم، طول ما n أقل من 10.', 'Start with SELECT 1 AS n. The step is n + 1 from the same name, while n is below 10.'] },
    { goal: ['سؤال إنترفيو: لكل `account_id` في `audit`، كام INSERT وكام UPDATE وكام DELETE، كل نوع في عمود لوحده.', 'Interview question: for each `account_id` in `audit`, how many INSERT, UPDATE and DELETE actions, each in its own column.'],
      uses: ['audit'], values: ["'INSERT'", "'UPDATE'", "'DELETE'", '1', '0', 'inserts', 'updates', 'deletes'], words: ['SUM(', ')', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'AS'], solution: "SELECT account_id,\n  SUM(CASE WHEN action = 'INSERT' THEN 1 ELSE 0 END) AS inserts,\n  SUM(CASE WHEN action = 'UPDATE' THEN 1 ELSE 0 END) AS updates,\n  SUM(CASE WHEN action = 'DELETE' THEN 1 ELSE 0 END) AS deletes\nFROM audit\nGROUP BY account_id;", need: ['account_id', 'inserts', 'updates', 'deletes'],
      hint: ['CASE بتطلع 1 أو 0، و SUM بتجمعهم. اعملها 3 مرات. وخلي ELSE 0 عشان مايطلعش NULL.', 'CASE gives 1 or 0, and SUM adds them up. Do it 3 times. Keep ELSE 0 so you never get NULL.'] },
    { goal: ['أكبر فترة هدوء: أكبر فرق بالدقايق بين حركتين ورا بعض في `audit`. رقم واحد.', 'The longest quiet spell: the biggest gap in minutes between two actions in a row in `audit`. One number.'],
      uses: ['audit'], values: ['gaps', 'gap'], words: ['WITH', 'AS', '(', ')', 'LAG(minute)', 'OVER', '-', 'MAX(gap)'], solution: 'WITH gaps AS (\n  SELECT minute - LAG(minute) OVER (ORDER BY minute) AS gap\n  FROM audit\n)\nSELECT MAX(gap)\nFROM gaps;', need: ['MAX(gap)'],
      hint: ['احسب الفرق بـ LAG جوه WITH، وبعدها MAX بره.', 'Work out the gap with LAG inside WITH, then take MAX outside.'] },
    { goal: ['كل الحسابات اللي طالعة من الحساب `12`، مباشر أو عن طريق غيره. هات `id` بس، ومن غير 12 نفسه.', 'Every account that comes from account `12`, directly or through others. Show only `id`, without 12 itself.'],
      uses: ['accounts'], values: ['tree', '12'], words: ['WITH RECURSIVE', 'AS', '(', ')', 'UNION ALL', '.'], solution: 'WITH RECURSIVE tree AS (\n  SELECT id FROM accounts\n  WHERE created_by = 12\n  UNION ALL\n  SELECT accounts.id FROM accounts\n  JOIN tree ON accounts.created_by = tree.id\n)\nSELECT id FROM tree;', need: ['id'],
      hint: ['المرة دي نازلين لتحت: ابدأ باللي created_by بتاعتهم 12، وكل خطوة هات اللي هما عملوهم.', 'This time you go down: start with those created by 12, and each step finds the ones they created.'] },
    { goal: ['المباني في `yesterday` اللي أدوارها أعلى من متوسط الحي بتاعها. هات `name` و `district` و `floors`.', 'The buildings in `yesterday` with more floors than the average of their own district. Show `name`, `district` and `floors`.'],
      uses: ['yesterday'], values: ['b'], words: ['>', '(', ')', 'AVG(b.floors)', 'AVG(floors)', 'OVER', 'PARTITION BY', '.', 'AS'], solution: 'SELECT name, district, floors\nFROM yesterday\nWHERE floors > (\n  SELECT AVG(b.floors)\n  FROM yesterday AS b\n  WHERE b.district = yesterday.district\n);', need: ['name', 'district', 'floors'],
      hint: ['الـ subquery بتحسب متوسط نفس الحي، فمحتاج تسمّي الجدول اسم تاني جواها: yesterday AS b.', 'The subquery averages the same district, so give the table a second name inside it: yesterday AS b.'] },
    { goal: ['أعلى مبنى في كل حي في `yesterday`. ولو اتنين متساويين، هات الاتنين. `district` و `name` و `floors`.', 'The tallest building in each district in `yesterday`. If two are tied, show both. `district`, `name` and `floors`.'],
      uses: ['yesterday'], values: ['ranked', 'place', '1'], words: ['WITH', 'AS', '(', ')', 'RANK()', 'OVER', 'PARTITION BY', 'DESC'], solution: 'WITH ranked AS (\n  SELECT district, name, floors,\n    RANK() OVER (\n      PARTITION BY district\n      ORDER BY floors DESC\n    ) AS place\n  FROM yesterday\n)\nSELECT district, name, floors\nFROM ranked\nWHERE place = 1;', need: ['district', 'name', 'floors'],
      hint: ['ROW_NUMBER هتختار واحد من المتعادلين. RANK بتدّي الاتنين رقم 1.', 'ROW_NUMBER would pick one of the tied pair. RANK gives both of them number 1.'] },
    { goal: ['سؤال إنترفيو تقيل: مين من الحسابات عمل 3 حركات أو أكتر في خلال 5 دقايق ورا بعض؟ هات `account_id` مرة واحدة.', 'A heavy interview question: which accounts made 3 or more actions within 5 minutes? Show each `account_id` once.'],
      uses: ['audit'], values: ['steps', 'two_before', '5'], words: ['DISTINCT', 'WITH', 'AS', '(', ')', 'LAG(minute, 2)', 'OVER', 'PARTITION BY', '-', '<='], solution: 'WITH steps AS (\n  SELECT account_id, minute,\n    LAG(minute, 2) OVER (\n      PARTITION BY account_id\n      ORDER BY minute\n    ) AS two_before\n  FROM audit\n)\nSELECT DISTINCT account_id\nFROM steps\nWHERE minute - two_before <= 5;', need: ['account_id'],
      hint: ['LAG(minute, 2) بتبص سطرين لورا. لو الفرق 5 أو أقل، يبقى فيه 3 حركات في الفترة دي.', 'LAG(minute, 2) looks two rows back. If the difference is 5 or less, there are 3 actions in that window.'] }
  ],

  ending: {
    title: ['القمر بان', 'The moon is out'],
    lines: [
      ['تيتا قمر كتبت قاعدة بيانات المدينة من 50 سنة، وكانت كل ليلة بتتفرج على القمر من شباكها، لحد ما بنوا البرج قدامها. اشتكت 5 مرات، ومحدش رد.',
       'Grandma Amar wrote the city’s database 50 years ago, and every night she watched the moon from her window, until they built the tower in front of it. She complained 5 times. Nobody answered.'],
      ['البرج رجع مزاح كام متر، والقمر رجع لشباكها. والمدينة قفلت الحساب القديم، وعيّنتها مستشارة أمن.',
       'The tower is back, a few meters to the side, and the moon is back in her window. The city closed the old account, and hired her as its security advisor.']
    ]
  }
});
