/* القضية 1 (سهل): مين سرق الشمس؟

   كل كلام بيظهر للاعب مكتوب مرتين: ['عربي', 'English'].
   وجوه الجداول نفس الفكرة: '[عربي|English]'.
   أي كلمة بين `العلامتين دول` بتبقى زرار، ولو اللاعب داس عليها بتتكتب في المحرر.

   شرح كل خانة في المرحلة موجود في js/cases/README.md */

CASES.push({
  id: 'sun',
  level: ['سهل', 'Easy'],
  title: ['مين سرق الشمس؟', 'Who stole the sun?'],
  intro: [
    ['القاهرة، سنة 2190. المدينة عايشة تحت قبة، ونورها وكهربتها من شمس صناعية فوق البرج. الليلة، الساعة 3 الفجر، الشمس اختفت. ومن غيرها الصبح مش هيطلع.',
     'Cairo, 2190. The city lives under a dome, and a small artificial sun on the tower gives it light and power. Tonight at 3 a.m. the sun vanished. Without it, morning will not come.'],
    ['مفيش كاميرات ولا بصمات. فيه قاعدة بيانات، وإنت المحقق اللي هيسألها.',
     'No cameras, no fingerprints. Just a database, and you are the detective who can question it.']
  ],
  teaches: ['SELECT', 'WHERE', 'AND', 'ORDER BY', 'COUNT', 'GROUP BY', 'JOIN'],

  tables: {

    reports: {
      stage: 1,
      about: ['بلاغات الليلة', "Tonight's reports"],
      columns: { id: ['رقم البلاغ', 'report number'], place: ['المكان', 'place'], hour: ['الساعة', 'hour'], details: ['اللي حصل', 'what happened'] },
      sql: `
        CREATE TABLE reports (id INTEGER, place TEXT, hour INTEGER, details TEXT);
        INSERT INTO reports VALUES
          (1, 'metro',        0, '[راكب نسي شنطة مليانة شرابات شمال بس|A rider left a bag of left socks only]'),
          (2, 'koshary_shop', 1, '[خناقة على آخر طبق كشري|A fight over the last plate of koshary]'),
          (3, 'museum',       2, '[تمثال آلي بيغني ومش راضي يسكت|A robot statue keeps singing and will not stop]'),
          (4, 'sun_tower',    3, '[الشمس اختفت من مكانها! الباب سليم ومفتوح بكارت|The sun is gone! The door is intact and was opened with a card]'),
          (5, 'garden',       3, '[الورد خاف من الضلمة وقفل|The roses got scared of the dark and closed]'),
          (6, 'zoo',          4, '[الديك الآلي بيدّن كل دقيقة ومش لاقي الفجر|The robot rooster crows every minute and cannot find dawn]'),
          (7, 'hospital',     4, '[المولد الاحتياطي شغال، بس ماكينة القهوة لأ|The backup generator works, but the coffee machine does not]');`
    },

    gate_log: {
      stage: 2,
      about: ['كل كارت فتح أي باب الليلة', 'Every card that opened any door tonight'],
      columns: { id: ['رقم التسجيل', 'entry number'], card_id: ['رقم الكارت', 'card number'], gate: ['الباب', 'door'], hour: ['الساعة', 'hour'] },
      sql: `
        CREATE TABLE gate_log (id INTEGER, card_id INTEGER, gate TEXT, hour INTEGER);
        INSERT INTO gate_log VALUES
          (1,  104, 'sun_tower', 0), (2,  131, 'library',   0), (3,  135, 'sun_tower', 0),
          (4,  109, 'hospital',  0), (5,  101, 'metro',     0), (6,  147, 'garden',    0),
          (7,  140, 'hospital',  0), (8,  140, 'port',      1), (9,  117, 'port',      1),
          (10, 119, 'library',   1), (11, 112, 'museum',    1), (12, 143, 'garden',    1),
          (13, 140, 'metro',     1), (14, 112, 'sun_tower', 1), (15, 104, 'sun_tower', 2),
          (16, 109, 'hospital',  2), (17, 135, 'metro',     2), (18, 138, 'museum',    2),
          (19, 101, 'port',      2), (20, 140, 'museum',    2), (21, 147, 'garden',    3),
          (22, 122, 'sun_tower', 3), (23, 119, 'metro',     3), (24, 117, 'sun_tower', 3),
          (25, 140, 'hospital',  3), (26, 104, 'sun_tower', 3), (27, 143, 'metro',     3),
          (28, 109, 'hospital',  4), (29, 138, 'sun_tower', 4), (30, 147, 'garden',    4),
          (31, 140, 'library',   4), (32, 131, 'library',   4), (33, 126, 'metro',     5),
          (34, 135, 'sun_tower', 5), (35, 112, 'metro',     5), (36, 101, 'port',      5);`
    },

    heat: {
      stage: 4,
      about: ['حرارة كل مكان بعد ما النور قطع', 'Temperature of every place after the blackout'],
      columns: { id: ['رقم القراءة', 'reading number'], place: ['المكان', 'place'], temp: ['الحرارة', 'temperature'] },
      sql: `
        CREATE TABLE heat (id INTEGER, place TEXT, temp INTEGER);
        INSERT INTO heat VALUES
          (1,  'metro',         19), (2,  'library',      14), (3,  'hospital',   21),
          (4,  'garden',         9), (5,  'sun_tower',    27), (6,  'port',       11),
          (7,  'museum',        16), (8,  'market',       13), (9,  'stadium',     8),
          (10, 'factory',       18), (11, 'bakery',       61), (12, 'school',     12),
          (13, 'koshary_shop',  24), (14, 'robot_shop',   17), (15, 'university', 10),
          (16, 'power_station', 20), (17, 'cinema',       15), (18, 'zoo',         7);`
    },

    rides: {
      stage: 5,
      about: ['رحلات التاكسي الطاير الليلة', "Tonight's sky taxi rides"],
      columns: { id: ['رقم الرحلة', 'ride number'], card_id: ['كارت الراكب', "rider's card"], to_place: ['نزل فين', 'drop-off'], hour: ['الساعة', 'hour'] },
      sql: `
        CREATE TABLE rides (id INTEGER, card_id INTEGER, to_place TEXT, hour INTEGER);
        INSERT INTO rides VALUES
          (1,  104, 'sun_tower',     0), (2,  117, 'market',       0), (3,  140, 'bakery',       0),
          (4,  135, 'sun_tower',     0), (5,  140, 'hospital',     0), (6,  109, 'hospital',     0),
          (7,  117, 'bakery',        0), (8,  122, 'power_station',0), (9,  140, 'bakery',       0),
          (10, 126, 'koshary_shop',  0), (11, 147, 'garden',       0), (12, 140, 'port',         1),
          (13, 117, 'port',          1), (14, 104, 'bakery',       1), (15, 140, 'bakery',       1),
          (16, 126, 'bakery',        1), (17, 117, 'bakery',       1), (18, 140, 'metro',        1),
          (19, 112, 'sun_tower',     1), (20, 126, 'koshary_shop', 1), (21, 143, 'garden',       1),
          (22, 104, 'sun_tower',     2), (23, 140, 'bakery',       2), (24, 109, 'bakery',       2),
          (25, 117, 'robot_shop',    2), (26, 138, 'museum',       2), (27, 109, 'hospital',     2),
          (28, 140, 'museum',        2), (29, 117, 'bakery',       2), (30, 122, 'sun_tower',    3),
          (31, 140, 'bakery',        3), (32, 117, 'sun_tower',    3), (33, 140, 'hospital',     3),
          (34, 117, 'bakery',        3), (35, 122, 'power_station',4), (36, 138, 'sun_tower',    4),
          (37, 109, 'bakery',        4), (38, 140, 'bakery',       4), (39, 109, 'hospital',     4),
          (40, 140, 'library',       4), (41, 117, 'market',       5), (42, 140, 'bakery',       5),
          (43, 117, 'bakery',        5), (44, 135, 'sun_tower',    5);`
    },

    people: {
      stage: 7,
      about: ['أصحاب الكروت', 'Who owns each card'],
      columns: { card_id: ['رقم الكارت', 'card number'], name: ['الاسم', 'name'], job: ['الشغلانة', 'job'], district: ['الحي', 'district'] },
      sql: `
        CREATE TABLE people (card_id INTEGER, name TEXT, job TEXT, district TEXT);
        INSERT INTO people VALUES
          (101, '[طارق هوا|Tarek Breeze]', '[سواق تاكسي طاير|Sky taxi driver]', '[شبرا|Shubra]'),
          (104, '[حازم قفل|Hazem Lock]', '[حارس البرج|Tower guard]', '[الدقي|Dokki]'),
          (109, '[مريم نبض|Mariam Pulse]', '[دكتورة طوارئ|Emergency doctor]', '[المعادي|Maadi]'),
          (112, '[كريم مسمار|Karim Nail]', '[مهندس روبوتات|Robot engineer]', '[مصر الجديدة|Heliopolis]'),
          (117, '[شوقي رغيف|Shawky Loaf]', '[فران|Baker]', '[الحسين|Hussein]'),
          (119, '[ياسمين حكاية|Yasmine Tale]', '[مدرسة تاريخ|History teacher]', '[شبرا|Shubra]'),
          (122, '[سلمى فولت|Salma Volt]', '[مهندسة طاقة|Energy engineer]', '[المعادي|Maadi]'),
          (126, '[عمر شطة|Omar Chili]', '[طباخ كشري|Koshary cook]', '[الحسين|Hussein]'),
          (131, '[نادية ورق|Nadia Page]', '[أمينة مكتبة|Librarian]', '[الدقي|Dokki]'),
          (135, '[فريد مفك|Farid Wrench]', '[فني صيانة|Maintenance tech]', '[شبرا|Shubra]'),
          (138, '[هنا فلاش|Hana Flash]', '[مصورة|Photographer]', '[مصر الجديدة|Heliopolis]'),
          (140, '[بكر صاروخ|Bakr Rocket]', '[عامل توصيل|Courier]', '[الحسين|Hussein]'),
          (143, '[ليلى وتر|Laila String]', '[عازفة عود|Oud player]', '[الدقي|Dokki]'),
          (147, '[سعيد وردة|Saeed Rose]', '[جنايني|Gardener]', '[المعادي|Maadi]');`
    }
  },

  stages: [

    {
      key: 'SELECT',
      title: ['اقرا البلاغات', 'Read the reports'],
      story: ['أي تحقيق بيبدأ من البلاغات. كل اللي اتبلّغ عنه الليلة متسجل في جدول اسمه `reports`.',
              'Every investigation starts with the reports. Everything people called in tonight is in a table named `reports`.'],
      goal: ['اعرض كل اللي في جدول `reports`.', 'Show everything in the `reports` table.'],
      lesson: ['`SELECT` يعني «هات»، و `FROM` يعني «من أنهي جدول». والنجمة `*` يعني كل الأعمدة.',
               '`SELECT` means “show me”, and `FROM` says which table. The star `*` means every column.'],
      example: { sql: 'SELECT *\nFROM cars;', says: ['هات كل حاجة من جدول العربيات', 'Show everything in the cars table'] },
      words: ['SELECT', '*', 'FROM'],
      uses: ['reports'],
      solution: 'SELECT *\nFROM reports;',
      need: ['id', 'place', 'hour', 'details'],
      wrong: [
        [q => q.rows < 7, 'دي بلاغات ناقصة. عايزين الجدول كله، من غير شروط.', 'Some reports are missing. Show the whole table, with no conditions.'],
        [q => !q.shows('details') || !q.shows('place'), 'ناقصك أعمدة. النجمة * بتجيبهم كلهم مرة واحدة.', 'Some columns are missing. The star * brings them all at once.']
      ],
      hints: [
        { say: ['الجملة من 4 حتت بالترتيب: هات، كل الأعمدة، من، واسم الجدول.', 'The sentence has 4 parts, in order: show, every column, from, and the table name.'] },
        { say: ['كمّل الفراغ:', 'Fill in the blank:'], sql: 'SELECT *\nFROM ____;' }
      ],
      pick: {
        ask: ['بلاغ واحد بس من دول يخص قضيتنا. دوس على سطره.', 'Only one of these reports is about our case. Tap its row.'],
        column: 'place',
        answer: 'sun_tower',
        wrong: [
          ['metro', 'شنطة شرابات؟ غريبة، بس مش قضيتنا.', 'A bag of socks? Odd, but not our case.'],
          ['koshary_shop', 'خناقة الكشري محتاجة محقق تاني.', 'The koshary fight needs a different detective.'],
          ['museum', 'التمثال صوته وحش، بس ماسرقش حاجة.', 'The statue sings badly, but it stole nothing.'],
          ['garden', 'الورد ضحية، مش دليل.', 'The roses are victims, not evidence.'],
          ['zoo', 'الديك حاسس بالضلمة، بس ماشافش الحرامي.', 'The rooster noticed the dark, but never saw the thief.'],
          ['hospital', 'ربنا يصبّرهم من غير قهوة. شوف بلاغ تاني.', 'No coffee is a tragedy, but try another report.']
        ]
      },
      clue: {
        title: ['مكان الجريمة', 'The crime scene'],
        text: ['الشمس اختفت من برج الشمس الساعة 3. الباب سليم، يعني الحرامي دخل بكارت.', 'The sun vanished from the sun tower at 3. The door is intact, so the thief used a card.'],
        values: ["'sun_tower'", '3']
      },
      learned: ['SELECT * FROM table بتجيب الجدول كله. في الشغل بنكتب أسماء الأعمدة اللي محتاجينها بدل النجمة، لأن الجداول الحقيقية ضخمة.',
                'SELECT * FROM table shows the whole table. At work you name the columns you need instead of using the star, because real tables are huge.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['النور رجع لشبرا', 'The lights are back in Shubra']
    },

    {
      key: 'WHERE',
      title: ['مين فتح باب البرج؟', 'Who opened the tower?'],
      story: ['كل باب في المدينة بيسجل الكارت اللي فتحه، في جدول `gate_log`. الجدول فيه كل الأبواب طول الليل، ومش هنقراه سطر سطر.',
              'Every door in the city records the card that opened it, in the table `gate_log`. It holds every door, all night long, and we are not reading it row by row.'],
      goal: ['هات السطور اللي الـ `gate` فيها `sun_tower`.', 'Show the rows where `gate` is `sun_tower`.'],
      lesson: ["`WHERE` بتصفّي السطور. بتكتب بعدها العمود، وعلامة `=`، والقيمة. والنص بيتكتب بين علامتين `''`.",
               "`WHERE` filters the rows. After it comes the column, an `=` sign, and the value. Text goes inside quotes `''`."],
      example: { sql: "SELECT *\nFROM cars\nWHERE color = 'red';", says: ['هات العربيات الحمرا بس', 'Show only the red cars'] },
      words: ['WHERE', '=', "''"],
      uses: ['gate_log'],
      values: ["'sun_tower'"],
      solution: "SELECT *\nFROM gate_log\nWHERE gate = 'sun_tower';",
      need: ['card_id', 'hour'],
      wrong: [
        [q => q.rows === 36, 'ده الجدول كله: 36 سطر. صفّيهم بـ WHERE.', 'That is the whole table: 36 rows. Filter it with WHERE.'],
        [q => q.rows === 7 || q.rows === 3, 'إنت صفّيت بالساعة كمان. دلوقتي عايزين كل اللي فتحوا باب البرج، في أي ساعة.', 'You filtered by hour too. For now we want everyone who opened the tower door, at any hour.'],
        [q => q.rows === 9, 'التصفية صح، بس محتاجين card_id و hour يظهروا.', 'The filter is right, but card_id and hour have to show.']
      ],
      hints: [
        { say: ['اكتب زي المرحلة اللي فاتت على جدول gate_log، وبعدين زوّد سطر WHERE.', 'Write it like the last stage, on the gate_log table, then add a WHERE line.'] },
        { say: ['كمّل الفراغ:', 'Fill in the blank:'], sql: "SELECT *\nFROM gate_log\nWHERE gate = '____';" }
      ],
      pick: {
        ask: ['الشمس اختفت الساعة 3. دوس على أي كارت فتح الباب في الساعة دي.', 'The sun vanished at 3. Tap any card that opened the door at that hour.'],
        column: 'hour',
        answer: 3,
        wrong: [['*', 'الكارت ده فتح الباب في ساعة تانية. بص على عمود hour.', 'That card opened the door at another hour. Look at the hour column.']]
      },
      clue: {
        title: ['باب البرج', 'The tower door'],
        text: ['باب البرج اتفتح 9 مرات الليلة، وأكتر من كارت فتحه ساعة السرقة.', 'The tower door opened 9 times tonight, and more than one card opened it at the hour of the theft.'],
        values: ["'sun_tower'"]
      },
      learned: ['WHERE بتعدّي على كل سطر وتسأله: إنت ماشي مع الشرط؟ واللي يقول آه بس هو اللي بيظهر.',
                'WHERE visits every row and asks: do you match? Only the rows that say yes are shown.'],
      server: ["المقارنة هناك غالبًا مابتفرقش بين 'Sun' و 'sun'. هنا بتفرق.", "Comparisons there usually treat 'Sun' and 'sun' as the same. Here they differ."],
      news: ['النور رجع للدقي', 'The lights are back in Dokki']
    },

    {
      key: 'AND',
      title: ['مين كان هناك ساعتها؟', 'Who was there at 3?'],
      story: ['معانا 9 سطور، وإحنا عايزين بتوع الساعة 3 بس. اللي كتبته موجود في المحرر، زوّد عليه شرط تاني.',
              'We have 9 rows, and we only want the ones from 3 o’clock. Your last query is already in the editor. Add a second condition to it.'],
      goal: ['سيب بس السطور اللي الـ `gate` فيها `sun_tower` والـ `hour` بتاعتها `3`.', 'Keep only the rows where `gate` is `sun_tower` and `hour` is `3`.'],
      lesson: ['`AND` بتزوّد شرط، والسطر بيظهر لو الشرطين مظبوطين مع بعض. والأرقام بتتكتب من غير علامات.',
               '`AND` adds a condition, and a row shows only if both are true. Numbers are written without quotes.'],
      example: { sql: "SELECT *\nFROM cars\nWHERE color = 'red'\nAND doors = 4;", says: ['هات العربيات الحمرا اللي بأربع أبواب', 'Show the red cars that have four doors'] },
      words: ['AND'],
      uses: ['gate_log'],
      values: ["'sun_tower'", '3'],
      starter: "SELECT *\nFROM gate_log\nWHERE gate = 'sun_tower'",
      solution: "SELECT *\nFROM gate_log\nWHERE gate = 'sun_tower'\nAND hour = 3;",
      need: ['card_id'],
      wrong: [
        [q => q.has('OR'), 'OR معناها إن شرط واحد يكفي. إحنا عايزين الشرطين مع بعض، يعني AND.', 'OR means one condition is enough. We need both together, so use AND.'],
        [q => q.rows === 9, 'لسه كل اللي فتحوا البرج طول الليل. زوّد AND وشرط الساعة.', 'That is still everyone, all night. Add AND and the hour condition.'],
        [q => q.rows === 7, 'كده معاك كل الأبواب اللي اتفتحت الساعة 3. سيب شرط البرج كمان.', 'Those are all the doors opened at 3. Keep the tower condition too.']
      ],
      hints: [
        { say: ['السطر الجديد شكله: AND، وبعدها اسم العمود، و = والرقم.', 'The new line looks like this: AND, then the column name, then = and the number.'] },
        { say: ['كمّل الفراغ:', 'Fill in the blank:'], sql: "SELECT *\nFROM gate_log\nWHERE gate = 'sun_tower'\nAND hour = ____;" }
      ],
      clue: {
        title: ['المشتبه فيهم', 'The suspects'],
        text: ['3 كروت فتحت باب البرج ساعة السرقة: 104 و117 و122. واحد فيهم الحرامي.', '3 cards opened the tower at the hour of the theft: 104, 117 and 122. One of them is the thief.'],
        values: ['104', '117', '122']
      },
      learned: ['تقدر تحط AND كذا مرة، وكل مرة السطور بتقل. وعكسها OR: شرط واحد يكفي.',
                'You can chain AND many times, and each one leaves fewer rows. Its opposite is OR, where one true condition is enough.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['النور رجع للحسين', 'The lights are back in Hussein']
    },

    {
      key: 'ORDER BY',
      title: ['الشمس مستخبية فين؟', 'Where is the sun?'],
      story: ['الشمس سخنة، ومكانها لازم يبان. والكهربا قاطعة، يعني كل المصانع والأفران مطفية. جدول `heat` فيه حرارة كل مكان دلوقتي.',
              'The sun is hot, so its hiding place must show. And the power is out, so every factory and oven is cold. The table `heat` has the temperature of every place right now.'],
      goal: ['رتّب كل الأماكن من الأسخن للأبرد حسب `temp`.', 'List every place from hottest to coldest by `temp`.'],
      lesson: ['`ORDER BY` بترتّب حسب العمود اللي تختاره، من الصغير للكبير. زوّد `DESC` عشان الكبير يبقى الأول.',
               '`ORDER BY` sorts by the column you choose, smallest first. Add `DESC` to put the biggest first.'],
      example: { sql: 'SELECT *\nFROM cars\nORDER BY speed DESC;', says: ['هات العربيات، والأسرع الأول', 'Show the cars, fastest first'] },
      words: ['ORDER BY', 'DESC', 'LIMIT'],
      uses: ['heat'],
      solution: 'SELECT *\nFROM heat\nORDER BY temp DESC;',
      need: ['place', 'temp'],
      ordered: ['temp'],
      must: 'ORDER BY',
      wrong: [
        [q => q.has('MAX'), 'عرفت أعلى حرارة، بس عايزين القايمة كلها مترتبة عشان نقارن الأماكن ببعض.', 'You found the highest temperature, but we want the whole sorted list to compare places.'],
        [q => q.has('WHERE'), 'إنت شلت أماكن من القايمة. رتّبهم كلهم من غير WHERE.', 'You removed places from the list. Sort them all, without WHERE.'],
        [q => !q.has('ORDER BY'), 'القراءات صح، بس مش مترتبة. زوّد ORDER BY في الآخر.', 'The readings are right but not sorted. Add ORDER BY at the end.'],
        [q => !/ORDER BY.*\bTEMP\b/.test(q.code), 'مترتبة، بس مش حسب الحرارة. عمود الحرارة اسمه temp.', 'It is sorted, but not by heat. The temperature column is temp.'],
        [q => !q.has('DESC'), 'مترتبة بالعكس: الأبرد فوق. زوّد DESC بعد اسم العمود.', 'It is upside down: the coldest is on top. Add DESC after the column name.'],
        [q => !q.shows('place'), 'الترتيب صح، بس فين أسماء الأماكن؟ زوّد place.', 'The order is right, but where are the place names? Add place.'],
        [q => !q.shows('temp'), 'الترتيب صح. زوّد temp كمان عشان نشوف الفرق بينهم.', 'The order is right. Add temp too, so we can see the gap between them.']
      ],
      hints: [
        { say: ['رتّب بعمود temp، وافتكر إن الترتيب العادي بيبدأ من الأصغر.', 'Sort by the temp column, and remember that the normal order starts with the smallest.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT *\nFROM heat\nORDER BY ____ ____;' }
      ],
      pick: {
        ask: ['أنهي مكان سخونته مش طبيعية؟ دوس عليه.', 'Which place is hotter than it should be? Tap it.'],
        column: 'place',
        answer: 'bakery',
        wrong: [
          ['sun_tower', 'البرج لسه دافي من أثر الشمس، بس هي مش هناك.', 'The tower is still warm from the sun, but the sun is not there.'],
          ['koshary_shop', 'دي سخونة الكشري. فيه مكان أسخن بكتير.', 'That is just hot koshary. Somewhere is much hotter.'],
          ['*', 'المكان ده حرارته عادية. بص على اللي فوق خالص.', 'That place is normal. Look at the very top.']
        ]
      },
      clue: {
        title: ['مخبأ الشمس', 'The hiding place'],
        text: ['الفرن bakery حرارته 61، مع إن الكهربا قاطعة وهو مطفي. الشمس هناك.', 'The bakery is at 61 degrees, even though the power is out and its oven is off. The sun is in there.'],
        values: ["'bakery'"]
      },
      learned: ['ORDER BY لوحدها من الصغير للكبير، ومع DESC بالعكس. ولو عايز أول 3 سطور بس، زوّد LIMIT 3 في الآخر.',
                'ORDER BY alone goes from small to big, and DESC flips it. If you only want the first 3 rows, add LIMIT 3 at the end.'],
      server: ['مفيش LIMIT هناك. بتكتب: SELECT TOP 3 * FROM heat ORDER BY temp DESC', 'There is no LIMIT there. You write: SELECT TOP 3 * FROM heat ORDER BY temp DESC'],
      news: ['النور رجع للمعادي', 'The lights are back in Maadi']
    },

    {
      key: 'COUNT',
      title: ['زحمة على الفرن', 'A busy bakery'],
      story: ['التاكسي الطاير شغال ببطارية، وبيسجل كل رحلة في جدول `rides`. الفرن مطفي، فمين اللي رايح له؟ الأول نعدّ الرحلات.',
              'Sky taxis run on batteries and log every ride in the table `rides`. The bakery is closed, so who keeps going there? First, count the rides.'],
      goal: ['احسب كام رحلة الـ `to_place` بتاعتها `bakery`.', 'Count the rides where `to_place` is `bakery`.'],
      lesson: ['`COUNT(*)` بتعدّ السطور وترجّع رقم واحد، بدل ما تعرض السطور نفسها.', '`COUNT(*)` counts the rows and returns one number, instead of showing the rows.'],
      example: { sql: "SELECT COUNT(*)\nFROM cars\nWHERE color = 'red';", says: ['كام عربية حمرا؟', 'How many red cars are there?'] },
      words: ['COUNT(*)'],
      uses: ['rides'],
      values: ["'bakery'"],
      solution: "SELECT COUNT(*)\nFROM rides\nWHERE to_place = 'bakery';",
      need: ['COUNT(*)'],
      wrong: [
        [q => q.value === 44, 'ده عدد كل الرحلات. صفّي رحلات الفرن بـ WHERE.', 'That counts every ride. Filter the bakery rides with WHERE.'],
        [q => q.rows === 16 || q.rows === 44, 'دي الرحلات نفسها. عايزين عددها: حط COUNT(*) مكان النجمة.', 'Those are the rides themselves. We want how many: put COUNT(*) in place of the star.'],
        [q => q.has('GROUP BY'), 'سيب GROUP BY للمرحلة الجاية. دلوقتي عايزين رقم واحد بس.', 'Save GROUP BY for the next stage. For now we want a single number.']
      ],
      hints: [
        { say: ['زي أي WHERE عملتها، بس بدل النجمة اكتب COUNT(*).', 'It is like any WHERE you have written, but with COUNT(*) instead of the star.'] },
        { say: ['كمّل الفراغ:', 'Fill in the blank:'], sql: "SELECT ____\nFROM rides\nWHERE to_place = 'bakery';" }
      ],
      clue: {
        title: ['زحمة الفرن', 'Too many visits'],
        text: ['16 رحلة نزلت عند فرن مطفي في ليلة واحدة. حد بيروح هناك كتير.', '16 rides ended at a closed bakery in one night. Someone goes there a lot.'],
        values: ["'bakery'"]
      },
      learned: ['COUNT(*) هي أبسط سؤال في تحليل البيانات: «كام؟». وزيها SUM للمجموع و AVG للمتوسط.',
                'COUNT(*) is the simplest question in data analysis: how many? Its sisters are SUM for totals and AVG for averages.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['النور رجع لمصر الجديدة', 'The lights are back in Heliopolis']
    },

    {
      key: 'GROUP BY',
      title: ['مين راح الفرن؟', 'Who went there?'],
      story: ['16 رحلة، بس بتوع مين؟ عايزين العدد لكل كارت لوحده. المحرر فيه البداية، وناقصه سطر واحد.',
              '16 rides, but whose? We want the count for each card. The editor has the start, and it is missing one line.'],
      goal: ['لكل `card_id`، احسب كام رحلة نزلت عند `bakery`.', 'For each `card_id`, count the rides that ended at `bakery`.'],
      lesson: ['`GROUP BY` بتلم السطور المتشابهة في مجموعة، و `COUNT(*)` بتعدّ كل مجموعة لوحدها. ومكانها بعد `WHERE`.',
               '`GROUP BY` gathers matching rows into groups, and `COUNT(*)` counts each group on its own. It comes after `WHERE`.'],
      example: { sql: 'SELECT color, COUNT(*)\nFROM cars\nWHERE doors = 4\nGROUP BY color;', says: ['لكل لون، كام عربية بأربع أبواب', 'For each color, how many cars have four doors'] },
      words: ['GROUP BY'],
      uses: ['rides'],
      values: ["'bakery'"],
      starter: "SELECT card_id, COUNT(*)\nFROM rides\nWHERE to_place = 'bakery'",
      solution: "SELECT card_id, COUNT(*)\nFROM rides\nWHERE to_place = 'bakery'\nGROUP BY card_id;",
      need: ['card_id', 'COUNT(*)'],
      must: 'GROUP BY',
      wrong: [
        [q => q.has('HAVING'), 'HAVING شالت كروت من القايمة. عايزين كل الكروت اللي راحت الفرن.', 'HAVING removed some cards. We want every card that went to the bakery.'],
        [q => !q.has('GROUP BY') && q.has('COUNT'), 'ده العدد كله على بعضه. زوّد في الآخر GROUP BY card_id.', 'That is one total for everyone. Add GROUP BY card_id at the end.'],
        [q => !q.has('GROUP BY'), 'دي رحلات سطر سطر. لمّها بـ GROUP BY وعدّها بـ COUNT(*).', 'Those are single rides. Gather them with GROUP BY and count them with COUNT(*).'],
        [q => !q.has('WHERE'), 'ده عدد رحلات كل كارت لأي مكان. صفّي رحلات الفرن بـ WHERE، ومكانها قبل GROUP BY.', 'That counts rides to anywhere. Filter the bakery rides with WHERE, before GROUP BY.'],
        [q => !/GROUP BY.*\bCARD_ID\b/.test(q.code), 'لمّيت حسب عمود تاني. عايزين مجموعة لكل card_id.', 'You grouped by another column. We want one group per card_id.'],
        [q => !q.has('COUNT'), 'المجموعات جاهزة، بس من غير عدد. زوّد COUNT(*) في الـ SELECT.', 'The groups are ready but not counted. Add COUNT(*) to the SELECT.'],
        [q => !q.shows('card_id'), 'العدد ظاهر، بس بتاع مين؟ زوّد card_id في الـ SELECT.', 'The counts are there, but whose are they? Add card_id to the SELECT.']
      ],
      hints: [
        { say: ['سطر واحد ناقص في الآخر: GROUP BY، وبعدها العمود اللي عايز مجموعة لكل قيمة فيه.', 'One line is missing at the end: GROUP BY, then the column that should get one group per value.'] },
        { say: ['كمّل الفراغ:', 'Fill in the blank:'], sql: "SELECT card_id, COUNT(*)\nFROM rides\nWHERE to_place = 'bakery'\nGROUP BY ____;" }
      ],
      pick: {
        ask: ['قارنها بالدليل ده: مين من المشتبه فيهم رايح جاي على الفرن؟ دوس عليه.', 'Compare with this clue: which suspect keeps going to the bakery? Tap it.'],
        show: 2,
        column: 'card_id',
        answer: 117,
        wrong: [
          [140, 'الكارت 140 راح أكتر من الكل، بس ماكانش في البرج ساعة السرقة.', 'Card 140 went the most, but was not in the tower at the time of the theft.'],
          [104, 'ده من المشتبه فيهم، بس راح مرة واحدة. دوّر على اللي رايح جاي.', 'That is a suspect, but with a single visit. Look for the one who keeps coming back.'],
          ['*', 'الكارت ده مش من المشتبه فيهم. شوف الأرقام اللي في الدليل.', 'That card is not a suspect. Check the numbers in the clue.']
        ]
      },
      clue: {
        title: ['الكارت المريب', 'The suspicious card'],
        text: ['الكارت 117 كان في البرج ساعة السرقة، وراح الفرن 5 مرات في نفس الليلة.', 'Card 117 was in the tower at the time of the theft, and went to the bakery 5 times the same night.'],
        values: ['117']
      },
      learned: ['GROUP BY بتحوّل سطور كتير لملخص: سطر واحد لكل مجموعة. دي أكتر حاجة هتستخدمها في تحليل البيانات.',
                'GROUP BY turns many rows into a summary: one row per group. It is the tool you will use most in data analysis.'],
      server: ['أي عمود في الـ SELECT لازم يبقى في GROUP BY أو جوه دالة زي COUNT، وإلا هيطلعلك error.', 'Every column in the SELECT must be in GROUP BY or inside a function like COUNT, or you get an error.'],
      news: ['النور رجع للزمالك', 'The lights are back in Zamalek']
    },

    {
      key: 'JOIN',
      title: ['كل كارت له صاحب', 'Every card has an owner'],
      story: ['معانا أرقام كروت بس، والأسامي في جدول تاني اسمه `people`. العمود المشترك بين الجدولين هو `card_id`.',
              'We only have card numbers. The names are in another table, `people`. The column both tables share is `card_id`.'],
      goal: ['كمّل اللي في المحرر: اربط `gate_log` بـ `people` على `card_id`، عشان الأسامي تظهر.', 'Finish what is in the editor: join `gate_log` to `people` on `card_id`, so the names show.'],
      lesson: ['`JOIN` بتجيب جدول تاني جنب الأول، و `ON` بتقول إيه العمود اللي بيربطهم. ولو اسم العمود موجود في الاتنين، اكتب قبله اسم الجدول ونقطة.',
               '`JOIN` puts a second table next to the first, and `ON` says which column links them. If both tables have that column, write the table name and a dot before it.'],
      example: { sql: 'SELECT name, color\nFROM cars\nJOIN owners\nON cars.owner_id = owners.owner_id;', says: ['هات اسم صاحب كل عربية ولونها', 'Show each car’s owner and color'] },
      words: ['JOIN', 'ON', '.'],
      uses: ['gate_log', 'people'],
      starter: 'SELECT gate_log.card_id, name, job\nFROM gate_log',
      solution: 'SELECT gate_log.card_id, name, job\nFROM gate_log\nJOIN people\nON gate_log.card_id = people.card_id;',
      need: ['card_id', 'name', 'job'],
      must: 'JOIN',
      wrong: [
        [q => q.rows > 36, 'من غير ON، كل كارت اتلزق في كل الناس. قول لهم يتربطوا على card_id.', 'Without ON, every card was paired with every person. Tell them to link on card_id.'],
        [q => q.rows === 3 || q.rows === 9, 'الربط صح، بس سيب التصفية للمرحلة الجاية.', 'The join is right, but leave the filtering for the next stage.'],
        [q => !q.shows('name'), 'زوّد name في الـ SELECT عشان الأسامي تظهر.', 'Add name to the SELECT so the names show.'],
        [q => !q.shows('job'), 'زوّد job كمان عشان نعرف كل واحد بيشتغل إيه.', 'Add job too, so we know what each person does.']
      ],
      hints: [
        { say: ['سطرين بس: JOIN واسم الجدول التاني، وبعدها ON والعمودين اللي بيساووا بعض.', 'Just two lines: JOIN and the second table, then ON and the two columns that match.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT gate_log.card_id, name, job\nFROM gate_log\nJOIN people\nON gate_log.____ = people.____;' }
      ],
      clue: {
        title: ['الأسامي ظهرت', 'Now we have names'],
        text: ['دلوقتي كل مرة باب اتفتح، عارفين مين اللي فتحه وبيشتغل إيه.', 'Now, for every door that opened, we know who opened it and what they do.'],
        values: []
      },
      learned: ['JOIN بترجّع المعلومة المتقسمة على جدولين لسطر واحد. أي قاعدة بيانات حقيقية متقسمة كده، فهتستخدمها كل يوم.',
                'JOIN brings information split across two tables back into one row. Real databases are always split like this, so you will use it every day.'],
      server: ['نفس الكتابة. و JOIN لوحدها هي هي INNER JOIN.', 'The same. JOIN on its own is exactly INNER JOIN.'],
      news: ['النور رجع للعباسية', 'The lights are back in Abbasiya']
    },

    {
      key: 'JOIN + WHERE',
      title: ['اكشف الحرامي', 'Unmask the thief'],
      story: ['آخر خطوة. الـ JOIN بتاعتك جاهزة في المحرر، وفاضل تحط عليها نفس شروط المشتبه فيهم.',
              'Last step. Your JOIN is ready in the editor. All that is left is to put the suspects’ conditions on it.'],
      goal: ['سيب بس اللي فتحوا باب `sun_tower` الساعة `3`.', 'Keep only the people who opened `sun_tower` at `3`.'],
      lesson: ['`WHERE` بتيجي بعد `JOIN` و `ON`. يعني الأول اجمع الجدولين، وبعدين صفّي.', '`WHERE` comes after `JOIN` and `ON`. First bring the tables together, then filter.'],
      example: { sql: "SELECT name, color\nFROM cars\nJOIN owners\nON cars.owner_id = owners.owner_id\nWHERE color = 'red';", says: ['مين عنده عربية حمرا؟', 'Who owns a red car?'] },
      words: [],
      uses: ['gate_log', 'people'],
      values: ["'sun_tower'", '3'],
      starter: 'SELECT gate_log.card_id, name, job\nFROM gate_log\nJOIN people\nON gate_log.card_id = people.card_id',
      solution: "SELECT gate_log.card_id, name, job\nFROM gate_log\nJOIN people\nON gate_log.card_id = people.card_id\nWHERE gate = 'sun_tower'\nAND hour = 3;",
      need: ['card_id', 'name', 'job'],
      must: 'JOIN',
      wrong: [
        [q => q.rows === 36, 'دي كل الأبواب طول الليل. زوّد WHERE وشرطين، زي ما عملت في المرحلة 3.', 'That is every door, all night. Add WHERE and two conditions, like you did in stage 3.'],
        [q => q.rows === 9, 'دول كل اللي دخلوا البرج طول الليل. فاضل تحدد الساعة 3.', 'That is everyone who entered the tower all night. Now pin the hour to 3.'],
        [q => q.rows === 7, 'دول كل اللي فتحوا أي باب الساعة 3. فاضل تحدد البرج.', 'That is everyone who opened any door at 3. Now pin the tower.'],
        [q => q.has('OR'), 'OR معناها إن شرط واحد يكفي. إحنا عايزين الشرطين مع بعض، يعني AND.', 'OR means one condition is enough. We need both, so use AND.']
      ],
      hints: [
        { say: ['نفس السطرين بتوع المرحلة 3، في آخر اللي موجود في المحرر.', 'The same two lines as stage 3, at the end of what is in the editor.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "SELECT gate_log.card_id, name, job\nFROM gate_log\nJOIN people\nON gate_log.card_id = people.card_id\nWHERE gate = '____'\nAND hour = ____;" }
      ],
      pick: {
        ask: ['الأسامي قدامك والأدلة في الدفتر. مين الحرامي؟ دوس على سطره.', 'The names are in front of you and the clues are in the notebook. Who is the thief? Tap the row.'],
        column: 'card_id',
        answer: 117,
        wrong: [
          [104, 'حازم حارس البرج، وطبيعي يكون هناك. وكارته راح الفرن مرة واحدة بس.', 'Hazem guards the tower, so he belongs there. And his card went to the bakery only once.'],
          [122, 'سلمى مهندسة طاقة وجاية صيانة. وكارتها ماراحش الفرن ولا مرة.', 'Salma is an energy engineer on a maintenance visit. Her card never went to the bakery.']
        ]
      },
      clue: {
        cheer: ['قفشناه! القضية اتحلت.', 'Got him! Case closed.'],
        title: ['الحرامي', 'The thief'],
        text: ['شوقي رغيف، فران الحي. كان في البرج ساعة السرقة، والشمس مستخبية في فرنه.', 'Shawky Loaf, the neighborhood baker. He was in the tower at the time of the theft, and the sun is hidden in his oven.'],
        values: []
      },
      learned: ['كده جمعت كل اللي اتعلمته: اختيار، وربط، وتصفية. أغلب الأسئلة في الشغل شكلها كده.',
                'You just put it all together: choose, join, filter. Most questions at work look exactly like this.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      next: ['رجّع الشمس مكانها', 'Put the sun back']
    }
  ],

  /* تحديات سريعة: نفس الجداول، من غير قصة */
  drills: [
    { goal: ['هات `name` و `job` لكل الناس، من غير باقي الأعمدة.', 'Show only `name` and `job` for everyone.'],
      uses: ['people'], solution: 'SELECT name, job\nFROM people;', need: ['name', 'job'], only: true,
      hint: ['بدل النجمة اكتب اسم العمودين وبينهم فاصلة.', 'Instead of the star, write the two column names with a comma between them.'] },
    { goal: ['أنهي أماكن حرارتها أقل من 10؟', 'Which places are colder than 10 degrees?'],
      uses: ['heat'], values: ['10'], words: ['<'], solution: 'SELECT place, temp\nFROM heat\nWHERE temp < 10;', need: ['place'],
      hint: ['بعد WHERE استخدم علامة أصغر من < بدل =.', 'After WHERE, use the less-than sign < instead of =.'] },
    { goal: ['هات الرحلات اللي نزلت في `port` أو في `market`.', 'Show the rides that ended at `port` or at `market`.'],
      uses: ['rides'], values: ["'port'", "'market'"], words: ['OR'], solution: "SELECT *\nFROM rides\nWHERE to_place = 'port'\nOR to_place = 'market';", need: ['id'],
      hint: ['المكان الواحد مش هيبقى الاتنين مع بعض، فمحتاج OR مش AND.', 'One ride cannot end at both places, so you need OR, not AND.'] },
    { goal: ['أبرد 3 أماكن في المدينة، والأبرد الأول.', 'The 3 coldest places in the city, coldest first.'],
      uses: ['heat'], values: ['3'], words: ['ORDER BY', 'LIMIT'], solution: 'SELECT place, temp\nFROM heat\nORDER BY temp\nLIMIT 3;', need: ['place'], ordered: ['place'],
      hint: ['رتّب من الصغير للكبير، وبعدين LIMIT.', 'Sort from small to big, then use LIMIT.'] },
    { goal: ['كام باب اتفتح الساعة 0؟ عايزين رقم واحد.', 'How many doors opened at hour 0? One number.'],
      uses: ['gate_log'], values: ['0'], words: ['COUNT(*)'], solution: 'SELECT COUNT(*)\nFROM gate_log\nWHERE hour = 0;', need: ['COUNT(*)'],
      hint: ['COUNT(*) مع WHERE على عمود hour.', 'COUNT(*) with a WHERE on the hour column.'] },
    { goal: ['لكل باب، اتفتح كام مرة الليلة؟', 'For each door, how many times did it open tonight?'],
      uses: ['gate_log'], words: ['COUNT(*)', 'GROUP BY'], solution: 'SELECT gate, COUNT(*)\nFROM gate_log\nGROUP BY gate;', need: ['gate', 'COUNT(*)'],
      hint: ['مجموعة لكل gate.', 'One group per gate.'] },
    { goal: ['أنهي باب اتفتح أكتر من أي باب تاني؟ سطر واحد: الباب والعدد.', 'Which door opened more than any other? One row: the door and its count.'],
      uses: ['gate_log'], values: ['1'], words: ['COUNT(*)', 'GROUP BY', 'ORDER BY', 'DESC', 'LIMIT'], solution: 'SELECT gate, COUNT(*)\nFROM gate_log\nGROUP BY gate\nORDER BY COUNT(*) DESC\nLIMIT 1;', need: ['gate', 'COUNT(*)'],
      hint: ['نفس التحدي اللي فات، وبعده رتّب بالعدد وخد أول سطر.', 'The same as the last challenge, then sort by the count and take the first row.'] },
    { goal: ['مين دخل المكتبة `library`، والساعة كام؟ هات `name` و `hour`.', 'Who entered the `library`, and at what hour? Show `name` and `hour`.'],
      uses: ['gate_log', 'people'], values: ["'library'"], solution: "SELECT name, hour\nFROM gate_log\nJOIN people\nON gate_log.card_id = people.card_id\nWHERE gate = 'library';", need: ['name', 'hour'],
      hint: ['JOIN على card_id، وبعدها WHERE على gate.', 'JOIN on card_id, then WHERE on gate.'] }
  ],

  ending: {
    title: ['الشمس رجعت', 'The sun is back'],
    lines: [
      ['الحرامي طلع شوقي رغيف، فران الحي. سرق الشمس عشان يخبز عيش شمسي زي بتاع جدته، والعجين مابيخمرش صح تحت لمبة.',
       'The thief was Shawky Loaf, the neighborhood baker. He took the sun to bake sun bread like his grandmother’s, because dough never rises right under a lamp.'],
      ['المدينة سامحته بشرط: الشمس تفضل فوق البرج، والفرن ياخد منها ساعة كل يوم.',
       'The city forgave him on one condition: the sun stays on the tower, and the bakery borrows it for an hour a day.']
    ]
  }
});
