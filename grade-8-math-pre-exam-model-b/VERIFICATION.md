# VERIFICATION — 8th-Math-Pre-EXAM-Model-B

تاريخ التحقق: 02-01-2027 (UTC). المجلد المنشور: `grade-8-math-pre-exam-model-b`. المصدر: `8th-Math-Pre-EXAM-Model-B` (غير مُعدَّل).

## 1. سلامة المصدر

- ملفات المصدر: **15 ملفاً** (`index.html`، `package.json`، `package-lock.json`، `tsconfig.json`، `vite.config.ts`، `src/App.tsx`، `src/calc.ts`، `src/exam.ts`، `src/index.css`، `src/main.tsx`، `src/math.tsx`، `src/utils/cn.ts`، `src/vite-env.d.ts`، `src/assets/cover.jpg`، `src/assets/mobile.jpg`).
- **SHA-256 لمجلد المصدر** (تدفّق بصمات الملفات المرتّبة، الأمر `find 8th-Math-Pre-EXAM-Model-B -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum`):
  `9222d4e0e98ea25f6696ebbd2024dfa549b02a5dc98d3ac3d031ec996b5b9736`
- بصمات كل ملف على حدة: `SOURCE_SHA256SUMS.txt`.
- الأصول المرجعية: `cover.jpg` و`mobile.jpg` مستوردان في `src/App.tsx` ومضمّنان في الحزمة المبنية؛ `katex` و`@fontsource-variable/cairo` مضمّنان أيضاً. لا توجد روابط أصول خارجية.

## 2. المحتوى والدرجات (مستخرجة من `src/exam.ts` بالاختبار الآلي)

| البند | القيمة الفعلية |
| --- | --- |
| الأقسام الرئيسية | 3 (أولاً، ثانياً، ثالثاً) |
| الأسئلة الفرعية | **26** (10 + 8 + 8) |
| أنواع الفروع | 4 اختيار من متعدد · 3 صح/غلط · 3 إكمال · 16 حساب/برهان |
| حقول الإجابة | **40** · معايير التصحيح **55** |
| الأشكال | رسمتان SVG (`ex2` لطالس، `p2` للمسألة الثانية) |
| العلامة الكلية الأصلية | **600** = 100 (أولاً) + 300 (ثانياً) + 200 (ثالثاً) |
| العلامة المنشورة | **100** (`SCALE = 6`، نص المصدر: «الدرجات الأصلية في الصورة من 600 ... وُزّعت على 100 بنسبة ثابتة (÷ 6)»). لم تُفترض 100 من فراغ. |
| توزيع الأقسام بعد القسمة | أولاً 16.67 · ثانياً 50 · ثالثاً 33.33 (المجموع الدقيق 100) |
| تداخل الدروس | لا يوجد: كل فرع ينتمي إلى قسم واحد عبر الحقل `g`؛ لا حساب مزدوج |
| مجموع أوزان معايير كل فرع = علامة الفرع | ✅ لكل الـ26 فرعاً (مجموع 600) |
| التلميحات (hints) المحذوفة | **0** — لا توجد تلميحات في بيانات الأسئلة أو الواجهة؛ كلمة `.hint` في `index.css` محدّد تنسيق غير مستخدم فقط، وترك كما هو للحفاظ على التصميم |
| الحلول والشروح (`sol`) | محفوظة لكل الـ26 فرعاً وتظهر بعد التسليم |

### التدقيق الرياضي

رُوجع كل فرع من الـ26 يدوياً (العمليات على الأسس والجذور والكسور، النسب المئوية، طالس، اختزال العبارات الجبرية والتعويض، الصيغة العلمية والحصر، منتصفات المثلث والتطابق والتوازي)، ورُوجعت المفاتيح ومعايير التصحيح. **لم يُعثر على خطأ مؤكد؛ لم يُعدَّل أي سؤال أو مفتاح أو علامة (0 تصحيحات).** وأُكّد باختبار آلي أن مجموعة إجابات صحيحة كاملة تحقق 600/600 = 100/100 عبر كل المعايير الـ55 (`tests/content.test.ts`، `tests/fixtures.ts`).

## 3. الفحوص المنفّذة فعلياً

| الفحص | الأمر | النتيجة الفعلية |
| --- | --- | --- |
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | ✅ نجح بلا أخطاء |
| Vitest | `npm test` (`vitest run`) | ✅ 5 ملفات، **31 اختباراً نجحت**: content (12) · payload (6) · rtl-math (3) · storage (3) · submit (7) |
| البناء المستقل | `npm run build` | ✅ `dist/index.html` — 2,572,987 بايت، gzip ≈ 1,554.52 kB — SHA-256 `d665a83542d473e62f6b585054bca8c0e0f53f5db2e0261e91c1df3959148f6a` |
| بناء المنصة والفهرس | `python3 landing/generate.py /tmp/site-b` مع نسخة البناء | ✅ «Generated /tmp/site-b/index.html — 1 exam(s) across 1 grade(s): grade-8-math-pre-exam-model-b»، الفصل الأول: 1؛ العنوان `8th-Math-Pre-EXAM-Model-B` |
| تحقق الموقع | `python3 landing/scripts/verify-site.py /tmp/site-b` | ✅ **619 فحصاً نجح**، الصفوف 9، الاختبارات 1، EXAM_ID = اسم المجلد |
| اختبارات المنصة (تراجع) | `python3 -m unittest discover -s landing/tests` | ✅ 149 اختباراً، OK، 9 تخطّيات كانت موجودة قبل التغيير (تشمل `test_real_repository_folder_discovery_parity` الذي يؤكد استبعاد `8th-Math-Pre-EXAM-Model-B` من النشر) |
| بوابة المعلم والمتتبّع | `node --test landing/tests/gate.test.mjs` و`tracker.test.mjs` | ✅ 10/10 و12/12 |
| تراجع نموذج A | `npm ci && npm run typecheck && npm test` في `grade-8-math-pre-exam-model-a` | ✅ 28/28 اختباراً نجحت |
| استبعاد المصدر من النشر | `.github/workflows/deploy.yml` و`landing/scripts/build-exams.sh` + `EXCLUDED_SOURCE_DIRS` في `landing/tests/test_build_exams.py` | ✅ `8th-Math-Pre-EXAM-Model-B` مستبعد في القوائم الثلاث |

## 4. الحفاظ على التصميم

- **مطابقة بايتاً لبايت للمصدر:** `src/index.css`، `src/math.tsx`، `src/calc.ts`، `src/exam.ts`، `src/main.tsx`، `src/utils/cn.ts`، `src/assets/cover.jpg`، `src/assets/mobile.jpg`، `tsconfig.json`، `vite.config.ts`.
- `src/App.tsx`: تغييرات وظيفية فقط — مفاتيح تخزين معزولة، تسجيل `startAt`، بناء الحمولة، إرسال Sheets، وزر «إعادة إرسال النتيجة» في صفحة النتيجة بالفئات الموجودة (`tools`, `primary`). لم يُضَف مؤقت ظاهر لأن المصدر لا يحتوي مؤقتاً مرئياً (يُسجَّل `startAt`/`submitAt`/`elapsedSec` ويُرسَل).
- `index.html`: أُضيف `meta name="exam-id"` و`meta name="exam-added-at"`، وعنوان الصفحة صار `8th-Math-Pre-EXAM-Model-B`.
- **فحص بصري مقارن (سطح مكتب/هاتف): لم يُنفَّذ.** لا يوجد متصفح (Chromium/Firefox/Playwright) مثبّت في البيئة. لا يُدّعى إجراء فحص بصري؛ التطابق مُثبت بالمقارنة البايتية لجميع الملفات المؤثرة على العرض.

## 5. Google Sheets

- العقد: الحقول `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`؛ نفس `SHEETS_URL`/`SHEETS_TOKEN` المعتمدين في المنصة؛ `Content-Type: text/plain;charset=utf-8`؛ مهلة 30 ثانية للمحاولة؛ 3 محاولات بانتظار 2ث ثم 5ث.
- الفشل الكلي ← `pending:grade-8-math-pre-exam-model-b:<attemptId>`؛ إعادة تلقائية عند تحميل الصفحة لهذا الاختبار فقط؛ زر إعادة الإرسال يعيد الحمولة نفسها بـ `attemptId` نفسه.
- **الاختبارات استعملت Mock Fetch فقط** (`tests/submit.test.ts`، 7 اختبارات).
- **لم يُرسَل أي شيء إلى Google Sheets حقيقي، ولا يُدّعى وصول بيانات إلى الورقة.** يلزم نشر الصفحة وإجراء محاولة فعلية ثم التحقق من صف في الورقة لإثبات التسليم الحقيقي.

## 6. حدود التحقق

- التفاعل في المتصفح (النقر، الصوت، التخزين الفعلي، لوحة الكتابة، RTL بصرياً) لم يُختبر آلياً لغياب المتصفح.
- فحص RTL (`tests/rtl-math.test.ts`) نصي/بنيوي: يتحقق من أن كل التعبيرات الرياضية داخل `@...@` وأن مكوّن `MathTex` يعزلها بـ `<bdi dir="ltr">`، وأنه لا يوجد عكس نصي يدوي. العرض البصري لم يُفحص.
- تحذيرات «Pro Zone» في سجل `generate.py` تخص اختبارات أخرى غير منشورة في مجلد الاختبار المُولَّد، وليست من هذا التكامل.
