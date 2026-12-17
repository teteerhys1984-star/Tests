# VERIFICATION — Grade 5 Arabic-grammar-All-Model-B-FRI1812

توثيق الفحوص والتدقيق المنفَّذ فعلياً على فرع `arena/28d277cc-tests` (المتفرّع من `eb8267d490257520dd2350675d01a5a57e64ecc9` في `main`).

## 1) فحص المصدر وبصمات SHA-256

- مجلد المصدر: `5th-Arabic-grammar-All-Model-B-FRI1812/` — مكتمل وسليم، **10 ملفات** (دون `node_modules` أو `dist`).
- لم يُعدَّل أي ملف داخل مجلد المصدر (`sha256sum -c SOURCE_SHA256SUMS.txt` نجح لجميع الملفات الـ 10).
- بصمات الملفات الـ 10 مسجّلة في [`SOURCE_SHA256SUMS.txt`](./SOURCE_SHA256SUMS.txt).

## 2) فحوص التطبيق المستقل (داخل مجلد الاختبار)

| الفحص | الأمر | النتيجة |
|---|---|---|
| تثبيت الحزم | `npm install` | ✅ نجح (130 حزمة) |
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | ✅ 0 خطأ |
| اختبارات Vitest | `npm test` (`vitest run`) | ✅ **11/11** نجحت (`tests/exam.test.ts`) |
| فحص البنية والمفاتيح | `node scripts/verify.mjs` | ✅ لا أخطاء (15 سؤالاً، 45 فرعاً، المجموع 90 علامة، الإجابة الكاملة 90/90 = 100%) |
| بناء الإنتاج | `npm run build` (`vite build`) | ✅ `dist/index.html` بحجم **304.57 kB** (gzip: 88.41 kB، ملف واحد) |

فحص محتوى `dist/index.html` المبني: وجود `grade-5-arabic-grammar-all-model-b-fri1812`، و`Grade 5 Arabic-grammar-All-Model-B-FRI1812`، و`dir="rtl"`، و`lang="ar"`، و`text/plain;charset=utf-8`، و`pending:`، و`مراجعة الإجابات`، و`إعادة إرسال النتيجة` — جميعها `True`.

## 3) التدقيق النحوي والصرفي والإملائي

روجع جميع الأسئلة الـ 15 والفروع الـ 45 ومفاتيح التصحيح والخيارات والشروح مقابل قواعد النحو والصرف. **جميع مفاتيح التصحيح الـ 45 صحيحة** ولم تتغير أي إجابة نموذجية أو علامة أو ترتيب، ولم يُصحَّح أي خطأ مؤكد (المصدر سليم لغوياً). شمل التدقيق:

- إعراب الفعل المضارع (الرفع بالضمة، النصب بالفتحة مع `كي` و`لن`، الجزم بالسكون مع `لم` و`لا` الناهية، وثبوت النون وحذفها في الأفعال الخمسة).
- بناء الفعل الماضي الصحيح الآخر على الفتح (مع تاء الفاعل على السكون وواو الجماعة على الضم).
- بناء فعل الأمر الصحيح الآخر على السكون.
- الجملة الاسمية والفعلية، والمبتدأ والخبر، والفعل والفاعل والمفعول به.
- المصادر وأوزانها (تفعيل، إفعال، تفعُّل)، واسم الفاعل واسم المفعول، وعمل المصدر.

## 4) التلميحات والتصميم الأصلي

- **عدد الـ Hints المُزالة:** **0** (لم يتضمن المصدر أي تلميحات معروضة للطالب قبل الإجابة).
- **ضمان عدم التسريب:** يتحقق اختبار Vitest آلياً من خلو `TestScreen` و`ReviewScreen` من أي عرض لـ `explanation` أو `getCorrectAnswerLabel` أو `getRubric` أو `hint`.
- **الحفاظ على التصميم الأصلي:** 4 ملفات أساسية من المصدر (`index.html`، `src/index.css`، `src/main.tsx`، `src/quizData.ts`) مطابقة بايت مقابل بايت. التعديلات محصورة في `src/App.tsx` (عزل التخزين بـ `EXAM_ID`، شاشة المراجعة `ReviewScreen`، شريط حالة الإرسال `SendBanner`، التقدير اللفظي، تكامل Google Sheets) وملفات الإضافة (`src/config.ts`، `src/lib/submit.ts`، الاختبارات، التوثيق).

## 5) فحوص الفهرس والمنصة وعدم التأثير على الاختبارات الأخرى

| الفحص | الأمر | النتيجة |
|---|---|---|
| اختبارات مولّد الفهرس | `python3 landing/tests/test_generate.py` | ✅ **118** اختباراً (`OK (skipped=8)`) |
| اختبارات الاستثناء والتطابق | `python3 landing/tests/test_build_exams.py` | ✅ **6** اختبارات (`OK (skipped=1)`) |
| اختبارات بوابة الدخول | `node landing/tests/gate.test.mjs` | ✅ **10/10** |
| توليد وفحص موقع تجريبي بالاختبار | `python3 landing/generate.py /tmp/test_site_b && python3 landing/scripts/verify-site.py /tmp/test_site_b` | ✅ **191/191** فحصاً ناجحاً |

- تحقّق البطاقة المولَّدة: `href="./grade-5-arabic-grammar-all-model-b-fri1812/"`، `data-grade="5"`، `data-semester="s1"`، `data-subject="arabic"`، `data-added-at="17-12-2026"`، العنوان `Grade 5 Arabic-grammar-All-Model-B-FRI1812`، وعدم ظهور `5th-Arabic-grammar-All-Model-B-FRI1812` في الصفحة.
- استثناء مجلد المصدر مضاف ومتطابق في: `.github/workflows/deploy.yml`، `landing/scripts/build-exams.sh`، و`EXCLUDED_SOURCE_DIRS` في `landing/tests/test_build_exams.py`.
- لم يُعَد بناء الاختبارات الأخرى (اكتفاءً بالمسار السريع واختبارات التطابق `test_build_exams.py` التي تتحقق من اكتشاف جميع مجلدات الجذر الفعلية).

## 6) حالة Google Sheets

- **التحقق عبر Mock Fetch فقط داخل Vitest** (ولم يُرسل أي طلب شبكي فعلي إلى `script.google.com` ولا أي بيانات طلاب حقيقية).
- تم التحقق من: ترتيب الحقول الـ 12 في الحمولة وحقول `summary` الـ 11 و`details` الـ 45، نوع المحتوى `text/plain;charset=utf-8`، المهلة `30000ms`، 3 محاولات بفاصل `[2000, 5000]ms`، حفظ المعلّق بالمفتاح `pending:grade-5-arabic-grammar-all-model-b-fri1812:<attemptId>`، قبول `ok:true` و`duplicate:true` فقط، رفض غير JSON والمهلة المنتهية، وإعادة الإرسال التلقائية `retryPending` لمعلقات هذا الاختبار فقط مع تحديث `token` والحفاظ على `attemptId` ومنع التكرار المتزامن.

## 7) قيود معروفة

- لا يتوفر متصفح حقيقي (Chromium/Firefox/Playwright) في بيئة العمل؛ لذلك لم يُجرَ فحص بصري حيّ لـ RTL، وتم التحقق من `dir="rtl"` و`lang="ar"` في `index.html` و`dist/index.html` مع الحفاظ الحرفي على `index.html` و`src/index.css` الأصليين (بايت مقابل بايت).
