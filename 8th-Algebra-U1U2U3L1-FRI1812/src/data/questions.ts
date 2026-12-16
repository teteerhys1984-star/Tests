import type { Question } from "./types";

const r = String.raw;

export const EXAM_TITLE =
  "اختبار الجبر – الصف الثامن – الوحدات الأولى والثانية والدرس الأول من الوحدة الثالثة";

export const QUESTIONS: Question[] = [
  // ───────────────────────── 1 ─────────────────────────
  {
    n: 1,
    title: "في عالم الصغائر",
    tags: ["مسألة تطبيقية", "حساب", "تفسير"],
    stem: r`سمك الشعرة الواحدة يساوي $7\times10^{-5}\ \text{m}$، وقطر كرية الدم الحمراء يساوي $7\times10^{-6}\ \text{m}$ (اعتبر القيمتين معطاتين بدقة).`,
    branches: [
      {
        id: "q1a",
        letter: "أ",
        prompt: r`لنعرف كم مرة يزيد سمك الشعرة على قطر الكرية نحسب الخارج $$\dfrac{7\times10^{-5}}{7\times10^{-6}}$$`,
        parts: [
          { id: "q1a1", marks: 1, kind: "text", label: r`اكتب $p$ إذا كان $\dfrac{10^{-5}}{10^{-6}}=10^{p}$`, placeholder: "p" },
          { id: "q1a2", marks: 1, kind: "text", label: "كم مرة يزيد سمك الشعرة على قطر الكرية؟ (اكتب عدداً)", placeholder: "العدد" },
        ],
      },
      {
        id: "q1b",
        letter: "ب",
        prompt: r`رُصَّت $5\times10^{3}$ كرية حمراء متجاورة على خط مستقيم. نريد طول الصف بالمتر.`,
        parts: [
          { id: "q1b1", marks: 1, kind: "text", label: r`احسب جداء المعاملين: $5\times7$`, placeholder: "عدد" },
          { id: "q1b2", marks: 2, kind: "text", label: r`اكتب طول الصف بالمتر بالصيغة المعيارية (دون كتابة الوحدة)`, placeholder: r`مثال على الكتابة: 2.5×10^3` },
        ],
      },
      {
        id: "q1c",
        letter: "ج",
        prompt: r`كتب أحد الطلاب ناتج الفرع (ب) بالشكل $35\times10^{-3}\ \text{m}$ وقال: «هذه هي الصيغة المعيارية لأن القيمة صحيحة».`,
        parts: [
          {
            id: "q1c1",
            marks: 2,
            kind: "mcq",
            label: "أيّ العبارات الآتية صحيحة؟",
            options: [
              r`كلامه صحيح، فكل كتابة من الشكل $a\times10^{n}$ هي صيغة معيارية.`,
              r`الكتابة ليست معيارية لأن الأس $n$ سالب.`,
              r`القيمة خاطئة لأن $35\times10^{-3}$ لا يساوي $3.5\times10^{-2}$.`,
              r`القيمة صحيحة لكن الكتابة ليست معيارية لأن المعامل $35$ لا يحقق $1\le|a|<10$؛ والصيغة المعيارية هي $3.5\times10^{-2}$.`,
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────── 2 ─────────────────────────
  {
    n: 2,
    title: "ورشة الكسور",
    tags: ["حساب", "مسألة تطبيقية", "تصحيح خطأ"],
    branches: [
      {
        id: "q2a",
        letter: "أ",
        prompt: r`احسب بصيغة كسر عادي مختزل: $$\dfrac{5}{6}-\dfrac{3}{4}$$`,
        parts: [{ id: "q2a1", marks: 1, kind: "text", label: "الناتج:", placeholder: r`مثال على الكتابة: 3/4` }],
      },
      {
        id: "q2b",
        letter: "ب",
        prompt: r`قطعة شريط طولها $\dfrac{7}{2}\ \text{m}$ تُقصّ إلى قطع متساوية، طول كل قطعة $\dfrac{7}{8}\ \text{m}$. كم قطعة نحصل عليها؟`,
        parts: [
          {
            id: "q2b1",
            marks: 1,
            kind: "mcq",
            label: "أيّ العمليات الآتية تحلّ المسألة؟",
            options: [r`$\dfrac{7}{2}-\dfrac{7}{8}$`, r`$\dfrac{7}{2}\times\dfrac{7}{8}$`, r`$\dfrac{7}{2}\times\dfrac{8}{7}$`, r`$\dfrac{2}{7}\times\dfrac{8}{7}$`],
          },
          { id: "q2b2", marks: 1, kind: "text", label: "عدد القطع:", placeholder: "عدد" },
        ],
      },
      {
        id: "q2c",
        letter: "ج",
        prompt: r`حسب سامر مجموع كسرين هكذا: $$\dfrac{2}{3}+\dfrac{3}{5}=\dfrac{2+3}{3+5}=\dfrac{5}{8}$$`,
        parts: [
          {
            id: "q2c1",
            marks: 1,
            kind: "mcq",
            label: "ما سبب الخطأ في حلّه؟",
            options: [
              "لم يوحّد المقامين، بل جمع البسطين وجمع المقامين أيضاً.",
              "كان يجب أن يضرب البسطين بدل أن يجمعهما فقط.",
              "مجموع كسرين لا يمكن أن يكون كسراً.",
              r`الخطأ في عملية $2+3$ فقط.`,
            ],
          },
          { id: "q2c2", marks: 1, kind: "text", label: "اكتب المجموع الصحيح بصيغة كسر مختزل:", placeholder: r`مثال على الكتابة: 3/4` },
        ],
      },
    ],
  },

  // ───────────────────────── 3 ─────────────────────────
  {
    n: 3,
    title: "حديقة مربعة",
    tags: ["مسألة تطبيقية", "تفسير", "استنتاج"],
    stem: r`حديقة مربعة الشكل مساحتها $200\ \text{m}^{2}$، وطول ضلعها $s$ بالمتر، أي أن $s^{2}=200$ و $s=\sqrt{200}$.`,
    branches: [
      {
        id: "q3a",
        letter: "أ",
        prompt: r`من دون استعمال آلة حاسبة، نريد حصر العدد $s=\sqrt{200}$ بين عددين صحيحين متتاليين.`,
        parts: [
          {
            id: "q3a1",
            marks: 2,
            kind: "mcq",
            label: r`يقع $\sqrt{200}$ بين العددين:`,
            options: [r`$13$ و $14$`, r`$14$ و $15$`, r`$15$ و $16$`, r`$100$ و $101$`],
          },
        ],
      },
      {
        id: "q3b",
        letter: "ب",
        prompt: r`بسّط $\sqrt{200}$ بإخراج أكبر مربع كامل ممكن من تحت الجذر.`,
        parts: [
          { id: "q3b1", marks: 1, kind: "text", label: r`اكتب $200=100\times k$ ثم أوجد $k$`, placeholder: "k" },
          { id: "q3b2", marks: 2, kind: "text", label: r`اكتب $\sqrt{200}$ بأبسط صيغة (استعمل sqrt أو √)`, placeholder: r`مثال على الكتابة: 3√5` },
        ],
      },
      {
        id: "q3c",
        letter: "ج",
        prompt: r`تُسيَّج الحديقة بسلك على كامل محيطها $P=4s$. علماً أن $s=10\sqrt{2}$ وأن $14<s<15$:`,
        parts: [
          { id: "q3c1", marks: 2, kind: "text", label: r`اكتب $P$ بأبسط صيغة جذرية (دون وحدة)`, placeholder: r`مثال على الكتابة: 7√3` },
          {
            id: "q3c2",
            marks: 1,
            kind: "mcq",
            label: r`من الحصر $14<s<15$ نستنتج أن المحيط $P$ يقع بين:`,
            options: [r`$40$ و $50$`, r`$50$ و $56$`, r`$56$ و $60$`, r`$60$ و $64$`],
          },
        ],
      },
    ],
  },

  // ───────────────────────── 4 ─────────────────────────
  {
    n: 4,
    title: "متى يتساويان؟",
    tags: ["مقارنة", "حساب", "استنتاج"],
    stem: r`للأقواس أثر كبير على الإشارة في القوى. سنقارن بين $(-a)^{n}$ و $-a^{n}$.`,
    branches: [
      {
        id: "q4a",
        letter: "أ",
        prompt: "احسب كلاً من العددين الآتيين:",
        parts: [
          { id: "q4a1", marks: 1, kind: "text", label: r`$(-3)^{4}$`, placeholder: "عدد" },
          { id: "q4a2", marks: 1, kind: "text", label: r`$-3^{4}$`, placeholder: "عدد" },
        ],
      },
      {
        id: "q4b",
        letter: "ب",
        prompt: r`ليكن $a$ عدداً موجباً و $n$ عدداً طبيعياً غير معدوم.`,
        parts: [
          {
            id: "q4b1",
            marks: 2,
            kind: "mcq",
            label: r`تتحقق المساواة $(-a)^{n}=-a^{n}$ في الحالة:`,
            options: [r`عندما يكون $n$ زوجياً فقط.`, r`في جميع الحالات.`, r`لا تتحقق أبداً.`, r`عندما يكون $n$ فردياً فقط.`],
          },
        ],
      },
      {
        id: "q4c",
        letter: "ج",
        prompt: r`احسب القيمة الدقيقة للعدد $$N=(-1)^{2025}+(-1)^{2026}-(-1)^{2027}$$`,
        parts: [
          { id: "q4c1", marks: 1, kind: "text", label: r`$(-1)^{2027}$`, placeholder: "عدد" },
          { id: "q4c2", marks: 1, kind: "text", label: r`قيمة $N$`, placeholder: "عدد" },
        ],
      },
    ],
  },

  // ───────────────────────── 5 (الوحدة 3) ─────────────────────────
  {
    n: 5,
    title: "حذف الأقواس",
    tags: ["حساب", "تصحيح خطأ", "استنتاج"],
    branches: [
      {
        id: "q5a",
        letter: "أ",
        prompt: r`اكتب نظير العبارة $3x^{2}-5x+7$ دون أقواس.`,
        parts: [
          { id: "q5a1", marks: 1, kind: "text", symbolic: true, label: r`اكتب نظير الجزء $-5x+7$ دون أقواس`, placeholder: r`مثال على الكتابة: 2x-3` },
          { id: "q5a2", marks: 1, kind: "text", symbolic: true, label: r`اكتب نظير العبارة كاملة $3x^{2}-5x+7$ دون أقواس`, placeholder: r`مثال على الكتابة: -2x^2+x-1` },
        ],
      },
      {
        id: "q5b",
        letter: "ب",
        prompt: r`حلّت أسيل هكذا: $$10-(x-4)=10-x-4=6-x$$`,
        parts: [
          {
            id: "q5b1",
            marks: 1,
            kind: "mcq",
            label: "أين الخطأ؟",
            options: [
              r`لم تغيّر إشارة الحد الثاني داخل القوس؛ فنظير $x-4$ هو $-x+4$.`,
              r`كان يجب حذف القوس دون تغيير الإشارات لأن قبله ناقص.`,
              r`نظير الفرق هو الفرق نفسه.`,
              "لا يوجد خطأ في الحل.",
            ],
          },
          { id: "q5b2", marks: 1, kind: "text", symbolic: true, label: "اكتب الناتج الصحيح بأبسط صورة:", placeholder: r`مثال على الكتابة: 3-2x` },
        ],
      },
      {
        id: "q5c",
        letter: "ج",
        prompt: r`ليكن $$A=17-40+23-8\qquad B=-17+40-23+8$$`,
        parts: [
          { id: "q5c1", marks: 1, kind: "text", label: r`احسب $A$`, placeholder: "عدد" },
          { id: "q5c2", marks: 1, kind: "text", label: r`استنتج قيمة $B$ دون إجراء الحساب بالترتيب (استفد من علاقة $B$ بـ $A$)`, placeholder: "عدد" },
        ],
      },
    ],
  },

  // ───────────────────────── 6 ─────────────────────────
  {
    n: 6,
    title: "اكتشف القاعدة",
    tags: ["اكتشاف قاعدة", "إكمال", "حساب"],
    stem: "يبيّن الجدول نتائج ضرب قوتين للعدد 10. تأمّل الأسس ثم أجب.",
    table: {
      headers: [r`$a$`, r`$b$`, r`$10^{a}\times10^{b}$`],
      rows: [
        [r`$2$`, r`$3$`, r`$10^{5}$`],
        [r`$4$`, r`$-1$`, r`$10^{3}$`],
        [r`$-2$`, r`$-5$`, r`$10^{-7}$`],
        [r`$6$`, r`$-6$`, r`$10^{0}=1$`],
      ],
    },
    branches: [
      {
        id: "q6a",
        letter: "أ",
        prompt: r`أكمل: $10^{7}\times10^{-9}=10^{p}$`,
        parts: [{ id: "q6a1", marks: 2, kind: "text", label: r`اكتب $p$`, placeholder: "p" }],
      },
      {
        id: "q6b",
        letter: "ب",
        prompt: "عمّم ما اكتشفته ثم طبّقه:",
        parts: [
          {
            id: "q6b1",
            marks: 1,
            kind: "mcq",
            label: r`من الجدول، أس الناتج يساوي بدلالة $a$ و $b$:`,
            options: [r`$a\times b$`, r`$a+b$`, r`$a-b$`, r`$\dfrac{a}{b}$`],
          },
          { id: "q6b2", marks: 1, kind: "text", label: r`$\dfrac{10^{4}}{10^{-3}}=10^{p}$ ، اكتب $p$`, placeholder: "p" },
          { id: "q6b3", marks: 1, kind: "text", label: r`$\left(10^{-2}\right)^{3}=10^{p}$ ، اكتب $p$`, placeholder: "p" },
        ],
      },
      {
        id: "q6c",
        letter: "ج",
        prompt: r`اختصر إلى قوة واحدة للعدد $10$ (اكتب الناتج بالشكل $10^{p}$): $$\dfrac{10^{5}\times\left(10^{-2}\right)^{4}}{10^{-3}\times10^{2}}$$`,
        parts: [{ id: "q6c1", marks: 3, kind: "text", label: "الناتج:", placeholder: r`مثال على الكتابة: 10^-4` }],
      },
    ],
  },

  // ───────────────────────── 7 ─────────────────────────
  {
    n: 7,
    title: "فكّك الجذر",
    tags: ["حساب", "ترتيب خطوات", "تصحيح خطأ"],
    branches: [
      {
        id: "q7a",
        letter: "أ",
        prompt: r`بسّط $\sqrt{72}$ بإخراج مربع كامل من تحت الجذر.`,
        parts: [{ id: "q7a1", marks: 2, kind: "text", label: "الناتج بأبسط صيغة:", placeholder: r`مثال على الكتابة: 3√5` }],
      },
      {
        id: "q7b",
        letter: "ب",
        prompt: r`لتبسيط $\sqrt{180}$ نختار أولاً عاملاً مربعاً كاملاً.`,
        parts: [
          {
            id: "q7b1",
            marks: 1,
            kind: "mcq",
            label: r`أكبر مربع كامل يقسم $180$ هو:`,
            options: [r`$4$`, r`$9$`, r`$36$`, r`$100$`],
          },
          { id: "q7b2", marks: 2, kind: "text", label: r`اكتب $\sqrt{180}$ بأبسط صيغة:`, placeholder: r`مثال على الكتابة: 3√5` },
        ],
      },
      {
        id: "q7c",
        letter: "ج",
        prompt: r`كتب طالب: $$\sqrt{9+16}=\sqrt{9}+\sqrt{16}=3+4=7$$`,
        parts: [
          { id: "q7c1", marks: 1, kind: "text", label: r`اكتب القيمة الصحيحة للعدد $\sqrt{9+16}$`, placeholder: "عدد" },
          {
            id: "q7c2",
            marks: 1,
            kind: "mcq",
            label: "لماذا لا تصحّ خطوته؟",
            options: [
              r`لأن $3+4$ لا تساوي $7$.`,
              r`لأن الجذر التربيعي لا يُطبَّق على الأعداد الموجبة.`,
              r`لأن $9$ و $16$ ليسا مربعين كاملين.`,
              r`لأن خاصية الجذر تخص الجداء $\sqrt{a\times b}=\sqrt{a}\times\sqrt{b}$ ولا تصلح للجمع.`,
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────── 8 ─────────────────────────
  {
    n: 8,
    title: "جداء الكسور",
    tags: ["استنتاج", "حساب", "اكتشاف"],
    branches: [
      {
        id: "q8a",
        letter: "أ",
        prompt: r`من دون إجراء الحساب، حدّد إشارة الجداء $$(-2)\times(-5)\times(-3)\times4\times(-1)$$`,
        parts: [
          {
            id: "q8a1",
            marks: 1,
            kind: "mcq",
            label: "إشارة الجداء:",
            options: ["سالبة.", "يساوي الصفر.", "موجبة.", "لا يمكن تحديدها."],
          },
        ],
      },
      {
        id: "q8b",
        letter: "ب",
        prompt: r`احسب بأبسط صيغة (يمكنك الاختصار قبل الضرب): $$\dfrac{-14}{15}\times\dfrac{25}{-21}\times\dfrac{9}{10}$$`,
        parts: [
          { id: "q8b1", marks: 1, kind: "text", label: r`اختصر الكسر $\dfrac{14}{21}$ إلى أبسط صورة`, placeholder: r`مثال على الكتابة: 3/4` },
          { id: "q8b2", marks: 1, kind: "text", label: "قيمة الجداء كاملاً:", placeholder: r`مثال على الكتابة: -3/4` },
        ],
      },
      {
        id: "q8c",
        letter: "ج",
        prompt: r`عدد $x$ يحقق: $\dfrac{5}{6}\times x=-10$`,
        parts: [
          { id: "q8c1", marks: 1, kind: "text", label: r`أوجد $x$`, placeholder: "عدد" },
          { id: "q8c2", marks: 1, kind: "text", label: r`اكتب مقلوب العدد $x$ بصيغة كسر مختزل`, placeholder: r`مثال على الكتابة: -3/4` },
        ],
      },
    ],
  },

  // ───────────────────────── 9 ─────────────────────────
  {
    n: 9,
    title: "الأس السالب",
    tags: ["تصحيح خطأ", "تفسير", "حساب"],
    stem: r`حلّ أحد الطلاب كما يلي: $$\left(\dfrac{2}{3}\right)^{-2}=-\left(\dfrac{2}{3}\right)^{2}=-\dfrac{4}{9}$$`,
    branches: [
      {
        id: "q9a",
        letter: "أ",
        prompt: "حلّل الحل السابق:",
        parts: [
          {
            id: "q9a1",
            marks: 2,
            kind: "mcq",
            label: "ما الخطأ الذي وقع فيه الطالب؟",
            options: [
              r`ضرب $2$ في $2$ بدل أن يجمعهما.`,
              r`عامل الأس السالب كأنه يجعل الناتج سالباً، بدل أن يأخذ مقلوب الأساس.`,
              r`كان يجب جمع الأسين لا طرحهما.`,
              "اعتبر الأس السالب جذراً تربيعياً.",
            ],
          },
        ],
      },
      {
        id: "q9b",
        letter: "ب",
        prompt: r`احسب $\left(\dfrac{2}{3}\right)^{-2}$ بالطريقة الصحيحة.`,
        parts: [
          { id: "q9b1", marks: 1, kind: "text", label: r`اكتب مقلوب الأساس $\dfrac{2}{3}$`, placeholder: r`مثال على الكتابة: 5/7` },
          { id: "q9b2", marks: 2, kind: "text", label: r`اكتب قيمة $\left(\dfrac{2}{3}\right)^{-2}$ بصيغة كسر`, placeholder: r`مثال على الكتابة: 5/7` },
        ],
      },
      {
        id: "q9c",
        letter: "ج",
        prompt: r`احسب بصيغة كسر عادي: $$2^{-3}+\left(\dfrac{1}{2}\right)^{-3}$$`,
        parts: [
          { id: "q9c1", marks: 1, kind: "text", label: r`احسب $\left(\dfrac{1}{2}\right)^{-3}$`, placeholder: "عدد" },
          { id: "q9c2", marks: 1, kind: "text", label: "قيمة المجموع بصيغة كسر عادي:", placeholder: r`مثال على الكتابة: 5/7` },
        ],
      },
    ],
  },

  // ───────────────────────── 10 ─────────────────────────
  {
    n: 10,
    title: "لغز الأعداد",
    tags: ["لغز", "استنتاج", "حساب"],
    stem: r`عددان موجبان $x$ و $y$ يحققان العلاقتين: $$\left(\sqrt{x}\right)^{4}=81$$ و $$\sqrt{y^{6}}=125$$`,
    branches: [
      {
        id: "q10a",
        letter: "أ",
        prompt: r`أوجد قيمة $x$.`,
        parts: [
          { id: "q10a1", marks: 1, kind: "text", label: r`اكتب $\left(\sqrt{x}\right)^{4}=x^{k}$ ثم أوجد $k$`, placeholder: "k" },
          { id: "q10a2", marks: 1, kind: "text", label: r`قيمة $x$`, placeholder: "عدد" },
        ],
      },
      {
        id: "q10b",
        letter: "ب",
        prompt: r`أوجد قيمة $y$.`,
        parts: [
          { id: "q10b1", marks: 1, kind: "text", label: r`اكتب $\sqrt{y^{6}}=y^{k}$ ثم أوجد $k$`, placeholder: "k" },
          { id: "q10b2", marks: 2, kind: "text", label: r`قيمة $y$`, placeholder: "عدد" },
        ],
      },
      {
        id: "q10c",
        letter: "ج",
        prompt: r`إذا علمت أن $x=9$ و $y=5$، فاحسب العدد $\sqrt{x^{3}\times y^{2}}$.`,
        parts: [
          { id: "q10c1", marks: 1, kind: "text", label: r`احسب $\sqrt{x^{3}}$ (من أجل $x=9$)`, placeholder: "عدد" },
          { id: "q10c2", marks: 2, kind: "text", label: r`احسب $\sqrt{x^{3}\times y^{2}}$`, placeholder: "عدد" },
        ],
      },
    ],
  },

  // ───────────────────────── 11 (الوحدة 3) ─────────────────────────
  {
    n: 11,
    title: "عبارات متعاكسة",
    tags: ["حساب", "مقارنة", "استنتاج"],
    branches: [
      {
        id: "q11a",
        letter: "أ",
        prompt: r`بسّط العبارة بحذف الأقواس: $$(5x-2)-(3x-4)$$`,
        parts: [
          { id: "q11a1", marks: 1, kind: "text", symbolic: true, label: r`اكتب نظير $3x-4$ دون أقواس`, placeholder: r`مثال على الكتابة: 2x-5` },
          { id: "q11a2", marks: 1, kind: "text", symbolic: true, label: "الناتج النهائي بعد التبسيط:", placeholder: r`مثال على الكتابة: 4x-1` },
        ],
      },
      {
        id: "q11b",
        letter: "ب",
        prompt: r`ليكن $A=3-(x-2)$ و $B=x-5$.`,
        parts: [
          {
            id: "q11b1",
            marks: 2,
            kind: "mcq",
            label: "أيّ الاستنتاجات الآتية صحيح؟",
            options: [
              r`$A=B$ مهما كانت قيمة $x$.`,
              r`$A=-B$ لكن العبارتين لا تتساويان أبداً.`,
              r`$A=-B$ مهما كانت قيمة $x$، فهما نظيران، وتتساويان فقط عندما $x=5$.`,
              "لا توجد علاقة بين العبارتين.",
            ],
          },
        ],
      },
      {
        id: "q11c",
        letter: "ج",
        prompt: r`ليكن $E=2x+3$. نريد كتابة نظير الفرق $E-(x+5)$ بأبسط صورة، أي: $$-\left[(2x+3)-(x+5)\right]$$`,
        parts: [
          { id: "q11c1", marks: 1, kind: "text", symbolic: true, label: r`بسّط ما داخل القوسين المعقوفين: $(2x+3)-(x+5)$`, placeholder: r`مثال على الكتابة: 4x-1` },
          { id: "q11c2", marks: 1, kind: "text", symbolic: true, label: "اكتب الناتج النهائي للعبارة كاملة:", placeholder: r`مثال على الكتابة: 4x-1` },
        ],
      },
    ],
  },

  // ───────────────────────── 12 ─────────────────────────
  {
    n: 12,
    title: "مدينة مربعة",
    tags: ["مسألة تطبيقية", "ربط قوى بجذور", "حساب"],
    stem: r`مدينة صناعية مربعة الشكل مساحتها $2.5\times10^{7}\ \text{m}^{2}$. نرمز بـ $s$ إلى طول ضلعها بالمتر، فيكون $s^{2}=2.5\times10^{7}$.`,
    branches: [
      {
        id: "q12a",
        letter: "أ",
        prompt: r`أعد كتابة المساحة بالشكل $25\times10^{p}$.`,
        parts: [{ id: "q12a1", marks: 2, kind: "text", label: r`اكتب العدد الصحيح $p$`, placeholder: "p" }],
      },
      {
        id: "q12b",
        letter: "ب",
        prompt: r`احسب طول الضلع من $s=\sqrt{25\times10^{6}}$.`,
        parts: [
          { id: "q12b1", marks: 1, kind: "text", label: r`اكتب $k$ حيث $\sqrt{10^{6}}=10^{k}$`, placeholder: "k" },
          { id: "q12b2", marks: 2, kind: "text", label: r`اكتب $s$ بالمتر بالصيغة المعيارية (دون كتابة الوحدة)`, placeholder: r`مثال على الكتابة: 2.5×10^3` },
        ],
      },
      {
        id: "q12c",
        letter: "ج",
        prompt: r`يدور حارس حول المدينة مرة واحدة. علماً أن $s=5\times10^{3}\ \text{m}$ و $1\ \text{km}=10^{3}\ \text{m}$:`,
        parts: [
          { id: "q12c1", marks: 1, kind: "text", label: r`محيط المدينة $4s$ بالمتر (دون كتابة الوحدة)`, placeholder: "عدد" },
          { id: "q12c2", marks: 1, kind: "text", label: "المحيط بالكيلومتر (دون كتابة الوحدة)", placeholder: "عدد" },
        ],
      },
    ],
  },

  // ───────────────────────── 13 ─────────────────────────
  {
    n: 13,
    title: "أولويات العمليات",
    tags: ["ترتيب خطوات", "حساب", "إكمال"],
    branches: [
      {
        id: "q13a",
        letter: "أ",
        prompt: r`في العبارة $$\dfrac{1}{2}+\dfrac{3}{4}\div\dfrac{3}{2}$$`,
        parts: [
          {
            id: "q13a1",
            marks: 1,
            kind: "mcq",
            label: "أيّ العمليات تُنجَز أولاً؟",
            options: [
              r`الجمع $\dfrac{1}{2}+\dfrac{3}{4}$`,
              "لا فرق في الترتيب.",
              "نقلب العبارة كلها ثم نحسب.",
              r`القسمة $\dfrac{3}{4}\div\dfrac{3}{2}$`,
            ],
          },
        ],
      },
      {
        id: "q13b",
        letter: "ب",
        prompt: r`احسب قيمة العبارة بصيغة كسر عادي: $$\dfrac{1}{2}+\dfrac{3}{4}\div\dfrac{3}{2}$$`,
        parts: [
          { id: "q13b1", marks: 1, kind: "text", label: r`احسب $\dfrac{3}{4}\div\dfrac{3}{2}$`, placeholder: r`مثال على الكتابة: 5/3` },
          { id: "q13b2", marks: 1, kind: "text", label: "قيمة العبارة كاملة:", placeholder: r`مثال على الكتابة: 5/3` },
        ],
      },
      {
        id: "q13c",
        letter: "ج",
        prompt: r`احسب بصيغة كسر عادي: $$C=\dfrac{3}{2-\dfrac{1}{4}}$$`,
        parts: [
          { id: "q13c1", marks: 1, kind: "text", label: r`قيمة المقام $2-\dfrac{1}{4}$`, placeholder: r`مثال على الكتابة: 5/3` },
          { id: "q13c2", marks: 1, kind: "text", label: r`قيمة $C$`, placeholder: r`مثال على الكتابة: 5/3` },
        ],
      },
    ],
  },

  // ───────────────────────── 14 ─────────────────────────
  {
    n: 14,
    title: "ترتيب العمليات مع القوى",
    tags: ["ترتيب خطوات", "مقارنة", "حساب"],
    stem: r`ليكن $E=3x^{2}-(3x)^{2}+2x^{3}$، ونريد قيمة $E$ عندما $x=-2$.`,
    branches: [
      {
        id: "q14a",
        letter: "أ",
        prompt: r`نعوّض $x=-2$ أولاً في الحد $3x^{2}$.`,
        parts: [
          {
            id: "q14a1",
            marks: 2,
            kind: "mcq",
            label: "أيّ سطر يحسب الحد بشكل صحيح؟",
            options: [
              r`$3\times(-2)^{2}=3\times4=12$`,
              r`$\left(3\times(-2)\right)^{2}=36$`,
              r`$-6^{2}=-36$`,
              r`$3\times -2^{2}=3\times(-4)=-12$`,
            ],
          },
        ],
      },
      {
        id: "q14b",
        letter: "ب",
        prompt: r`احسب قيمة $E$ عندما $x=-2$.`,
        parts: [
          { id: "q14b1", marks: 1, kind: "text", label: r`قيمة $(3x)^{2}$ عندما $x=-2$`, placeholder: "عدد" },
          { id: "q14b2", marks: 2, kind: "text", label: r`قيمة $E$`, placeholder: "عدد" },
        ],
      },
      {
        id: "q14c",
        letter: "ج",
        prompt: r`قارن بين العبارتين $3x^{2}$ و $(3x)^{2}$.`,
        parts: [
          {
            id: "q14c1",
            marks: 2,
            kind: "mcq",
            label: "تتساوى العبارتان:",
            options: [
              "من أجل جميع قيم $x$.",
              r`من أجل $x=0$ فقط.`,
              r`من أجل $x=1$ فقط.`,
              "لا تتساويان أبداً.",
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────── 15 ─────────────────────────
  {
    n: 15,
    title: "ورشة خواص الجذور",
    tags: ["اختيار القاعدة", "بناء تعبير", "حساب"],
    branches: [
      {
        id: "q15a",
        letter: "أ",
        prompt: r`احسب $\sqrt{0.0049}$ (يمكنك كتابة $0.0049=\dfrac{49}{10000}$).`,
        parts: [
          { id: "q15a1", marks: 1, kind: "text", label: r`احسب $\sqrt{10000}$`, placeholder: "عدد" },
          { id: "q15a2", marks: 1, kind: "text", label: r`قيمة $\sqrt{0.0049}$ (قيمة دقيقة)`, placeholder: r`مثال على الكتابة: 0.3` },
        ],
      },
      {
        id: "q15b",
        letter: "ب",
        prompt: r`احسب $\dfrac{\sqrt{150}}{\sqrt{6}}$ باستعمال خاصية الجذر المناسبة.`,
        parts: [
          { id: "q15b1", marks: 1, kind: "text", label: r`اكتب النسبة بجذر واحد: $\sqrt{N}$ ، أوجد $N$`, placeholder: "N" },
          { id: "q15b2", marks: 2, kind: "text", label: "الناتج النهائي:", placeholder: "عدد" },
        ],
      },
      {
        id: "q15c",
        letter: "ج",
        prompt: "ابنِ تعبيراً يحقق النتيجة المطلوبة:",
        parts: [
          {
            id: "q15c1",
            marks: 1,
            kind: "mcq",
            label: "أيّ التعابير الآتية يساوي $12$؟",
            options: [
              r`$\sqrt{9\times16}$`,
              r`$\sqrt{9+16}$`,
              r`$\sqrt{9}+\sqrt{16}$`,
              r`$\sqrt{16-9}$`,
            ],
          },
          { id: "q15c2", marks: 2, kind: "text", label: r`أوجد العدد الصحيح الموجب $n$ الذي يحقق $\sqrt{n}\times\sqrt{18}=12$`, placeholder: "n" },
        ],
      },
    ],
  },
];

export const ALL_PARTS = QUESTIONS.flatMap((q) => q.branches.flatMap((b) => b.parts));
export const ALL_BRANCHES = QUESTIONS.flatMap((q) => q.branches);
export const TOTAL_MARKS = ALL_PARTS.reduce((s, p) => s + p.marks, 0);

export function branchMarks(b: { parts: { marks: number }[] }): number {
  return b.parts.reduce((s, p) => s + p.marks, 0);
}
export function questionMarks(q: Question): number {
  return q.branches.reduce((s, b) => s + branchMarks(b), 0);
}
