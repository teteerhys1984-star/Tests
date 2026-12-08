# التحقق الفعلي — Grade 5 English L1

تاريخ التنفيذ: **08-12-2026**. قاعدة العمل: `origin/main` عند `300b22e4ba1e964f2ce7a49822e9c619eab069b6`
(الفرع الحالي `arena/56df5bf7-tests` مبني عليها).

## 1. المصدر والمحتوى

- قُرئت جميع ملفات مجلد المصدر `5th-English-L1-new` (عددها **48 ملفًا**: كود `src`،
  `index.html`، `package.json`، `package-lock.json`، `tsconfig.json`، `vite.config.ts`،
  صور `public/images` الاثنتان، 20 لقطة شاشة في `shots/`، `print-check.pdf`، وسكربتات التحقق).
- لم يُعدّل مجلد المصدر: `git status --porcelain 5th-English-L1-new` عاد فارغًا بعد العمل.
- بصمة قائمة بصمات الملفات الـ 48 (مرتبة، `sha256sum` نصي):
  `10157d548a8ca4004111bb488306e8917d5b100a1c3c5700c9379c93244dbc4b`.
  وبصمة الصورة الأصلية `public/images/start-scene.png`:
  `ee71cfab…` (البصمات الكاملة للملفات الـ 48 في القسم 6 أدناه).
- نُقلت الأسئلة الثمانية والفروع الـ 21 (2, 5, 2, 4, 2, 2, 2, 2) والخيارات والكلمات
  وقطعة القراءة وكلمات الترتيب والإجابات والشروحات والترتيب والعلامات دون حذف أو إضافة.
- لا توجد تلميحات إجابات في المصدر، فلم يُحذف محتوى؛ وعبارات الواجهة التشغيلية أُبقيت كما هي.

### التصحيحات المؤكدة

| # | الموضع | قبل | بعد | الأثر |
| --- | --- | --- | --- | --- |
| 1 | `word-order` الفرع 1 — مفتاح الإجابة | `i borrow books from the library` | `I borrow books from the library` | إملائي فقط؛ التطبيع يتجاهل حالة الأحرف فلا تتغير العلامة |
| 2 | `word-order` الفرع 2 — مفتاح الإجابة | `we play in the playground at break` | `We play in the playground at break` | إملائي فقط؛ لا تتغير العلامة |

لم يُغيَّر أي خيار أو مفتاح إجابة أو علامة أو شرح تربوي، ولم تُوجد أخطاء أخرى مؤكدة.
المشكوك فيه: لا شيء — لم يُسجَّل أي تناقض محتوى يحتاج قرارًا من صاحب المحتوى.

## 2. المطابقة العددية والعلامات

| البند | المصدر | التطبيق المنشور | الحالة |
| --- | ---: | ---: | --- |
| الأسئلة الرئيسية | 8 | 8 (`ps-routine, vocab, stages, reading, silent-h, do-does, word-order, have-to`) | متطابق |
| الفروع المقوّمة | 21 (`2,5,2,4,2,2,2,2`) | 21 (`2,5,2,4,2,2,2,2`) | متطابق |
| علامة الفرع | 2 | 2 | متطابق |
| العلامة النهائية | 42 | 42 (`21 × 2`) | متطابق |
| توزيع الدروس | درس واحد + إضافتان | `34` (Lesson 1) + `8` (Present Simple extra) = `42` | بلا ازدواج |
| `details` في حمولة الإرسال | — | 21 مدخلًا، مجموع `marks` = 42، مجموع `awarded` = العلامة | متطابق |

المصدر نفسه يعلن في شاشة البداية `8 questions · 42 marks`، وهو ما يؤكد أن العلامة الكلية
ليست 100.

## 3. الفحوصات المنفذة ونتائجها الفعلية

| الفحص / الأمر | النتيجة الفعلية |
| --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | ناجح (0 أخطاء) |
| `npm test` (`vitest run`) | ناجح: **3 ملفات، 11/11 اختبارًا** (المحتوى والتصحيح، عقد Google Sheets، وتدفق DOM كامل: بدء ← حفظ ← استعادة ← مراجعة ← تسليم ← إرسال ← إعادة تحميل ← بوابة المعلم) |
| `npm run build` (`vite build`) | ناجح: `dist/index.html` مستقل واحد بحجم **479.24 kB** (gzip **228.92 kB**) يشمل الصورة والخطوط والأنماط |
| فحص الصفحة المبنية (`dist/index.html`) | يحتوي `<title>Grade 5 English L1</title>` و`<meta name="exam-added-at" content="08-12-2026">` |
| `python3 landing/tests/test_build_exams.py` | ناجح: **6 اختبارات** (1 تخطّي لعدم بناء `_site` الكامل)، بما فيها تطابق `deploy.yml` مع `build-exams.sh` واستثناء `5th-English-L1-new` |
| `python3 landing/tests/test_generate.py` | ناجح: **82 اختبارًا** (7 تخطّي مرتبطة بـ `_site` الكامل)، بما فيها اختبار `Grade5EnglishL1NewIndex`: البطاقة تحت الصف الخامس ← الفصل الأول ← الإنجليزية، وعنوان `Grade 5 English L1`، وتاريخ `08-12-2026` الثابت، وعدم تسجيل مجلد المصدر |
| `node landing/tests/gate.test.mjs` | ناجح: **10/10** |
| توليد فهرس معزول (`landing/generate.py` على `_site` يحوي هذا الاختبار فقط) + `python3 landing/scripts/verify-site.py` | ناجح: **191/191 فحصًا**؛ الاختبار ظهر مرة واحدة: `1 exam(s) across 1 grade(s): grade-5-english-l1-new` |
| مقارنة بصمات ملفات المصدر قبل/بعد | ناجح: 48/48 ملفًا دون تغيير |
| فحص بصري بمتصفح حقيقي (هاتف/كمبيوتر) | **غير متاح**: لا يوجد Chromium أو Firefox في بيئة التنفيذ؛ تحقق العرض التفاعلي عبر `jsdom` في `tests/workflow.test.tsx` ومراجعة قواعد CSS الأصلية |
| بناء المنصة الكامل لكل الاختبارات (`build-exams.sh` على المستودع كله) | **لم يُنفَّذ**: يتطلب `npm ci` لأكثر من 40 اختبارًا؛ نُفِّذ بدلًا منه فحصا الاكتشاف والاستثناء في `test_build_exams.py` (يشغّلان المنطق نفسه بأمر `npm` وهمي) |

## 4. Google Sheets

- العقد: مطابق لـ `grade5-math-unit1` بالحقول الـ 12 نفسها وبالترتيب نفسه.
- الترويسة: `Content-Type: text/plain;charset=utf-8`، والمحاولات: 3 بانتظار `2000ms` ثم `5000ms`،
  ومهلة `30000ms` لكل محاولة.
- التخزين المعلّق: `pending:grade-5-english-l1-new:<attemptId>` مع إعادة الإرسال عند فتح التطبيق،
  وزر «إعادة الإرسال» بالـ `attemptId` نفسه.
- الاختبارات استعملت `fetch` وهميًا (Mock) وبيانات تجريبية `Test Student` فقط؛ **لم يُتحقق من
  أي تسليم حقيقي إلى جدول Google Sheets** ولا يُدّعى ذلك.

## 5. التخزين المعزول والتسجيل

- مفاتيح التخزين: `grade-5-english-l1-new.state.v1` و`grade-5-english-l1-new.attempts.v1`
  و`grade-5-english-l1-new.sound.v1` و`last:grade-5-english-l1-new`،
  والحمولات المعلّقة `pending:grade-5-english-l1-new:<attemptId>` — لا تتقاطع مع أي اختبار آخر.
  (المصدر كان يستخدم مفاتيح عامة `g5_english_exam_*`، فاستُبدلت لتجنّب التداخل بين الاختبارات.)
- التسجيل في `landing/exams.json`: `grade 5 · semester 1 · subject english · title "Grade 5 English L1" · addedAt "08-12-2026"`.
- استثناء البناء والنشر: أُضيف `5th-English-L1-new` إلى قائمة الاستثناء في
  `.github/workflows/deploy.yml` و`landing/scripts/build-exams.sh` و`EXCLUDED_SOURCE_DIRS`
  في `landing/tests/test_build_exams.py` (هو آلية الاستثناء القائمة نفسها).

## 6. مانيفست بصمات المصدر (48 ملفًا)

```
9d2d7f03f0486fb962d9d1df439e08552f80ac8bb4de13ebea6b55a0e266d668  5th-English-L1-new/dbg2.mjs
191053dccc76e866ba40bddc8643ed6c721cbf2f0587a9d1866c05f0c49e1930  5th-English-L1-new/index.html
dc417ca92bc8a78aa31aed273ed2027b6e4c83137e0db03133835c06b911d777  5th-English-L1-new/package-lock.json
6097c8f06589afa17ecb5f7406ce080d75eb2e8dc2417ae346cae1a9e96af6d0  5th-English-L1-new/package.json
7b365ef0cc0f37c1af44b8e11d7440e989e1172caa87d35917be8441ab351605  5th-English-L1-new/public/images/result-scene.png
ee71cfabd07c53165048d53046f946a1f453c414e4fc52ea6ff9e73fe082e731  5th-English-L1-new/public/images/start-scene.png
99bfd94dc0f281e5ffc0da46835a6fe27f4c39213c267bcdcf88008e954dfadb  5th-English-L1-new/shots/01-start-desktop.png
d23897dfcaa5f9b1035d0f971257c5dc74ac063e647ef94d4f1bc6b054405a56  5th-English-L1-new/shots/02-q1-desktop.png
8a78fc5917410b5208d1bdee947b99cce8ea232471f7b3666faebd84dd6f61d2  5th-English-L1-new/shots/03-vocab-desktop.png
180ef9d465852273ea209957ecdf99ed709e5e96347c8640d7fb8864980b79d7  5th-English-L1-new/shots/04-reading-desktop.png
67f864b9ffcb6343cd3b3f0a2f56a99d0b988a04e9264d5971504d0ba7ae4e98  5th-English-L1-new/shots/05-order-desktop.png
c26b42285a844a0b1687925b0a355d5fc684fb19ff4cd9aec06b82ab3abe9b12  5th-English-L1-new/shots/06-last-desktop.png
048bf422b21b9c63095cb3606b09800eaae9d658db85e396912937181c3fe4b7  5th-English-L1-new/shots/07-results-desktop.png
e71796260c46cef59f5c935167e5ac72f6ac68ddac3c4090efc7280d94fc14c9  5th-English-L1-new/shots/08-teacher-desktop.png
1548d2a42e1833de690e4c8229724d22193f7c8d2dbd3085afc7a5925eafa036  5th-English-L1-new/shots/10-start-mobile.png
9b03195c32ba52b9c7a90906bcb62d353f30a65a0044beebf488dde2aa748023  5th-English-L1-new/shots/11-q1-mobile.png
01b9558c710f83be65b19b0a1baef9eca790f20255254ee223f4c537059e5f27  5th-English-L1-new/shots/12-vocab-mobile.png
02d08d6c268274b42504759ed547030638c8c19b82a0735502ae0cb6c4c6d52d  5th-English-L1-new/shots/13-reading-mobile.png
1742f05f4935839889c594ad0d2531d796ef9158c50ebe2872a665ffd87ad366  5th-English-L1-new/shots/final-last.png
c1ab0690f41916ea573e097a067f2b8c1dd4235d4b191545a196fb24441de951  5th-English-L1-new/shots/final-m-q1.png
34ceb4087e8ea6d1e798733472f491ff0a2109a30b3ae93bc30c54e442f6823e  5th-English-L1-new/shots/final-m-q6.png
48fb24631b9bb2f3314e6b22de4ca6fcd7b29a87155979b0653848bb62d0c817  5th-English-L1-new/shots/final-m-start.png
753aa01c31034edb75e1b54c94be43b2bf5e53d0f5457ea583317585f32e7ae9  5th-English-L1-new/shots/final-order.png
b0c826da7c4cdd8c6188b232aec1df879dc6e18a035b8c0cfdf517845001fe87  5th-English-L1-new/shots/final-results.png
edb02ff9406f38192616986118dd7e45ba829f611b5ca4a3eb582df4d8e14b71  5th-English-L1-new/shots/final-start.png
2ab407123b2aca18854043025d52aec9b1684fad6debdf2d04c4f1be9fe220e0  5th-English-L1-new/shots/final-teacher.png
095167f81c40ce43cddf035378114904b8ebc6144b3a7db4941757091308f90c  5th-English-L1-new/shots/final-word-order-partial.png
894fc3d3986afa7df3da2914e0e241d9c49c039da3ec14ff8856c20b2cef67e9  5th-English-L1-new/shots/final-word-order.png
4b90be1861890c777467e1cb1e1174a76357ee4010ed5ffa2ebd1a41041e8d3b  5th-English-L1-new/shots/print-check.pdf
0c60b29997a3344230d211b3ff36bf5da89c2bd6a7ba11af498874920a5b6985  5th-English-L1-new/src/App.tsx
fa044e71bdf4efb52c4fe868f73907c448ef841ed1bd6ce61b099aa761f2860d  5th-English-L1-new/src/components/ContactBar.tsx
2cd1ff85a23f353cf3a69a142c2ba71efc2cb79fa063ce94ae782e6c1e0bcbd7  5th-English-L1-new/src/components/Doodles.tsx
2ce7d2db3740de4a1f4e35ed11dfff552e223df3f1aa273e847dd73802059b1b  5th-English-L1-new/src/components/ExamScreen.tsx
3c4f57b521e31c83d585206ba9484db73e320c52ef8911aea7efb9ec8443f753  5th-English-L1-new/src/components/ResultsScreen.tsx
73999128fd6d66ef5289ff99a8b21ca31efd82127f3f7a49661718dd02bb5017  5th-English-L1-new/src/components/StartScreen.tsx
5a703efc8774a6b2d7cd3d48b1fdcd79a543caf3c1124ab18b2d3e8cf278f626  5th-English-L1-new/src/components/TeacherArea.tsx
90e4380c2cb8060eb048a89f3b4c79b16ae9a9be9e5a5181c7ea549ccd3eb50a  5th-English-L1-new/src/data/exam.ts
e5bcf5cabde20cd84a8cbb260e5897cb42b429d0ef204b659ee26fff67f956b7  5th-English-L1-new/src/index.css
318414d135013dce25a475148a780ab9bd6f50486d03622fc8ae294cb4aaf286  5th-English-L1-new/src/lib/grading.ts
e58b72633cbf604d17ed7be5715a9590e65609cfe5641c42ab815bb38b5bd14a  5th-English-L1-new/src/lib/report.ts
1a61aacb327a0323abc7878275f88ced6259f92062d3ecc91cc91b633eb7bed4  5th-English-L1-new/src/lib/sound.ts
9712859fc3fcafa90fb1cbb1d1753276c469e51dfb065d7a8212976db4ac2fc7  5th-English-L1-new/src/lib/store.ts
f268dc44f71240012de0cfb1569d8ac906265cccd45eb3a99059c1a663d2f830  5th-English-L1-new/src/main.tsx
d1f1e0d62cb8d8d1e04c26e14de842d8a151f75812d81b046c65b5d1fe8e4b27  5th-English-L1-new/src/utils/cn.ts
2a760f56fa49b96935783a2c3b4ce63d67e4547fdace88c4f4361a0c4fc10848  5th-English-L1-new/tsconfig.json
77703682b71960cefa5509110906e162641532814c10ae2934305b4d357be450  5th-English-L1-new/verify.mjs
0b36aa57a0dc37cbfe0ca68cadabcd5af19afd69540e2c1885a8f0b08e5e90b7  5th-English-L1-new/verify2.mjs
18dd184b9091357fe23797ee047138e6af7663b59697ac45d6c3c219522db9fa  5th-English-L1-new/vite.config.ts
```

## 7. دمج `main` الأخير وحلّ التعارضات (تحديث)

بعد فتح طلب الدمج ظهرت تعارضات مع `origin/main` عند `1924eef` (دمج `#77`: اختبار
`grade-5-arabic-u1l1-l2`). حُلّت التعارضات الثلاثة بدمج الطرفين لا باستبدال أحدهما:

| الملف | طريقة الحل |
| --- | --- |
| `.github/workflows/deploy.yml` | قائمة استثناء واحدة تجمع اسمَي مجلدَي المصدر: `"5th-English-L1-new"|"5th-Arabic-new-U1-L1L2"` |
| `landing/scripts/build-exams.sh` | القائمة نفسها حرفياً كما في `deploy.yml` |
| `README.md` | أُبقيت فقرة الاختبار العربي (`#77`) وفقرة هذا الاختبار معًا قبل «التشغيل المحلي» |

`landing/exams.json` و`landing/tests/test_build_exams.py` اندمجا تلقائيًا دون تعارض
وكلاهما يحمل الآن مدخلَي الاختبارين.

فحوصات ما بعد الدمج (نتائج فعلية):

| الفحص | النتيجة |
| --- | --- |
| `bash -n landing/scripts/build-exams.sh` | ناجح |
| `python3 landing/tests/test_build_exams.py` | ناجح: 6 اختبارات (1 تخطّي)، والاستثناءان معًا |
| `python3 landing/tests/test_generate.py` | ناجح: 82 اختبارًا (7 تخطّي) |
| `node landing/tests/gate.test.mjs` | ناجح: 10/10 |
| `npm run typecheck` + `npm test` + `npm run build` لهذا الاختبار | ناجح: 11/11 اختبارًا، `dist/index.html` = 479.24 kB |
| بناء الاختبار العربي `grade-5-arabic-u1l1-l2` + توليد فهرس يجمع الاختبارين معًا + `verify-site.py` | ناجح: `2 exam(s) across 1 grade(s)` و**200/200 فحصًا** |
