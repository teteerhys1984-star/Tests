# Grade 5 Arabic-grammar-All-Model-A-FRI1812

تطبيق اختبار مستقل للصف الخامس الأساسي، الفصل الدراسي الأول، مادة اللغة العربية — **القواعد اللغوية** (النموذج A).

- **EXAM_ID:** `grade-5-arabic-grammar-all-model-a-fri1812`
- **عنوان الفهرس:** `Grade 5 Arabic-grammar-All-Model-A-FRI1812`
- **تاريخ الإضافة (`addedAt`):** `17-12-2026` (ثابت في `landing/exams.json`)
- **مجلد المصدر:** [`5th-Arabic-grammar-All-Model-A-FRI1812`](../5th-Arabic-grammar-All-Model-A-FRI1812) (محفوظ دون تعديل ومستثنى من البناء والنشر)
- **البنية والعلامات:** 15 سؤالاً رئيسياً × 3 فروع = **45 فرعاً**، لكل فرع علامة واحدة (**المجموع الفعلي: 45 علامة**، محسوب من المصدر مباشرة).
- **أنواع الفروع:** اختيار من متعدد، قائمة منسدلة، جداول/مطابقة/إعراب منظّم، تحديد كلمة أو كلمات من النص، وترتيب أجزاء الإعراب.
- **التصحيح والعلامات الجزئية:** تصحيح تلقائي دقيق مع دعم العلامات الجزئية في فروع الحقول (`fields`) والتحديد المتعدد (`pick` مع خصم عن الاختيار الخاطئ بحد أدنى صفر) والترتيب (`order`). يُحافَظ على حساسية التشكيل في الفروع التي تقيس ضبط الحركات (`6-2`، `8-2`، `9-3`)، مع توفير دالة `normArabic` للمقارنات غير الحساسة للتشكيل.
- **غياب التلميحات قبل التسليم:** لا تعرض شاشات الطالبة (`Welcome` / `Quiz` / `Passage` / `BranchInput` / `SubmitReview`) أي تلميح أو شرح أو إجابة نموذجية أو `ruleTitle` أو `ruleExplain` أو `rubricNote`. تظهر الشروح وشرح القواعد بعد التسليم في `Results` وفي بوابة المعلم فقط.
- **مراجعة قبل التسليم:** الضغط على «مراجعة وتسليم» يفتح شاشة `SubmitReview` لعرض الإجابات المسجّلة فقط مع عدّاد (تامة / ناقصة / غير مجابة) وزر «تعديل» لكل سؤال قبل «تأكيد التسليم وإرسال النتيجة».
- **الحفاظ على التصميم الأصلي:** أُبقيت ملفات الهوية البصرية (`index.html`، `src/index.css`، `src/main.tsx` وخطوط `Cairo` و`Amiri` المضمّنة، و`Welcome`، `BranchInput`، `Passage`، `Icons`، `ContactBar`، `Teacher`) مطابقة حرفياً للمصدر (بايت مقابل بايت)، وأُضيفت شاشة `SubmitReview` وشريط حالة الإرسال في `Results` بالنمط البصري نفسه (RTL).
- **عزل التخزين المحلي:** جميع المفاتيح مرتبطة بـ `EXAM_ID` (`exam:<EXAM_ID>:state`، `exam:<EXAM_ID>:attempts`، `exam:<EXAM_ID>:muted`، `exam:<EXAM_ID>:teacher_session`، `last-status:<EXAM_ID>`).
- **بوابة المعلم:** عبر `#/teacher` بكلمة المرور المعتمدة (مخزّنة في الكود دون عرضها نصياً في الواجهة).
- **تكامل Google Sheets:** مطابق لعقد المرجع `grade5-math-unit1` — الحقول `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`، الترويسة `Content-Type: text/plain;charset=utf-8`، مهلة 30 ثانية و3 محاولات بفاصل ثانيتين ثم 5 ثوانٍ، حفظ المحاولات الفاشلة تحت `pending:<EXAM_ID>:<attemptId>`، إعادة إرسال تلقائية عند الفتح، وزر «إعادة إرسال النتيجة» باستخدام `attemptId` نفسه. جرى التحقق عبر Mock Fetch فقط دون إرسال فعلي.
- **التقرير النصي (TXT):** زر «تنزيل التقرير (TXT)» يولّد التقرير عبر الدالة نفسها `buildReport` المضمّنة في حمولة الإرسال.

## التشغيل والفحوص

```bash
npm ci
npm run typecheck
npm test
npm run build
node scripts/verify.mjs ../5th-Arabic-reading-comprehension-All-Model-B-FRI1812/src/content/curriculum.json
```

تفاصيل الفحوص والتدقيق اللغوي وبصمات SHA-256 في [`VERIFICATION.md`](./VERIFICATION.md) و[`SOURCE_SHA256SUMS.txt`](./SOURCE_SHA256SUMS.txt).
