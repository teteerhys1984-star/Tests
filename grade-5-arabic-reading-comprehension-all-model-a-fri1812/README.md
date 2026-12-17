# Grade 5 Arabic-reading-comprehension-All-Model-A-FRI1812

اختبار مستقل للصف الخامس، الفصل الأول، مادة اللغة العربية، نمط الفهم القرائي.

- **EXAM_ID:** `grade-5-arabic-reading-comprehension-all-model-a-fri1812`
- **عنوان الفهرس:** `Grade 5 Arabic-reading-comprehension-All-Model-A-FRI1812`
- **المصدر:** [`5th-Arabic-reading-comprehension-All-Model-A-FRI1812`](../5th-Arabic-reading-comprehension-All-Model-A-FRI1812) (مستثنى من النشر)
- **المحتوى:** 15 سؤالاً، 45 فرعاً، 100 علامة (المجموع المحسوب من فروع المصدر: 100).
- **التوزيع:** الوحدة الأولى 15 سؤالاً/50 علامة، الوحدة الثانية 5/25، الوحدة الثالثة 5/25؛ النصوص الثمانية (4 نثرية + 4 قصائد) كلها ممثَّلة.
- **التصحيح:** نصّي دقيق مع تطبيع التشكيل والهمزات والألف والتاء المربوطة؛ فراغات المجموعات تبادلية؛ علامة جزئية لكل فراغ صحيح؛ الحفظ يتسامح مع التشكيل. تُقبل الصياغات البديلة الموثّقة في `alt` بعد التسليم فقط.
- **لا تلميحات قبل التسليم:** لا يعرض أي شاشة طالب (`Start`/`Exam`/`SubmitReview`/`BranchBody`) حقول `alt` أو `sec` أو `skill` أو تفسيرات؛ تظهر الإجابات النموذجية والبدائل والتوضيحات بعد التسليم في `Results`/`Review` وفي بوابة المعلم فقط.
- **مراجعة قبل التسليم:** زر «مراجعة وتسليم» يفتح شاشة مراجعة تعرض إجابات الطالبة كما كتبتها دون كشف الاعتماد، مع تعديل وعودة قبل التسليم النهائي.
- **حُفظ تصميم المصدر:** ألوان وخطوط (Tajawal/Cairo/Noto Naskh) وبطاقاته وتخطيطه RTL كما هي؛ أُضيفت شاشة المراجعة وشريط حالة الإرسال بالإطار البصري نفسه دون استبدال الهوية.
- **عزل البيانات:** كل مفاتيح التخزين المحلي محصورة بـ `EXAM_ID` بصيغة `exam:<EXAM_ID>:…` (الحالة، المحاولات، الصوت) + `last-status:<EXAM_ID>`، ولا يُشارَك أي مفتاح مع اختبار آخر.
- **بوابة المعلم:** كلمة المرور `somer173` في الكود فقط دون أي إظهار نصي لها في الواجهة.
- **عقد Google Sheets:** مطابق لمرجع `grade5-math-unit1` — حقول `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`؛ ترويسة `Content-Type: text/plain;charset=utf-8`؛ مهلة 30 ثانية و3 محاولات بفاصل 2 ثم 5 ثوانٍ؛ مفتاح `pending:<EXAM_ID>:<attemptId>` مع إعادة إرسال عند الفتح وزر «إعادة إرسال النتيجة» بنفس `attemptId`. اختبارات الإرسال تستخدم Mock Fetch؛ لا يوجد ادعاء بإثبات إرسال فعلي إلى Google Sheets.
- **التقرير النصي (TXT):** «تنزيل التقرير (TXT)» بنفس دالة `buildReport` التي تُبنى منها حمولة الإرسال — نص واحد متطابق.

## التشغيل والفحوص

```bash
npm ci
npm run typecheck
npm test
npm run build
npx tsx scripts/verify.ts   # فحوص سلامة الأسئلة/الأبيات/التوزيع من المصدر
```

نتائج الفحوص وبصمات SHA-256 لملفات المصدر في [`VERIFICATION.md`](./VERIFICATION.md) و[`SOURCE_SHA256SUMS.txt`](./SOURCE_SHA256SUMS.txt).

## التسجيل في الفهرس

- [`landing/exams.json`](../landing/exams.json): تجاوز `grade-5-arabic-reading-comprehension-all-model-a-fri1812` بـ `{grade: 5, semester: 1, subject: "arabic", addedAt: "17-12-2026"}`.
- مجلد المصدر مستثنى من البناء والنشر في `.github/workflows/deploy.yml` و`landing/scripts/build-exams.sh` و`landing/tests/test_build_exams.py` (قائمة الاستثناء).
