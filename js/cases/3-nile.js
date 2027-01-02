/* القضية 3 (متقدم): مين شرب النيل؟
   الفكرة: قراءات كل يوم لمدة أسبوعين، فلازم نقارن كل سطر باللي قبله.
   البيانات كتير عشان كده window functions لازمة بجد، مش شكل */

CASES.push({
  id: 'nile',
  level: ['متقدم', 'Advanced'],
  title: ['مين شرب النيل؟', 'Who drank the Nile?'],
  intro: [
    ['بقالها أسبوعين، منسوب النيل بينزل فجأة كل كام ليلة. المراكب قعدت على الطين، والصيادين بيصطادوا كوتشات. فيه 8 محطات مية على الشط، وواحدة فيهم بتسحب في السر.',
     'For two weeks the Nile has dropped suddenly every few nights. Boats sit in the mud, and fishermen catch sneakers. There are 8 water stations on the bank, and one of them is pumping in secret.'],
    ['المرة دي البيانات كتير، والإجابة مش في سطر واحد. محتاج تقارن كل يوم باللي قبله.',
     'This time there is a lot of data, and no single row has the answer. You will have to compare each day with the one before.']
  ],
  teaches: ['LAG', 'WITH', 'strftime', 'PARTITION BY', 'SUM OVER', 'ROW_NUMBER', 'RANK'],

  tables: {

    levels: {
      stage: 1,
      about: ['منسوب النيل كل يوم الصبح', 'The Nile’s level every morning'],
      columns: { day: ['اليوم', 'day'], level: ['المنسوب بالسنتي', 'level in centimeters'] },
      sql: `
        CREATE TABLE levels (day TEXT, level INTEGER);
        INSERT INTO levels VALUES
          ('2190-03-01', 840), ('2190-03-02', 841), ('2190-03-03', 840), ('2190-03-04', 840), ('2190-03-05', 826),
          ('2190-03-06', 827), ('2190-03-07', 826), ('2190-03-08', 807), ('2190-03-09', 808), ('2190-03-10', 808),
          ('2190-03-11', 791), ('2190-03-12', 792), ('2190-03-13', 780), ('2190-03-14', 781);`
    },

    pump_log: {
      stage: 3,
      about: ['كل مرة طلمبة اشتغلت', 'Every time a pump ran'],
      columns: { id: ['رقم التشغيل', 'run number'], station_id: ['رقم المحطة', 'station number'], started_at: ['بدأت إمتى', 'when it started'], minutes: ['اشتغلت كام دقيقة', 'minutes it ran'] },
      sql: `
        CREATE TABLE pump_log (id INTEGER, station_id INTEGER, started_at TEXT, minutes INTEGER);
        INSERT INTO pump_log VALUES
          (1, 6, '2190-03-01 07:40', 74), (2, 7, '2190-03-01 12:20', 49), (3, 8, '2190-03-01 14:15', 36),
          (4, 5, '2190-03-01 17:10', 83), (5, 2, '2190-03-02 13:00', 82), (6, 8, '2190-03-02 13:05', 46),
          (7, 5, '2190-03-02 13:50', 51), (8, 6, '2190-03-02 21:40', 55), (9, 6, '2190-03-03 07:45', 28),
          (10, 5, '2190-03-03 08:40', 47), (11, 2, '2190-03-03 18:30', 76), (12, 8, '2190-03-03 20:40', 62),
          (13, 6, '2190-03-04 09:00', 73), (14, 2, '2190-03-04 14:45', 60), (15, 5, '2190-03-04 15:05', 56),
          (16, 3, '2190-03-04 19:20', 61), (17, NULL, '2190-03-05 02:10', 95), (18, 7, '2190-03-05 08:05', 75),
          (19, 4, '2190-03-05 08:45', 29), (20, 3, '2190-03-05 16:20', 32), (21, 5, '2190-03-05 19:10', 49),
          (22, 6, '2190-03-06 06:15', 57), (23, 5, '2190-03-06 08:00', 47), (24, 2, '2190-03-06 12:40', 39),
          (25, 3, '2190-03-06 18:45', 24), (26, 7, '2190-03-07 08:05', 75), (27, 8, '2190-03-07 13:45', 79),
          (28, 2, '2190-03-07 18:05', 30), (29, 3, '2190-03-07 19:45', 43), (30, NULL, '2190-03-08 02:05', 120),
          (31, 6, '2190-03-08 08:50', 54), (32, 3, '2190-03-08 09:30', 46), (33, 2, '2190-03-08 11:40', 47),
          (34, 5, '2190-03-08 16:40', 26), (35, 3, '2190-03-09 10:10', 89), (36, 4, '2190-03-09 10:10', 30),
          (37, 8, '2190-03-09 18:20', 81), (38, 2, '2190-03-09 20:20', 90), (39, 6, '2190-03-10 06:45', 33),
          (40, 7, '2190-03-10 09:05', 22), (41, 3, '2190-03-10 11:20', 54), (42, 1, '2190-03-10 16:10', 57),
          (43, NULL, '2190-03-11 02:20', 105), (44, 5, '2190-03-11 07:30', 69), (45, 8, '2190-03-11 13:30', 89),
          (46, 4, '2190-03-11 20:50', 33), (47, 1, '2190-03-11 21:50', 52), (48, 6, '2190-03-12 09:00', 87),
          (49, 1, '2190-03-12 10:20', 84), (50, 2, '2190-03-12 16:30', 53), (51, 8, '2190-03-12 19:00', 77),
          (52, NULL, '2190-03-13 02:15', 85), (53, 2, '2190-03-13 06:00', 27), (54, 8, '2190-03-13 09:20', 29),
          (55, 6, '2190-03-13 10:45', 41), (56, 3, '2190-03-13 11:45', 69), (57, 2, '2190-03-14 07:00', 90),
          (58, 8, '2190-03-14 10:10', 64), (59, 1, '2190-03-14 15:30', 71), (60, 7, '2190-03-14 20:15', 82);`
    },

    meters: {
      stage: 4,
      about: ['قراية عداد كل محطة كل يوم. العداد بيزيد بس', 'Each station’s meter, every day. The meter only goes up'],
      columns: { id: ['رقم القراية', 'reading number'], station_id: ['رقم المحطة', 'station number'], day: ['اليوم', 'day'], reading: ['رقم العداد', 'meter reading'] },
      sql: `
        CREATE TABLE meters (id INTEGER, station_id INTEGER, day TEXT, reading INTEGER);
        INSERT INTO meters VALUES
          (1, 1, '2190-03-01', 21480), (2, 2, '2190-03-01', 18210), (3, 3, '2190-03-01', 60350), (4, 4, '2190-03-01', 24900),
          (5, 5, '2190-03-01', 33120), (6, 6, '2190-03-01', 20770), (7, 7, '2190-03-01', 38640), (8, 8, '2190-03-01', 19930),
          (9, 1, '2190-03-02', 21593), (10, 2, '2190-03-02', 18291), (11, 3, '2190-03-02', 60642), (12, 4, '2190-03-02', 24992),
          (13, 5, '2190-03-02', 33277), (14, 6, '2190-03-02', 20893), (15, 7, '2190-03-02', 38804), (16, 8, '2190-03-02', 20011),
          (17, 1, '2190-03-03', 21701), (18, 2, '2190-03-03', 18391), (19, 3, '2190-03-03', 60958), (20, 4, '2190-03-03', 25107),
          (21, 5, '2190-03-03', 33423), (22, 6, '2190-03-03', 21014), (23, 7, '2190-03-03', 38943), (24, 8, '2190-03-03', 20120),
          (25, 1, '2190-03-04', 21813), (26, 2, '2190-03-04', 18470), (27, 3, '2190-03-04', 61286), (28, 4, '2190-03-04', 25202),
          (29, 5, '2190-03-04', 33578), (30, 6, '2190-03-04', 21143), (31, 7, '2190-03-04', 39088), (32, 8, '2190-03-04', 20208),
          (33, 1, '2190-03-05', 21921), (34, 2, '2190-03-05', 18552), (35, 3, '2190-03-05', 61593), (36, 4, '2190-03-05', 26216),
          (37, 5, '2190-03-05', 33720), (38, 6, '2190-03-05', 21255), (39, 7, '2190-03-05', 39249), (40, 8, '2190-03-05', 20298),
          (41, 1, '2190-03-06', 22046), (42, 2, '2190-03-06', 18651), (43, 3, '2190-03-06', 61929), (44, 4, '2190-03-06', 26327),
          (45, 5, '2190-03-06', 33873), (46, 6, '2190-03-06', 21372), (47, 7, '2190-03-06', 39414), (48, 8, '2190-03-06', 20403),
          (49, 1, '2190-03-07', 22148), (50, 2, '2190-03-07', 18738), (51, 3, '2190-03-07', 62220), (52, 4, '2190-03-07', 26430),
          (53, 5, '2190-03-07', 34019), (54, 6, '2190-03-07', 21491), (55, 7, '2190-03-07', 39550), (56, 8, '2190-03-07', 20510),
          (57, 1, '2190-03-08', 22270), (58, 2, '2190-03-08', 18825), (59, 3, '2190-03-08', 62557), (60, 4, '2190-03-08', 27715),
          (61, 5, '2190-03-08', 34176), (62, 6, '2190-03-08', 21599), (63, 7, '2190-03-08', 39693), (64, 8, '2190-03-08', 20597),
          (65, 1, '2190-03-09', 22366), (66, 2, '2190-03-09', 18904), (67, 3, '2190-03-09', 62883), (68, 4, '2190-03-09', 27824),
          (69, 5, '2190-03-09', 34303), (70, 6, '2190-03-09', 21716), (71, 7, '2190-03-09', 39829), (72, 8, '2190-03-09', 20687),
          (73, 1, '2190-03-10', 22479), (74, 2, '2190-03-10', 18985), (75, 3, '2190-03-10', 63215), (76, 4, '2190-03-10', 27915),
          (77, 5, '2190-03-10', 34426), (78, 6, '2190-03-10', 21810), (79, 7, '2190-03-10', 39993), (80, 8, '2190-03-10', 20793),
          (81, 1, '2190-03-11', 22582), (82, 2, '2190-03-11', 19067), (83, 3, '2190-03-11', 63538), (84, 4, '2190-03-11', 29007),
          (85, 5, '2190-03-11', 34583), (86, 6, '2190-03-11', 21910), (87, 7, '2190-03-11', 40135), (88, 8, '2190-03-11', 20902),
          (89, 1, '2190-03-12', 22706), (90, 2, '2190-03-12', 19143), (91, 3, '2190-03-12', 63856), (92, 4, '2190-03-12', 29094),
          (93, 5, '2190-03-12', 34717), (94, 6, '2190-03-12', 22024), (95, 7, '2190-03-12', 40297), (96, 8, '2190-03-12', 21007),
          (97, 1, '2190-03-13', 22825), (98, 2, '2190-03-13', 19234), (99, 3, '2190-03-13', 64159), (100, 4, '2190-03-13', 29988),
          (101, 5, '2190-03-13', 34877), (102, 6, '2190-03-13', 22128), (103, 7, '2190-03-13', 40435), (104, 8, '2190-03-13', 21112),
          (105, 1, '2190-03-14', 22946), (106, 2, '2190-03-14', 19333), (107, 3, '2190-03-14', 64493), (108, 4, '2190-03-14', 30092),
          (109, 5, '2190-03-14', 35027), (110, 6, '2190-03-14', 22255), (111, 7, '2190-03-14', 40565), (112, 8, '2190-03-14', 21193);`
    },

    stolen: {
      stage: 5,
      about: ['بندق طرح السحب العادي، وده المسروق في كل ليلة', 'Bondok took out the normal use. This is what was stolen each night'],
      columns: { day: ['الليلة', 'night'], cubic: ['متر مكعب', 'cubic meters'] },
      sql: `
        CREATE TABLE stolen (day TEXT, cubic INTEGER);
        INSERT INTO stolen VALUES ('2190-03-05', 900), ('2190-03-08', 1200), ('2190-03-11', 1000), ('2190-03-13', 800);`
    },

    entries: {
      stage: 6,
      about: ['مين دخل أنهي محطة، وإمتى', 'Who entered which station, and when'],
      columns: { id: ['رقم الدخول', 'entry number'], person_id: ['رقم الشخص', 'person number'], station_id: ['رقم المحطة', 'station number'], day: ['اليوم', 'day'], hour: ['الساعة', 'hour'] },
      sql: `
        CREATE TABLE entries (id INTEGER, person_id INTEGER, station_id INTEGER, day TEXT, hour INTEGER);
        INSERT INTO entries VALUES
          (1, 303, 4, '2190-03-01', 6), (2, 301, 4, '2190-03-01', 9), (3, 310, 7, '2190-03-01', 10), (4, 303, 4, '2190-03-02', 6),
          (5, 306, 5, '2190-03-02', 7), (6, 301, 4, '2190-03-02', 9), (7, 302, 4, '2190-03-02', 11), (8, 303, 4, '2190-03-03', 6),
          (9, 308, 3, '2190-03-03', 7), (10, 301, 4, '2190-03-03', 9), (11, 301, 1, '2190-03-03', 10), (12, 303, 4, '2190-03-04', 6),
          (13, 301, 4, '2190-03-04', 9), (14, 302, 1, '2190-03-04', 12), (15, 305, 4, '2190-03-05', 1), (16, 303, 4, '2190-03-05', 6),
          (17, 301, 4, '2190-03-05', 9), (18, 302, 2, '2190-03-05', 13), (19, 308, 4, '2190-03-05', 15), (20, 303, 4, '2190-03-06', 6),
          (21, 302, 3, '2190-03-06', 9), (22, 301, 7, '2190-03-06', 14), (23, 308, 4, '2190-03-06', 15), (24, 309, 2, '2190-03-06', 18),
          (25, 304, 2, '2190-03-07', 5), (26, 303, 4, '2190-03-07', 6), (27, 301, 4, '2190-03-07', 9), (28, 305, 4, '2190-03-08', 1),
          (29, 303, 4, '2190-03-08', 6), (30, 301, 4, '2190-03-08', 9), (31, 302, 4, '2190-03-08', 11), (32, 308, 4, '2190-03-08', 15),
          (33, 303, 4, '2190-03-09', 6), (34, 308, 3, '2190-03-09', 7), (35, 301, 4, '2190-03-09', 9), (36, 302, 5, '2190-03-09', 10),
          (37, 303, 4, '2190-03-10', 6), (38, 302, 6, '2190-03-10', 16), (39, 309, 4, '2190-03-10', 17), (40, 305, 4, '2190-03-11', 1),
          (41, 304, 8, '2190-03-11', 5), (42, 303, 4, '2190-03-11', 6), (43, 301, 4, '2190-03-11', 9), (44, 308, 4, '2190-03-11', 15),
          (45, 303, 4, '2190-03-12', 6), (46, 301, 4, '2190-03-12', 9), (47, 302, 4, '2190-03-12', 11), (48, 310, 3, '2190-03-12', 12),
          (49, 307, 8, '2190-03-12', 13), (50, 305, 4, '2190-03-13', 1), (51, 303, 4, '2190-03-13', 6), (52, 306, 6, '2190-03-13', 8),
          (53, 302, 7, '2190-03-13', 12), (54, 309, 1, '2190-03-13', 18), (55, 303, 4, '2190-03-14', 6), (56, 304, 6, '2190-03-14', 6),
          (57, 308, 3, '2190-03-14', 7), (58, 302, 8, '2190-03-14', 9), (59, 307, 2, '2190-03-14', 14), (60, 310, 5, '2190-03-14', 15),
          (61, 303, 4, '2190-03-14', 20);`
    },

    nights: {
      stage: 8,
      about: ['ليالي السرقة الأربعة', 'The four nights of the theft'],
      columns: { day: ['الليلة', 'night'] },
      sql: `
        CREATE TABLE nights (day TEXT);
        INSERT INTO nights VALUES ('2190-03-05'), ('2190-03-08'), ('2190-03-11'), ('2190-03-13');`
    },

    people: {
      stage: 8,
      about: ['الناس اللي دخلوا المحطات', 'The people who entered the stations'],
      columns: { id: ['رقم الشخص', 'person number'], name: ['الاسم', 'name'], job: ['الشغلانة', 'job'] },
      sql: `
        CREATE TABLE people (id INTEGER, name TEXT, job TEXT);
        INSERT INTO people VALUES
          (301, '[سيد ماسورة|Sayed Pipe]', '[سباك|Plumber]'),
          (302, '[عواطف عداد|Awatef Meter]', '[مفتشة عدادات|Meter inspector]'),
          (303, '[بيومي مفتاح|Bayoumi Key]', '[حارس محطة|Station guard]'),
          (304, '[شريف صنارة|Sherif Hook]', '[صياد|Fisherman]'),
          (305, '[لبنى قوقعة|Lobna Shell]', '[دكتورة حيوانات|Vet]'),
          (306, '[جابر مركب|Gaber Boat]', '[مراكبي|Boatman]'),
          (307, '[نهى قصب|Noha Cane]', '[صاحبة عصير قصب|Juice shop owner]'),
          (308, '[عادل بطيخة|Adel Melon]', '[فلاح|Farmer]'),
          (309, '[رشا موجة|Rasha Wave]', '[مدربة سباحة|Swimming coach]'),
          (310, '[منير رمل|Mounir Sand]', '[مهندس سدود|Dam engineer]');`
    },

    stations: {
      stage: 9,
      about: ['المحطات وسعة كل واحدة', 'The stations and how much each can pump'],
      columns: { id: ['رقم المحطة', 'station number'], place: ['المكان', 'place'], capacity: ['السعة في اليوم', 'daily capacity'] },
      sql: `
        CREATE TABLE stations (id INTEGER, place TEXT, capacity INTEGER);
        INSERT INTO stations VALUES
          (1, 'shubra', 150), (2, 'zamalek', 120), (3, 'farm', 400), (4, 'maadi', 180),
          (5, 'giza', 200), (6, 'imbaba', 160), (7, 'helwan', 220), (8, 'dokki', 140);`
    }
  },

  stages: [

    {
      key: 'LAG',
      title: ['المنسوب نزل إمتى؟', 'When did it drop?'],
      story: ['`levels` فيها منسوب النيل كل يوم الصبح. الرقم لوحده مش مفيد: اللي يهمنا الفرق بينه وبين امبارح.',
              '`levels` has the Nile’s level every morning. The number alone says little. What matters is how it differs from the day before.'],
      goal: ['لكل `day`، اعرض الـ `level` ناقص الـ `level` بتاع اليوم اللي قبله، والعمود اسمه `change`.', 'For each `day`, show `level` minus the previous day’s `level`, in a column named `change`.'],
      lesson: ['`LAG(level)` بتجيب القيمة من السطر اللي قبل ده. بس «قبل» حسب إيه؟ دي اللي بتقولها `OVER (ORDER BY day)`.',
               '`LAG(level)` fetches the value from the row before this one. “Before” in what order? That is what `OVER (ORDER BY day)` says.'],
      example: { sql: 'SELECT month,\n  sales - LAG(sales)\n  OVER (ORDER BY month) AS growth\nFROM shop;', says: ['المبيعات زادت كام عن الشهر اللي قبله', 'How much sales grew since the month before'] },
      words: ['LAG(level)', 'OVER', '(', 'ORDER BY', ')', '-', 'AS'],
      uses: ['levels'],
      values: ['change'],
      starter: 'SELECT day, level\nFROM levels',
      solution: 'SELECT day,\n  level - LAG(level) OVER (ORDER BY day) AS change\nFROM levels;',
      need: ['day', 'change'],
      must: 'LAG',
      wrong: [
        [q => !q.has('LAG'), 'دي المناسيب نفسها. محتاج تطرح منها LAG(level) عشان يطلع الفرق.', 'Those are the levels themselves. Subtract LAG(level) to get the difference.'],
        [q => /\) - LEVEL|LAG.* - LEVEL/.test(q.code), 'الطرح معكوس: امبارح ناقص النهارده. اكتب level الأول.', 'The subtraction is backwards: yesterday minus today. Put level first.'],
        [q => /LAG/.test(q.code) && !/ - /.test(q.code), 'كده جبت منسوب امبارح. فاضل تطرحه من منسوب النهارده.', 'That is yesterday’s level. Now subtract it from today’s.'],
        [q => q.has('DESC'), 'الترتيب معكوس، فـ LAG بتجيب اليوم اللي بعده. شيل DESC من OVER.', 'The order is reversed, so LAG fetches the next day. Remove DESC from OVER.']
      ],
      hints: [
        { say: ['العمود الجديد شكله: level ناقص LAG(level)، وبعدها OVER وبين قوسين الترتيب.', 'The new column looks like this: level minus LAG(level), then OVER with the order in parentheses.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT day,\n  level - ____ OVER (ORDER BY ____) AS change\nFROM levels;' }
      ],
      pick: {
        ask: ['أنهي يوم المنسوب نزل فيه أكتر من أي يوم تاني؟ دوس عليه.', 'On which day did the level drop the most? Tap it.'],
        column: 'day',
        answer: '2190-03-08',
        wrong: [
          ['2190-03-01', 'ده أول يوم، فمفيش يوم قبله نقارن بيه. عشان كده NULL.', 'That is the first day, so there is nothing before it to compare with. That is why it is NULL.'],
          ['*', 'فيه يوم نزل أكتر من كده. دوّر على أكبر رقم بالسالب.', 'Another day dropped more. Look for the biggest negative number.']
        ]
      },
      clue: {
        title: ['أكبر نزلة', 'The biggest drop'],
        text: ['ليلة 8 مارس، النيل نزل 19 سنتي مرة واحدة. العادي إنه يتحرك سنتي واحد بس.', 'On the night of March 8 the Nile fell 19 centimeters at once. Normally it moves by one.'],
        values: []
      },
      learned: ['دي أول window function ليك: بتحسب حاجة من سطور حوالين السطر، من غير ما تضيّع السطور زي GROUP BY.',
                'That was your first window function: it computes from the rows around each row, without collapsing them the way GROUP BY does.'],
      server: ['نفس الكتابة بالظبط. وأخوها LEAD بيجيب السطر اللي بعده.', 'Exactly the same. Its sibling LEAD fetches the row after.'],
      news: ['المية عليت 10 سم', 'The water rose 10 cm']
    },

    {
      key: 'WITH',
      title: ['ليالي السرقة', 'The nights of the theft'],
      story: ['عايزين الليالي اللي نزل فيها المنسوب جامد بس. الطبيعي تقول `WHERE change < -10`، بس `WHERE` بتشتغل قبل ما الـ window تتحسب، فمش هتشوف العمود.',
              'We only want the nights with a big drop. You would expect `WHERE change < -10` to do it, but `WHERE` runs before the window is computed, so it cannot see that column.'],
      goal: ['هات `day` و `change` للأيام اللي المنسوب نزل فيها أكتر من 10 سنتي.', 'Show `day` and `change` for the days when the level fell by more than 10 centimeters.'],
      lesson: ['`WITH` بتدي الـ query اسم، وبعدها تسأل الاسم ده كأنه جدول. كده الحساب يخلص الأول، وبعدين تصفّي براحتك.',
               '`WITH` gives a query a name, and then you can query that name like a table. So the computing finishes first, and then you filter freely.'],
      example: { sql: 'WITH monthly AS (\n  SELECT month, SUM(price) AS total\n  FROM cars\n  GROUP BY month\n)\nSELECT *\nFROM monthly\nWHERE total > 1000;', says: ['احسب مجموع كل شهر، وبعدها هات الكبير', 'Total each month, then keep the big ones'] },
      words: ['WITH', 'AS', '(', ')', '<'],
      uses: ['levels'],
      values: ['changes', 'change', '-10'],
      starter: 'WITH changes AS (\n  SELECT day,\n    level - LAG(level) OVER (ORDER BY day) AS change\n  FROM levels\n)\n',
      solution: 'WITH changes AS (\n  SELECT day,\n    level - LAG(level) OVER (ORDER BY day) AS change\n  FROM levels\n)\nSELECT day, change\nFROM changes\nWHERE change < -10;',
      need: ['day', 'change'],
      wrong: [
        [q => q.rows === 14, 'دي كل الأيام. زوّد WHERE في الآخر على عمود change.', 'Those are all the days. Add a WHERE at the end, on the change column.'],
        [q => / > - 10/.test(q.code), 'النزول رقم بالسالب: -19 أصغر من -10. استخدم <.', 'A drop is a negative number: -19 is smaller than -10. Use <.'],
        [q => q.rows === 0, 'النزول بيطلع بالسالب. الشرط يبقى أقل من -10.', 'A drop comes out negative. The condition is less than -10.']
      ],
      hints: [
        { say: ['الجزء اللي بين القوسين جاهز واسمه changes. اكتب بعده SELECT عادية منه.', 'The part in parentheses is ready and it is called changes. After it, write a normal SELECT from it.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'WITH changes AS (\n  SELECT day,\n    level - LAG(level) OVER (ORDER BY day) AS change\n  FROM levels\n)\nSELECT day, change\nFROM ____\nWHERE ____ < ____;' }
      ],
      clue: {
        title: ['4 ليالي', 'Four nights'],
        text: ['السرقة حصلت 4 مرات: 5 و8 و11 و13 مارس.', 'The theft happened 4 times: March 5, 8, 11 and 13.'],
        values: []
      },
      learned: ['WITH بتخلي الـ query الطويلة تتقرا زي خطوات. لو الـ query بقت صعبة عليك، قسّمها بـ WITH.',
                'WITH makes a long query read like steps. When a query gets hard to follow, split it with WITH.'],
      server: ['نفس الكتابة بالظبط. واسمها هناك CTE.', 'Exactly the same. There it is usually called a CTE.'],
      news: ['المية عليت 20 سم', 'The water rose 20 cm']
    },

    {
      key: 'strftime',
      title: ['الساعة كام بالظبط؟', 'At what time exactly?'],
      story: ['`pump_log` فيها كل مرة طلمبة اشتغلت، بس التاريخ والوقت مكتوبين مع بعض في `started_at`. عايزين نعرف فيه ساعة غريبة ولا لأ.',
              '`pump_log` has every time a pump ran, but the date and time are together in `started_at`. We want to know if any hour looks strange.'],
      goal: ['لكل ساعة من اليوم، احسب الطلمبات اشتغلت كام مرة.', 'For each hour of the day, count how many times pumps ran.'],
      lesson: ["`strftime` بتاخد حتة من التاريخ: `'%H'` الساعة، و `'%d'` اليوم، و `'%m'` الشهر. وتقدر تجمع بيها في `GROUP BY`.",
               "`strftime` takes a piece of a date: `'%H'` is the hour, `'%d'` the day, `'%m'` the month. You can use it in `GROUP BY` too."],
      example: { sql: "SELECT strftime('%m', sold_at) AS month,\n  COUNT(*)\nFROM cars\nGROUP BY month;", says: ['كام عربية اتباعت في كل شهر', 'How many cars were sold each month'] },
      words: ['strftime(', ',', ')', 'AS', 'COUNT(*)', 'GROUP BY'],
      uses: ['pump_log'],
      values: ["'%H'", 'hour'],
      solution: "SELECT strftime('%H', started_at) AS hour, COUNT(*)\nFROM pump_log\nGROUP BY hour;",
      need: ['hour', 'COUNT(*)'],
      wrong: [
        [q => q.strings.includes('%h'), 'حرف الساعة كبير: %H مش %h.', 'The letter for the hour is a capital: %H, not %h.'],
        [q => q.rows > 24, 'كل تشغيل طلع في سطر لوحده. خد الساعة بس من started_at بـ strftime، وجمّع بيها.', 'Every run got its own row. Take only the hour from started_at with strftime, and group by that.'],
        [q => q.rows === 14, 'كده جمّعت باليوم. الساعة حرفها %H كبيرة.', 'That groups by day. The hour is a capital %H.'],
        [q => q.rows === 1, 'كله في سطر واحد. زوّد GROUP BY بالساعة.', 'It is all in one row. Add GROUP BY the hour.']
      ],
      hints: [
        { say: ["العمود الأول strftime('%H', started_at)، واديله اسم بـ AS، وجمّع بالاسم ده.", "The first column is strftime('%H', started_at). Name it with AS and group by that name."] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: "SELECT strftime('____', started_at) AS hour, COUNT(*)\nFROM pump_log\nGROUP BY ____;" }
      ],
      pick: {
        ask: ['الطلمبات بتشتغل من الصبح لبالليل. دوس على الساعة اللي مالهاش لازمة.', 'Pumps run from morning to evening. Tap the hour that makes no sense.'],
        column: 'hour',
        answer: '02',
        wrong: [['*', 'دي ساعة شغل عادية. دوّر على وقت الناس فيه نايمة.', 'That is a normal working hour. Look for a time when people are asleep.']]
      },
      clue: {
        title: ['الساعة 2 بالليل', '2 in the morning'],
        text: ['الطلمبة اشتغلت 4 مرات الساعة 2 بالليل، وحد مسح رقم المحطة من السجل. لازم نعرفها من العدادات.', 'A pump ran 4 times at 2 a.m., and someone erased the station number from the log. We will have to find it from the meters.'],
        values: []
      },
      learned: ['أغلب أسئلة الشغل فيها وقت: أكتر ساعة زحمة، أكتر يوم مبيعات. وكلها بتبدأ بإنك تاخد حتة من التاريخ وتجمّع بيها.',
                'Most questions at work involve time: the busiest hour, the best sales day. They all start by taking a piece of the date and grouping by it.'],
      server: ['مفيش strftime هناك. بتكتب: DATEPART(hour, started_at)، وبتكررها هي نفسها في GROUP BY بدل الاسم الجديد.', 'There is no strftime there. You write DATEPART(hour, started_at), and repeat it in GROUP BY instead of the new name.'],
      news: ['المية عليت 30 سم', 'The water rose 30 cm']
    },

    {
      key: 'PARTITION BY',
      title: ['أنهي محطة؟', 'Which station?'],
      story: ['`meters` فيها قراية كل محطة كل يوم. العداد بيزيد بس، فالسحب هو الفرق عن امبارح. شغّل اللي في المحرر: الأرقام ملخبطة، لأن `LAG` بتطرح محطة من محطة.',
              '`meters` has each station’s reading every day. The meter only goes up, so the use is the difference from yesterday. Run what is in the editor: the numbers are a mess, because `LAG` subtracts one station from another.'],
      goal: ['احسب سحب كل محطة كل يوم في عمود `used`، واعرض الأكبر الأول.', 'Work out each station’s daily use in a column named `used`, and put the biggest first.'],
      lesson: ['`PARTITION BY` بتقسم السطور لمجموعات، والـ window بتبدأ من جديد في كل مجموعة. يعني `LAG` هتبص على نفس المحطة بس.',
               '`PARTITION BY` splits the rows into groups, and the window starts over in each one. So `LAG` only looks at the same station.'],
      example: { sql: 'SELECT city, month,\n  sales - LAG(sales) OVER (\n    PARTITION BY city\n    ORDER BY month\n  ) AS growth\nFROM shop;', says: ['زيادة كل مدينة عن شهرها اللي قبله', 'Each city’s growth since its own previous month'] },
      words: ['PARTITION BY', 'ORDER BY', 'DESC', 'LAG(reading)', 'OVER', '(', ')', '-', 'AS'],
      uses: ['meters'],
      values: ['used'],
      starter: 'SELECT station_id, day,\n  reading - LAG(reading) OVER (\n    ORDER BY day\n  ) AS used\nFROM meters',
      solution: 'SELECT station_id, day,\n  reading - LAG(reading) OVER (\n    PARTITION BY station_id\n    ORDER BY day\n  ) AS used\nFROM meters\nORDER BY used DESC;',
      need: ['station_id', 'day', 'used'],
      ordered: ['used'],
      must: 'PARTITION BY',
      wrong: [
        [q => !q.has('PARTITION BY'), 'لسه بتطرح محطة من محطة. جوه OVER، قبل ORDER BY، زوّد PARTITION BY station_id.', 'You are still subtracting one station from another. Inside OVER, before ORDER BY, add PARTITION BY station_id.'],
        [q => /PARTITION BY DAY/.test(q.code), 'كده قسمت بالأيام. عايزين كل محطة لوحدها: PARTITION BY station_id.', 'That splits by day. We want each station on its own: PARTITION BY station_id.'],
        [q => !/\) AS \w+ FROM METERS.*ORDER BY/.test(q.code) && !/FROM METERS.*ORDER BY/.test(q.code), 'السحب مظبوط. فاضل ترتّب في الآخر بـ ORDER BY used DESC.', 'The use is right. Now sort at the end with ORDER BY used DESC.'],
        [q => !/ORDER BY \w+ DESC/.test(q.code), 'الأقل فوق. زوّد DESC في آخر سطر.', 'The smallest is on top. Add DESC to the last line.']
      ],
      hints: [
        { say: ['حاجتين ناقصين: سطر جوه OVER بيقسم المحطات، وسطر في الآخر بيرتّب.', 'Two things are missing: a line inside OVER that splits the stations, and a line at the end that sorts.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT station_id, day,\n  reading - LAG(reading) OVER (\n    PARTITION BY ____\n    ORDER BY day\n  ) AS used\nFROM meters\nORDER BY ____ DESC;' }
      ],
      pick: {
        ask: ['أنهي محطة سحبت في الليالي دي أكتر من الطبيعي بكتير؟ دوس عليها.', 'Which station used far more than normal on those nights? Tap it.'],
        column: 'station_id',
        answer: 4,
        wrong: [[3, 'دي المزرعة، وبتسحب كتير كل يوم. دوّر على اللي سحبها عالي في ليالي السرقة بس.', 'That is the farm, and it uses a lot every day. Look for the one that jumps only on the theft nights.'], ['*', 'السحب ده عادي. بص على أول 4 سطور.', 'That use is normal. Look at the first 4 rows.']]
      },
      clue: {
        title: ['المحطة 4', 'Station 4'],
        text: ['المحطة 4 سحبت حوالي 10 أضعاف العادي، وفي ليالي السرقة الأربعة بس.', 'Station 4 pumped about 10 times its normal use, and only on the four nights of the theft.'],
        values: ['4']
      },
      learned: ['السؤال ده هو هو «مبيعات كل فرع عن الشهر اللي قبله». من غير PARTITION BY هتقارن فرع بفرع وانت مش واخد بالك.',
                'This is the same as asking how each branch sold compared to its own last month. Without PARTITION BY you compare branches with each other and never notice.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['المية عليت 40 سم', 'The water rose 40 cm']
    },

    {
      key: 'SUM() OVER',
      title: ['المية راحت فين؟', 'Where did the water go?'],
      story: ['فيه حمام سباحة قديم ومقفول جنب المحطة 4، وسعته 3000 متر مكعب. بندق حسب المسروق كل ليلة في `stolen`. إمتى اتملى؟',
              'There is an old, closed swimming pool next to station 4, and it holds 3000 cubic meters. Bondok worked out what was stolen each night in `stolen`. When did the pool fill up?'],
      goal: ['لكل `day`، اعرض `cubic` والمجموع من أول ليلة لحد الليلة دي، والعمود اسمه `total`.', 'For each `day`, show `cubic` and the sum from the first night up to that night, in a column named `total`.'],
      lesson: ['`SUM` مع `OVER (ORDER BY ...)` بتجمع سطر ورا سطر بدل ما تدّيك رقم واحد. اسمه مجموع تراكمي.',
               '`SUM` with `OVER (ORDER BY ...)` adds up row after row instead of giving one number. It is called a running total.'],
      example: { sql: 'SELECT month, sales,\n  SUM(sales) OVER (ORDER BY month) AS so_far\nFROM shop;', says: ['المبيعات من أول السنة لحد كل شهر', 'Sales from the start of the year up to each month'] },
      words: ['SUM(cubic)', 'OVER', '(', 'ORDER BY', ')', 'AS'],
      uses: ['stolen'],
      values: ['total'],
      solution: 'SELECT day, cubic,\n  SUM(cubic) OVER (ORDER BY day) AS total\nFROM stolen;',
      need: ['day', 'total'],
      must: 'OVER',
      wrong: [
        [q => q.rows === 1, 'ده المجموع كله في سطر واحد. زوّد OVER (ORDER BY day) بعد SUM عشان يبقى ليلة ورا ليلة.', 'That is the whole total in one row. Add OVER (ORDER BY day) after SUM to get it night by night.'],
        [q => q.has('GROUP BY'), 'GROUP BY بتحسب كل ليلة لوحدها. المجموع التراكمي محتاج OVER.', 'GROUP BY totals each night on its own. A running total needs OVER.'],
        [q => /OVER \( \)/.test(q.code), 'OVER فاضية بتجمع كله في كل سطر. حط جواها ORDER BY day.', 'An empty OVER puts the full total on every row. Put ORDER BY day inside it.'],
        [q => q.has('DESC'), 'كده بيجمع من الآخر للأول. شيل DESC.', 'That adds up from the end to the start. Remove DESC.']
      ],
      hints: [
        { say: ['نفس شكل LAG، بس الدالة SUM: اسم الدالة، وبعدها OVER، وبعدها الترتيب.', 'The same shape as LAG, but the function is SUM: the function, then OVER, then the order.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT day, cubic,\n  SUM(____) OVER (ORDER BY ____) AS total\nFROM stolen;' }
      ],
      pick: {
        ask: ['الحمام بيشيل 3000. دوس على الليلة اللي اتملى فيها.', 'The pool holds 3000. Tap the night it filled up.'],
        column: 'day',
        answer: '2190-03-11',
        wrong: [['2190-03-13', 'الليلة دي كان مليان خلاص. فمية الليلة دي راحت فين؟', 'It was already full by then. So where did that night’s water go?'], ['*', 'المجموع لسه ماوصلش 3000. بص على عمود total.', 'The total had not reached 3000 yet. Look at the total column.']]
      },
      clue: {
        title: ['الحمام القديم', 'The old pool'],
        text: ['الحمام اتملى ليلة 11 مارس. بس الطلمبة اشتغلت تاني يوم 13: فيه حاجة جوه بتشرب!', 'The pool was full on March 11. But the pump ran again on the 13th: something in there is drinking!'],
        values: []
      },
      learned: ['المجموع التراكمي بيجاوب على «إمتى وصلنا»: إمتى حققنا التارجت، وإمتى الميزانية خلصت.',
                'A running total answers “when did we get there”: when the target was reached, when the budget ran out.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['المية عليت 50 سم', 'The water rose 50 cm']
    },

    {
      key: 'ROW_NUMBER',
      title: ['المفتاح مع مين؟', 'Who has the key?'],
      story: ['كل محطة ليها مفتاح واحد، وبيفضل مع آخر واحد دخلها. الدخول كله في `entries`. اللي في المحرر بيرقّم دخول كل محطة، والأحدث رقمه 1.',
              'Each station has one key, and it stays with the last person who went in. All entries are in `entries`. The editor numbers each station’s entries, and the newest is number 1.'],
      goal: ['هات آخر دخول لكل محطة: `station_id` و `person_id`، بسطر واحد لكل محطة.', 'Show the last entry for each station: `station_id` and `person_id`, one row per station.'],
      lesson: ['`ROW_NUMBER()` بترقّم السطور جوه كل مجموعة: 1 و2 و3. ولو صفّيت على رقم 1، خدت أول سطر من كل مجموعة.',
               '`ROW_NUMBER()` numbers the rows inside each group: 1, 2, 3. Keep only number 1 and you have the first row of every group.'],
      example: { sql: 'WITH numbered AS (\n  SELECT owner_id, color,\n    ROW_NUMBER() OVER (\n      PARTITION BY owner_id\n      ORDER BY bought_at DESC\n    ) AS n\n  FROM cars\n)\nSELECT *\nFROM numbered\nWHERE n = 1;', says: ['آخر عربية اشتراها كل واحد', 'The last car each person bought'] },
      words: ['WITH', 'AS', '(', ')', 'ROW_NUMBER()'],
      uses: ['entries'],
      values: ['numbered', 'n', '1'],
      starter: '  SELECT station_id, person_id, day, hour,\n    ROW_NUMBER() OVER (\n      PARTITION BY station_id\n      ORDER BY day DESC, hour DESC\n    ) AS n\n  FROM entries',
      solution: 'WITH numbered AS (\n  SELECT station_id, person_id, day, hour,\n    ROW_NUMBER() OVER (\n      PARTITION BY station_id\n      ORDER BY day DESC, hour DESC\n    ) AS n\n  FROM entries\n)\nSELECT *\nFROM numbered\nWHERE n = 1;',
      need: ['station_id', 'person_id'],
      wrong: [
        [q => q.rows === 61 && !q.has('WITH'), 'الترقيم جاهز. لفّه في WITH واديله اسم، وبعدها هات منه n = 1.', 'The numbering is ready. Wrap it in WITH, give it a name, and then take n = 1 from it.'],
        [q => q.rows === 61, 'دي كل السطور. زوّد في الآخر WHERE n = 1.', 'Those are all the rows. Add WHERE n = 1 at the end.'],
        [q => q.rows === 8, 'سطر لكل محطة، بس مش آخر واحد دخل. الترتيب لازم يبقى باليوم والساعة، والأحدث الأول.', 'One row per station, but not the last person in. Order by day and hour, newest first.']
      ],
      hints: [
        { say: ['زي مرحلة WITH بالظبط: القديم بين قوسين وله اسم، وبعده SELECT بشرط.', 'Exactly like the WITH stage: the old query in parentheses with a name, then a SELECT with a condition.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'WITH numbered AS (\n  SELECT station_id, person_id, day, hour,\n    ROW_NUMBER() OVER (\n      PARTITION BY station_id\n      ORDER BY day DESC, hour DESC\n    ) AS n\n  FROM entries\n)\nSELECT *\nFROM ____\nWHERE ____ = 1;' }
      ],
      pick: {
        ask: ['مين معاه مفتاح المحطة 4؟ دوس على سطره.', 'Who has the key to station 4? Tap the row.'],
        column: 'station_id',
        answer: 4,
        wrong: [['*', 'دي محطة تانية. إحنا بندوّر على المحطة 4.', 'That is another station. We are looking for station 4.']]
      },
      clue: {
        title: ['المفتاح', 'The key'],
        text: ['مفتاح المحطة 4 مع 303، الحارس. وبيقول إنه بيسلّفه لأي حد يطلبه!', 'The key to station 4 is with 303, the guard. And he says he lends it to anyone who asks!'],
        values: ['303']
      },
      learned: ['«آخر سطر لكل عميل» من أشهر أسئلة الإنترفيو، والحل ده هو الإجابة المتوقعة.',
                '“The latest row per customer” is one of the most common interview questions, and this is the answer they expect.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['المية عليت 60 سم', 'The water rose 60 cm']
    },

    {
      key: 'RANK',
      title: ['مين زبون المحطة؟', 'Who keeps coming?'],
      story: ['الحارس بيسلّف المفتاح، يبقى نشوف مين دخل المحطة 4 أكتر. اللي في المحرر بيعدّ دخول كل واحد، وعايزين نرتّبهم: أول، وتاني، وتالت.',
              'The guard lends the key, so let us see who went into station 4 the most. The editor counts each person’s entries. We want them ranked: first, second, third.'],
      goal: ['زوّد عمود اسمه `place` فيه ترتيب كل شخص، والأكتر دخولًا رقم 1.', 'Add a column named `place` with each person’s rank, where the most entries is number 1.'],
      lesson: ['`RANK()` زي `ROW_NUMBER()`، بس المتساويين بياخدوا نفس الرقم. ولو اتنين في المركز 3، اللي بعدهم يبقى 5.',
               '`RANK()` is like `ROW_NUMBER()`, but ties share the same number. If two people are 3rd, the next one is 5th.'],
      example: { sql: 'SELECT name, points,\n  RANK() OVER (ORDER BY points DESC) AS place\nFROM players;', says: ['ترتيب اللاعبين بالنقط', 'Players ranked by points'] },
      words: ['RANK()', 'OVER', '(', 'ORDER BY', 'COUNT(*)', 'DESC', ')', 'AS'],
      uses: ['entries'],
      values: ['visits', 'place', '4'],
      starter: 'SELECT person_id, COUNT(*) AS visits\nFROM entries\nWHERE station_id = 4\nGROUP BY person_id',
      solution: 'SELECT person_id, COUNT(*) AS visits,\n  RANK() OVER (ORDER BY COUNT(*) DESC) AS place\nFROM entries\nWHERE station_id = 4\nGROUP BY person_id;',
      need: ['person_id', 'place'],
      must: [/\b(DENSE_)?RANK\b/, 'النتيجة قريبة، بس المرحلة دي معمولة عشان RANK. جرّب توصل لها بيها.', 'Close, but this stage is about RANK. Try to get there with it.'],
      wrong: [
        [q => !q.has('RANK') && !q.has('DENSE_RANK') && !q.has('ROW_NUMBER'), 'العدد جاهز. زوّد بعده عمود RANK() OVER بالترتيب.', 'The counts are ready. Add a RANK() OVER column after them, with the order.'],
        [q => q.has('ROW_NUMBER'), 'ROW_NUMBER بتفرّق بين المتساويين من دماغها. استخدم RANK عشان التعادل يبان.', 'ROW_NUMBER splits ties at random. Use RANK so the tie shows.'],
        [q => q.has('DENSE_RANK'), 'DENSE_RANK مابتسيبش أرقام بعد التعادل. المطلوب هنا RANK.', 'DENSE_RANK leaves no gap after a tie. Here we want RANK.'],
        [q => q.has('RANK') && !q.has('DESC'), 'كده الأقل دخولًا هو الأول. زوّد DESC جوه OVER.', 'That puts the fewest entries first. Add DESC inside OVER.'],
        [q => q.rows > 6, 'سيب شرط المحطة 4 في WHERE.', 'Keep the station 4 condition in WHERE.']
      ],
      hints: [
        { say: ['جوه OVER رتّب بالعدد نفسه: COUNT(*) من الكبير للصغير.', 'Inside OVER, order by the count itself: COUNT(*), from big to small.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT person_id, COUNT(*) AS visits,\n  ____ OVER (ORDER BY ____ DESC) AS place\nFROM entries\nWHERE station_id = 4\nGROUP BY person_id;' }
      ],
      clue: {
        title: ['تعادل', 'A tie'],
        text: ['الحارس والسباك بيدخلوا كل يوم تقريبًا. وبعدهم 305 و308 متعادلين بـ 4 مرات. العدد لوحده مش كفاية.', 'The guard and the plumber go in almost every day. After them, 305 and 308 are tied with 4 visits. The count alone is not enough.'],
        values: ['305', '308']
      },
      learned: ['3 إخوات: ROW_NUMBER بترقّم من غير تعادل، RANK بتسيب فراغ بعد التعادل، DENSE_RANK مابتسيبش.',
                'Three siblings: ROW_NUMBER never ties, RANK leaves a gap after a tie, DENSE_RANK leaves none.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      news: ['المية عليت 70 سم', 'The water rose 70 cm']
    },

    {
      key: 'HAVING + subquery',
      title: ['مين كان هناك كل مرة؟', 'Who was there every time?'],
      story: ['الحرامي لازم يكون دخل المحطة 4 في كل ليالي السرقة، مش واحدة أو اتنين. الليالي في `nights`، واللي في المحرر بيجيب دخول الناس في الليالي دي.',
              'The thief must have entered station 4 on every night of the theft, not just one or two. The nights are in `nights`, and the editor already finds who went in on those nights.'],
      goal: ['هات `name` و `job` لكل اللي دخلوا في كل الليالي اللي في `nights`.', 'Show the `name` and `job` of everyone who went in on every night in `nights`.'],
      lesson: ['عشان تقول «في كل مرة»: عدّ الليالي المختلفة لكل شخص بـ `COUNT(DISTINCT ...)`، وقارنها بعدد الليالي كلها من subquery.',
               'To say “every time”: count each person’s different nights with `COUNT(DISTINCT ...)`, and compare it with the number of all nights from a subquery.'],
      example: { sql: 'SELECT name\nFROM races\nGROUP BY name\nHAVING COUNT(DISTINCT city) = (\n  SELECT COUNT(*) FROM cities\n);', says: ['مين اتسابق في كل المدن؟', 'Who raced in every city?'] },
      words: ['GROUP BY', 'HAVING', 'COUNT(DISTINCT nights.day)', '=', '(', ')', 'COUNT(*)'],
      uses: ['entries', 'people', 'nights'],
      values: ['4'],
      starter: 'SELECT name, job\nFROM entries\nJOIN people ON people.id = entries.person_id\nJOIN nights ON nights.day = entries.day\nWHERE station_id = 4',
      solution: 'SELECT name, job\nFROM entries\nJOIN people ON people.id = entries.person_id\nJOIN nights ON nights.day = entries.day\nWHERE station_id = 4\nGROUP BY name, job\nHAVING COUNT(DISTINCT nights.day) = (\n  SELECT COUNT(*) FROM nights\n);',
      need: ['name', 'job'],
      must: [/\( SELECT\b|\bWITH\b/, 'صح، بس إنت كتبت 4 بإيدك. لو زادت ليلة، الـ query هتغلط. خلي subquery تعدّ الليالي.', 'Right, but you typed 4 by hand. If a night is added, the query breaks. Let a subquery count the nights.'],
      wrong: [
        [q => !q.has('GROUP BY'), 'دي كل مرة دخول في سطر. جمّع لكل شخص بـ GROUP BY name, job.', 'That is one row per entry. Group by person with GROUP BY name, job.'],
        [q => !q.has('HAVING'), 'دول كل اللي دخلوا في أي ليلة منهم. زوّد HAVING عشان تسيب اللي دخل في كلهم.', 'Those went in on any of the nights. Add HAVING to keep only those who went in on all of them.'],
        [q => q.rows === 0, 'العدد مش مطابق. قارن COUNT(DISTINCT nights.day) بعدد سطور nights.', 'The counts never match. Compare COUNT(DISTINCT nights.day) with the number of rows in nights.']
      ],
      hints: [
        { say: ['سطرين في الآخر: GROUP BY للشخص، و HAVING بتقارن عدد لياليه بعدد كل الليالي.', 'Two lines at the end: GROUP BY the person, and HAVING to compare their nights with all the nights.'] },
        { say: ['كمّل الفراغات:', 'Fill in the blanks:'], sql: 'SELECT name, job\nFROM entries\nJOIN people ON people.id = entries.person_id\nJOIN nights ON nights.day = entries.day\nWHERE station_id = 4\nGROUP BY name, job\nHAVING COUNT(DISTINCT ____) = (\n  SELECT ____ FROM nights\n);' }
      ],
      pick: {
        ask: ['اتنين بس كانوا هناك كل مرة. مين فيهم مالوش شغل في محطة مية؟', 'Only two people were there every time. Which of them has no business at a water station?'],
        column: 'name',
        answer: ['لبنى قوقعة', 'Lobna Shell'],
        wrong: [[['بيومي مفتاح', 'Bayoumi Key'], 'بيومي الحارس، وبيدخل كل يوم مش ليالي السرقة بس.', 'Bayoumi is the guard. He goes in every day, not just on those nights.']]
      },
      clue: {
        cheer: ['لقيناها! القضية اتحلت.', 'Found her! Case closed.'],
        title: ['اللي شرب النيل', 'Who drank the Nile'],
        text: ['لبنى قوقعة، دكتورة الحيوانات. بس هي ماشربتش حاجة: اللي شرب مستخبي في الحمام القديم.', 'Lobna Shell, the vet. But she did not drink a drop: the one who did is hiding in the old pool.'],
        values: []
      },
      learned: ['«مين عمل كل حاجة» سؤال صعب وبييجي في الإنترفيو: مين حضر كل الأيام، ومين اشترى كل المنتجات. والحل دايمًا عدّ وقارن.',
                '“Who did all of them” is a hard interview favorite: who attended every day, who bought every product. The answer is always count and compare.'],
      server: ['نفس الكتابة بالظبط.', 'Exactly the same.'],
      next: ['افتح باب الحمام القديم', 'Open the door of the old pool']
    }
  ],

  drills: [
    { goal: ['لكل `person_id`، أول يوم دخل فيه أي محطة.', 'For each `person_id`, the first day they entered any station.'],
      uses: ['entries'], words: ['MIN(day)'], solution: 'SELECT person_id, MIN(day)\nFROM entries\nGROUP BY person_id;', need: ['person_id', 'MIN(day)'],
      hint: ['التواريخ المكتوبة كده بتتقارن عادي، فـ MIN بتجيب الأقدم.', 'Dates written this way compare normally, so MIN gives the earliest.'] },
    { goal: ['سؤال إنترفيو: تاني أكبر محطة في الـ `capacity`. هات `place` و `capacity`.', 'Interview question: the station with the second biggest `capacity`. Show `place` and `capacity`.'],
      uses: ['stations'], values: ['1'], words: ['LIMIT', 'OFFSET'], solution: 'SELECT place, capacity\nFROM stations\nORDER BY capacity DESC\nLIMIT 1 OFFSET 1;', need: ['place', 'capacity'],
      hint: ['OFFSET بتفوّت سطور قبل ما LIMIT تاخد.', 'OFFSET skips rows before LIMIT takes any.'] },
    { goal: ['لكل `day`، المنسوب بتاع بكرة في عمود `tomorrow`.', 'For each `day`, the next day’s level in a column named `tomorrow`.'],
      uses: ['levels'], values: ['tomorrow'], words: ['LEAD(level)', 'OVER', '(', ')', 'AS'], solution: 'SELECT day,\n  LEAD(level) OVER (ORDER BY day) AS tomorrow\nFROM levels;', need: ['day', 'tomorrow'],
      hint: ['LEAD عكس LAG: بتبص لقدام.', 'LEAD is the opposite of LAG: it looks ahead.'] },
    { goal: ['هات الأيام اللي المنسوب فيها أعلى من اليوم اللي قبله.', 'Show the days when the level was higher than the day before.'],
      uses: ['levels'], values: ['pairs', 'before'], words: ['WITH', 'AS', 'LAG(level)', 'OVER', '(', ')', '>'], solution: 'WITH pairs AS (\n  SELECT day, level,\n    LAG(level) OVER (ORDER BY day) AS before\n  FROM levels\n)\nSELECT day\nFROM pairs\nWHERE level > before;', need: ['day'],
      hint: ['الـ window في WITH، والمقارنة بره.', 'Put the window in WITH and the comparison outside.'] },
    { goal: ['لكل `person_id`، كام يوم عدّوا بين أول دخول وآخر دخول ليه؟', 'For each `person_id`, how many days passed between their first and last entry?'],
      uses: ['entries'], values: ['days'], words: ['julianday(', ')', '-', 'MIN(day)', 'MAX(day)'], solution: 'SELECT person_id,\n  julianday(MAX(day)) - julianday(MIN(day)) AS days\nFROM entries\nGROUP BY person_id;', need: ['person_id', 'days'],
      hint: ['julianday بتحوّل التاريخ لرقم، فتقدر تطرح. في SQL Server بتستخدم DATEDIFF.', 'julianday turns a date into a number, so you can subtract. In SQL Server you would use DATEDIFF.'] },
    { goal: ['لكل محطة: `place` ونسبة الـ `capacity` بتاعتها من مجموع كل المحطات، من 100.', 'For each station: `place` and its `capacity` as a percentage of all stations together.'],
      uses: ['stations'], values: ['100.0', 'share'], words: ['SUM(capacity)', 'OVER', '(', ')', '/', 'AS'], solution: 'SELECT place,\n  100.0 * capacity / SUM(capacity) OVER () AS share\nFROM stations;', need: ['place', 'share'],
      hint: ['OVER () الفاضية بتدّيك المجموع كله جنب كل سطر. واضرب في 100.0 مش 100، عشان الكسور ماتضيعش.', 'An empty OVER () puts the full total next to each row. Multiply by 100.0, not 100, so the decimals survive.'] },
    { goal: ['متوسط متحرك: لكل `day`، متوسط الـ `level` لليوم ده واليومين اللي قبله.', 'Moving average: for each `day`, the average `level` of that day and the two before it.'],
      uses: ['levels'], values: ['2', 'average'], words: ['AVG(level)', 'OVER', '(', ')', 'ROWS BETWEEN', 'PRECEDING', 'AND CURRENT ROW', 'AS'], solution: 'SELECT day,\n  AVG(level) OVER (\n    ORDER BY day\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n  ) AS average\nFROM levels;', need: ['day', 'average'],
      hint: ['جوه OVER بعد الترتيب: ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.', 'Inside OVER, after the order: ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.'] },
    { goal: ['سؤال إنترفيو تقيل: لكل محطة، اليوم اللي سحبت فيه أكتر. هات `station_id` و `day` و `used`.', 'A heavy interview question: for each station, the day it used the most. Show `station_id`, `day` and `used`.'],
      uses: ['meters'], values: ['daily', 'ranked', 'used', 'n', '1'], words: ['WITH', 'AS', '(', ')', 'LAG(reading)', 'ROW_NUMBER()', 'OVER', 'PARTITION BY', '-', 'DESC'], solution: 'WITH daily AS (\n  SELECT station_id, day,\n    reading - LAG(reading) OVER (\n      PARTITION BY station_id ORDER BY day\n    ) AS used\n  FROM meters\n), ranked AS (\n  SELECT *,\n    ROW_NUMBER() OVER (\n      PARTITION BY station_id ORDER BY used DESC\n    ) AS n\n  FROM daily\n)\nSELECT station_id, day, used\nFROM ranked\nWHERE n = 1;', need: ['station_id', 'day', 'used'],
      hint: ['خطوتين في WITH: الأولى تحسب السحب، والتانية ترقّم أيام كل محطة من الأكبر.', 'Two steps in WITH: the first works out the use, the second numbers each station’s days from the biggest.'] }
  ],

  ending: {
    title: ['النيل رجع', 'The Nile is back'],
    lines: [
      ['في الحمام القديم كان فيه فرس نهر صغير اسمه لولي، آخر واحد من نوعه. الدكتورة لبنى لقته لوحده، وخافت حد ياخده، فكانت بتسقيه بالليل.',
       'In the old pool lived a baby hippo named Lolly, the last of his kind. Dr. Lobna had found him alone, was afraid someone would take him, and gave him water at night.'],
      ['المدينة عملت للولي محمية على النيل نفسه. ومن ساعتها الحمام فضي، والمية رجعت، والمراكب رجعت تمشي.',
       'The city gave Lolly a reserve on the Nile itself. Since then the pool is empty, the water is back, and the boats are sailing again.']
    ]
  }
});
