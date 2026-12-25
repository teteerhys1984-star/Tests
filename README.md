# Tests

منصة اختبارات إلكترونية تفاعلية للصفوف من الأول إلى التاسع. كل اختبار مجلد
مستقل يُنشر كملف HTML واحد مكتفٍ بذاته.

## البنية

```
<exam-folder>/     مجلد اختبار واحد (يُنشر dist/index.html منه)
landing/           تصميم ومولّد الصفحة الرئيسية (الصفوف ← الفصول ← المواد ← الاختبارات + Pro Zone)
.github/workflows/deploy.yml   يبني كل الاختبارات ثم يولّد الفهرس وينشره
```

الصفحة الرئيسية (الفهرس) تُولَّد تلقائيًا من مجلد `landing/`، وتعرض الاختبارات
في أربع خطوات: **الصف ← الفصل الدراسي ← المادة ← الاختبار**. السنة الدراسية
فصلان، وكل الاختبارات الحالية مصنّفة تحت الفصل الأول؛ الفصل الثاني مدعوم في
البنية ويمكن إضافة اختباراته مستقبلًا دون تعديل نظام الفهرس. قاعدة ظهور المواد
وتفاصيل التصميم موثّقة في [`landing/README.md`](landing/README.md):

* العربية والرياضيات والإنجليزية: الصفوف 1 – 9
* الفيزياء والكيمياء: الصفوف 7 – 9 فقط
* الهندسة: الصف 8 فقط

وداخل كل مادة معروضة توجد منطقة **Pro Zone** للشروح الإضافية الخاصة بدروس
محدّدة، تصل إليها بطاقة Pro Zone أعلى صفحة المادة. تُسجَّل الشروح في
[`landing/pro-zone.json`](landing/pro-zone.json) وتُنشر ملفاتها كما رُفعت تحت
`_site/pro-zone/` دون أي تعديل على محتواها أو تصميمها؛ وتفاصيل التسجيل
والإضافة لاحقًا موثّقة في [`landing/README.md`](landing/README.md).

## بوابة الدخول

الصفحة الرئيسية للمنصة (`/Tests/`) تبدأ ببوابة كلمة مرور بسيطة، فلا تظهر قائمة
الصفوف والفصول والمواد إلا بعد إدخالها. كلمة المرور الافتراضية `CloseYourEyes173`،
والحالة تُحفظ في `sessionStorage` حتى إغلاق تبويب المتصفح.

هذه **حاجز تجميلي فقط** وليست حماية أمنية: كلمة المرور (بصمتها) تُنشر مع صفحة
HTML، ويمكن تجاوزها تقنيًا. أما صفحات الاختبارات نفسها فهي **غير محجوبة**، وتبقى
روابط الطلاب المباشرة تعمل كما هي. التفاصيل وطريقة تغيير الكلمة:
[`landing/README.md`](landing/README.md).

## اختبار رياضيات الصف السابع المضاف

[**Grade 7 Math U1-U2-U3**](grade-7-math-u1-u2-u3/README.md) متاح تحت:
الصف السابع ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `05-12-2026`.

يحتوي على 10 أسئلة و45 فرعاً و73 جزءاً و100 علامة، مع مراجعة قبل التسليم وحفظ التقدم
وتقارير TXT وبوابة معلم وإرسال Google Sheets بالعقد المعتمد. نتائج الفحص الفعلية في
[`VERIFICATION.md`](grade-7-math-u1-u2-u3/VERIFICATION.md). لم يُتحقق من إرسال حقيقي إلى Google Sheets،
وتعذّر الفحص البصري الآلي لعدم توفر متصفح Chromium في البيئة.

## اختبار رياضيات الصف السابع (Grade 7F Math-Model-A-PE-REVIEW)

[**Grade 7F Math-Model-A-PE-REVIEW**](7thF-Math-Model-A-PE-REVIEW/README.md) متاح تحت:
الصف السابع ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `25-12-2026`.

يحتوي على 10 أسئلة و32 فرعاً و100 علامة، بتصميم المصدر الأصلي دون تغيير، مع مراجعة قبل التسليم وحفظ معزول للتقدم
وتقارير TXT وبوابة معلم وإرسال Google Sheets (Mock فقط حتى الآن). نتائج الفحص الفعلية في
[`VERIFICATION.md`](7thF-Math-Model-A-PE-REVIEW/VERIFICATION.md). لم يُتحقق من إرسال حقيقي إلى Google Sheets،
ولم يُنفَّذ فحص بصري على متصفح لعدم توفره في البيئة.

## اختبار اللغة الإنجليزية للصف الخامس المضاف

[**Grade 5 English L1-4**](grade-5-english-curriculum-l1-4/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `05-12-2026`.

يحتوي على 15 سؤالاً و40 جزءاً مقوّماً و48 علامة، مع مراجعة قبل التسليم وحفظ التقدم وتقارير TXT
وبوابة معلم وإرسال Google Sheets بالعقد المعتمد. نتائج الفحص الفعلية في
[`VERIFICATION.md`](grade-5-english-curriculum-l1-4/VERIFICATION.md). لم يُتحقق من إرسال حقيقي إلى
Google Sheets، وتعذّر الفحص البصري الآلي لعدم توفر متصفح Chromium أو Firefox في البيئة.

## اختبار اللغة الإنجليزية للصف الخامس (L1 L2-NORM)

[**Grade 5 English L1 L2-NORM**](grade-5-english-l1-l2-norm/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `10-12-2026`.

يحتوي على 10 أسئلة و36 فرعاً مقوّماً و100 علامة، مع الحفاظ على التصميم الأصلي،
ومراجعة الإجابات وحفظ التقدم وتقارير TXT وبوابة معلم وإرسال Google Sheets بالعقد المعتمد.
توزيع الدروس: 37 علامة للدرس الأول، 39 للثاني، و24 للمفردات المشتركة (تُحتسب مرة واحدة).
نتائج المصدر والفحوص والبصمات في [`VERIFICATION.md`](grade-5-english-l1-l2-norm/VERIFICATION.md).
لم يُثبت إرسال حقيقي إلى Google Sheets، ولم يتوفر متصفح لإجراء فحص بصري.

## اختبار اللغة الإنجليزية للصف الخامس (L1 L2-NORM2)

[**Grade 5 English L1 L2-NORM2**](grade-5-english-l1-l2-norm2/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `10-12-2026`.

يحتوي على **10 أسئلة و46 فرعاً و100 علامة**، من المصدر `5th-English-L1-2-Norm2` مع الحفاظ
على ألوانه وخطوطه وبطاقاته وتخطيطه الأصلي، وإضافة مراجعة قبل التسليم وحفظ معزول للتقدم،
والتصحيح التفصيلي وتقارير TXT وبوابة معلم. توزيع العلامات: 35 للدرس الأول، و45 للثاني،
و20 للسؤالين المشتركين 9 و10 (تُحتسب مرة واحدة؛ المجموع 100). لم توجد تلميحات أو أخطاء
مؤكدة تستدعي تعديل أسئلة المصدر. نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-5-english-l1-l2-norm2/VERIFICATION.md). أُرسلت الطلبات في الاختبارات
عبر Mock Fetch فقط؛ لم يُثبت وصول حقيقي إلى Google Sheets، ولم يتوفر متصفح لإجراء فحص بصري.

## Grade 8 English — Lessons 1–6 Model B

[**Grade 8 English-L1L6-Model-B-FRI1812**](grade-8-english-l1l6-model-b-fri1812/README.md) is registered under Grade 8 → Semester 1 → English (`grade-8-english-l1l6-model-b-fri1812`; fixed `addedAt` `18-12-2026`). The standalone app has 15 questions, 45 two-mark parts (90 marks), original styling, autosave, review-before-submit, detailed results/TXT report, teacher gate, and exam-isolated storage. First-listed lesson maxima are 22, 18, 12, 18, 14, and 6 (90 total); the shared Q14c citation also attributes 2 marks to Lesson 4, making its citation-inclusive maximum 20 without adding marks to the exam total. TypeScript, 17 app tests, the full 113-exam build, 128 landing tests, and 10 gate tests passed. The site verifier reported 4 unrelated pre-existing EXAM_ID issues. No live Sheets submission or browser visual test was performed. See [`VERIFICATION.md`](grade-8-english-l1l6-model-b-fri1812/VERIFICATION.md) and [`SOURCE_SHA256SUMS.txt`](grade-8-english-l1l6-model-b-fri1812/SOURCE_SHA256SUMS.txt).

## Grade 5 English — Lessons 1–6 Model A

[**Grade 8 English-L1L6-Model-A-FRI1812**](grade-8-english-l1l6-model-a-fri1812/README.md) is registered under Grade 8 → Semester 1 → English (`grade-8-english-l1l6-model-a-fri1812`; fixed `addedAt` `18-12-2026`). The deployable standalone app is isolated from its excluded source directory.

[**Grade 5 English-L1L6-Model-A-FRI1812**](grade-5-english-l1l6-model-a-fri1812/README.md) is registered under Grade 5 → Semester 1 → English, with fixed `addedAt` date `18-12-2026`.

Independent app (`grade-5-english-l1l6-model-a-fri1812`), extracted from `5th-English-L1L6-Model-A-FRI1812`; 15 questions, 45 subparts, 45 marks. Lessons 1–6 are attributed per item; no overlapping marks. Original source design retained, no pre-answer hints found, and the app includes a review-before-submit step, autosave, detailed results, TXT report, teacher gate, and the standard Sheets submission contract. TypeScript/build and 3 exam tests passed; full platform build/index and 126 platform tests passed. The site verifier found 3 pre-existing EXAM_ID problems in unrelated older exam pages. Real Sheets delivery and browser screenshot tests were not performed. See [`VERIFICATION.md`](grade-5-english-l1l6-model-a-fri1812/VERIFICATION.md) for integrity and test details.

## Grade 5 English — Lessons 1–6 Model B

[**Grade 5 English-L1L6-Model-B-FRI1812**](grade-5-english-l1l6-model-b-fri1812/README.md) is registered under Grade 5 → Semester 1 → English (`grade-5-english-l1l6-model-b-fri1812`; fixed `addedAt` `18-12-2026`). The deployable standalone app is isolated from its excluded source directory `5th-English-L1L6-Model-B-FRI1812`.

Independent app extracted from the source React/TypeScript exam (19 files); 15 questions, 45 one-mark subparts, 45 marks total. Lessons 1–6 are attributed per item (L1=11, L2=8, L3=6, L4=8, L5=6, L6=6); no overlapping marks. The original Fredoka/Nunito rose-violet source design, illustrations and wording were retained; one wrong-option punctuation typo (Q8b `child's'` → `childs'`) was fixed in the published copy; no pre-answer hints existed (0 removed). The app adds EXAM_ID-isolated storage, a review-before-submit step, auto-grading with equivalent-answer tolerance, detailed results, TXT report, the `somer173` teacher gate, and the standard Sheets submission contract (3 attempts 2s/5s, 30s timeout, `pending:<EXAM_ID>:<attemptId>` retry, same-`attemptId` resend button). TypeScript, 10/10 exam tests, the standalone build, the full 112-folder platform build/index and 126/126 platform tests passed; the site verifier's 4 remaining failures are pre-existing EXAM_ID problems in unrelated older pages. Sheets delivery was verified with Mock Fetch only and no live request; browser screenshot tests were not performed (no browser tooling). See [`VERIFICATION.md`](grade-5-english-l1l6-model-b-fri1812/VERIFICATION.md) and [`SOURCE_SHA256SUMS.txt`](grade-5-english-l1l6-model-b-fri1812/SOURCE_SHA256SUMS.txt) for integrity and test details.

## اختبار اللغة الإنجليزية للصف الخامس (L1 L2-NORM3)

[**Grade 5 English L1 L2-NORM3**](grade-5-english-l1-l2-norm3/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `10-12-2026`.

مستقل عن NORM وNORM2، ومبني من المصدر `5th-English-L1-2-Norm3` مع الحفاظ على ألوانه وخطوطه
وبطاقاته ورسومه المتجهية الأصلية. يحتوي على 10 أسئلة و42 فرعاً و100 علامة؛ التوزيع الفعلي
45 للدرس الأول و55 للثاني، مع تقسيم مفردات السؤال الأول على الدرسين دون تداخل أو عدّ مزدوج.
صُحّح مفتاح have got، وأصبحت علامات الفاصلة العليا لازمة في أسئلة الملكية، وأزيل تركيب عائلي
مزدوج غير صحيح؛ وصُحّح خطأ كتابي واحد في تعليمة عربية. لا توجد تلميحات للطالب في المصدر.
يتضمن مراجعة قبل التسليم وحفظاً معزولاً للتقدم وتصحيحاً مفصلاً وتقرير TXT
وبوابة معلم وإرسالاً وفق عقد Google Sheets المعتمد. اجتاز فحص TypeScript والاختبارات (13/13)
والبناء المستقل وتدقيق الاعتمادات (0 ثغرات). نجح بناء المنصة (79 اختباراً) وفحوص التسجيل والنشر
والفهرس وبوابة الدخول. رصد مدقق الموقع الشامل اختلاف EXAM_ID سابقاً في اختبار الصف الرابع؛
لا يتعلق ذلك بـNORM3. أُثبتت طلبات Sheets محلياً باستخدام Mock Fetch فقط، ولم يُثبت وصول حقيقي
إلى جدول البيانات. تفاصيل الفحص والبصمات في
[`VERIFICATION.md`](grade-5-english-l1-l2-norm3/VERIFICATION.md).

## اختبار قواعد اللغة الإنجليزية التأسيسي للصف الخامس المضاف

[**Grade 5 English Grammar 1~~5 & 16~~18**](grade-5-english-grammar-1-to-5-and-16-to-18/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `05-12-2026`.

يغطي الدروس `1–5` و`16–18` فقط (مع استبعاد الدروس 6 و7 و19)، ويحتوي على 11 سؤالاً و47 فرعاً مقوّماً
و54 علامة، مع مراجعة قبل التسليم وحفظ التقدم وتقارير TXT وبوابة معلم وإرسال Google Sheets بالعقد
المعتمد. نتائج الفحص الفعلية في [`VERIFICATION.md`](grade-5-english-grammar-1-to-5-and-16-to-18/VERIFICATION.md).
لم يُتحقق من إرسال حقيقي إلى Google Sheets، وتعذّر الفحص البصري الآلي لعدم توفر متصفح Chromium أو
Firefox في البيئة.

## اختبار اللغة الإنجليزية الشامل (المنهاج والتأسيس) للصف الخامس المضاف

[**Grade 5 English Curr&Gram**](grade-5-english-curriculum-foundation/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `07-12-2026`.

يغطي المنهاج السوري للدروس `1–4` (`50` علامة) والتأسيس اللغوي/القواعد للدروس `6–8` (`50` علامة)،
بإجمالي 10 أسئلة رئيسية و38 فرعاً مقوّماً و100 علامة، مع مراجعة قبل التسليم وحفظ التقدم وتقارير TXT
وبوابة معلم وإرسال Google Sheets بالعقد المعتمد. نتائج الفحص الفعلية في
[`VERIFICATION.md`](grade-5-english-curriculum-foundation/VERIFICATION.md). لم يُتحقق من إرسال حقيقي
إلى Google Sheets، وتعذّر الفحص البصري الآلي لعدم توفر متصفح Chromium أو Firefox في البيئة.

## اختبار اللغة الإنجليزية للصف الثامن (L1-4-FRI) المضاف

[**Grade 8 English L1-4-FRI**](grade-8-english-l1-4-fri/README.md) متاح تحت:
الصف الثامن ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `10-12-2026`.

بُني من مصدر `8th-English-L1-4-FRI` مع الإبقاء على ألوانه وخطوطه وتخطيطه الأصلي. يحتوي على
16 سؤالاً رئيسياً و157 فرعاً و165 علامة كما في المصدر؛ مفاتيح الإجابة والبدائل والدرجات الجزئية
مدققة باختبارات التصحيح. يتضمن حفظ التقدم ومراجعته قبل التسليم ونتيجة مفصلة وتقرير TXT وبوابة
معلم مستقلة وإرسال Google Sheets بالعقد المعتمد. لم يُثبت إرسال حقيقي إلى Sheets، ولم يُجرَ
فحص بصري بمتصفح حقيقي. سجل الفحوص وبصمات المصدر في
[`VERIFICATION.md`](grade-8-english-l1-4-fri/VERIFICATION.md).

## اختبار الجبر للصف الثامن (Grade 8 Algebra Unit 3-REV)

[**Grade 8 Algebra Unit 3-REV**](grade-8-algebra-unit-3-rev/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الرياضيات (الجبر)، بتاريخ إضافة ثابت `15-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Algebra-Unit2-Review` مع الحفاظ على الواجهة
والألوان والخطوط وتخطيط المسائل والأصول الأصلية. يتضمن 15 سؤالاً و23 فرعاً مقوّماً
و100 علامة، وحفظ التقدم ومراجعته ونتيجة مفصلة وتقرير TXT وبوابة معلم مستقلة وإرسال Google
Sheets بالعقد المعتمد. نتائج التحقق وبصمة المصدر في [`VERIFICATION.md`](grade-8-algebra-unit-3-rev/VERIFICATION.md).
لم يُتحقق من إرسال حقيقي إلى Google Sheets، ولم يُجرَ فحص بصري بمتصفح حقيقي.

## اختبار الجبر للصف الثامن (Grade 8 Algebra U1U2U3L1-FRI1812)

[**Grade 8 Algebra U1U2U3L1-FRI1812**](grade-8-algebra-u1u2u3l1-fri1812/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الرياضيات (الجبر)، بتاريخ إضافة ثابت `16-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Algebra-U1U2U3L1-FRI1812` مع الحفاظ على الواجهة
والألوان والخطوط وتخطيط المسائل والأصول الأصلية. يتضمن 15 سؤالاً و45 فرعاً مقوّماً
و77 فقرة و100 علامة، وحفظ التقدم ومراجعة الإجابات قبل التسليم ونتيجة مفصلة وتقرير TXT
وبوابة معلم مستقلة وإرسال Google Sheets بالعقد المعتمد. نتائج التحقق وبصمة المصدر في
[`VERIFICATION.md`](grade-8-algebra-u1u2u3l1-fri1812/VERIFICATION.md).
لم يُتحقق من إرسال حقيقي إلى Google Sheets، ولم يُجرَ فحص بصري بمتصفح حقيقي.

## اختبار الرياضيات للصف الثامن (Grade 8 Math-Mix-Model-A-FRI2512)

[**Grade 8 Math-Mix-Model-A-FRI2512**](grade-8-math-mix-model-a-fri2512/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `20-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Math-Mix-Model-A-FRI2512` (16 ملفاً) مع الحفاظ
على تصميمه الأصلي: ألوانه `#ffca36` و`#122944`، وخط Cairo، وبطاقات الغلاف والتنقل
والسؤال، ولوحة الكتابة الرياضية، والرسوم الأربعة بإحداثياتها نفسها. يحتوي على 3 أسئلة
رئيسية و10 مجموعات و31 سؤالاً فرعياً و51 فقرة مقيَّمة و100 علامة (20 + 40 + 40)،
وتوزيع الدروس هو الأسئلة الرئيسية الثلاثة نفسها بلا تداخل. لم يُعثر على خطأ رياضي مؤكد
ولا على أي تلميح يكشف الحل (0)، وبقي كل المحتوى كما في المصدر. يتضمن حفظ التقدم
ومراجعة الإجابات قبل التسليم وتصحيحاً آلياً يقبل الصيغ المكافئة ويتحقق من الوحدات
وينزل تقرير TXT وبوابة معلم بكلمة المرور `somer173` وإرسال Google Sheets بالعقد المعتمد.
اقتصرت اختبارات الإرسال على Mock Fetch، ولم يُجرَ فحص بصري بمتصفح لعدم توفره.
نتائج الفحص والبصمات في [`VERIFICATION.md`](grade-8-math-mix-model-a-fri2512/VERIFICATION.md).

## اختبار الرياضيات للصف الثامن (Grade 8 Math-Mix-Model-B-FRI2512)

[**Grade 8 Math-Mix-Model-B-FRI2512**](grade-8-math-mix-model-b-fri2512/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `21-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Math-Mix-Model-B-FRI2512` (17 ملفاً) مع الحفاظ
على تصميمه الأصلي: ألوانه `#295ff3` و`#142442`، وخط Cairo، وبطاقات الغلاف والتنقل
والسؤال، ولوحة الكتابة الرياضية، والرسوم الأربعة بإحداثياتها نفسها. يحتوي على 3 أسئلة
رئيسية و10 مجموعات و30 سؤالاً فرعياً و53 فقرة مقيَّمة و100 علامة (20 + 36 + 44)،
وتوزيع الدروس هو الأسئلة الرئيسية الثلاثة نفسها بلا تداخل. لم يُعثر على خطأ رياضي مؤكد
ولا على أي تلميح يكشف الحل (0)، وبقي كل المحتوى كما في المصدر. يتضمن حفظ التقدم
ومراجعة الإجابات قبل التسليم وتصحيحاً آلياً يقبل الصيغ المكافئة ويتحقق من الوحدات
وينزل تقرير TXT وبوابة معلم بكلمة المرور `somer173` وإرسال Google Sheets بالعقد المعتمد.
اقتصرت اختبارات الإرسال على Mock Fetch، ولم يُجرَ فحص بصري آلي بمتصفح لعدم توفر متصفح
في البيئة (عُوّض باختبارات SSR ومعاينة حيّة).
نتائج الفحص والبصمات في [`VERIFICATION.md`](grade-8-math-mix-model-b-fri2512/VERIFICATION.md).

## اختبار الفيزياء للصف الثامن (Grade 8 Physics U1U2L1-Model-A-FRI1812)

[**Grade 8 Physics U1U2L1-Model-A-FRI1812**](grade-8-physics-u1u2l1-model-a-fri1812/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الفيزياء (Physics)، بتاريخ إضافة ثابت `16-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Physics-U1U2L1-Model-A-FRI1812` (56 ملفاً) مع الحفاظ على
التصميم الأصلي بالألوان والخطوط وتخطيط الأسئلة والرسوم العلمية والجداول. يتضمن 10 أسئلة و30 فرعاً
مقوّماً و100 علامة، وحفظ التقدم ومراجعة الإجابات قبل التسليم ونتيجة مفصلة مع التقدير وتقرير TXT
وبوابة معلم مستقلة وإرسال Google Sheets بالعقد المعتمد. نتائج التحقق وبصمات المصدر في
[`VERIFICATION.md`](grade-8-physics-u1u2l1-model-a-fri1812/VERIFICATION.md).
لم يُتحقق من إرسال حقيقي إلى Google Sheets (Mock Fetch فقط)، ولم يُجرَ فحص بصري بمتصفح حقيقي.

## اختبار الكيمياء للصف الثامن (Grade 8 Chemistry L1-3-Model-A-FRI1812)

[**Grade 8 Chemistry L1-3-Model-A-FRI1812**](grade-8-chemistry-l1-3-model-a-fri1812/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الكيمياء (Chemistry)، بتاريخ إضافة ثابت `16-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Chemistry-L1-3-Model-A-FRI1812` (22 ملفاً) مع الحفاظ على
التصميم الأصلي بالألوان والخطوط وتخطيط الأسئلة والرسوم العلمية (5 رسوم SVG). يتضمن 12 سؤالاً رئيسياً
و36 فرعاً ومجموع 100 علامة، وحفظ التقدم واستعادته وشاشة مراجعة قبل التسليم ونتيجة مفصلة مع التقدير
وتوزيع الدروس وتقرير TXT وبوابة معلم مستقلة وإرسال Google Sheets بالعقد المعتمد. نتائج التحقق وبصمة
المصدر في [`VERIFICATION.md`](grade-8-chemistry-l1-3-model-a-fri1812/VERIFICATION.md).
لم يُتحقق من إرسال حقيقي إلى Google Sheets (Mock Fetch فقط)، ولم يُجرَ فحص بصري بمتصفح حقيقي.

## اختبار الهندسة للصف الثامن (الوحدتان الأولى والثانية) المضاف

[**Grade 8 Geometry U1 & U2**](grade-8-geometry-u1-u2/README.md) متاح تحت:
الصف الثامن ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `07-12-2026`.

يحتوي على 10 مسائل و40 فقرة و40 علامة (نقطة لكل فقرة)، مع الحفاظ على تصميم
المصدر ورسوماته وأسئلته وإجاباته وشروحاته. أُضيفت مراجعة قبل التسليم وحفظ
التقدم والنتائج التفصيلية وتقارير TXT وبوابة المعلم وإرسال Google Sheets
بالعقد المعتمد. تظهر الأسئلة المشتركة في كل مرجع درس دون احتسابها مرتين في
العلامة النهائية. نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-8-geometry-u1-u2/VERIFICATION.md). لم يُتحقق من إرسال
حقيقي إلى Google Sheets أو فحص بصري بمتصفح، ويوجد تناقض رياضي موثق في السؤال
4ب من المصدر لم يُعدَّل دون قرار من صاحب المحتوى.

## اختبار اللغة العربية للصف الخامس (الدرسان الأول والثاني) المضاف

[**Grade 5 Arabic U1L1&L2**](grade-5-arabic-u1l1-l2/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة العربية، بتاريخ إضافة ثابت `08-12-2026`.

يحتوي على 8 أسئلة و24 فرعاً (3 فروع لكل سؤال) و100 علامة، من مصدر
`5th-Arabic-new-U1-L1L2` مع الحفاظ على تصميمه وخطوطه ورسومه اليدوية، مع مراجعة قبل
التسليم وحفظ التقدم والنتائج التفصيلية لكل فرع ولكل كلمة في الإعراب وتقارير TXT
وبوابة معلم وإرسال Google Sheets بالعقد المعتمد. لا تلميحات في المصدر أصلاً، ولم
يُغيَّر أي محتوى تعليمي. نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-5-arabic-u1l1-l2/VERIFICATION.md). لم يُتحقق من إرسال حقيقي
إلى Google Sheets، ولم يُجرَ فحص بصري بمتصفح حقيقي.

## اختبار اللغة الإنجليزية (الدرس الأول) للصف الخامس المضاف

[**Grade 5 English L1**](grade-5-english-l1-new/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `08-12-2026`.

بُني من مجلد المصدر `5th-English-L1-new` مع الحفاظ على تصميمه الأصلي، ويحتوي على 8 أسئلة
و21 فرعاً مقوّماً و42 علامة (وهو مجموع المصدر الفعلي)، مع مراجعة قبل التسليم وحفظ التقدم
وتقارير TXT وبوابة معلم وإرسال Google Sheets بالعقد المعتمد. نتائج الفحص الفعلية في
[`VERIFICATION.md`](grade-5-english-l1-new/VERIFICATION.md). لم يُتحقق من إرسال حقيقي إلى
Google Sheets، وتعذّر الفحص البصري الآلي لعدم توفر متصفح Chromium أو Firefox في البيئة.

## اختبار الكيمياء للصف الثامن (الدروس 1–3) المضاف

[**Grade 8 ChemistryL1-3**](grade-8-chemistry-l1-3/README.md) متاح تحت:
الصف الثامن ← الفصل الأول ← الكيمياء، بتاريخ إضافة ثابت `08-12-2026`.

بُني من مجلد المصدر `8th-Chemistry-L1-3` مع الحفاظ على تصميمه وخطوطه وألوانه ورسومه
(الذرّة ومخططات لويس والصور)، ويحتوي على 10 أسئلة و41 فرعاً و100 علامة (وهو مجموع
المصدر الفعلي المتحقَّق منه، لا افتراض)، مع مراجعة قبل التسليم وحفظ التقدم والنتائج
التفصيلية وتقارير TXT وبوابة معلم وإرسال Google Sheets بالعقد المعتمد. تظهر الأسئلة
المشتركة في كل درس تشير إليه دون احتساب علاماتها مرتين. نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-8-chemistry-l1-3/VERIFICATION.md). لم يُتحقق من إرسال حقيقي
إلى Google Sheets، ولم يُجرَ فحص بصري بمتصفح في هذه البيئة.

## اختبار الكيمياء للصف الثامن (L1-3-FRI) المضاف

[**Grade 8 Chemistry L1-3-FRI**](grade-8-chemistry-l1-3-fri/README.md) متاح تحت:
الصف الثامن ← الفصل الأول ← الكيمياء، بتاريخ إضافة ثابت `09-12-2026`.

بُني من مجلد المصدر `8th-Chem-L1-3-FRI` مع الحفاظ على تصميمه ورسومه الأصلية، ويحتوي على
10 أسئلة رئيسية و30 فرعاً و100 علامة (المجموع الفعلي للمصدر). توزيع العلامات بحسب الدروس
هو 33 و36 و31؛ فروع السؤال العاشر المدمج موزعة على الدروس الثلاثة، وكل فرع يُحتسب مرة واحدة
فقط في المجموع النهائي. لا توجد تلميحات في المصدر. صُحح خطآن مؤكّدان: عدد الإلكترونات
المتبقية في تفسير `Q4a`، وعدد الإلكترونات المشتركة في رسم لويس لـ`Cl₂` في `Q8`؛ ولم تتغير
الإجابات أو العلامات أو ترتيب الأسئلة. ملاحظة تصنيف `AlCl₃` محفوظة ومشروحة في
[`README.md`](grade-8-chemistry-l1-3-fri/README.md).

يحتوي الاختبار على حفظ واستعادة التقدم، ومراجعة قبل التسليم، وتصحيح ونتائج مفصلة، وتقرير TXT،
وبوابة معلم، وإرسال Google Sheets بالعقد المعتمد. لم يُتحقق من إرسال حقيقي إلى Sheets؛ جميع
الاختبارات المحلية تستخدم Mock Fetch فقط. نتائج الفحص وبصمات SHA-256 الكاملة لمجلد المصدر في
[`VERIFICATION.md`](grade-8-chemistry-l1-3-fri/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-8-chemistry-l1-3-fri/SOURCE_SHA256SUMS.txt).

## اختبار الفيزياء للصف السابع (الوحدة الأولى، الدروس 1–4) المضاف

[**Grade 7 Physics U1 L1-4-FRI**](grade-7-physics-u1-l1-4-fri/README.md) متاح تحت:
الصف السابع ← الفصل الأول ← الفيزياء، بتاريخ إضافة ثابت `09-12-2026`.

يحتوي على 10 أسئلة رئيسية و29 فرعاً مقوّماً و50 علامة موزّعة على الدروس الأربعة الأولى
(الحركة والسكون، القوة والحركة، القوى على حامل واحد، العمل والاستطاعة)، من مصدر
`7th-Physics-U1-L1-4` مع الحفاظ على تصميمه وألوانه وخطوطه وصوره ورسومه العلمية ومعادلاته.
كل سؤال مرتبط بدرس واحد فقط، فلا تُحتسب أي علامة مرتين. لا تلميحات في المصدر، وصُححت ستة
أخطاء لغوية/تنظيمية مؤكدة دون تغيير أي إجابة أو علامة. يتضمن حفظ واستعادة التقدم، ومراجعة
قبل التسليم، وتصحيحاً ونتائج مفصلة، وتقرير TXT، وبوابة معلم، وإرسال Google Sheets بالعقد
المعتمد. لم يُتحقق من إرسال حقيقي إلى Sheets (Mock Fetch فقط)، وتعذّر الفحص البصري الآلي.
نتائج الفحص وبصمات SHA-256 في
[`VERIFICATION.md`](grade-7-physics-u1-l1-4-fri/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-7-physics-u1-l1-4-fri/SOURCE_SHA256SUMS.txt).

## اختبار الفيزياء للصف السابع — Model A (FRI1812) المضاف

[**Grade 7 Physics-U1L1-4-Model-A-FRI1812**](grade-7-physics-u1l1-4-model-a-fri1812/README.md) متاح تحت:
الصف السابع ← الفصل الأول ← الفيزياء، بتاريخ إضافة ثابت `17-12-2026`، ومعرّف `EXAM_ID` هو
`grade-7-physics-u1l1-4-model-a-fri1812`.

حُوّل مجلد المصدر `7th-Physics-U1L1-4-Model-A-FRI1812` (مستثنى من البناء والنشر) بعد مراجعة ملفاته الـ46
وأصوله المضمّنة. يحتوي الاختبار على **10 أسئلة و30 فرعاً و100 علامة**؛ التوزيع بحسب الدروس 1–4 هو
**30 / 30 / 20 / 20**، وكل سؤال يُحتسب مرة واحدة في المجموع. لم يظهر خطأ علمي أو حسابي أو لغوي مؤكّد
يستدعي تغيير نص سؤال أو مفتاح إجابة. صُحح احتساب العلامة الجزئية في رسم القوة لتُمنح علامة الجهة مستقلة
عن علامة الطول وفق سلّم المصدر. لا توجد تلميحات ظاهرة للطالب.

حُفظ تصميم المصدر (ألوانه وتخطيطه وخط Tajawal وKaTeX ورسوم SVG والجداول)، مع دعم RTL للنص العربي وعزل
المعادلات والوحدات LTR. يتضمن التطبيق حفظ التقدم واستعادته، ومراجعة قبل التسليم، وتصحيحاً مفصلاً، وتقرير TXT،
وبوابة المعلم الحالية، وإرسال Google Sheets بعقد `grade5-math-unit1`. جميع اختبارات الإرسال تستخدم Mock Fetch؛
لم يُتحقق من وصول سجل حقيقي إلى Sheets. بُني الموقع الكامل واحتوى 94 اختباراً، وأكد اختبار البناء غياب
مجلد المصدر من النشر. أظهر فاحص الموقع 1 إخفاقاً من 1,029 في صفحة اختبار صف رابع موجودة مسبقاً (معرّف
EXAM_ID غير موجود في HTML المضغوط)؛ صفحة الاختبار الجديدة اجتازت التحقق. نتائج TypeScript وVitest وBuild
والتفاصيل والبصمات في [`VERIFICATION.md`](grade-7-physics-u1l1-4-model-a-fri1812/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-7-physics-u1l1-4-model-a-fri1812/SOURCE_SHA256SUMS.txt).

## اختبار الرياضيات للصف السابع (U1U2U3U4-FRI) المضاف

[**Grade 7 Math U1U2U3U4-FRI**](grade-7-math-u1-u2-u3-u4-fri/README.md) متاح تحت:
الصف السابع ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `09-12-2026`.

بُني من مجلد المصدر `7th-Math-U1U2U3U4-FRI` (المستثنى من البناء المستقل) مع الحفاظ على تصميمه
وألوانه وخط Cairo وKaTeX ورسومه الهندسية العشرة وترتيب أسئلته. يضم **15 سؤالًا رئيسيًا و66 فرعًا
و100 علامة** تغطي الوحدات الأربع والدروس الـ16: الوحدة 1 ‏25 فرعًا / 40 علامة، الوحدة 2 ‏9 / 14.5،
الوحدة 3 ‏24 / 33.5، الوحدة 4 ‏8 / 12. لكل فرع درس واحد ووحدة واحدة (`q7` يجمع الدرسين 14 و16 ضمن
الوحدة 4)، فمجموع الدروس = مجموع الوحدات = 100 دون احتساب مزدوج. لا توجد تلميحات قبل الإجابة.

صُحح خطأ حسابي مؤكد في `parseNumeric` كان يقرأ الكسور ذات البسط متعدد الأرقام (ومنها `35/100`
المدرجة في `accepted` للفرع `q13b`) كأعداد مختلطة، وصُححت 59 سطرًا في `questions.ts` (6 محددات `\(`
غير مغلقة، و47 قيمة `answerTex` رياضية عارية أُحيطت بـ`\(...\)`، وصيغة وحدة `q15d`، و3 خطوات حل،
وتفسيران) دون تغيير أي مفتاح أو خيار أو علامة أو ترتيب. تفاصيل الإصلاحات والملاحظات المحفوظة في
[`README.md`](grade-7-math-u1-u2-u3-u4-fri/README.md).

يتضمن حفظ واستعادة التقدم بتخزين معزول باسم `EXAM_ID`، ومراجعة للإجابات قبل التسليم، وتصحيحًا
ونتائج مفصلة مع توزيع الوحدات والدروس، وتقرير TXT، وبوابة معلم، وإرسال Google Sheets بعقد
`grade5-math-unit1`. جميع اختبارات الإرسال محلية عبر Mock Fetch فقط؛ لم يُتحقق من تسليم فعلي إلى
Sheets ولم يُجرَ فحص بصري بمتصفح في هذه البيئة. النتائج وبصمات SHA-256 لملفات المصدر الـ38 في
[`VERIFICATION.md`](grade-7-math-u1-u2-u3-u4-fri/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-7-math-u1-u2-u3-u4-fri/SOURCE_SHA256SUMS.txt).

## اختبار اللغة العربية للصف الخامس (U1L1-3-FRI) المضاف

[**Grade 5 Arabic U1L1-3-FRI**](grade-5-arabic-u1l1-3-fri/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة العربية، بتاريخ إضافة ثابت `09-12-2026`.

بُني من مجلد المصدر `5th-Arabic-U1L1-3-FRI` مع الحفاظ على CSS ومكونات العرض الأصلية، وطُبّقت
التعديلات الستة المطلوبة. يحتوي التطبيق النهائي على **10 أسئلة و33 فرعاً و80 خانة إجابة و98 علامة**
(وليست 100)، موزعة على الدروس الثلاثة بواقع **38 / 30 / 30**. لا توجد أسئلة مشتركة بين درسين،
ولذلك لا تُحتسب أي علامة مرتين. يتضمن حفظ التقدم والمراجعة قبل التسليم والتصحيح التفصيلي وتقرير TXT
وبوابة المعلم وإرسال Google Sheets بالعقد المعتمد. لم يُتحقق من إرسال حقيقي إلى Sheets، ولم يُجرَ
فحص بصري بمتصفح حقيقي. نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-5-arabic-u1l1-3-fri/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-5-arabic-u1l1-3-fri/SOURCE_SHA256SUMS.txt).

## اختبار اللغة العربية للصف الخامس (U1L1-3-FRI2) المضاف

[**Grade 5 Arabic U1L1-3-FRI2**](grade-5-arabic-u1l1-3-fri2/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة العربية، بتاريخ إضافة ثابت `10-12-2026`.

بُني من مجلد المصدر `5th-Arabic-U1L1L3-FRI2` (مستثنى من البناء والنشر) مع الحفاظ على تصميمه
وألوانه وخطّيه وواجهاته الأصلية. يحتوي التطبيق النهائي على **10 أسئلة و36 فرعاً و100 علامة**
(موزعة: الفهم القرائي 40، قواعد اللغة 30، الإملاء 30). توزيع الدروس **38 / 41 / 42** ومجموعها 121
فوق العلامة الكلية بسبب تداخل حقيقي بين السؤالين 5 و8 (يُحتسب كل منهما مرة واحدة فقط، ويُوضَّح في
التقرير). يتضمن حفظ التقدم المعزول والمراجعة قبل التسليم والتصحيح الآلي بالعلامات الجزئية
وتقرير TXT وبوابة معلم وإرسال Google Sheets بعقد `grade5-math-unit1`. جميع فحوص الإرسال عبر Mock
Fetch فقط؛ لم يُتحقق من تسليم فعلي إلى Sheets ولم يُجرَ فحص بصري بمتصفح في هذه البيئة. النتائج
وبصمات SHA-256 لملفات المصدر الـ40 في
[`VERIFICATION.md`](grade-5-arabic-u1l1-3-fri2/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-5-arabic-u1l1-3-fri2/SOURCE_SHA256SUMS.txt).


## اختبار اللغة الإنجليزية للصف الخامس (L1-4-FRI) المضاف

[**Grade 5 English L1-4-FRI**](grade-5-english-l1-4-fri/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← اللغة الإنجليزية، بتاريخ إضافة ثابت `10-12-2026`.

بُني من مجلد المصدر `5th-English-1-4-FRI` مع الحفاظ على محتوى الأسئلة ومفاتيحها، ويحتوي على
**16 سؤالاً و97 فرعاً مقوّماً و100 علامة** تغطي وحدات المنهاج الأربع (الدروس `1–4`) ودروس القواعد
`1–8` و`16–19`، مع تقسيم بنود المفردات الاثني عشر على الوحدات الأربع بالتساوي (3+3+3+3).
توزيع العلامات بحسب المحاور الستة عشر: المنهاج `15 / 9 / 14 / 14` (مجموع `52`) والقواعد `6 / 2 / 4 / 3 / 3 / 6 / 6 / 6 / 3 / 3 / 3 / 3` (مجموع `48`)، دون تداخل أو عدّ مزدوج. يتضمن حفظاً معزولاً للتقدم ومراجعة قبل التسليم
وتصحيحاً مفصلاً بالعلامات الجزئية وتقرير TXT وبوابة معلم وإرسال Google Sheets بعقد `grade5-math-unit1`.
جميع فحوص الإرسال محلية عبر Mock Fetch فقط؛ لم يُتحقق من تسليم فعلي إلى Sheets، ولم يُجرَ فحص بصري بمتصفح
في هذه البيئة. النتائج وبصمات SHA-256 لملفات المصدر في
[`VERIFICATION.md`](grade-5-english-l1-4-fri/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-5-english-l1-4-fri/SOURCE_SHA256SUMS.txt).

## التشغيل المحلي

```bash
bash landing/scripts/build-exams.sh   # بناء كل الاختبارات وتجميعها في _site
python3 landing/generate.py _site     # توليد الصفحة الرئيسية
python3 landing/tests/test_generate.py
node landing/tests/gate.test.mjs      # سلوك بوابة الدخول
python3 landing/scripts/verify-site.py _site
python3 -m http.server 8080 --directory _site
```

## اختبار الرياضيات للصف الخامس — الوحدتان الأولى والثانية (FRI)

[**Grade 5 Math U1U2-FRI**](grade-5-math-u1u2-fri/README.md) يظهر تحت الصف الخامس ← الفصل الأول ← الرياضيات.
مستقل عن مجلد المصدر `5th-Math-U1U2-FRI` (مستثنى من النشر)، ويحتوي على 15 سؤالاً و64 فرعاً و100 علامة.
توزيع المصدر: الوحدة الأولى 56 علامة، والوحدة الثانية 44 علامة؛ فروع كل وحدة لها نسبة مباشرة ولا توجد علامة فرع مشتركة أو احتساب مزدوج. حافظ التطبيق على تصميم المصدر ورسومه ويدعم المراجعة والحفظ المعزول والتصحيح والتقرير النصي وبوابة المعلم.
التحقق التفصيلي وبصمات SHA-256 في [`VERIFICATION.md`](grade-5-math-u1u2-fri/VERIFICATION.md). لم يُثبت استلام Google Sheets من الخادم، ولم يتوفر متصفح لإجراء فحص بصري حقيقي.

## اختبار الرياضيات للصف الخامس — Model A (FRI1812) المضاف

[**Grade 5 Math-U1U2-Model-A-FRI1812**](grade-5-math-u1u2-model-a-fri1812/README.md) متاح تحت:
الصف الخامس ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `18-12-2026`.

تطبيق مستقل مبني من `5th-Math-U1U2-Model-A-FRI1812` مع الحفاظ على المصدر الأصلي (23 ملفاً
ومطابقة SHA-256). يحتوي على **20 سؤالاً و60 فرعاً و60 علامة**، وحفظ التقدم ومراجعة الإجابات
قبل التسليم ونتائج مفصلة وتوزيع 18 درساً وتقرير TXT وبوابة معلم وإرسال Google Sheets بالعقد
المعتمد. مجموع سعات الدروس 71 بسبب ثمانية فروع مشتركة، بينما مجموع الاختبار الفعلي 60.
نجح TypeScript و**27 اختباراً في 4 ملفات** والبناء المستقل، و`npm audit` بلا ثغرات. نجح بناء
المنصة الكامل (107 مجلدات) وفحوص التسجيل والبوابة؛ تفاصيل الفحص والبصمات في
[`VERIFICATION.md`](grade-5-math-u1u2-model-a-fri1812/VERIFICATION.md). اختبارات Sheets تستخدم
Mock Fetch فقط، ولم يُجرَ فحص بصري بمتصفح حقيقي في هذه البيئة.

## قاعدة ثابتة: عدم إظهار كلمة مرور المعلم

ممنوع عرض كلمة مرور منطقة المعلم (أو أي تنبيه تقني يذكرها) في واجهة الطالب أو المعلم في أي اختبار — لا في صفحة الدخول ولا داخل منطقة المعلم. تبقى كلمة المرور في الكود فقط دون أي إظهار نصي لها في الواجهة.

## اختبار اللغة الإنجليزية للصف الثالث (L1-7-FRI)

[**Grade 3 English L1-7-FRI**](grade-3-english-l1-7-fri/README.md) متاح ضمن الفهرس تحت:
الصف الثالث ← الفصل الأول ← الإنجليزية، بتاريخ إضافة ثابت `10-12-2026`.

أُنشئ من مجلد المصدر `3rd-English-L1-7-FRI` مع الحفاظ على CSS ومكونات العرض الأصلية، ويحتوي على
16 سؤالاً و100 فرع مقوّم و100 علامة. يتضمن حفظاً معزولاً للتقدم ومراجعة قبل التسليم ونتائج مفصلة
وتقرير TXT وبوابة معلم وإرسال Sheets وفق العقد المعتمد. لم توجد تلميحات للطالب في المصدر، ولم
يُعدّل محتوى الأسئلة أو مفاتيحها. نجحت فحوص TypeScript والاختبارات الثلاثة والبناء المستقل؛ اختبارات
المنصة وثّقت في `VERIFICATION.md`، واختبارات Sheets استخدمت Mock Fetch فقط ولم تثبت إرسالاً حقيقياً.
تُستثنى ملفات المصدر من النشر. تفاصيل التحقق وبصمات SHA-256 في
[`grade-3-english-l1-7-fri/VERIFICATION.md`](grade-3-english-l1-7-fri/VERIFICATION.md).

[**Grade 8 Physics-U1U2L1-Model-B-FRI1812**](grade-8-physics-u1u2l1-model-b-fri1812/README.md) — الصف الثامن، الفصل الأول، الفيزياء. تفاصيل المحتوى والاختبارات والقيود في [تقرير التحقق](grade-8-physics-u1u2l1-model-b-fri1812/VERIFICATION.md).

## Grade 5 Arabic Spelling Model B (FRI1812)

[**Grade 5 Arabic-spelling-All-Model-B-FRI1812**](grade-5-arabic-spelling-all-model-b-fri1812/README.md) — الصف الخامس ← الفصل الأول ← اللغة العربية، أضيف في `18-12-2026`. تطبيق مستقل يحافظ على واجهة المصدر، ويضم 15 سؤالاً و45 فرعاً / 45 علامة. نتائج الفحوص والقيود موثقة في [VERIFICATION.md](grade-5-arabic-spelling-all-model-b-fri1812/VERIFICATION.md).


## Grade 4 English — Lessons 1–7 & Grammar Model A

[**Grade 4 English-L1L7&Grammar-Model-A-FRI1812**](grade-4-english-l1l7-grammar-model-a-fri1812/README.md) is registered under Grade 4 → Semester 1 → English, with a fixed `addedAt` date of `18-12-2026`.

The standalone app is based on `4th-English-L1L7&Grammar-Model-A-FRI1812` and preserves its original visual design. It contains 20 questions, 60 scored parts and 60 marks (1 mark per part), with progress recovery, answer review, automatic marking, TXT reports, a teacher gate and Google Sheets submission. Per-part attribution totals 60 with no overlapping marks. Details, actual checks and source SHA-256 hashes are recorded in [`VERIFICATION.md`](grade-4-english-l1l7-grammar-model-a-fri1812/VERIFICATION.md). The source application folder is excluded from deployment. Real Google Sheets delivery has not been confirmed.

## Grade 3 English — Lessons 1–9 & Grammar Model A

[**Grade 3 English-L1L9&Grammar-Model-A-FRI1812**](grade-3-english-l1l9-grammar-model-a-fri1812/README.md) is registered under Grade 3 → Semester 1 → English, with a fixed `addedAt` date of `18-12-2026`.

The standalone app is based on `3th-English-L1L9&Grammar-Model-A-FRI1812` and preserves its original visual design (colours, cards, clocks, word tiles and sounds). It contains 20 questions, 60 scored parts and 66 marks (54 single-mark parts + 6 word-ordering parts worth 2 marks each), with progress recovery, answer review before submit, automatic marking with partial credit, TXT reports, a teacher gate (`somer173`), EXAM_ID-isolated storage and Google Sheets submission with pending retry. Per-part attribution totals 66 once: Lessons 1–9 = 33 marks and Grammar = 33 marks. Details, actual checks and source SHA-256 hashes are recorded in [`VERIFICATION.md`](grade-3-english-l1l9-grammar-model-a-fri1812/VERIFICATION.md). The source application folder is excluded from deployment. Real Google Sheets delivery has not been confirmed.

## Grade 3 English — Lessons 1–9 & Grammar Model B

[**Grade 3 English-L1L9&Grammar-Model-B-FRI1812**](grade-3-english-l1l9-grammar-model-b-fri1812/README.md) is registered under Grade 3 → Semester 1 → English, with fixed `addedAt` `20-12-2026`. It preserves the design and source bank from `3th-English-L1L9&Grammar-Model-B-FRI1812`, with 20 questions, 60 parts and 68 marks (52 × 1 + 8 × 2). Lesson marks total once to 68. See its [verification record](grade-3-english-l1l9-grammar-model-b-fri1812/VERIFICATION.md) for actual QA, build, tests and source hashes. The source app folder is excluded from deployment. Google Sheets has been tested with Mock Fetch only; real delivery is not confirmed.

### Grade 4 English L1–L7 & Grammar — Model B

The standalone exam is in [`grade-4-english-l1l7-grammar-model-b-fri1812`](grade-4-english-l1l7-grammar-model-b-fri1812/README.md); it retains the source design and contains 20 questions / 60 parts / 60 marks. See its [verification record](grade-4-english-l1l7-grammar-model-b-fri1812/VERIFICATION.md) for the actual tests, source hashes, and outstanding visual/live Sheets verification.

## اختبار الرياضيات للصف السابع (Grade 7 Math-Model-A-FRI2512)

[**Grade 7 Math-Model-A-FRI2512**](grade-7-math-model-a-fri2512/README.md) مضاف تحت:
الصف السابع ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `21-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `7th-Math-Model-A-FRI2512` (13 ملفاً) مع الحفاظ
على تصميمه الأصلي بالكامل: ألوانه وخط Cairo وبطاقاته ولوحة الكتابة الرياضية
ورسما الشبكة والزوايا وصورة الغلاف نفسها. يحتوي على 10 أسئلة رئيسية و32 فرعاً
و100 علامة (12 + 8 + 6 + 8 + 8 + 9 + 8 + 16 + 12 + 13)، وتوزيع الدروس هو
الأسئلة الرئيسية العشرة نفسها بلا تداخل. لم يُعثر على خطأ رياضي مؤكد
(رُوجع كل فرع وحُسِب مستقلاً) ولا على أي تلميح يكشف الحل (0)، وبقي كل المحتوى
كما في المصدر. يتضمن حفظ التقدم ومراجعة الإجابات قبل التسليم وتصحيحاً آلياً
بعلامات جزئية للخطوات يقبل الصيغ المكافئة وتقرير TXT وبوابة معلم بكلمة المرور
`somer173` وإرسال Google Sheets بالعقد المعتمد. اقتصرت اختبارات الإرسال على
Mock Fetch، ولم يُجرَ فحص بصري بمتصفح حقيقي لعدم توفره. نتائج الفحص والبصمات
في [`VERIFICATION.md`](grade-7-math-model-a-fri2512/VERIFICATION.md).

## اختبار الرياضيات للصف الخامس (Grade 5 Math-Model-A-FRI2512)

[**Grade 5 Math-Model-A-FRI2512**](grade-5-math-model-a-fri2512/README.md) مضاف تحت:
الصف الخامس ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `21-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `5th-Math-Model-A-FRI2512` (13 ملفاً) مع الحفاظ
على تصميمه الأصلي بالكامل: ألوانه وخط Cairo وبطاقاته ولوحة الكتابة الرياضية
ورسوم الشبكة والتمثيل البياني والمعيّن والمربّع وصورة الغلاف نفسها. يحتوي على
9 أسئلة رئيسية و29 فرعاً و100 علامة (12 + 10 + 10 + 8 + 10 + 12 + 9 + 16 + 13)،
وتوزيع الدروس هو الأسئلة الرئيسية التسعة نفسها بلا تداخل. لم يُعثر على خطأ
رياضي مؤكد (رُوجع كل فرع وحُسِب مستقلاً) ولا على أي تلميح يكشف الحل (0)، وبقي
كل المحتوى كما في المصدر. يتضمن حفظ التقدم ومراجعة الإجابات قبل التسليم وتصحيحاً
آلياً بعلامات جزئية للخطوات يقبل الصيغ المكافئة وتقرير TXT وبوابة معلم بكلمة
المرور `somer173` وإرسال Google Sheets بالعقد المعتمد. اقتصرت اختبارات الإرسال
على Mock Fetch، ولم يُجرَ فحص بصري بمتصفح حقيقي لعدم توفره. نتائج الفحص والبصمات
في [`VERIFICATION.md`](grade-5-math-model-a-fri2512/VERIFICATION.md).

## اختبار الرياضيات للصف الخامس (Grade 5 Math-Model-B-FRI2512)

[**Grade 5 Math-Model-B-FRI2512**](grade-5-math-model-b-fri2512/README.md) مضاف تحت:
الصف الخامس ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `21-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `5th-Math-Model-B-FRI2512` (15 ملفاً) مع الحفاظ
على تصميمه الأصلي بالكامل: ألوانه وخط Cairo وبطاقاته ولوحة التحرير الرياضية
ورسوم الشبكة والتمثيل البياني ومتوازي الأضلاع والمستطيل والمربع وصورة الغلاف
نفسها. يحتوي على 9 أسئلة رئيسية و29 فرعاً و100 علامة
(12 + 10 + 10 + 8 + 9 + 8 + 10 + 17 + 16)، وتوزيع الدروس هو الأسئلة الرئيسية
التسعة نفسها بلا تداخل. لم يُعثر على خطأ رياضي مؤكد (رُوجع كل فرع وحُسِب
مستقلاً) ولا على أي تلميح يكشف الحل (0)، وبقي كل المحتوى كما في المصدر. يتضمن
حفظ التقدم ومراجعة الإجابات قبل التسليم وتصحيحاً آلياً بعلامات جزئية للخطوات
يقبل الصيغ المكافئة وتقرير TXT وبوابة معلم بكلمة المرور `somer173` وإرسال
Google Sheets بالعقد المعتمد. اقتصرت اختبارات الإرسال على Mock Fetch، ولم يُجرَ
فحص بصري بمتصفح حقيقي لعدم توفره. نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-5-math-model-b-fri2512/VERIFICATION.md).

## اختبار الفيزياء للصف الثامن (Grade 8 Physics-Model-A-FRI2512)

[**Grade 8 Physics-Model-A-FRI2512**](grade-8-physics-model-a-fri2512/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الفيزياء، بتاريخ إضافة ثابت `21-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Physics-Model-A-FRI2512` (14 ملفاً) مع الحفاظ
على تصميمه الأصلي بالكامل: ألوانه وخط Cairo وبطاقاته ولوحة الكتابة الرياضية
ورسوم القوى والشحنات وصورة الغلاف نفسها. يحتوي على 12 سؤالاً رئيسياً و48 فرعاً
و100 علامة (10 + 5 + 10 + 10 + 5 + 10 + 10 + 10 + 5 + 10 + 5 + 10)؛ توزيع الدروس:
القوى المتلاقية 30 والقوى المتوازية 30 والكهرباء الساكنة 40، بلا تداخل. رُوجعت
كل القوانين والحسابات الفيزيائية مستقلاً (فيثاغورث ومقاييس الرسم وكولوم والقوى
المتوازية وشحنة الإلكترونات) فلم يُعثر على أي خطأ مؤكد، ولا على أي تلميح يكشف
الحل قبل الإجابة (0)، وبقي كل المحتوى والتعليلات بعد التسليم كما في المصدر.
يتضمن حفظ التقدم ومراجعة الإجابات قبل التسليم وتصحيحاً آلياً بعلامات جزئية
للقانون والتعويض والخطوات والنتيجة والوحدة يقبل الصيغ المكافئة، وتقرير TXT
وبوابة معلم بكلمة المرور `somer173` وإرسال Google Sheets بالعقد المعتمد.
اقتصرت اختبارات الإرسال على Mock Fetch، ولم يُجرَ فحص بصري بمتصفح حقيقي لعدم
توفره في البيئة. نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-8-physics-model-a-fri2512/VERIFICATION.md).

## اختبار الفيزياء للصف الثامن (Grade 8 Physics-Model-B-FRI2512)

[**Grade 8 Physics-Model-B-FRI2512**](grade-8-physics-model-b-fri2512/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الفيزياء، بتاريخ إضافة ثابت `23-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Physics-Model-B-FRI2512` (27 ملفاً) مع الحفاظ
على تصميمه الأصلي بالكامل: ألوانه وخط Cairo وبطاقاته ولوحة الكتابة الرياضية
ورسوم القوى والشحنات نفسها. يحتوي على 12 سؤالاً رئيسياً و48 فرعاً
و100 علامة؛ توزيع الدروس: القوى المتلاقية 33 والقوى المتوازية 26
والكهرباء الساكنة 41، بلا تداخل. رُوجعت كل القوانين والحسابات الفيزيائية
مستقلاً (فيثاغورث ومقاييس الرسم وكولوم والقوى المتوازية وشحنة
الإلكترونات) فلم يُعثر على أي خطأ مؤكد، وأُزيلت تلميحات شاشة البداية
الثلاثة (`hint-list`) فقط، وبقي كل المحتوى والشروحات بعد التسليم كما في
المصدر. يتضمن حفظ التقدم ومراجعة الإجابات قبل التسليم وتصحيحاً آلياً
بعلامات جزئية يقبل الصيغ المكافئة، وتقرير TXT وبوابة معلم بكلمة المرور
`somer173` وإرسال Google Sheets بالعقد المعتمد. اقتصرت اختبارات الإرسال
على Mock Fetch، ولم يُجرَ فحص بصري بمتصفح حقيقي لعدم توفره في البيئة.
نتائج الفحص والبصمات في
[`VERIFICATION.md`](grade-8-physics-model-b-fri2512/VERIFICATION.md).

## اختبار الكيمياء للصف الثامن (Grade 8 Chemistry-Model-A-FRI2512)

[**Grade 8 Chemistry-Model-A-FRI2512**](grade-8-chemistry-model-a-fri2512/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الكيمياء، بتاريخ إضافة ثابت `23-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Chemistry-Model-A-FRI2512` (61 ملفاً) مع الحفاظ
على تصميمه ومحتواه. يحتوي على 12 سؤالاً و36 فرعاً و100 علامة، موزّعة على الدروس: الذرّة
والعنصر 25، والروابط الكيميائية 24، وصيغة المركّبات الكيميائية 27، والتفاعلات الكيميائية 24.
لم يُعثر على خطأ كيميائي مؤكد، وأُصلح خطآن برمجيان: زر «محاولة جديدة» الذي كان يترك صفحة
بيضاء في Chrome الحديث، والتمرير الأفقي في صفحة المعلم على الهاتف. أُضيفت مراجعة قبل
التسليم وإرسال Google Sheets بالعقد المعتمد (اختُبر بـ Mock فقط). قورن التصميم بالمصدر في
متصفح Chromium على مقاسات الهاتف والجهاز اللوحي وسطح المكتب. النتائج والبصمات في
[`VERIFICATION.md`](grade-8-chemistry-model-a-fri2512/VERIFICATION.md).

## اختبار الكيمياء للصف الثامن — النموذج B (Grade 8 Chemistry-Model-B-FRI2512)

[**Grade 8 Chemistry-Model-B-FRI2512**](grade-8-chemistry-model-b-fri2512/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الكيمياء، بتاريخ إضافة ثابت `23-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Chemistry-Model-B-FRI2512` (20 ملفاً) مع الحفاظ
على تصميمه ومحتواه الأصليين. يحتوي على 12 سؤالاً و36 فرعاً و100 علامة، موزعة على الدروس:
الذرّة والعنصر 25.5، والروابط الكيميائية 22.5، وصيغة المركّبات الكيميائية 24.5، والتفاعلات
الكيميائية 27.5. صُحح خطأ كيميائي مؤكد واحد في شرح النظائر (الترميز `^16_8O`)، ولم تُحذف
أي تلميحات لعدم وجودها في المصدر. أُضيفت عزل التخزين بمعرّف الاختبار ومراجعة قبل التسليم
وإرسال Google Sheets بالعقد المعتمد (اختُبر بـ Mock فقط). الحفاظ على التصميم مثبت ببصمات
SHA-256 وباختبارات آلية؛ لم يتوفر فحص بصري بمتصفح حقيقي في بيئة التنفيذ. النتائج والبصمات في
[`VERIFICATION.md`](grade-8-chemistry-model-b-fri2512/VERIFICATION.md).

## اختبار الكيمياء للصف السابع (Grade 7 Chemistry-Model-A-FRI2512)

[**Grade 7 Chemistry-Model-A-FRI2512**](grade-7-chemistry-model-a-fri2512/README.md) مضاف تحت:
الصف السابع ← الفصل الأول ← الكيمياء، بتاريخ إضافة ثابت `23-12-2026`.

بُني من المصدر `7th-Chemistry-Model-A-FRI2512` (53 ملفاً) مع الحفاظ على تصميمه: 12 سؤالاً و36 فرعاً
و100 علامة في درس الذرّة. أُضيفت مراجعة قبل التسليم وتخزين معزول وإرسال Google Sheets بالعقد المعتمد
(اختُبر بـ Mock فقط). التصحيحات والمقارنة البصرية والبصمات في
[`VERIFICATION.md`](grade-7-chemistry-model-a-fri2512/VERIFICATION.md).

## اختبار الفيزياء للصف السابع (Grade 7 Physics-Model-A-FRI-2512)

[**Grade 7 Physics-Model-A-FRI-2512**](grade-7-physics-model-a-fri2512/README.md) مضاف تحت:
الصف السابع ← الفصل الأول ← الفيزياء، بتاريخ إضافة ثابت `24-12-2026`.

بُني من ملفات المصدر المرفوعة `7th-Physics-Model-A-FRI-2512` (27 ملفاً، بقيت دون مساس)
مع الحفاظ الكامل على الأسئلة الـ15 والفروع الـ45 و100 علامة ومفتاح الإجابات المشفّر،
وتصميم يطابق اختبار الفيزياء للصف الثامن `8th-Physics-Model-A-FRI2512` (خط Cairo
والخلفية الفضائية وبطاقات السؤال ولوحة الكتابة الرياضية والتقرير وبوابة المعلم
`somer173` وصورة الغلاف؛ طبقة CSS الأساسية منقولة بايتاً ببايت). توزيع الدروس:
الحركة والسكون 33، القوة والحركة 34، القوى على حامل واحد 33. أُضيفت مراجعة قبل التسليم
وتخزين معزول وإرسال Google Sheets بالعقد المعتمد (اختُبر بـ Mock فقط). الفحوص والبصمات
في [`VERIFICATION.md`](grade-7-physics-model-a-fri2512/VERIFICATION.md)؛ لم يتوفر متصفح
للفحص البصري في بيئة التنفيذ.

## اختبار الفيزياء للصف السابع — النموذج B (Grade 7 Physics-Model-B-FRI-2512)

[**7th-Physics-Model-B-FRI-2512**](7th-Physics-Model-B-FRI-2512/README.md) مضاف تحت:
الصف السابع ← الفصل الأول ← الفيزياء، بتاريخ إضافة ثابت `24-12-2026`.

اختبار جديد مبني بتصميم اختبار الفيزياء للصف الثامن `8th-Physics-Model-A-FRI2512`
نفسه (طبقة `index.css` منقولة بايتاً ببايت عدا ثلاثة أسطر شبكات، وخط Cairo
والخلفية الفضائية ولوحة الكتابة الرياضية والتقرير وبوابة المعلم `somer173`
وصورة الغلاف، التي صارت تُضمَّن داخل ملف HTML الواحد بدل مسار `/atom.jpg` المكسور
على المسار الفرعي). يحتوي على 15 سؤالاً و45 فرعاً و100 علامة:
10 مسائل × 7 درجات (3+2+2) و5 أسئلة نظرية × 6 درجات (3 فروع اختيار من متعدد × 2)،
بثلاثة فروع لكل سؤال. توزيع الدروس: الحركة والسكون 33، القوة والحركة 33،
القوى على حامل واحد 34. أُخذ المحتوى من دروس الصف السابع الثلاثة الأولى
(ص 3–16، 17–28، 29–38) في مستودع
[Physics_Chemistry_7th](https://github.com/calesteer-create/Physics_Chemistry_7th)
مع مرجع صفحة لكل فرع. اجتاز 62 فحصاً آلياً في بنك الأسئلة ومحرّك التصحيح
(الإجابة النموذجية لكل فرع تأخذ العلامة الكاملة، والفراغ صفر، والصيغ المكافئة
مقبولة) وفحصاً وظيفياً كاملاً على الملف المبني عبر jsdom؛ ولم يُجرَ فحص بصري
بمتصفح حقيقي لعدم توفره في البيئة.

ويُرسل الاختبار نتيجة الطالب إلى **Google Sheets بالعقد المعتمد نفسه**: الحمولة
ذات الحقول الاثني عشر (`token, attemptId, examId, examTitle, studentName, startAt,
submitAt, elapsedSec, summary, lessons, details, reportText`) مع `summary` بالحقول
الإحدى عشرة وتوزيع الدروس الثلاثة وتفصيل الفروع الـ45، وإرسال `POST` بترويسة
`text/plain;charset=utf-8` ومهلة 30 ثانية و3 محاولات بفاصل 2 ثم 5 ثوانٍ، ويُقبل
الردّ `ok` أو `duplicate`، وعند الفشل تُحفظ الحمولة بالمفتاح
`pending:<EXAM_ID>:<attemptId>` وتُعاد تلقائياً عند فتح الاختبار مع زر إعادة إرسال
بالمعرّف نفسه. فُحص العقد آلياً بـ Mock Fetch (بلا شبكة حقيقية، ولم يُثبت إرسال
حقيقي إلى Sheets)، وفحصت السيناريوهات الثلاثة وظيفياً على الملف المبني: نجاح أول
مرة، فشل ثم إعادة إرسال بالزر، وإعادة إرسال تلقائية عند الفتح. التفاصيل في
[`README.md`](7th-Physics-Model-B-FRI-2512/README.md).

## اختبار الرياضيات للصف الثامن (Grade 8 Math-Mixkh-Model-A-FRI2512)

[**Grade 8 Math-Mixkh-Model-A-FRI2512**](grade-8-math-mixkh-model-a-fri2512/README.md) مضاف تحت:
الصف الثامن ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `24-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `8th-Math-Mixkh-Model-A-FRI2512` (21 ملفاً) مع
الحفاظ على تصميمه الأصلي حرفياً: طبقة CSS الـ910 سطراً وبصمتها، وخط Cairo،
وألوانه `#ffca36` و`#122944`، وبطاقات الغلاف والتنقل والسؤال، ومحرّر الإجابات
ولوحة الكتابة الرياضية، والرسوم العشرة SVG، و`bank.ts` و`grade.ts` ببصماتها الأصلية.
يحتوي على 20 سؤالاً رئيسياً و74 فرعاً مقيَّماً و100 علامة (الهندسة 50 + الجبر 50،
بلا تداخل). لم يُعثر على خطأ رياضي مؤكد ولا على أي تلميح يكشف الحل (0)، وبقي كل
المحتوى والترتيب والأوزان كما في المصدر. يتضمن حفظ التقدم واستعادته ومراجعة
الإجابات قبل التسليم وتصحيحاً آلياً يقبل الصيغ المكافئة وينزل تقرير TXT وبوابة
معلم بكلمة المرور `somer173` وإرسال Google Sheets بعقد `grade5-math-unit1`
(اختُبر بـ Mock Fetch فقط، دون إرسال حقيقي). اجتاز 19/19 اختبار Vitest و`tsc`
والبناء المستقل واختبارات الفهرس وبوابة الدخول واستبعاد مجلد المصدر؛ ولم يُجرَ
فحص بصري بمتصفح لعدم توفره. النتائج والبصمات في
[`VERIFICATION.md`](grade-8-math-mixkh-model-a-fri2512/VERIFICATION.md).

## اختبار الرياضيات للصف الخامس — MathSa Model A (FRI2512)

[**Grade 5 MathSa-Model-A-FRI2512**](grade-5-mathsa-model-a-fri2512/README.md) مضاف تحت:
الصف الخامس ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `24-12-2026`.

بُني التطبيق المستقل من ملفات المصدر `5th-MathSa-Model-A-FRI2512` (15 ملفاً، مطابقة
بايت-ببايت مع GitHub ببصمة git-blob وSHA-256) مع الحفاظ على تصميمه الأصلي حرفياً:
لوحة CSS الأصلية (908 أسطر) وخط Cairo المتغيّر، وألوان `--teal` و`#d5f7f3`، وشبكة
الخلفية المنقّطة، وصفحة الغلاف، ولوحة الكتابة الرياضية، وخطوط الأعداد والجداول
وأشكال المستطيل والمربّع SVG بإحداثياتها الأصلية، وواجهة المعلّم بتبويباتها
الأربعة، وصفحة النتيجة التفصيلية.

يحتوي على **9 أسئلة رئيسية و29 فرعاً و100 علامة** (12 + 12 + 8 + 8 + 9 + 9 + 13 + 15 + 14)،
وتوزيع الدروس العشرة للوحدة الثانية: 15 و13 و11 و6 و7 و7 و7 و5 و15 و14 — ومجموعها 100
بلا تداخل (`lessonOverlap()` فارغة)، فلا تُحتسب أي علامة مرتين.

**الخطأ الرياضي المؤكد الوحيد** كان في السؤال السادس الفرع (ب): «الكسر $23/8$ هو»
بمفتاح «كسر عادي» وهو خطأ قطعاً (بسطه أكبر من مقامه)، فصُحّح إلى «كسر غير عادي»
مع إضافة هذا الخيار وتوحيد الشرح. لم يتغيّر نص السؤال ولا ترتيب الفروع ولا
علاماتها. **عدد الـHints المزالة: 0** — لا يوجد تلميح يكشف الحل قبل الإجابة.

أُضيفت إلى المنصة: مفاتيح تخزين معزولة بـ `EXAM_ID`
(`grade-5-mathsa-model-a-fri2512:draft:v1` وأخواتها)، وحفظ واستعادة الإجابات،
ومراجعة الإجابات قبل التسليم، والتصحيح الآلي بعلامات جزئية (درجة لكل معيار
تعليل، ودرجة لكل سطر حساب، ودرجة لكل موضع في الترتيب)، والنتائج التفصيلية،
وتقرير TXT، وبوابة معلم، وإرسال Google Sheets بعقد `grade5-math-unit1`
(3 محاولات بفاصل 2/5 ثوانٍ، مهلة 30 ثانية، `text/plain`، معلّق يُعاد إرساله عند
الفتح، وإعادة إرسال بالمعرّف نفسه) — اختُبر بـ Mock Fetch فقط دون إرسال حقيقي.
واستُبعد مجلد المصدر من النشر في `deploy.yml` و`build-exams.sh`.

النتائج الفعلية للفحوصات وبصمات المصدر في
[`VERIFICATION.md`](grade-5-mathsa-model-a-fri2512/VERIFICATION.md).

## اختبار الرياضيات للصف الخامس — MathSa Model B (FRI2512)

[**Grade 5 MathSa-Model-B-FRI2512**](grade-5-mathsa-model-b-fri2512/README.md) مضاف تحت:
الصف الخامس ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `25-12-2026` ومعرّف
`grade-5-mathsa-model-b-fri2512`.

بُني التطبيق المستقل من المصدر `5th-MathSa-Model-B-FRI2512` (**12 ملفاً، مطابقة
12/12 مع GitHub**) مع الحفاظ على تصميمه ومحتواه الأصليين. يحتوي على **29 سؤالاً في
9 مجموعات و57 حقلاً مقوّماً و100 علامة**؛ توزيع المجموعات:
12 + 10 + 10 + 10 + 10 + 12 + 10 + 14 + 12، وتوزيع الدروس العشرة:
9 + 13 + 14 + 12 + 10 + 9 + 10 + 7 + 8 + 8 = 100 بلا تداخل.

رُوجعت الأسئلة والإجابات والحلول والرسوم؛ صُحّح خللان مؤكدان فقط: تصنيف
`11/5` و`15/4` إلى «كسر غير عادي»، وتصحيح قبول قوائم LCM الناقصة أو التي لا
تنتهي بقيمة LCM. **أُزيل تلميح واحد قبل الإجابة** فقط، وبقيت الشروحات بعد
الإجابة مع تصحيح جملة التصنيف الموثقة أعلاه. أُضيفت مراجعة قبل التسليم، وحفظ معزول بـ `EXAM_ID`، وبوابة
معلم، ونتائج مفصلة وتقرير TXT، وإرسال Google Sheets بعقد `grade5-math-unit1`
(**Mock Fetch فقط**، دون ادعاء وصول حقيقي).

النتائج والبصمات والقيود الفعلية في
[`VERIFICATION.md`](grade-5-mathsa-model-b-fri2512/VERIFICATION.md) و
[`SOURCE_SHA256SUMS.txt`](grade-5-mathsa-model-b-fri2512/SOURCE_SHA256SUMS.txt).

## Grade 8 Math-Mixkh-Model-B-FRI2512

[**Grade 8 Math-Mixkh-Model-B-FRI2512**](grade-8-math-mixkh-model-b-fri2512/README.md) متاح تحت:
الصف الثامن ← الفصل الأول ← الرياضيات، بتاريخ إضافة ثابت `24-12-2026`، ومعرّف
`grade-8-math-mixkh-model-b-fri2512`، مبني من المصدر `8th-Math-Mixkh-Model-B-FRI2512`
مع الحفاظ على تصميمه الأصلي وألوانه وخط Cairo ورسومه العشرة ولوحة كتابته الرياضية.
يحتوي على 20 سؤالاً (10 هندسة + 10 جبر) و84 فرعاً مقيَّماً و100 علامة (50 هندسة + 50 جبر)،
دون تداخل بين القسمين. رُوجعت الأسئلة والإجابات والحلول والمعايير والرسوم بالكامل
ولم توجد أخطاء رياضية مؤكدة تستدعي تصحيحاً، ولا تلميحات قبل الإجابة (0 مزالة).
يتضمن حفظاً معزولاً للتقدم، ومراجعة قبل التسليم، وتصحيحاً تفصيلياً مع علامات جزئية
للبراهين الكتابية، وتقرير TXT، وبوابة معلم `somer173`، وإرسال Google Sheets بالعقد
المعتمد (اختُبر بـ Mock Fetch فقط، دون إرسال حقيقي). اجتاز TypeScript و23 اختبار
Vitest وبناء الاختبار المستقل وفحوص المنصة (137 اختبار مولّد، و6 اختبارات بناء،
و10 اختبارات بوابة)؛ ولم يُجرَ فحص بصري بمتصفح حقيقي لعدم توفر متصفح في البيئة.
التفاصيل والبصمات في [`VERIFICATION.md`](grade-8-math-mixkh-model-b-fri2512/VERIFICATION.md)
و[`SOURCE_SHA256SUMS.txt`](grade-8-math-mixkh-model-b-fri2512/SOURCE_SHA256SUMS.txt).
