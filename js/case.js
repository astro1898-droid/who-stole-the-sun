/* case.js
   القضية كلها هنا: الجداول، والمراحل، والكلام.
   عايز تألّف قضية جديدة؟ ده الملف الوحيد اللي هتغيّره.

   أي كلمة بين `العلامتين دول` بتظهر للاعب كزرار، ولو داس عليها بتتكتب في المحرر. */

const CASE = {

  /* ------------------------------------------------------------------
     1) الجداول
     stage   : الجدول بيتفتح في أنهي مرحلة
     about   : الجدول ده فيه إيه
     columns : شرح كل عمود
     sql     : أوامر CREATE و INSERT عادية، زي أي قاعدة بيانات
     ------------------------------------------------------------------ */
  tables: {

    reports: {
      stage: 1,
      about: 'بلاغات الليلة',
      columns: { id: 'رقم البلاغ', place: 'المكان', hour: 'الساعة', details: 'اللي حصل' },
      sql: `
        CREATE TABLE reports (id INTEGER, place TEXT, hour INTEGER, details TEXT);
        INSERT INTO reports VALUES
          (1, 'metro',        0, 'راكب نسي شنطة مليانة شرابات شمال بس'),
          (2, 'koshary_shop', 1, 'خناقة على آخر طبق كشري'),
          (3, 'museum',       2, 'تمثال آلي بيغني ومش راضي يسكت'),
          (4, 'sun_tower',    3, 'الشمس اختفت من مكانها! الباب سليم ومفتوح بكارت'),
          (5, 'garden',       3, 'الورد خاف من الضلمة وقفل'),
          (6, 'zoo',          4, 'الديك الآلي بيدّن كل دقيقة ومش لاقي الفجر'),
          (7, 'hospital',     4, 'المولد الاحتياطي شغال، بس ماكينة القهوة لأ');`
    },

    gate_log: {
      stage: 2,
      about: 'كل كارت فتح أي باب الليلة',
      columns: { id: 'رقم التسجيل', card_id: 'رقم الكارت', gate: 'الباب', hour: 'الساعة' },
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
      stage: 3,
      about: 'حرارة كل مكان بعد ما النور قطع',
      columns: { id: 'رقم القراءة', place: 'المكان', temp: 'الحرارة' },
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
      stage: 4,
      about: 'رحلات التاكسي الطاير الليلة',
      columns: { id: 'رقم الرحلة', card_id: 'كارت الراكب', to_place: 'نزل فين', hour: 'الساعة' },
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
      stage: 5,
      about: 'أصحاب الكروت',
      columns: { card_id: 'رقم الكارت', name: 'الاسم', job: 'الشغلانة', district: 'الحي' },
      sql: `
        CREATE TABLE people (card_id INTEGER, name TEXT, job TEXT, district TEXT);
        INSERT INTO people VALUES
          (101, 'طارق هوا',     'سواق تاكسي طاير', 'شبرا'),
          (104, 'حازم قفل',     'حارس البرج',      'الدقي'),
          (109, 'مريم نبض',     'دكتورة طوارئ',    'المعادي'),
          (112, 'كريم مسمار',   'مهندس روبوتات',   'مصر الجديدة'),
          (117, 'شوقي رغيف',    'فران',            'الحسين'),
          (119, 'ياسمين حكاية', 'مدرسة تاريخ',     'شبرا'),
          (122, 'سلمى فولت',    'مهندسة طاقة',     'المعادي'),
          (126, 'عمر شطة',      'طباخ كشري',       'الحسين'),
          (131, 'نادية ورق',    'أمينة مكتبة',     'الدقي'),
          (135, 'فريد مفك',     'فني صيانة',       'شبرا'),
          (138, 'هنا فلاش',     'مصورة',           'مصر الجديدة'),
          (140, 'بكر صاروخ',    'عامل توصيل',      'الحسين'),
          (143, 'ليلى وتر',     'عازفة عود',       'الدقي'),
          (147, 'سعيد وردة',    'جنايني',          'المعادي');`
    }
  },

  /* ------------------------------------------------------------------
     2) المراحل
     solution : الحل. اللعبة بتشغّله وبتقارن نتيجته بنتيجة اللاعب، مش بتقارن الكلام نفسه
     need     : الأعمدة اللي لازم تظهر في النتيجة
     ordered  : الترتيب بيفرق ولا لأ
     must     : الكلمة اللي المرحلة معمولة عشانها
     wrong    : ردود على الغلطات المتوقعة. q فيها معلومات عن محاولة اللاعب
     pick     : السطر اللي لازم اللاعب يدوس عليه بعد ما النتيجة تطلع صح.
                show (اختياري) رقم دليل قديم يظهر مع السؤال، والعد من صفر
     clue     : الدليل اللي بيتسجل في الدفتر. values هي القيم اللي ممكن تتكتب منه في المحرر
     ------------------------------------------------------------------ */
  stages: [

    {
      key: 'SELECT',
      title: 'اقرا البلاغات',
      light: 'شبرا',
      story: 'أي تحقيق بيبدأ من البلاغات. كل اللي اتبلّغ عنه الليلة متسجل في جدول اسمه `reports`.',
      goal: 'اعرض كل اللي في جدول `reports`.',
      lesson: '`SELECT` يعني «هات»، و `FROM` يعني «من أنهي جدول». والنجمة `*` يعني كل الأعمدة.',
      example: { sql: 'SELECT *\nFROM cars;', says: 'هات كل حاجة من جدول العربيات' },
      words: ['SELECT', '*', 'FROM'],
      uses: ['reports'],
      values: [],
      solution: 'SELECT *\nFROM reports;',
      need: ['id', 'place', 'hour', 'details'],
      wrong(q) {
        if (q.rows < 7) return 'دي بلاغات ناقصة. عايزين الجدول كله، من غير شروط.';
        if (!q.shows('details') || !q.shows('place')) return 'ناقصك أعمدة. النجمة * بتجيبهم كلهم مرة واحدة.';
      },
      hints: [
        { say: 'الجملة من 4 حتت بالترتيب: هات، كل الأعمدة، من، واسم الجدول.' },
        { say: 'كمّل الفراغ:', sql: 'SELECT *\nFROM ____;' }
      ],
      pick: {
        ask: 'بلاغ واحد بس من دول يخص قضيتنا. دوس على سطره.',
        column: 'place',
        answer: 'sun_tower',
        wrong: {
          metro: 'شنطة شرابات؟ غريبة، بس مش قضيتنا.',
          koshary_shop: 'خناقة الكشري محتاجة محقق تاني.',
          museum: 'التمثال صوته وحش، بس ماسرقش حاجة.',
          garden: 'الورد ضحية، مش دليل.',
          zoo: 'الديك حاسس بالضلمة، بس ماشافش الحرامي.',
          hospital: 'ربنا يصبّرهم من غير قهوة. شوف بلاغ تاني.'
        }
      },
      clue: {
        title: 'مكان الجريمة',
        text: 'الشمس اختفت من برج الشمس الساعة 3. الباب سليم، يعني الحرامي دخل بكارت.',
        values: ["'sun_tower'", '3']
      },
      learned: '`SELECT * FROM table` بتجيب الجدول كله. في الشغل بنكتب أسماء الأعمدة اللي محتاجينها بدل النجمة، لأن الجداول الحقيقية بتبقى ضخمة.',
      server: 'نفس الكتابة بالظبط.'
    },

    {
      key: 'WHERE',
      title: 'مين دخل البرج؟',
      light: 'الدقي',
      story: 'كل باب في المدينة بيسجل الكارت اللي فتحه، في جدول `gate_log`. الجدول فيه كل الأبواب طول الليل، ومش هنقراه سطر سطر.',
      goal: 'هات بس اللي فتحوا باب `sun_tower` الساعة 3.',
      lesson: '`WHERE` بتصفّي السطور. النص بيتكتب بين علامتين `\'\'` والرقم من غيرهم. ولو عندك شرطين اربطهم بـ `AND`.',
      example: { sql: "SELECT *\nFROM cars\nWHERE color = 'red'\nAND doors = 4;", says: 'هات العربيات الحمرا اللي بأربع أبواب' },
      words: ['WHERE', '=', "''", 'AND'],
      uses: ['gate_log'],
      values: ["'sun_tower'", '3'],
      solution: "SELECT *\nFROM gate_log\nWHERE gate = 'sun_tower'\nAND hour = 3;",
      need: ['card_id'],
      wrong(q) {
        if (/\bOR\b/.test(q.code)) return 'OR معناها إن شرط واحد يكفي. إحنا عايزين الشرطين مع بعض، يعني AND.';
        if (q.rows === 36) return 'ده الجدول كله: 36 سطر. صفّيهم بـ WHERE.';
        if (q.rows === 9) return 'كده معاك كل اللي دخلوا البرج طول الليل. فاضل الساعة: زوّد شرط تاني بـ AND.';
        if (q.rows === 7) return 'كده معاك كل الأبواب اللي اتفتحت الساعة 3. فاضل تحدد برج الشمس بـ AND.';
        if (q.rows === 3 && !q.shows('card_id')) return 'التصفية صح، بس ناقصها card_id. من غيره مش هنعرف مين دخل.';
      },
      hints: [
        { say: 'محتاج شرطين على عمودين: gate و hour.' },
        { say: 'كمّل الفراغات:', sql: "SELECT *\nFROM gate_log\nWHERE gate = '____'\nAND hour = ____;" }
      ],
      pick: null,
      clue: {
        title: 'المشتبه فيهم',
        text: '3 كروت فتحت باب البرج ساعة السرقة: 104 و117 و122. واحد فيهم الحرامي.',
        values: ['104', '117', '122']
      },
      learned: '`WHERE` بتعدّي على كل سطر وتسأله: إنت ماشي مع الشرط؟ واللي يقول آه بس هو اللي بيظهر.',
      server: "المقارنة هناك غالبًا مابتفرقش بين 'Sun' و 'sun'. هنا بتفرق."
    },

    {
      key: 'ORDER BY',
      title: 'الشمس مستخبية فين؟',
      light: 'الحسين',
      story: 'الشمس سخنة، ومكانها لازم يبان. والكهربا قاطعة، يعني كل المصانع والأفران مطفية. جدول `heat` فيه حرارة كل مكان دلوقتي.',
      goal: 'رتّب كل الأماكن من الأسخن للأبرد حسب `temp`.',
      lesson: '`ORDER BY` بترتّب حسب العمود اللي تختاره، من الصغير للكبير. زوّد `DESC` عشان الكبير يبقى الأول.',
      example: { sql: 'SELECT *\nFROM cars\nORDER BY speed DESC;', says: 'هات العربيات، والأسرع الأول' },
      words: ['ORDER BY', 'DESC', 'LIMIT'],
      uses: ['heat'],
      values: [],
      solution: 'SELECT *\nFROM heat\nORDER BY temp DESC;',
      need: ['place', 'temp'],
      ordered: true,
      must: { word: /\bORDER BY\b/, say: 'النتيجة صح، بس المرحلة دي عشان ORDER BY. خليها هي اللي ترتّب.' },
      wrong(q) {
        if (/\bMAX\b/.test(q.code)) return 'عرفت أعلى حرارة، بس عايزين القايمة كلها مترتبة عشان نقارن الأماكن ببعض.';
        if (/\bWHERE\b/.test(q.code)) return 'إنت شلت أماكن من القايمة. رتّبهم كلهم من غير WHERE.';
        if (!/\bORDER BY\b/.test(q.code)) return 'القراءات صح، بس مش مترتبة. زوّد ORDER BY في الآخر.';
        if (!/\bORDER BY\b.*\bTEMP\b/.test(q.code)) return 'مترتبة، بس مش حسب الحرارة. عمود الحرارة اسمه temp.';
        if (!/\bDESC\b/.test(q.code)) return 'مترتبة بالعكس: الأبرد فوق. زوّد DESC بعد اسم العمود.';
        if (!q.shows('place')) return 'الترتيب صح، بس فين أسماء الأماكن؟ زوّد place.';
        if (!q.shows('temp')) return 'الترتيب صح. زوّد temp كمان عشان نشوف الفرق بينهم.';
      },
      hints: [
        { say: 'رتّب بعمود temp، وافتكر إن الترتيب العادي بيبدأ من الأصغر.' },
        { say: 'كمّل الفراغات:', sql: 'SELECT *\nFROM heat\nORDER BY ____ ____;' }
      ],
      pick: {
        ask: 'أنهي مكان سخونته مش طبيعية؟ دوس عليه.',
        column: 'place',
        answer: 'bakery',
        wrong: {
          sun_tower: 'البرج لسه دافي من أثر الشمس، بس هي مش هناك.',
          koshary_shop: 'دي سخونة الكشري. فيه مكان أسخن بكتير.',
          other: 'المكان ده حرارته عادية. بص على اللي فوق خالص.'
        }
      },
      clue: {
        title: 'مخبأ الشمس',
        text: 'الفرن bakery حرارته 61، مع إن الكهربا قاطعة وهو مطفي. الشمس هناك.',
        values: ["'bakery'"]
      },
      learned: '`ORDER BY` لوحدها من الصغير للكبير، ومع `DESC` بالعكس. ولو عايز أول 3 سطور بس، زوّد `LIMIT 3` في الآخر.',
      server: 'مفيش LIMIT هناك. بتكتب: SELECT TOP 3 * FROM heat ORDER BY temp DESC'
    },

    {
      key: 'GROUP BY',
      title: 'مين راح الفرن؟',
      light: 'المعادي',
      story: 'التاكسي الطاير شغال ببطارية، وبيسجل كل رحلة في جدول `rides`. اللي خبّى الشمس في الفرن أكيد راح هناك كذا مرة يجهّز.',
      goal: 'لكل `card_id`، احسب كام رحلة نزلت عند `bakery`.',
      lesson: '`GROUP BY` بتلم السطور المتشابهة في مجموعة، و `COUNT(*)` بتعدّ كل مجموعة. ولو فيه `WHERE` بتيجي قبلها.',
      example: { sql: 'SELECT color, COUNT(*)\nFROM cars\nWHERE doors = 4\nGROUP BY color;', says: 'لكل لون، كام عربية بأربع أبواب' },
      words: ['GROUP BY', 'COUNT(*)'],
      uses: ['rides'],
      values: ["'bakery'"],
      solution: "SELECT card_id, COUNT(*)\nFROM rides\nWHERE to_place = 'bakery'\nGROUP BY card_id;",
      need: ['card_id', 'COUNT(*)'],
      must: { word: /\bGROUP BY\b/, say: 'النتيجة صح، بس المرحلة دي عشان GROUP BY. جرّب توصل لها بيها.' },
      wrong(q) {
        const groups = /\bGROUP BY\b/.test(q.code), counts = /\bCOUNT\b/.test(q.code);
        if (/\bHAVING\b/.test(q.code)) return 'HAVING شالت كروت من القايمة. عايزين كل الكروت اللي راحت الفرن.';
        if (!groups && counts) return 'ده العدد كله على بعضه. عشان تعدّ لكل كارت لوحده زوّد GROUP BY card_id.';
        if (!groups && q.rows === 16) return 'دي رحلات الفرن سطر سطر. لمّها بـ GROUP BY وعدّها بـ COUNT(*).';
        if (!groups && q.rows === 44) return 'دي كل الرحلات. الأول صفّي رحلات الفرن، وبعدين لمّها وعدّها.';
        if (groups && !/\bWHERE\b/.test(q.code)) return 'ده عدد رحلات كل كارت لأي مكان. صفّي رحلات الفرن بـ WHERE، ومكانها قبل GROUP BY.';
        if (groups && !/\bGROUP BY\b.*\bCARD_ID\b/.test(q.code)) return 'لمّيت حسب عمود تاني. عايزين مجموعة لكل card_id.';
        if (groups && !counts) return 'المجموعات جاهزة، بس من غير عدد. زوّد COUNT(*) في الـ SELECT.';
        if (groups && !q.shows('card_id')) return 'العدد ظاهر، بس بتاع مين؟ زوّد card_id في الـ SELECT.';
      },
      hints: [
        { say: '3 خطوات: صفّي رحلات الفرن، لمّها حسب card_id، وعدّ كل مجموعة.' },
        { say: 'كمّل الفراغات:', sql: "SELECT card_id, COUNT(*)\nFROM rides\nWHERE to_place = '____'\nGROUP BY ____;" }
      ],
      pick: {
        ask: 'قارنها بالدليل ده: مين من المشتبه فيهم رايح جاي على الفرن؟ دوس عليه.',
        show: 1,
        column: 'card_id',
        answer: 117,
        wrong: {
          140: 'الكارت 140 راح أكتر من الكل، بس ماكانش في البرج ساعة السرقة.',
          104: 'ده من المشتبه فيهم، بس راح مرة واحدة. دوّر على اللي رايح جاي.',
          other: 'الكارت ده مش من المشتبه فيهم. شوف الأرقام اللي في الدليل.'
        }
      },
      clue: {
        title: 'الكارت المريب',
        text: 'الكارت 117 كان في البرج ساعة السرقة، وراح الفرن 5 مرات في نفس الليلة.',
        values: ['117']
      },
      learned: '`GROUP BY` بتحوّل سطور كتير لملخص: سطر واحد لكل مجموعة. دي أكتر حاجة هتستخدمها في تحليل البيانات.',
      server: 'أي عمود في الـ SELECT لازم يبقى في GROUP BY أو جوه دالة زي COUNT، وإلا هيطلعلك error.'
    },

    {
      key: 'JOIN',
      title: 'اكشف الاسم',
      light: 'مصر الجديدة',
      story: 'معانا أرقام كروت، والمحكمة عايزة أسامي. الأسامي في جدول `people`، والدخول في `gate_log`، والعمود المشترك بينهم `card_id`.',
      goal: 'هات `name` و `job` و `card_id` لكل اللي فتحوا باب `sun_tower` الساعة 3.',
      lesson: '`JOIN` بتجمع جدولين، و `ON` بتقول إيه العمود اللي بيربطهم. ولو اسم العمود موجود في الاتنين، اكتب قبله اسم الجدول ونقطة.',
      example: { sql: 'SELECT owners.name, cars.color\nFROM cars\nJOIN owners\nON cars.owner_id = owners.owner_id;', says: 'هات لون كل عربية واسم صاحبها' },
      words: ['JOIN', 'ON', '.'],
      uses: ['gate_log', 'people'],
      values: ["'sun_tower'", '3'],
      solution: "SELECT name, job, gate_log.card_id\nFROM gate_log\nJOIN people\nON gate_log.card_id = people.card_id\nWHERE gate = 'sun_tower'\nAND hour = 3;",
      need: ['name', 'job', 'card_id'],
      must: { word: /\bJOIN\b/, say: 'النتيجة صح، بس من غير JOIN. المرحلة دي معمولة عشانها، فجرّب تكتبها بيها.' },
      wrong(q) {
        if (!q.tables.includes('people')) return 'لسه معاك أرقام بس. الأسامي في people: اربطه بـ JOIN.';
        if (!q.tables.includes('gate_log')) return 'دي كل الناس. مين فيهم دخل البرج؟ ده في gate_log: اربطهم بـ JOIN.';
        if (q.rows % 14 === 0 && !/\bON\b|\bUSING\b|\bNATURAL\b/.test(q.code)) return 'من غير ON، كل كارت اتلزق في كل الناس. قول لهم يتربطوا على card_id.';
        if (q.rows === 36) return 'الأسامي ظهرت! بس دي كل الأبواب طول الليل. صفّيها زي ما عملت في المرحلة 2.';
        if (q.rows === 9) return 'دول كل اللي دخلوا البرج طول الليل. فاضل تحدد الساعة 3.';
        if (q.rows === 7) return 'دول كل اللي فتحوا أي باب الساعة 3. فاضل تحدد البرج.';
        if (q.rows === 3) {
          if (!q.shows('name')) return 'قربت جدًا. زوّد name عشان نعرف الأسامي.';
          if (!q.shows('job')) return 'الأسامي ظهرت. زوّد job عشان نعرف بيشتغلوا إيه.';
          if (!q.shows('card_id')) return 'فاضل رقم الكارت عشان نقارنه بالدفتر. اكتب gate_log.card_id.';
        }
      },
      hints: [
        { say: 'ابدأ من gate_log، واربطه بـ people على card_id، وبعدين حط نفس شروط المرحلة 2.' },
        { say: 'كمّل الفراغات:', sql: "SELECT name, job, gate_log.card_id\nFROM gate_log\nJOIN people\nON gate_log.____ = people.____\nWHERE gate = '____'\nAND hour = ____;" }
      ],
      pick: {
        ask: 'الأسامي قدامك والأدلة في الدفتر. مين الحرامي؟ دوس على سطره.',
        column: 'card_id',
        answer: 117,
        wrong: {
          104: 'حازم حارس البرج، وطبيعي يكون هناك. وكارته راح الفرن مرة واحدة بس.',
          122: 'سلمى مهندسة طاقة وجاية صيانة. وكارتها ماراحش الفرن ولا مرة.'
        }
      },
      clue: {
        cheer: 'قفشناه! القضية اتحلت.',
        title: 'الحرامي',
        text: 'شوقي رغيف، فران الحي. كان في البرج ساعة السرقة، والشمس مستخبية في فرنه.',
        values: []
      },
      learned: '`JOIN` بترجّع المعلومة المتقسمة على جدولين لسطر واحد. أي قاعدة بيانات حقيقية متقسمة كده، فهتستخدمها كل يوم.',
      server: 'نفس الكتابة. و JOIN لوحدها هي هي INNER JOIN.'
    }
  ],

  /* ------------------------------------------------------------------
     3) النهاية
     ------------------------------------------------------------------ */
  ending: {
    title: 'الشمس رجعت',
    lines: [
      'الحرامي طلع شوقي رغيف، فران الحي. سرق الشمس عشان يخبز عيش شمسي زي بتاع جدته، والعجين مابيخمرش صح تحت لمبة.',
      'المدينة سامحته بشرط: الشمس تفضل فوق البرج، والفرن ياخد منها ساعة كل يوم.'
    ],
    ranks: [
      { hints: 0,  name: 'محقق أسطوري' },
      { hints: 3,  name: 'محقق شاطر' },
      { hints: 99, name: 'محقق واعد' }
    ],
    ideas: [
      { say: 'مين أكتر 3 كروت ركبوا تاكسي الليلة؟', tip: 'GROUP BY و ORDER BY و LIMIT مع بعض' },
      { say: 'كام واحد ساكن في كل حي؟', tip: 'GROUP BY على جدول people' },
      { say: 'مين فتح باب المتحف، واسمه إيه؟', tip: 'JOIN و WHERE' }
    ]
  }
};

if (typeof module !== 'undefined') module.exports = CASE;
