# Grade 5 English Grammar 1~~5 & 16~~18

اختبار قواعد لغة إنجليزية تأسيسي مستقل للصف الخامس، الفصل الأول، يغطي الدروس المطلوبة فقط:
**Grammar Lessons 1, 2, 3, 4, 5, 16, 17, 18** مع استبعاد الدروس 6 و7 و19 بالكامل.
بُني من مجلد المصدر `5th-English-Grammar-1-7-16-17-18` مع الحفاظ على HTML وCSS والخطوط (`Sora` و`Inter`)
والألوان والتخطيط والجداول والفقرات والخيارات ومفاتيح التصحيح والشروحات والعلامات الأصلية.

## الهوية والتشغيل

- اسم المجلد و`EXAM_ID`: `grade-5-english-grammar-1-to-5-and-16-to-18`
- العنوان: `Grade 5 English Grammar 1~~5 & 16~~18`
- الصف / الفصل / المادة: الصف الخامس — الفصل الأول — اللغة الإنجليزية (Grammar / تأسيسي)
- كلمة مرور المعلم: `somer173`
- تاريخ الإضافة الثابت (`addedAt`): `05-12-2026`
- المحتوى الفعلي للدروس المطلوبة: **11 سؤالاً رئيسياً، 47 فرعاً مقوّماً (58 مدخلاً جزئياً)، 54 علامة**.

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

## الميزات المعتمدة

- تخزين محلي معزول بمفاتيح مبدوءة بـ `grade-5-english-grammar-1-to-5-and-16-to-18`.
- حفظ تلقائي لتقدم الطالب واستعادته عند التحديث أو إعادة الفتح.
- شاشة مراجعة الإجابات قبل التسليم النهائي مع إمكانية العودة لتعديل أي سؤال دون كشف الإجابات أو الشروحات.
- تصحيح تلقائي مطابق للمصدر (مع تطبيع الأحرف الكبيرة والصغيرة وعلامات الترقيم والاختصارات المعتمدة، واحتساب العلامات الجزئية في أسئلة الأدوار والتصنيف).
- صفحة نتائج مفصلة وتوزيع العلامات على الدروس الثمانية المطلوبة فقط، وتنزيل تقرير TXT بترميز UTF-8.
- بوابة المعلم بكلمة المرور `somer173` (مصفوفة التغطية، مفتاح الإجابة الكامل، سجل المحاولات، والطباعة).

## توزيع العلامات (54 علامة — دون تكرار)

| السؤال | النوع | الدرس | العلامات |
| --- | --- | --- | ---: |
| Q1 | Identify the Roles | Lesson 1 — Sentence Structure | 8 |
| Q2 | Choose the Article | Lesson 4 — Nouns & Articles | 5 |
| Q3 | Replace with a Pronoun | Lesson 2 — Pronouns & Verb to Be | 4 |
| Q4 | Make it Negative | Lesson 3 — Verb to Be: Negatives & Questions | 3 |
| Q5 | Multiple Choice | Lesson 5 — Adjectives | 3 |
| Q6 | Complete with a Possessive | Lesson 16 — Possessive Adjectives | 5 |
| Q7 | Identify the Nouns | Lesson 4 — Nouns & Articles | 5 |
| Q8 | Correct the Mistakes | Lesson 5 — Adjectives | 3 |
| Q9 | Make Questions & Short Answers | Lesson 3 — Verb to Be: Negatives & Questions | 4 |
| Q10 | Plural Nouns | Lesson 18 — Plural Nouns | 10 |
| Q11 | Possessive Pronouns | Lesson 17 — Possessive Pronouns | 4 |

توزيع العلامات حسب الدروس المطلوبة:
`L1: 8 · L2: 4 · L3: 7 · L4: 10 · L5: 6 · L16: 5 · L17: 4 · L18: 10` (المجموع = **54** علامة، ولا يوجد احتساب مزدوج).

تم استبعاد أسئلة الدروس غير المطلوبة من المصدر:
- المصدر Q7 (`L6` — Present Simple، 8 علامات)
- المصدر Q8 (`L3 + L7` — يعتمد على `Do / Does` من الدرس 7، 3 علامات)
- المصدر Q9 (`L7` — `do / does / don't / doesn't`، 6 علامات)
- المصدر Q15 (`L19` — Possessive Nouns، 5 علامات)

## عقد Google Sheets

يطبق الاختبار عقد `grade5-math-unit1` حرفياً بالحقول الاثني عشر:

`token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`

- `Content-Type: text/plain;charset=utf-8`
- 3 محاولات مع انتظار `2000ms` ثم `5000ms` ومهلة `30000ms` للمحاولة.
- حفظ الحمولة الفاشلة تحت `pending:grade-5-english-grammar-1-to-5-and-16-to-18:<attemptId>` وإعادة إرسالها تلقائياً عند فتح الاختبار.
- زر إعادة الإرسال يعيد استخدام `attemptId` نفسه دون إنشاء محاولة مكررة.
- **ملاحظة شفافة:** لم يُنفَّذ إرسال حقيقي إلى Google Sheets من بيئة الاختبار؛ تم التحقق من عقد النقل وإعادة المحاولة والتخزين المحلي عبر محاكاة الشبكة في Vitest وباسم اختباري وهمي `Test Student` فقط.

## التحقق

انظر النتائج الفعلية الكاملة في [`VERIFICATION.md`](VERIFICATION.md).
