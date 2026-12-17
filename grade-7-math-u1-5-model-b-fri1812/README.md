# Grade 7 Math-U1-5-Model-B-FRI1812

الصف السابع · الفصل الأول · الرياضيات · 17-12-2026. المعرّف `grade-7-math-u1-5-model-b-fri1812`.

تطبيق مستقل من `../7th-Math-U1-5-Model-B-FRI1812`. لا يحتاج إلى المجلد الأصلي للتشغيل. بيانات الأسئلة في `src/content/exam.json`، والمعرّفات في `src/config.ts`. الصفحة الناتجة تضم صورة المكتب الأصلية وخطوط KaTeX ضمن HTML لأن النشر ينسخ هذا الملف وحده.

```sh
npm ci
npm run typecheck
npm test
node scripts/validate-exam.mjs
npm run build
npm run preview
```

تُحفظ المحاولة والسجل محليًا تحت المعرّف الخاص بالاختبار. المراجعة قبل التسليم لا تعرض الحلول. بعد التسليم يمكن تنزيل TXT وإعادة إرسال النتيجة بالمعرّف نفسه. بوابة المعلم من الصفحة الرئيسية أو `?teacher=1`؛ القفل محلي وليس مصادقة خادمية. التحقق والتفاصيل في [VERIFICATION.md](VERIFICATION.md).
