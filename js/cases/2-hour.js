/* القضية 2 (متوسط): مين سرق الساعة 5؟
   الفكرة: المدينة نطّت من 4:59 لـ 6:00، فمفيش ولا جدول فيه الساعة 5 */

CASES.push({
  id: 'hour',
  level: ['متوسط', 'Medium'],
  title: ['مين سرق الساعة 5؟', 'Who stole 5 o’clock?'],
  intro: [
    ['النهارده العصر، كل ساعات القاهرة نطّت من 4:59 لـ 6:00. ستين دقيقة اختفوا، ومعاهم غروب الشمس. محدش فاكر كان بيعمل إيه الساعة 5.',
     'This afternoon every clock in Cairo jumped from 4:59 to 6:00. Sixty minutes are gone, and the sunset went with them. Nobody remembers what they were doing at 5.'],
    ['الأسئلة السهلة مش هتكفي. محتاج تقارن، وتصنّف، وتدوّر على اللي ناقص.',
     'Easy questions will not be enough. You will have to compare, sort into kinds, and look for what is missing.']
  ],
  teaches: ['DISTINCT', 'BETWEEN', 'CASE', 'LIKE', 'HAVING', 'subquery', 'LEFT JOIN'],

  tables: {

    clock_log: {
      stage: 1,
      about: ['كل ساعة عدّت على ساعات المدينة', 'Every hour that passed on the city clocks'],
      columns: { id: ['رقم التسجيل', 'entry number'], place: ['مكان الساعة', 'where the clock is'], hour: ['الساعة', 'hour'] },
      sql: `
        CREATE TABLE clock_log (id INTEGER, place TEXT, hour INTEGER);
        INSERT INTO clock_log VALUES
          (1,  'metro', 1), (2,  'library', 1), (3,  'port', 1), (4,  'market', 1), (5,  'clock_tower', 1),
          (6,  'metro', 2), (7,  'library', 2), (8,  'port', 2), (9,  'market', 2), (10, 'clock_tower', 2),
          (11, 'metro', 3), (12, 'library', 3), (13, 'port', 3), (14, 'market', 3), (15, 'clock_tower', 3),
          (16, 'metro', 4), (17, 'library', 4), (18, 'port', 4), (19, 'market', 4), (20, 'clock_tower', 4),
          (21, 'metro', 6), (22, 'library', 6), (23, 'port', 6), (24, 'market', 6), (25, 'clock_tower', 6),
          (26, 'metro', 7), (27, 'library', 7), (28, 'port', 7), (29, 'market', 7), (30, 'clock_tower', 7),
          (31, 'metro', 8), (32, 'library', 8), (33, 'port', 8), (34, 'market', 8), (35, 'clock_tower', 8);`
    },

    visits: {
      stage: 2,
      about: ['مين دخل فين، والساعة كام', 'Who went where, and at what hour'],
      columns: { id: ['رقم الزيارة', 'visit number'], person_id: ['رقم الشخص', 'person number'], place: ['المكان', 'place'], hour: ['الساعة', 'hour'] },
      sql: `
        CREATE TABLE visits (id INTEGER, person_id INTEGER, place TEXT, hour INTEGER);
        INSERT INTO visits VALUES
          (1,  201, 'clock_tower', 1), (2,  202, 'library',  1), (3,  204, 'metro',    1), (4,  207, 'market',   1),
          (5,  209, 'market',      1), (6,  210, 'port',     1), (7,  202, 'market',   2), (8,  203, 'metro',    2),
          (9,  205, 'library',     2), (10, 206, 'market',   2), (11, 208, 'library',  2), (12, 210, 'market',   2),
          (13, 211, 'port',        2), (14, 201, 'market',   3), (15, 202, 'library',  3), (16, 204, 'metro',    3),
          (17, 206, 'dorm',        3), (18, 209, 'hospital', 3), (19, 210, 'clock_tower', 3), (20, 211, 'clock_tower', 3),
          (21, 212, 'port',        3), (22, 201, 'clock_tower', 4), (23, 202, 'clock_tower', 4), (24, 205, 'library', 4),
          (25, 207, 'market',      4), (26, 208, 'dorm',     4), (27, 212, 'clock_tower', 4), (28, 201, 'clock_tower', 6),
          (29, 202, 'clock_tower', 6), (30, 204, 'clock_tower', 6), (31, 205, 'library', 6), (32, 206, 'library', 6),
          (33, 209, 'hospital',    6), (34, 210, 'market',   6), (35, 211, 'metro',    6), (36, 212, 'port',     6),
          (37, 202, 'dorm',        7), (38, 203, 'clock_tower', 7), (39, 204, 'metro', 7), (40, 207, 'port',    7),
          (41, 208, 'library',     7);`
    },

    sales: {
      stage: 4,
      about: ['مبيعات دكان الوقت الأسبوع ده', 'This week’s sales at the Time Shop'],
      columns: { id: ['رقم العملية', 'sale number'], person_id: ['المشتري', 'buyer'], item: ['الصنف', 'item'], minutes: ['بيشيل كام دقيقة', 'minutes it can hold'], price: ['السعر', 'price'] },
      sql: `
        CREATE TABLE sales (id INTEGER, person_id INTEGER, item TEXT, minutes INTEGER, price INTEGER);
        INSERT INTO sales VALUES
          (1,  209, 'jar_30',  30, 45), (2,  207, 'thread',  0, 6),  (3,  202, 'paper',   0, 12), (4,  202, 'jar_15', 15, 25),
          (5,  210, 'jar_15',  15, 25), (6,  210, 'jar_15', 15, 25), (7,  206, 'battery', 0, 20), (8,  206, 'jar_15', 15, 25),
          (9,  210, 'jar_15',  15, 25), (10, 204, 'jar_5',   5, 10), (11, 212, 'ruler',   0, 11), (12, 202, 'jar_30', 30, 45),
          (13, 209, 'jar_30',  30, 45), (14, 205, 'ink',     0, 18), (15, 210, 'jar_15', 15, 25), (16, 204, 'jar_5',   5, 10),
          (17, 206, 'jar_15',  15, 25), (18, 208, 'jar_30', 30, 45), (19, 202, 'glue',    0, 5),  (20, 210, 'jar_15', 15, 25),
          (21, 203, 'lamp',     0, 60), (22, 209, 'jar_15', 15, 25), (23, 204, 'jar_5',   5, 10), (24, 202, 'jar_15', 15, 25),
          (25, 210, 'jar_15',  15, 25), (26, 207, 'tape',    0, 7);`
    },

    buildings: {
      stage: 6,
      about: ['يوم كل مبنى كان طوله كام دقيقة', 'How many minutes each building’s day lasted'],
      columns: { id: ['رقم المبنى', 'building number'], place: ['المبنى', 'building'], minutes: ['طول اليوم بالدقايق', 'length of the day in minutes'] },
      sql: `
        CREATE TABLE buildings (id INTEGER, place TEXT, minutes INTEGER);
        INSERT INTO buildings VALUES
          (1, 'metro', 1379), (2, 'library', 1381), (3, 'port', 1378), (4, 'market', 1380), (5, 'clock_tower', 1377),
          (6, 'dorm', 1440), (7, 'hospital', 1382), (8, 'school', 1380), (9, 'cinema', 1376), (10, 'studio', 1381);`
    },

    tasks: {
      stage: 7,
      about: ['الشغل المطلوب تسليمه النهارده', 'Work that was due today'],
      columns: { id: ['رقم المهمة', 'task number'], person_id: ['مطلوبة من مين', 'who owes it'], title: ['المهمة', 'task'], due: ['معاد التسليم', 'deadline hour'] },
      sql: `
        CREATE TABLE tasks (id INTEGER, person_id INTEGER, title TEXT, due INTEGER);
        INSERT INTO tasks VALUES
          (1, 205, '[تصحيح الامتحان|Grade the exam]', 3),
          (2, 212, '[رسومات الكوبري|Bridge drawings]', 4),
          (3, 202, '[مشروع التخرج|Graduation project]', 5),
          (4, 206, '[تحديث البرنامج|Software update]', 5),
          (5, 207, '[فستان الفرح|Wedding dress]', 7),
          (6, 208, '[مقال بكرة|Tomorrow's article]', 8),
          (7, 204, '[جدول المترو|Metro timetable]', 2),
          (8, 203, '[نص النشرة|News script]', 5);`
    },

    submissions: {
      stage: 7,
      about: ['اللي اتسلم فعلًا', 'What was actually handed in'],
      columns: { id: ['رقم التسليم', 'submission number'], task_id: ['رقم المهمة', 'task number'], hour: ['اتسلمت الساعة كام', 'hour it was handed in'] },
      sql: `
        CREATE TABLE submissions (id INTEGER, task_id INTEGER, hour INTEGER);
        INSERT INTO submissions VALUES (1, 7, 2), (2, 1, 3), (3, 4, 4), (4, 2, 4), (5, 8, 4), (6, 5, 7);`
    },

    clues: {
      stage: 8,
      about: ['بندق لمّ كل الأدلة هنا: سطر لكل دليل', 'Bondok collected every clue here, one row each'],
      columns: { person_id: ['على مين', 'who it points to'], clue: ['الدليل', 'clue'] },
      sql: `
        CREATE TABLE clues (person_id INTEGER, clue TEXT);
        INSERT INTO clues VALUES
          (201, 'was_there'), (201, 'has_tower_key'), (202, 'was_there'), (202, 'has_jars'), (202, 'lives_in_dorm'),
          (202, 'missed_deadline'), (206, 'lives_in_dorm'), (208, 'lives_in_dorm'), (209, 'has_jars'), (210, 'has_jars'),
          (210, 'visited_tower');`
    },

    people: {
      stage: 8,
      about: ['الناس اللي في القضية', 'The people in this case'],
      columns: { id: ['رقم الشخص', 'person number'], name: ['الاسم', 'name'], job: ['الشغلانة', 'job'], home: ['ساكن فين', 'lives in'] },
      sql: `
        CREATE TABLE people (id INTEGER, name TEXT, job TEXT, home TEXT);
        INSERT INTO people VALUES
          (201, '[صابر عقرب|Saber Clockhand]', '[ساعاتي البرج|Tower clockmaker]', 'shubra'),
          (202, '[زياد مسودة|Ziad Draft]', '[طالب عمارة|Architecture student]', 'dorm'),
          (203, '[دينا منبه|Dina Alarm]', '[مذيعة نشرة|News anchor]', 'maadi'),
          (204, '[مازن محطة|Mazen Station]', '[سواق مترو|Metro driver]', 'dokki'),
          (205, '[هدى طبشورة|Hoda Chalk]', '[أستاذة جامعة|Professor]', 'dokki'),
          (206, '[رامي فلتة|Rami Glitch]', '[طالب حاسبات|Computing student]', 'dorm'),
          (207, '[سلوى إبرة|Salwa Needle]', '[خياطة|Tailor]', 'shubra'),
          (208, '[كمال جرنال|Kamal Gazette]', '[طالب صحافة|Journalism student]', 'dorm'),
          (209, '[منى نعسانة|Mona Yawn]', '[ممرضة ليل|Night nurse]', 'maadi'),
          (210, '[حسن برطمان|Hassan Jar]', '[بياع مخلل|Pickle seller]', 'shubra'),
          (211, '[فرح سبرينت|Farah Sprint]', '[عدّاءة|Runner]', 'maadi'),
          (212, '[أدهم كوبري|Adham Bridge]', '[مهندس كباري|Bridge engineer]', 'dokki');`
    }
  },

  stages: [

    {
      key: 'DISTINCT',
      title: ['الساعة الناقصة', 'The missing hour'],
      story: ['كل ساعة في المدينة بتسجل الساعات اللي عدّت عليها في `clock_log`. الجدول فيه 35 سطر، ونفس الأرقام بتتكرر من مكان للتاني.',
              'Every clock in the city logs the hours that passed on it in `clock_log`. The table has 35 rows, and the same numbers repeat from place to place.'],
      goal: ['اعرض كل `hour` مرة واحدة بس، مترتبين من الصغير للكبير.', 'Show each `hour` only once, from smallest to biggest.'],
      lesson: ['`DISTINCT` بعد `SELECT` على طول بتشيل المكرر، فكل قيمة بتظهر مرة واحدة.', '`DISTINCT`, right after `SELECT`, drops the repeats, so each value shows once.'],
      example: { sql: 'SELECT DISTINCT color\nFROM cars\nORDER BY color;', says: ['هات الألوان الموجودة، من غير تكرار', 'Show which colors exist, without repeats'] },
      words: ['DISTINCT', 'ORDER BY'],
      uses: ['clock_log'],
      solution: 'SELECT DISTINCT hour\nFROM clock_log\nORDER BY hour;',
      need: ['hour'],
      ordered: ['hour'],
      wrong: [
        [q => q.rows === 35 && q.has('DISTINCT'), 'DISTINCT بتبص على السطر كله، وإنت مختار أعمدة زيادة. سيب hour لوحده.', 'DISTINCT looks at the whole row, and you picked extra columns. Keep hour alone.'],
        [q => q.rows === 35, 'الساعات بتتكرر. حط DISTINCT بعد SELECT على طول.', 'The hours repeat. Put DISTINCT right after SELECT.'],
        [q => q.rows === 7, 'كل ساعة ظهرت مرة واحدة، بس رتّبهم من الصغير للكبير بـ ORDER BY.', 'Each hour shows once. Now sort them from small to big with ORDER BY.']
      ],
      hints: [
        { say: ['عايز عمود واحد بس: hour. والمكرر بيتشال بكلمة قبله.', 'You want a single column, hour, and one word before it drops the repeats.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT ____ hour\nFROM clock_log\nORDER BY ____;' }
      ],
      pick: {
        ask: ['الأرقام المفروض ورا بعض. دوس على أول ساعة جت بعد الفجوة.', 'The numbers should follow one another. Tap the first hour after the gap.'],
        column: 'hour',
        answer: 6,
        wrong: [[4, 'دي آخر ساعة قبل الفجوة. دوس على اللي بعدها.', 'That is the last hour before the gap. Tap the one after it.'], ['*', 'دي جاية بعد اللي قبلها على طول. دوّر على رقم ناقص قبله رقم.', 'That one follows the number before it. Look for a place where a number is missing.']]
      },
      clue: {
        title: ['الفجوة', 'The gap'],
        text: ['الساعة 5 ماعدّتش على ولا ساعة في المدينة. الحرامي اشتغل بين 4 و6.', '5 o’clock never passed on any clock in the city. The thief worked between 4 and 6.'],
        values: ['4', '6']
      },
      learned: ['DISTINCT أول حاجة بتعملها مع جدول مش عارفه: بتوريك القيم اللي جواه من غير زحمة.',
                'DISTINCT is the first thing to try on a table you do not know: it shows which values live in it, without the crowd.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['رجعنا 8 دقايق', '8 minutes recovered']
    },

    {
      key: 'BETWEEN',
      title: ['مين كان حوالين البرج؟', 'Who was near the tower?'],
      story: ['ساعة المدينة الكبيرة فوق البرج، والوقت كله بيتظبط عليها. جدول `visits` بيقول مين دخل فين.',
              'The city’s master clock sits on the tower, and everyone’s time follows it. The table `visits` says who went where.'],
      goal: ['هات زيارات `clock_tower` اللي الـ `hour` بتاعتها من `4` لـ `6`.', 'Show the visits to `clock_tower` with an `hour` from `4` to `6`.'],
      lesson: ['`BETWEEN` بتختار مدى كامل: من رقم، لرقم، والاتنين داخلين.', '`BETWEEN` picks a whole range: from one number to another, both included.'],
      example: { sql: 'SELECT *\nFROM cars\nWHERE speed BETWEEN 80 AND 120;', says: ['هات العربيات اللي سرعتها من 80 لـ 120', 'Show the cars with a speed from 80 to 120'] },
      words: ['BETWEEN'],
      uses: ['visits'],
      values: ["'clock_tower'", '4', '6'],
      solution: "SELECT *\nFROM visits\nWHERE place = 'clock_tower'\nAND hour BETWEEN 4 AND 6;",
      need: ['person_id', 'hour'],
      wrong: [
        [q => q.rows === 41, 'ده الجدول كله. محتاج شرط للمكان وشرط للساعة.', 'That is the whole table. You need one condition for the place and one for the hour.'],
        [q => q.rows === 10, 'دي كل زيارات البرج. فاضل تحدد الساعة من 4 لـ 6.', 'Those are all the tower visits. Now limit the hour from 4 to 6.'],
        [q => q.rows === 15, 'دي كل الأماكن من 4 لـ 6. فاضل تحدد البرج clock_tower.', 'That is every place from 4 to 6. Now limit it to clock_tower.'],
        [q => q.rows === 3, 'كده الساعة 4 بس أو 6 بس. المدى محتاج الاتنين.', 'That is only 4 or only 6. The range needs both.']
      ],
      hints: [
        { say: ['شرطين بينهم AND: واحد للمكان، والتاني للساعة بـ BETWEEN.', 'Two conditions joined by AND: one for the place, one for the hour with BETWEEN.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "SELECT *\nFROM visits\nWHERE place = '____'\nAND hour BETWEEN ____ AND ____;" }
      ],
      clue: {
        title: ['اللي كانوا عند البرج', 'Seen at the tower'],
        text: ['4 أشخاص دخلوا البرج حوالين الساعة الضايعة: 201 و202 و204 و212، ومنهم اللي دخل مرتين.', '4 people entered the tower around the missing hour: 201, 202, 204 and 212. Some of them went in twice.'],
        values: ["'clock_tower'"]
      },
      learned: ['BETWEEN 4 AND 6 هي نفسها hour >= 4 AND hour <= 6، بس أسهل في القراية. والطرفين محسوبين.',
                'BETWEEN 4 AND 6 is the same as hour >= 4 AND hour <= 6, only easier to read. Both ends count.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['رجعنا 15 دقيقة', '15 minutes recovered']
    },

    {
      key: 'CASE',
      title: ['قبل ولا بعد؟', 'Before or after?'],
      story: ['اللي سرق الساعة 5 كان لازم يبقى جوه البرج وهي بتعدّي. يعني هنلاقيه داخل قبلها، وظاهر تاني بعدها.',
              'Whoever stole 5 o’clock had to be inside the tower as it passed. So we should find them there before it, and again after it.'],
      goal: ["لكل زيارة للبرج: اعرض `person_id` و `hour`، وعمود تالت يقول `'before'` لو الـ `hour` أقل من 5، و `'after'` لو لأ.",
             "For each tower visit show `person_id`, `hour`, and a third column that says `'before'` if `hour` is less than 5, and `'after'` otherwise."],
      lesson: ['`CASE` بتعمل عمود جديد حسب شرط: `WHEN` الشرط، `THEN` النتيجة، `ELSE` لو الشرط ماحصلش. وبتتقفل بـ `END`.',
               '`CASE` builds a new column from a condition: `WHEN` the condition, `THEN` the result, `ELSE` if it was not true. It closes with `END`.'],
      example: { sql: "SELECT color, speed,\n  CASE WHEN speed > 120 THEN 'fast'\n  ELSE 'slow' END\nFROM cars;", says: ['اكتب جنب كل عربية: سريعة ولا بطيئة', 'Label each car as fast or slow'] },
      words: ['CASE', 'WHEN', 'THEN', 'ELSE', 'END', '<', 'AS'],
      uses: ['visits'],
      values: ['side', "'clock_tower'", "'before'", "'after'", '5'],
      starter: "SELECT person_id, hour\nFROM visits\nWHERE place = 'clock_tower'",
      solution: "SELECT person_id, hour,\n  CASE WHEN hour < 5 THEN 'before'\n  ELSE 'after' END AS side\nFROM visits\nWHERE place = 'clock_tower';",
      need: ['person_id', 'hour', 'side'],
      must: 'CASE',
      wrong: [
        [q => !q.has('CASE'), 'فاضل العمود الجديد. حط فاصلة بعد hour، وبعدها CASE.', 'The new column is missing. Put a comma after hour, then CASE.'],
        [q => q.rows === 41, 'التصنيف ماشي، بس على كل الأماكن. سيب شرط البرج في WHERE.', 'The labels work, but for every place. Keep the tower condition in WHERE.'],
        [q => q.rows === 10, 'العمود موجود، بس الكلام اللي فيه مش مظبوط. الساعات الأقل من 5 تبقى before، والباقي after.', 'The column is there, but its labels are off. Hours below 5 are before, the rest are after.']
      ],
      hints: [
        { say: ['العمود الجديد بيتكتب في الـ SELECT بعد فاصلة، زي أي عمود تاني.', 'The new column goes in the SELECT after a comma, like any other column.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "SELECT person_id, hour,\n  CASE WHEN hour < ____ THEN '____'\n  ELSE '____' END AS side\nFROM visits\nWHERE place = 'clock_tower';" }
      ],
      pick: {
        ask: ['مين ظهر مرة before ومرة after؟ دوس على سطر بتاعه.', 'Who appears once as before and again as after? Tap one of their rows.'],
        column: 'person_id',
        answer: [201, 202],
        wrong: [['*', 'الشخص ده ظهر في ناحية واحدة بس. دوّر على رقم موجود في الناحيتين.', 'That person is on one side only. Look for a number that appears on both.']]
      },
      clue: {
        title: ['جوه الساعة الضايعة', 'Inside the lost hour'],
        text: ['201 و202 كانوا في البرج قبل الساعة 5 وبعدها. يعني كانوا جواه وهي بتتسرق.', '201 and 202 were in the tower before 5 and after it. So they were inside while it was being stolen.'],
        values: ['201', '202']
      },
      learned: ['CASE هي «لو» بتاعة SQL. وكلمة AS بتدي العمود الجديد اسم، بدل ما يظهر بالكود كله.',
                'CASE is the “if” of SQL. And AS gives the new column a name, so it does not show up as a line of code.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['رجعنا 23 دقيقة', '23 minutes recovered']
    },

    {
      key: 'LIKE',
      title: ['الساعة اتعبّت في إيه؟', 'What do you carry an hour in?'],
      story: ['الوقت بيتشال في برطمانات مخصوصة بيبيعها دكان الوقت. كل مقاس له اسم: `jar_5` و `jar_15` و `jar_30`. والمبيعات كلها في `sales`.',
              'Time is carried in special jars from the Time Shop. Each size has a name: `jar_5`, `jar_15`, `jar_30`. All sales are in `sales`.'],
      goal: ['هات كل المبيعات اللي الـ `item` فيها بيبدأ بـ `jar`.', 'Show every sale where `item` starts with `jar`.'],
      lesson: ["`LIKE` بتدوّر بجزء من الكلمة، وعلامة `%` معناها «أي حاجة هنا». يعني `'a%'` أي كلمة بتبدأ بـ a.",
               "`LIKE` searches by part of a word, and `%` means “anything goes here”. So `'a%'` is any word that starts with a."],
      example: { sql: "SELECT *\nFROM cars\nWHERE model LIKE 'sky%';", says: ['هات العربيات اللي موديلها بيبدأ بـ sky', 'Show the cars with a model that starts with sky'] },
      words: ['LIKE', '%'],
      uses: ['sales'],
      values: ["'jar%'"],
      solution: "SELECT *\nFROM sales\nWHERE item LIKE 'jar%';",
      need: ['person_id', 'item'],
      wrong: [
        [q => q.rows === 0 && q.has('LIKE') && !q.strings.some(s => s.includes('%')), 'من غير علامة % بتدوّر على كلمة jar بالظبط، ومفيش صنف اسمه كده. اكتبها jar%.', 'Without the % sign it looks for exactly jar, and no item has that name. Write jar%.'],
        [q => q.rows === 0, 'علامة = عايزة الاسم كامل. استخدم LIKE مع % عشان تدوّر بأول الكلمة.', 'The = sign wants the full name. Use LIKE with % to search by the start of the word.'],
        [q => q.rows === 26, 'دي كل المبيعات. صفّي على عمود item.', 'That is every sale. Filter on the item column.'],
        [q => q.rows < 18, 'كده مقاس واحد بس أو اتنين. عايزين كل البرطمانات مهما كان مقاسها.', 'That is only one or two sizes. We want every jar, whatever its size.']
      ],
      hints: [
        { say: ['الشرط على item، والقيمة أولها jar وبعدها علامة معناها أي حاجة.', 'The condition is on item, and the value starts with jar, followed by the sign that means anything.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "SELECT *\nFROM sales\nWHERE item ____ '____';" }
      ],
      clue: {
        title: ['برطمانات الوقت', 'Time jars'],
        text: ['18 برطمان اتباعوا الأسبوع ده لـ 6 أشخاص. بس مش أي حد معاه كفاية يشيل ساعة كاملة.', '18 jars were sold this week, to 6 people. But not everyone has enough to hold a whole hour.'],
        values: ["'jar%'"]
      },
      learned: ["مكان % بيفرق: 'jar%' بتبدأ بـ jar، و '%jar' بتخلص بيها، و '%jar%' فيها jar في أي حتة.",
                "Where you put % matters: 'jar%' starts with jar, '%jar' ends with it, and '%jar%' has it anywhere."],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['رجعنا نص ساعة', 'Half an hour recovered']
    },

    {
      key: 'HAVING',
      title: ['مين يقدر يشيل ساعة؟', 'Who can carry an hour?'],
      story: ['الساعة 60 دقيقة. المحرر فيه query بتجمع الدقايق اللي يقدر يشيلها كل مشتري بـ `SUM`. شغّلها الأول، وبعدين سيب بس اللي معاهم كفاية.',
              'An hour is 60 minutes. The editor has a query that uses `SUM` to total the minutes each buyer can hold. Run it first, then keep only those with enough.'],
      goal: ['سيب بس الـ `person_id` اللي مجموع `minutes` بتاعه `60` أو أكتر.', 'Keep only each `person_id` with a total of `60` `minutes` or more.'],
      lesson: ['`HAVING` بتصفّي المجموعات بعد ما `GROUP BY` تجمعها. أما `WHERE` بتصفّي السطور قبل التجميع، فمش بتعرف المجموع.',
               '`HAVING` filters groups after `GROUP BY` has built them. `WHERE` filters rows before that, so it cannot see a total.'],
      example: { sql: 'SELECT color, SUM(price)\nFROM cars\nGROUP BY color\nHAVING SUM(price) > 1000;', says: ['الألوان اللي مجموع أسعارها أكتر من 1000', 'Colors with a total price above 1000'] },
      words: ['HAVING', 'SUM(minutes)', '>='],
      uses: ['sales'],
      values: ['60'],
      starter: 'SELECT person_id, SUM(minutes)\nFROM sales\nGROUP BY person_id',
      solution: 'SELECT person_id, SUM(minutes)\nFROM sales\nGROUP BY person_id\nHAVING SUM(minutes) >= 60;',
      need: ['person_id', 'SUM(minutes)'],
      must: 'HAVING',
      wrong: [
        [q => !q.has('HAVING'), 'دي كل المجاميع. زوّد HAVING في الآخر عشان تسيب الكبير بس.', 'Those are all the totals. Add HAVING at the end to keep only the big ones.'],
        [q => q.rows === 2 && /SUM \( MINUTES \) > 60/.test(q.code), '60 دقيقة بالظبط تكفي ساعة. استخدم >= بدل >.', 'Exactly 60 minutes is enough for an hour. Use >= instead of >.'],
        [q => q.has('COUNT'), 'إنت بتعدّ البرطمانات. عايزين مجموع الدقايق: SUM(minutes).', 'You are counting jars. We want the total minutes: SUM(minutes).']
      ],
      hints: [
        { say: ['سطر واحد في الآخر بعد GROUP BY: شرط على SUM(minutes).', 'One line at the end, after GROUP BY: a condition on SUM(minutes).'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT person_id, SUM(minutes)\nFROM sales\nGROUP BY person_id\nHAVING SUM(____) >= ____;' }
      ],
      clue: {
        title: ['معاهم كفاية', 'Enough jars'],
        text: ['3 أشخاص بس معاهم برطمانات تشيل ساعة كاملة: 202 و209 و210.', 'Only 3 people have enough jars to hold a whole hour: 202, 209 and 210.'],
        values: ['202', '209', '210']
      },
      learned: ['الترتيب اللي القاعدة بتشتغل بيه: WHERE تصفّي السطور، GROUP BY تجمّع، HAVING تصفّي المجموعات. السؤال ده بييجي كتير في الإنترفيو.',
                'The database works in this order: WHERE filters rows, GROUP BY gathers, HAVING filters groups. Interviewers love asking about it.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['رجعنا 38 دقيقة', '38 minutes recovered']
    },

    {
      key: 'subquery',
      title: ['الساعة متخبية فين؟', 'Where is the hour hidden?'],
      story: ['يوم كل المباني كان أقصر بساعة. إلا لو الساعة المسروقة مستخبية في مبنى منهم، ساعتها يومه هيبقى أطول من الباقي. البيانات في `buildings`.',
              'Every building’s day was an hour shorter. Unless the stolen hour is hidden in one of them, and then its day would be longer than the rest. The data is in `buildings`.'],
      goal: ['هات المباني اللي الـ `minutes` بتاعتها أكتر من متوسط `minutes` لكل المباني.', 'Show the buildings with more `minutes` than the average `minutes` of all buildings.'],
      lesson: ['تقدر تحط query جوه query، بين قوسين. الصغيرة بتشتغل الأول، ونتيجتها بتدخل مكانها. و `AVG` بتحسب المتوسط.',
               'You can put a query inside a query, in parentheses. The inner one runs first, and its result takes its place. `AVG` gives the average.'],
      example: { sql: 'SELECT *\nFROM cars\nWHERE price > (\n  SELECT AVG(price) FROM cars\n);', says: ['العربيات الأغلى من المتوسط', 'Cars that cost more than average'] },
      words: ['>', '(', ')', 'AVG(minutes)'],
      uses: ['buildings'],
      solution: 'SELECT *\nFROM buildings\nWHERE minutes > (\n  SELECT AVG(minutes) FROM buildings\n);',
      need: ['place'],
      must: [/\( SELECT\b|\bWITH\b/, 'النتيجة صح، بس إنت كتبت الرقم بإيدك. لو البيانات اتغيرت هيبقى غلط. خلي subquery تحسب المتوسط.', 'The result is right, but you typed the number by hand. If the data changes it will be wrong. Let a subquery work out the average.'],
      wrong: [
        [q => q.rows === 10, 'دي كل المباني. محتاج شرط يقارن minutes بالمتوسط.', 'That is every building. You need a condition that compares minutes to the average.'],
        [q => q.rows === 9, 'دول الأقل من المتوسط. اقلب العلامة لـ >.', 'Those are below average. Flip the sign to >.']
      ],
      hints: [
        { say: ['الأول اكتب query تجيب المتوسط لوحدها، وشغّلها. بعدها حطها بين قوسين مكان الرقم.', 'First write a query that gets just the average, and run it. Then put it in parentheses where the number would go.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT *\nFROM buildings\nWHERE minutes > (\n  SELECT ____ FROM ____\n);' }
      ],
      clue: {
        title: ['مخبأ الساعة', 'The hiding place'],
        text: ['سكن الطلبة dorm يومه كان 1440 دقيقة، يعني 24 ساعة كاملة. الساعة المسروقة هناك.', 'The student dorm had a day of 1440 minutes, a full 24 hours. The stolen hour is there.'],
        values: ["'dorm'"]
      },
      learned: ['كل ما تحس إنك محتاج رقم عشان تكمّل، غالبًا ده مكان subquery.', 'Whenever you feel you need a number before you can go on, that is usually the place for a subquery.'],
      server: ['نفس الكتابة. بس AVG هناك على أرقام صحيحة بترجّع رقم صحيح من غير كسور.', 'The same. But AVG of whole numbers there returns a whole number, with no decimals.'],
      news: ['رجعنا 45 دقيقة', '45 minutes recovered']
    },

    {
      key: 'LEFT JOIN',
      title: ['مين ماسلمش؟', 'Who never handed it in?'],
      story: ['ليه حد يسرق الساعة 5 بالذات؟ يمكن كان خايف منها. `tasks` فيها المطلوب تسليمه، و `submissions` فيها اللي اتسلم. شغّل اللي في المحرر وبص على `NULL`.',
              'Why steal 5 o’clock, of all hours? Maybe someone was afraid of it. `tasks` lists what was due, `submissions` what was handed in. Run what is in the editor and look at the `NULL`s.'],
      goal: ['سيب بس المهام اللي ماتسلمتش: اللي مالهاش سطر في `submissions`.', 'Keep only the tasks that were never handed in: the ones with no row in `submissions`.'],
      lesson: ['`LEFT JOIN` بتسيب كل سطور الجدول الأول، واللي مالوش مقابل في التاني بيظهر جنبه `NULL`، يعني «مفيش». وبندوّر عليه بـ `IS NULL`.',
               '`LEFT JOIN` keeps every row of the first table. Where the second has no match it shows `NULL`, which means “nothing”. You look for it with `IS NULL`.'],
      example: { sql: 'SELECT name\nFROM owners\nLEFT JOIN cars\nON cars.owner_id = owners.owner_id\nWHERE cars.owner_id IS NULL;', says: ['مين ماعندوش عربية؟', 'Who owns no car?'] },
      words: ['LEFT JOIN', 'IS NULL', '.'],
      uses: ['tasks', 'submissions'],
      starter: 'SELECT person_id, title, due, submissions.hour\nFROM tasks\nLEFT JOIN submissions\nON submissions.task_id = tasks.id',
      solution: 'SELECT person_id, title, due, submissions.hour\nFROM tasks\nLEFT JOIN submissions\nON submissions.task_id = tasks.id\nWHERE submissions.id IS NULL;',
      need: ['person_id', 'title', 'due'],
      wrong: [
        [q => /= NULL/.test(q.code), 'NULL مش قيمة عشان تساوي حاجة. بتتكتب IS NULL.', 'NULL is not a value, so nothing equals it. Write IS NULL.'],
        [q => q.rows === 8, 'دي كل المهام. السطور اللي جنبها NULL هي اللي ماتسلمتش: صفّيها بـ WHERE.', 'Those are all the tasks. The rows with NULL were never handed in: filter them with WHERE.'],
        [q => q.rows === 6, 'دول اللي اتسلموا. إحنا عايزين العكس: IS NULL من غير NOT.', 'Those were handed in. We want the opposite: IS NULL, without NOT.'],
        [q => q.rows === 0, 'JOIN العادية بتشيل اللي مالوش مقابل قبل ما تدوّر عليه. لازم LEFT JOIN.', 'A plain JOIN throws away rows with no match before you can look for them. It has to be LEFT JOIN.'],
        [q => q.rows === 2, 'السطور صح. زوّد person_id و title و due عشان نعرف مين وإيه وإمتى.', 'The rows are right. Show person_id, title and due so we know who, what and when.']
      ],
      hints: [
        { say: ['زوّد WHERE في الآخر، على أي عمود جاي من submissions، وقول إنه فاضي.', 'Add a WHERE at the end, on any column that comes from submissions, and say it is empty.'] },
        { say: ['كمّل الفراغ:', 'Fill in the blank:'], sql: 'SELECT person_id, title, due, submissions.hour\nFROM tasks\nLEFT JOIN submissions\nON submissions.task_id = tasks.id\nWHERE submissions.id ____;' }
      ],
      pick: {
        ask: ['مين اللي معاده كان الساعة 5 ومالحقش؟ دوس على سطره.', 'Whose deadline was 5 o’clock, and was missed? Tap the row.'],
        column: 'person_id',
        answer: 202,
        wrong: [[208, 'ده معاده الساعة 8، ولسه معاه وقت. دوّر على اللي كان خايف من الساعة 5.', 'That one is due at 8 and still has time. Look for the person who feared 5 o’clock.']]
      },
      clue: {
        title: ['الدافع', 'The motive'],
        text: ['202 كان عليه يسلّم مشروع التخرج الساعة 5، وماسلمش. ولو الساعة 5 ماجتش، المعاد مايعدّيش!', '202 had to hand in a graduation project at 5, and did not. But if 5 o’clock never comes, neither does the deadline!'],
        values: ['202']
      },
      learned: ['LEFT JOIN مع IS NULL هي طريقة تلاقي الناقص: عميل ماشترىش، معاد ماتأكدش، فاتورة ماتدفعتش.',
                'LEFT JOIN with IS NULL is how you find what is missing: a customer who never bought, a booking never confirmed, an invoice never paid.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['رجعنا 53 دقيقة', '53 minutes recovered']
    },

    {
      key: 'JOIN + GROUP BY',
      title: ['لوحة الأدلة', 'The evidence board'],
      story: ['بندق لمّ كل الأدلة في جدول `clues`: سطر لكل دليل على كل شخص. اللي عليه أدلة أكتر من الكل هو الحرامي.',
              'Bondok gathered every clue in the table `clues`: one row per clue per person. Whoever has the most clues against them is the thief.'],
      goal: ['هات كل `name` و `job` وعدد الأدلة عليه، واللي عليه أكتر يبقى الأول.', 'Show each `name` and `job` with the number of clues, and put the highest first.'],
      lesson: ['مفيش أوامر جديدة هنا. اجمع اللي تعرفه بالترتيب: `JOIN` تجيب الأسامي، `GROUP BY` تعدّ لكل اسم، `ORDER BY` ترتّب.',
               'Nothing new here. Combine what you know, in order: `JOIN` brings the names, `GROUP BY` counts per name, `ORDER BY` sorts.'],
      example: { sql: 'SELECT name, COUNT(*)\nFROM cars\nJOIN owners\nON cars.owner_id = owners.owner_id\nGROUP BY name\nORDER BY COUNT(*) DESC;', says: ['كل واحد عنده كام عربية، والأكتر الأول', 'How many cars each person owns, most first'] },
      words: ['GROUP BY', 'ORDER BY', 'COUNT(*)', 'DESC'],
      uses: ['clues', 'people'],
      starter: 'SELECT name, job, COUNT(*)\nFROM clues\nJOIN people\nON clues.person_id = people.id',
      solution: 'SELECT name, job, COUNT(*)\nFROM clues\nJOIN people\nON clues.person_id = people.id\nGROUP BY name, job\nORDER BY COUNT(*) DESC;',
      need: ['name', 'job', 'COUNT(*)'],
      ordered: ['COUNT(*)'],
      must: 'GROUP BY',
      wrong: [
        [q => q.rows === 1, 'ده عدد الأدلة كلها على بعضها. زوّد GROUP BY عشان كل شخص ياخد سطر.', 'That is every clue in one total. Add GROUP BY so each person gets a row.'],
        [q => q.has('GROUP BY') && !q.has('ORDER BY'), 'العدد مظبوط. فاضل الترتيب: ORDER BY في الآخر.', 'The counts are right. Now the order: ORDER BY at the end.'],
        [q => q.has('ORDER BY') && !q.has('DESC'), 'اللي عليه أقل فوق. زوّد DESC في الآخر.', 'The lowest is on top. Add DESC at the end.']
      ],
      hints: [
        { say: ['فاضل سطرين في الآخر: GROUP BY للاسم والشغلانة، و ORDER BY للعدد.', 'Two lines are missing at the end: GROUP BY the name and job, and ORDER BY the count.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT name, job, COUNT(*)\nFROM clues\nJOIN people\nON clues.person_id = people.id\nGROUP BY ____, ____\nORDER BY ____ DESC;' }
      ],
      pick: {
        ask: ['مين سرق الساعة 5؟ دوس على سطره.', 'Who stole 5 o’clock? Tap the row.'],
        column: 'name',
        answer: ['زياد مسودة', 'Ziad Draft'],
        wrong: [
          [['صابر عقرب', 'Saber Clockhand'], 'صابر بيشتغل في البرج كل يوم، ومفتاحه معاه طبيعي.', 'Saber works in the tower every day, so of course he has the key.'],
          [['حسن برطمان', 'Hassan Jar'], 'حسن بيحط مخلل في البرطمانات. محدش بيخلل الوقت.', 'Hassan fills his jars with pickles. Nobody pickles time.'],
          ['*', 'عليه دليل واحد بس، وده مش كفاية. بص على اللي فوق خالص.', 'There is a single clue against them, and that is not enough. Look at the very top.']
        ]
      },
      clue: {
        cheer: ['قفشناه! القضية اتحلت.', 'Got him! Case closed.'],
        title: ['الحرامي', 'The thief'],
        text: ['زياد مسودة، طالب عمارة. كان في البرج، ومعاه برطمانات، والساعة في سكنه، ومشروعه ماتسلمش.', 'Ziad Draft, architecture student. He was in the tower, he had the jars, the hour is in his dorm, and his project was never handed in.'],
        values: []
      },
      learned: ['كده عملت تقرير كامل: ربط، وتجميع، وترتيب. ده شكل أغلب التقارير اللي بتتطلب في الشغل.',
                'You just built a full report: join, group, sort. Most reports people ask for at work have this shape.'],
      server: ['هناك لازم كل عمود في الـ SELECT يبقى في GROUP BY: يعني name و job مع بعض.', 'There, every column in the SELECT must be in GROUP BY: so both name and job.'],
      next: ['رجّع الساعة 5', 'Give back 5 o’clock']
    }
  ],

  drills: [
    { goal: ['كام شخص مختلف زار `library`؟ عايزين رقم واحد.', 'How many different people visited `library`? One number.'],
      uses: ['visits'], values: ["'library'"], words: ['COUNT(DISTINCT person_id)'], solution: "SELECT COUNT(DISTINCT person_id)\nFROM visits\nWHERE place = 'library';", need: ['COUNT(DISTINCT person_id)'],
      hint: ['DISTINCT ممكن تتكتب جوه COUNT: بتعدّ كل شخص مرة واحدة.', 'DISTINCT can go inside COUNT: it counts each person once.'] },
    { goal: ['هات زيارات `port` و `metro` و `hospital`، من غير ما تكتب OR.', 'Show the visits to `port`, `metro` and `hospital`, without writing OR.'],
      uses: ['visits'], values: ["'port'", "'metro'", "'hospital'"], words: ['IN', '(', ')'], solution: "SELECT *\nFROM visits\nWHERE place IN ('port', 'metro', 'hospital');", need: ['id'], must: 'IN',
      hint: ["IN بتاخد قايمة بين قوسين: IN ('a', 'b').", "IN takes a list in parentheses: IN ('a', 'b')."] },
    { goal: ['أول ساعة وآخر ساعة حد دخل فيها `hospital`. سطر واحد فيه رقمين.', 'The first and the last hour anyone entered `hospital`. One row with two numbers.'],
      uses: ['visits'], values: ["'hospital'"], words: ['MIN(hour)', 'MAX(hour)'], solution: "SELECT MIN(hour), MAX(hour)\nFROM visits\nWHERE place = 'hospital';", need: ['MIN(hour)', 'MAX(hour)'],
      hint: ['MIN أصغر قيمة، و MAX أكبر قيمة.', 'MIN is the smallest value, MAX the biggest.'] },
    { goal: ['مين عمل أكتر من 3 زيارات؟ هات `person_id` وعدد زياراته.', 'Who made more than 3 visits? Show `person_id` and the number of visits.'],
      uses: ['visits'], values: ['3'], words: ['HAVING', '>'], solution: 'SELECT person_id, COUNT(*)\nFROM visits\nGROUP BY person_id\nHAVING COUNT(*) > 3;', need: ['person_id', 'COUNT(*)'],
      hint: ['الشرط على العدد، فمكانه HAVING مش WHERE.', 'The condition is on the count, so it belongs in HAVING, not WHERE.'] },
    { goal: ['هات `name` بتاع كل اللي ما اشتروش ولا حاجة من `sales`.', 'Show the `name` of everyone who bought nothing in `sales`.'],
      uses: ['people', 'sales'], words: ['LEFT JOIN', 'IS NULL'], solution: 'SELECT name\nFROM people\nLEFT JOIN sales\nON sales.person_id = people.id\nWHERE sales.id IS NULL;', need: ['name'],
      hint: ['ابدأ من people عشان محدش يضيع، وبعدها LEFT JOIN.', 'Start from people so that nobody is lost, then LEFT JOIN.'] },
    { goal: ["لكل عملية بيع: `item` و `price`، وعمود يقول `'big'` لو السعر 25 أو أكتر و `'small'` لو أقل.", "For each sale: `item`, `price`, and a column that says `'big'` if the price is 25 or more, and `'small'` if not."],
      uses: ['sales'], values: ['25', "'big'", "'small'", 'size'], words: ['CASE', 'WHEN', 'THEN', 'ELSE', 'END', '>=', 'AS'], solution: "SELECT item, price,\n  CASE WHEN price >= 25 THEN 'big'\n  ELSE 'small' END AS size\nFROM sales;", need: ['item', 'price', 'size'],
      hint: ['CASE WHEN الشرط THEN الكلمة ELSE الكلمة التانية END.', 'CASE WHEN the condition THEN one word ELSE the other word END.'] },
    { goal: ['إيه أغلى صنف اتباع؟ هات `item` و `price`.', 'What was the most expensive item sold? Show `item` and `price`.'],
      uses: ['sales'], words: ['(', ')', 'MAX(price)'], solution: 'SELECT item, price\nFROM sales\nWHERE price = (\n  SELECT MAX(price) FROM sales\n);', need: ['item', 'price'],
      hint: ['الـ subquery تجيب أعلى سعر، والكبيرة تجيب الصنف اللي سعره كده.', 'The subquery finds the top price, and the outer query finds the item with that price.'] },
    { goal: ['لكل `place`، كام شخص مختلف زاره؟ والأكتر يبقى الأول.', 'For each `place`, how many different people visited it? Most first.'],
      uses: ['visits'], words: ['COUNT(DISTINCT person_id)'], solution: 'SELECT place, COUNT(DISTINCT person_id)\nFROM visits\nGROUP BY place\nORDER BY COUNT(DISTINCT person_id) DESC;', need: ['place', 'COUNT(DISTINCT person_id)'], ordered: ['COUNT(DISTINCT person_id)'],
      hint: ['GROUP BY على المكان، والعدّ والترتيب الاتنين بـ COUNT(DISTINCT person_id).', 'GROUP BY the place, and use COUNT(DISTINCT person_id) both to count and to sort.'] }
  ],

  ending: {
    title: ['الساعة 5 رجعت', '5 o’clock is back'],
    lines: [
      ['زياد كان عليه يسلّم مشروع التخرج الساعة 5، وكان لسه ناقصه السقف. فقال لو الساعة 5 ماجتش، المعاد مش هييجي، وعبّاها في تلات برطمانات.',
       'Ziad had to hand in his graduation project at 5, and it still had no roof. So he decided that if 5 o’clock never came, neither would the deadline, and he packed it into three jars.'],
      ['الدكتورة هدى ضحكت وادته يوم زيادة. والمدينة كلها وقفت تتفرج على الغروب اللي كان فايتها.',
       'Professor Hoda laughed and gave him one more day. And the whole city stopped to watch the sunset it had missed.']
    ]
  }
});
