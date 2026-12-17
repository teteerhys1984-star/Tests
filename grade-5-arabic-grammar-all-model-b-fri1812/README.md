# Grade 5 Arabic-grammar-All-Model-B-FRI1812

تطبيق اختبار مستقل للصف الخامس الأساسي، الفصل الدراسي الأول، مادة اللغة العربية — **القواعد اللغوية** (النموذج B).

- **EXAM_ID:** `grade-5-arabic-grammar-all-model-b-fri1812`
- **عنوان الفهرس:** `Grade 5 Arabic-grammar-All-Model-B-FRI1812`
- **تاريخ الإضافة (`addedAt`):** `17-12-2026` (ثابت في `landing/exams.json`)
- **مجلد المصدر:** [`5th-Arabic-grammar-All-Model-B-FRI1812`](../5th-Arabic-grammar-All-Model-B-FRI1812) (محفوظ دون تعديل ومستثنى من البناء والنشر)
- **البنية والعلامات:** 15 سؤالاً رئيسياً × 3 فروع = **45 فرعاً**، لكل فرع درجتان (**المجموع الفعلي: 90 علامة**، محسوب من المصدر مباشرة).
- **أنواع الفروع:** اختيار من متعدد، قائمة منسدلة، تحديد كلمة من المقتطف، إعراب/مطابقة منظّم، وترتيب أجزاء الجملة.
- **التصحيح والعلامات الجزئية:** تصحيح تلقائي دقيق مع دعم العلامات الجزئية في الفروع المركبة (`structured` / `matching`) والترتيب (`reorder` بنسبة المواضع الصحيحة).
- **غياب التلميحات قبل التسليم:** لا تعرض شاشات الطالبة (`StartScreen` / `TestScreen` / `ReviewScreen`) أي تلميح أو شرح أو إجابة نموذجية. تظهر الشروح بعد التسليم في `ResultsScreen` وفي بوابة المعلم فقط.
- **مراجعة قبل التسليم:** الضغط على «مراجعة وتسليم» يفتح شاشة `ReviewScreen` لعرض الإجابات المسجّلة فقط مع عدّاد (أُجيب عن X من 45) وزر «تعديل» لكل سؤال قبل «تأكيد التسليم وإرسال النتيجة».
- **الحفاظ على التصميم الأصلي:** أُبقيت ملفات الهوية البصرية (`index.html`، `src/index.css`، `src/main.tsx`، `src/quizData.ts`) مطابقة حرفياً للمصدر (بايت مقابل بايت)، وأُضيفت شاشة المراجعة وشريط حالة الإرسال والتقدير اللفظي بالنمط البصري نفسه (RTL، خط Tahoma/Arial الأصلي).
- **عزل التخزين المحلي:** جميع المفاتيح مرتبطة بـ `EXAM_ID` (`exam:<EXAM_ID>:session`، `exam:<EXAM_ID>:attempts`، `exam:<EXAM_ID>:muted`، `last-status:<EXAM_ID>`).
- **بوابة المعلم:** بكلمة المرور المعتمدة (مخزّنة في الكود دون عرضها نصياً في الواجهة)، مع مفاتيح الإجابة والطباعة.
- **تكامل Google Sheets:** مطابق لعقد المرجع `grade5-math-unit1` — الحقول `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`، الترويسة `Content-Type: text/plain;charset=utf-8`، مهلة 30 ثانية و3 محاولات بفاصل ثانيتين ثم 5 ثوانٍ، حفظ المحاولات الفاشلة تحت `pending:<EXAM_ID>:<attemptId>`، إعادة إرسال تلقائية عند الفتح، وزر «إعادة إرسال النتيجة» باستخدام `attemptId` نفسه. جرى التحقق عبر Mock Fetch فقط دون إرسال فعلي.
- **التقرير النصي (TXT):** زر «تنزيل تقرير TXT» يولّد التقرير عبر الدالة نفسها `buildTextReport` المضمّنة في حمولة الإرسال.

## التشغيل والفحوص

```bash
npm install
npm run typecheck
npm test
npm run build
node scripts/verify.mjs
```

تفاصيل الفحوص والتدقيق اللغوي وبصمات SHA-256 في [`VERIFICATION.md`](./VERIFICATION.md) و[`SOURCE_SHA256SUMS.txt`](./SOURCE_SHA256SUMS.txt).
