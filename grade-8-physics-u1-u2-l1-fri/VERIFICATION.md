# تقرير التحقق — `grade-8-physics-u1-u2-l1-fri` (Grade 8 Physics U1&U2-L1-FRI)

- **التاريخ:** 2026-12-09
- **الفرع:** `arena/b516e493-tests` (مبني على أحدث `origin/main` عند `fa1cd86aaa5c6d01dbc6cecc48f93075b82e56e5`)
- **مجلد المصدر:** `8th-Phy-U1&U2L1-FRI` (6 ملفات: `index.html`، `README.md`، `VERIFICATION.md`، `verification-results.json`، ولقطتا شاشة PNG)

## 1. التحقق من سلامة المصدر (SHA-256)

ملف البصمات المرجعي: `grade-8-physics-u1-u2-l1-fri/SOURCE_SHA256SUMS.txt`

```text
408f717409b6b68959267dab62eb65db8f21d3bb80235f3399effd53b9172851  8th-Phy-U1&U2L1-FRI/README.md
d0bf0b3c358044cb3594b011bd0a57c98264c2f24ba56779d674114a3fd0de62  8th-Phy-U1&U2L1-FRI/VERIFICATION.md
d06c95143a7c12234cbc4ffffc84ee08256cd8ea191e626914e263be020c9de8  8th-Phy-U1&U2L1-FRI/index.html
b416fa1608ae7da19f9dbd6dca8ba4a11f2baa74c4f717e6bbc4c6168616a991  8th-Phy-U1&U2L1-FRI/verification-results.json
3884f16aad26766025fa47ee330db8901e71cda3cf0ae16eec7cb4a2d5c6e225  8th-Phy-U1&U2L1-FRI/desktop-1366x768-05b-review-first-card.png
8bfa0478c8443046a802285a59f8c4eaecb842e9bb9ece35690d07feb8717c95  8th-Phy-U1&U2L1-FRI/mobile-390x844-02-question-1.png
```

الأمر المنفَّذ فعلياً من جذر المستودع:
```bash
sha256sum -c grade-8-physics-u1-u2-l1-fri/SOURCE_SHA256SUMS.txt
```
النتيجة: **كل الملفات الستة OK** (لم يُعدَّل المصدر إطلاقاً). اختبار `tests/exam-and-grading.test.ts` يعيد التحقق من البصمات نفسها في كل تشغيل.

## 2. نتائج الفحوص المنفَّذة فعلياً (2026-12-09)

| الفحص | الأمر | النتيجة |
| --- | --- | --- |
| فحص الأنواع | `cd grade-8-physics-u1-u2-l1-fri && npx tsc --noEmit` | نجح (0 أخطاء) |
| اختبارات الوحدة/التكامل/الواجهة | `cd grade-8-physics-u1-u2-l1-fri && npx vitest run` | نجح (3 ملفات، 19/19 اختباراً) |
| بناء الملف المستقل | `cd grade-8-physics-u1-u2-l1-fri && npm run build` | نجح (`dist/index.html` بحجم 1,338.24 kB، gzip 763.48 kB) |
| خلو الحزمة من CDN خارجي | فحص روابط `dist/index.html` | نجح (الخطوط وKaTeX مدمجة؛ الروابط الوحيدة: خادم Apps Script وwa.me داخل JS/روابط تواصل) |
| اختبارات الفهرس | `python3 -m unittest discover -s landing/tests -p "test_*.py"` | نجح (91 اختباراً: 83 ناجح، 8 مُتخطّاة لعدم بناء `_site` كامل) |
| اختبارات بوابة المنصة | `node --test landing/tests/gate.test.mjs` | نجح (10/10) |
| تحقق عملي من `landing/generate.py` | توليد `_site` مؤقت في `/tmp/fri-site` يضم `grade-8-physics-u1-u2-l1-fri/dist/index.html` | نجح: البطاقة ظهرت ضمن «الفيزياء — الصف الثامن / الفصل الأول» بعنوان `Grade 8 Physics U1&U2-L1-FRI` و`data-added-at="09-12-2026"`، ولا أثر لمجلد المصدر |
| استثناء المصدر من البناء | فحص نمط `case` في `landing/scripts/build-exams.sh` + `bash -n` | نجح: `8th-Phy-U1&U2L1-FRI` → SKIP، و`grade-8-physics-u1-u2-l1-fri` → BUILD |
| سلامة المصدر | `sha256sum -c grade-8-physics-u1-u2-l1-fri/SOURCE_SHA256SUMS.txt` | نجح (6/6 OK) |

## 3. تغطية اختبارات `grade-8-physics-u1-u2-l1-fri/tests/`

1. **`exam-and-grading.test.ts` (11 اختباراً):** ثوابت `EXAM_ID`/العنوان/كلمة المرور/صيغة `addedAt`؛ عزل مفاتيح التخزين؛ مطابقة بصمات SHA-256 للمصدر؛ 10 أسئلة بالضبط (4 نظرية + 6 مسائل) بأربعة خيارات ومفتاح واحد لكل سؤال؛ 10 علامات لكل سؤال و100 إجمالاً؛ توزيع المفاتيح على الأحرف الأربعة؛ الترتيب التبادلي وعدم تجاور درس واحد؛ خلو البيانات من التلميحات ومن الأرقام غير اللاتينية؛ عدّ علامات الدروس مرة واحدة (40+30+30=100 بلا أسئلة مشتركة)؛ التصحيح (100/100، 50/100، 0/100)؛ تقرير TXT بالاسم والعلامات والدرس وبلا أي طوابع زمنية؛ بنية حمولة الإرسال الكاملة.
2. **`submit.test.ts` (5 اختبارات — Mock Fetch فقط):** ترويسة `Content-Type: text/plain;charset=utf-8` وقبول `{ok:true}` و`{duplicate:true}`؛ 3 محاولات بفاصلين `[2000, 5000]` ومهلة `30000ms`؛ التخزين المعزول تحت `pending:grade-8-physics-u1-u2-l1-fri:<attemptId>`؛ `retryPending` يعيد الإرسال **بنفس `attemptId`** ويزيل المعلّق ويكتب إيصالاً.
3. **`workflow.test.tsx` (3 اختبارات تكاملية عبر jsdom):** رفض البدء بلا اسم؛ الحفظ التلقائي والاستئناف بعد إعادة التحميل؛ مراجعة الإجابات قبل تأكيد التسليم؛ شاشة النتائج (10/100 لإجابة سؤال واحد) وإخفاء شريط الإرسال عند النجاح؛ عرض 10 بطاقات مراجعة محلولة؛ بوابة المعلم ترفض كلمة مرور خاطئة وتقبل `somer173` فتظهر 10 بطاقات بالحلول وتبويب المحاولات.

**ملاحظة صريحة:** استُخدم Mock Fetch في الاختبارات فقط؛ لم يُجرَ أي إرسال حقيقي إلى Google Sheets الحيّ، ولا يُدَّعى وصول النتائج إليه دون إيصال.

## 4. حدود صريحة

- حماية منطقة المعلم كلمة مرور في الواجهة فقط (`somer173`)، وليست تشفيراً ولا حماية خادمية؛ الأسئلة والحلول موجودة في حزمة التطبيق.
- الحفظ محلي في متصفح الطالب (localStorage/sessionStorage) بمفاتيح معزولة بوسم `EXAM_ID`.
- مجلد المصدر لا يتضمن بيانات الأسئلة الأصلية (انظر «قيد موثّق» في README)؛ أُعيد بناء الأسئلة 2–10 من مواصفات المصدر المرجعية وبنك المنهاج `Interactive-Physics-Grade8`، ونُقل السؤال 1 حرفياً من لقطة الشاشة مع رسمه.
