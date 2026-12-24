// بيانات الاختبار الظاهرة للطالب فقط — لا تحتوي أي إجابة أو حل أو تلميح.
// الصيغ الرياضية بين علامتي @ ... @ بصيغة LaTeX وتُعرض عبر KaTeX.
const r = String.raw;

export type Kind = "math" | "proof" | "choice" | "select" | "tf";
export type Part = {
  id: string;
  marks: number;
  kind: Kind;
  prompt: string;
  options?: string[];
  pad?: "alg" | "geo";
};
export type Question = {
  id: string;
  section: 0 | 1; // 0 هندسة، 1 جبر
  intro: string;
  fig?: string;
  parts: Part[];
};

export const SECTIONS = ["الهندسة", "الجبر"] as const;
export const PROOF_FIELDS = ["المعطيات والخطوات", "التعليل", "الاستنتاج"];
export const SEP = "\u241E";
export const TF = ["صحيحة", "خاطئة"];

const m = (id: string, marks: number, prompt: string, pad: "alg" | "geo" = "alg"): Part => ({ id, marks, kind: "math", prompt, pad });
const pf = (id: string, marks: number, prompt: string): Part => ({ id, marks, kind: "proof", prompt, pad: "geo" });
const sel = (id: string, marks: number, prompt: string, options: string[]): Part => ({ id, marks, kind: "select", prompt, options });
const ch = (id: string, marks: number, prompt: string, options: string[]): Part => ({ id, marks, kind: "choice", prompt, options });
const tf = (id: string, marks: number, prompt: string): Part => ({ id, marks, kind: "tf", prompt, options: TF });

export const questions: Question[] = [
  // ───────────── الهندسة ─────────────
  {
    id: "g1",
    section: 0,
    fig: "g1",
    intro: r`@ABCD@ مربع طول ضلعه @3\ \mathrm{cm}@. النقطة @E@ هي صورة النقطة @B@ وفق الانسحاب الذي ينقل @A@ إلى @B@. والنقطة @F@ هي صورة النقطة @A@ وفق التناظر الذي مركزه @C@.`,
    parts: [
      m("g1a", 1, r`احسب الطول @AE@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      m("g1b", 1, r`احسب الطول @EF@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      pf("g1c", 2, r`أثبت أنَّ @(BC)@ و @(EF)@ متوازيان.`),
      sel("g1d", 1, r`ما نوع المثلث @AEF@؟`, [
        r`متساوي الأضلاع`,
        r`قائم الزاوية في @E@ ومتساوي الساقين`,
        r`قائم الزاوية في @A@ فقط`,
        r`مختلف الأضلاع وليس قائماً`,
      ]),
    ],
  },
  {
    id: "g2",
    section: 0,
    fig: "g2",
    intro: r`@ABC@ مثلث فيه @BC=12\ \mathrm{cm}@ و @AB=8\ \mathrm{cm}@ و @AC=10\ \mathrm{cm}@. النقاط @I@ و @J@ و @K@ هي منتصفات الأضلاع @[AB]@ و @[BC]@ و @[AC]@ على الترتيب، كما في الشكل.`,
    parts: [
      sel("g2a", 1, r`المستقيم الموازي للمستقيم @(IK)@ هو:`, [r`@(AB)@`, r`@(BC)@`, r`@(AC)@`]),
      m("g2b", 1, r`احسب الطول @IK@.`, "geo"),
      m("g2c", 1, r`احسب محيط المثلث @IJK@.`, "geo"),
      m("g2d", 1, r`احسب خارج قسمة محيط المثلث @ABC@ على محيط المثلث @IJK@.`, "geo"),
      m("g2e", 1, r`ما عدد متوازيات الأضلاع في الشكل التي رؤوسها من بين النقاط @A, B, C, I, J, K@؟`, "geo"),
    ],
  },
  {
    id: "g3",
    section: 0,
    fig: "g3",
    intro: r`في الشكل مثلثان @OAB@ و @OCD@ يشتركان في الرأس @O@ فقط. النقاط @A, O, C@ على استقامة واحدة، وكذلك النقاط @B, O, D@، و @(AB)\parallel(CD)@. المعطيات (بوحدة @\mathrm{cm}@): @OA=6@ و @OB=9@ و @AB=12@ و @OC=4@.`,
    parts: [
      sel("g3a", 1, r`أيُّ سلسلة نسب متساوية صحيحة وفق مبرهنة النسب الثلاث المتساوية؟`, [
        r`@\dfrac{OC}{OA}=\dfrac{OD}{OB}=\dfrac{CD}{AB}@`,
        r`@\dfrac{OC}{OB}=\dfrac{OD}{OA}=\dfrac{CD}{AB}@`,
        r`@\dfrac{OC}{AB}=\dfrac{OD}{CD}=\dfrac{OA}{OB}@`,
      ]),
      m("g3b", 1, r`احسب الطول @OD@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      m("g3c", 1, r`احسب الطول @CD@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      m("g3d", 1, r`احسب محيط المثلث @OCD@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      m("g3e", 1, r`اكتب بصيغة كسر مختزل نسبة محيط المثلث @OCD@ إلى محيط المثلث @OAB@.`, "geo"),
    ],
  },
  {
    id: "g4",
    section: 0,
    fig: "g4",
    intro: r`@ABCD@ متوازي أضلاع مركزه @O@، فيه @OB=3\ \mathrm{cm}@ و @OC=2\ \mathrm{cm}@ و @\widehat{COB}=60^\circ@. النقطة @E@ هي نظيرة النقطة @D@ بالنسبة إلى @C@.`,
    parts: [
      m("g4a", 1, r`احسب الطول @BD@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      pf("g4b", 2, r`أثبت أنَّ المستقيمين @(OC)@ و @(BE)@ متوازيان.`),
      m("g4c", 1, r`احسب الطول @BE@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      sel("g4d", 1, r`ما العلاقة بين الطولين @BE@ و @AC@؟`, [r`@BE=AC@`, r`@BE=2AC@`, r`@BE=\dfrac12AC@`]),
    ],
  },
  {
    id: "g5",
    section: 0,
    fig: "g5",
    intro: r`@MNP@ مثلث. النقطتان @B@ و @C@ من نصف المستقيم @[MN)@ وتحققان @MB=\dfrac32MN@ و @MC=\dfrac12MB@. النقطة @A@ هي منتصف @[MP]@.`,
    parts: [
      m("g5a", 1, r`احسب النسبة @\dfrac{MC}{MN}@ بصيغة كسر مختزل.`, "geo"),
      m("g5b", 1, r`احسب النسبة @\dfrac{MA}{MP}@ بصيغة كسر مختزل.`, "geo"),
      pf("g5c", 2, r`أثبت أنَّ المستقيمين @(AC)@ و @(BP)@ متوازيان.`),
      m("g5d", 1, r`إذا كان @BP=12\ \mathrm{cm}@ فاحسب الطول @AC@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
    ],
  },
  {
    id: "g6",
    section: 0,
    fig: "g6",
    intro: r`@ABCD@ مستطيل فيه @CD=8\ \mathrm{cm}@. النقطة @I@ منتصف @[AD]@. النقطتان @K@ و @J@ من @[AB]@ وتحققان @AK=2\ \mathrm{cm}@ و @BJ=4\ \mathrm{cm}@.`,
    parts: [
      m("g6a", 1, r`احسب الطول @AJ@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      pf("g6b", 2, r`أثبت أنَّ النقطة @K@ هي منتصف @[AJ]@.`),
      pf("g6c", 2, r`استنتج أنَّ المستقيم @(IK)@ يوازي المستقيم @(DJ)@.`),
    ],
  },
  {
    id: "g7",
    section: 0,
    fig: "g7",
    intro: r`@ABC@ مثلث. @D@ منتصف @[BC]@ و @M@ منتصف @[AD]@. المستقيم @(CM)@ يقطع @[AB]@ في @F@. نرسم من @D@ المستقيم الموازي للمستقيم @(CF)@ فيقطع @(AB)@ في @E@.`,
    parts: [
      pf("g7a", 2, r`أثبت أنَّ @F@ هي منتصف @[AE]@.`),
      pf("g7b", 2, r`أثبت أنَّ @E@ هي منتصف @[BF]@.`),
      m("g7c", 1, r`إذا كان @AB=9\ \mathrm{cm}@ فاحسب الطول @AF@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
    ],
  },
  {
    id: "g8",
    section: 0,
    fig: "g8",
    intro: r`@ABCD@ متوازي أضلاع فيه @AB=7\ \mathrm{cm}@ و @BC=5\ \mathrm{cm}@ و @\widehat{ABC}=70^\circ@. النقطة @E@ هي صورة النقطة @C@ وفق الانسحاب الذي ينقل @A@ إلى @B@.`,
    parts: [
      m("g8a", 1, r`احسب قياس الزاوية @\widehat{BCD}@ بالدرجات.`, "geo"),
      sel("g8b", 1, r`الرباعي @ABEC@ هو:`, [r`متوازي أضلاع`, r`شبه منحرف وليس متوازي أضلاع`, r`مستطيل`]),
      m("g8c", 1, r`احسب الطول @DE@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      pf("g8d", 2, r`أثبت أنَّ النقطة @C@ هي منتصف @[DE]@.`),
    ],
  },
  {
    id: "g9",
    section: 0,
    fig: "g9",
    intro: r`@\mathcal{C}@ و @\mathcal{C}'@ دائرتان متمركزتان في @O@، نصفا قطريهما على التوالي @2\ \mathrm{cm}@ و @4\ \mathrm{cm}@. النقطتان @I@ و @J@ من @\mathcal{C}'@ وتحققان @IJ=5\ \mathrm{cm}@. القطعة @[OI]@ تقطع @\mathcal{C}@ في @S@، والمستقيم المار بالنقطة @S@ موازياً @(IJ)@ يقطع القطعة @[OJ]@ في @T@.`,
    parts: [
      pf("g9a", 2, r`أثبت أنَّ @T@ هي منتصف @[OJ]@.`),
      m("g9b", 1, r`احسب الطول @ST@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
      pf("g9c", 1, r`استنتج أنَّ النقطة @T@ تنتمي إلى الدائرة @\mathcal{C}@.`),
      m("g9d", 1, r`احسب محيط المثلث @OST@ (القيمة بوحدة @\mathrm{cm}@).`, "geo"),
    ],
  },
  {
    id: "g10",
    section: 0,
    fig: "g10",
    intro: r`@B@ و @C@ و @D@ ثلاث نقاط على استقامة واحدة، و @A@ نقطة خارج المستقيم المار بها. @E@ و @F@ و @J@ هي على التوالي منتصفات القطع @[AB]@ و @[AC]@ و @[AD]@.`,
    parts: [
      sel("g10a", 1, r`في المثلث @ABC@، المستقيم الموازي للمستقيم @(EF)@ هو:`, [r`@(AB)@`, r`@(AC)@`, r`@(BC)@`]),
      sel("g10b", 1, r`في المثلث @ABD@، المستقيم الموازي للمستقيم @(EJ)@ هو:`, [r`@(AD)@`, r`@(BD)@`, r`@(AB)@`]),
      pf("g10c", 3, r`أثبت أنَّ النقاط @E@ و @F@ و @J@ على استقامة واحدة.`),
    ],
  },

  // ───────────── الجبر ─────────────
  {
    id: "a1",
    section: 1,
    intro: r`احذف الأقواس وبسّط كلَّ عبارة في الفروع الآتية.`,
    parts: [
      m("a1a", 1, r`@A=5x-(2x-3)+(x-4)@`),
      m("a1b", 1, r`احسب قيمة العبارة @A@ من الفرع السابق عندما @x=2@.`),
      m("a1c", 1, r`@B=3a+(b-a)-(2b-5a)@`),
      tf("a1d", 1, r`المساواة @-(a+b-c)=-a-b-c@ هي مساواة:`),
      m("a1e", 1, r`@C=-\left[2-(x-1)\right]@`),
    ],
  },
  {
    id: "a2",
    section: 1,
    intro: r`أجب عن الفروع الآتية.`,
    parts: [
      m("a2a", 1, r`احسب بصيغة كسر مختزل: @\left(\dfrac23\right)^{-2}@`),
      m("a2b", 1, r`احسب: @(-3)^{4}\div(-3)^{2}@`),
      m("a2c", 1, r`احسب: @2^{-3}\times2^{5}@`),
      tf("a2d", 1, r`المساواة @(-5)^{-2}=-\dfrac{1}{25}@ هي مساواة:`),
      m("a2e", 1, r`احسب: @\left(\dfrac12\right)^{-3}+3^{0}@`),
    ],
  },
  {
    id: "a3",
    section: 1,
    intro: r`أنفق سامر ثلث ما معه من نقود على شراء كتب، ثم أنفق ربع الباقي على شراء قرطاسية، فبقي معه @1200@ ليرة.`,
    parts: [
      m("a3a", 1, r`ما الكسر الذي يمثّل الباقي بعد شراء الكتب من المبلغ الكلي؟ اكتبه بصيغة كسر مختزل.`),
      m("a3b", 1, r`ما الكسر الذي يمثّل ما أنفقه على القرطاسية من المبلغ الكلي؟`),
      m("a3c", 1, r`ما الكسر الذي يمثّل الباقي النهائي من المبلغ الكلي؟`),
      m("a3d", 1, r`احسب المبلغ الذي كان مع سامر في البداية (بالليرة).`),
      m("a3e", 1, r`احسب ما أنفقه على شراء الكتب (بالليرة).`),
    ],
  },
  {
    id: "a4",
    section: 1,
    intro: r`أجب عن الفروع الآتية.`,
    parts: [
      m("a4a", 1, r`اكتب العدد @3.2\times10^{-3}@ بالصيغة العشرية.`),
      m("a4b", 1, r`اكتب العدد @52\,000\,000@ بالصيغة المعيارية.`),
      m("a4c", 2, r`تبعد الشمس عن الأرض نحو @1.5\times10^{8}\ \mathrm{km}@، وسرعة الضوء نحو @3\times10^{5}\ \mathrm{km/s}@. احسب الزمن اللازم ليصل الضوء من الشمس إلى الأرض بوحدة @\mathrm{s}@، واكتبه بالصيغة المعيارية.`),
      sel("a4d", 1, r`أيُّ العددين أكبر؟`, [r`@4\times10^{-3}@`, r`@3\times10^{-2}@`, r`متساويان`]),
    ],
  },
  {
    id: "a5",
    section: 1,
    intro: r`أجب عن الفروع الآتية.`,
    parts: [
      ch("a5a", 1, r`نظير العبارة @a-b@ هو:`, [r`@-a-b@`, r`@-a+b@`, r`@a+b@`]),
      m("a5b", 1, r`اكتب نظير المجموع @3x+2y@ بأبسط صيغة.`),
      m("a5c", 1, r`بسّط: @-(2x-3)-(x+4)@`),
      m("a5d", 2, r`بسّط: @D=(7-4x)-(3x-5)+(x-2)@`),
    ],
  },
  {
    id: "a6",
    section: 1,
    intro: r`أجب عن الفروع الآتية.`,
    parts: [
      m("a6a", 1, r`احسب بصيغة كسر مختزل: @\dfrac34+\dfrac16@`),
      m("a6b", 1, r`اطرح @\dfrac{5}{18}@ من ناتج الفرع السابق، واكتب الناتج بصيغة كسر مختزل.`),
      m("a6c", 1, r`احسب بصيغة كسر مختزل: @\dfrac32-\dfrac49\times\dfrac38@`),
      m("a6d", 1, r`ما مقلوب ناتج الفرع السابق؟`),
      m("a6e", 1, r`احسب: @\left(\dfrac23+\dfrac56\right)\div\left(-\dfrac14\right)@`),
    ],
  },
  {
    id: "a7",
    section: 1,
    intro: r`أجب عن الفروع الآتية.`,
    parts: [
      m("a7a", 1, r`بسّط: @\sqrt{50}@`),
      m("a7b", 1, r`بسّط: @\sqrt{18}+\sqrt{8}@`),
      sel("a7c", 1, r`قارن بين ناتج الفرع الأول وناتج الفرع الثاني:`, [r`متساويان`, r`ناتج الفرع الأول أكبر`, r`ناتج الفرع الثاني أكبر`]),
      m("a7d", 1, r`احسب: @\sqrt{\dfrac{49}{16}}@`),
      m("a7e", 1, r`احسب: @\sqrt{12}\times\sqrt{3}@`),
    ],
  },
  {
    id: "a8",
    section: 1,
    intro: r`أجب عن الفروع الآتية.`,
    parts: [
      m("a8a", 1, r`ما مقلوب العدد @-\dfrac73@؟`),
      m("a8b", 1, r`احسب: @\dfrac{-9}{5}\div\dfrac{-3}{10}@`),
      m("a8c", 1, r`احسب بأبسط صيغة: @\dfrac{-2}{3}\div(-6)@`),
      m("a8d", 2, r`احسب بصيغة كسر مختزل: @1+\dfrac{5+\frac34}{2+\frac34}@`),
    ],
  },
  {
    id: "a9",
    section: 1,
    intro: r`مستطيل بعداه @(2x+3)\ \mathrm{cm}@ و @(x-1)\ \mathrm{cm}@.`,
    parts: [
      m("a9a", 1, r`اكتب عبارة محيط المستطيل بأبسط صيغة بدلالة @x@.`),
      m("a9b", 1, r`احسب قيمة المحيط عندما @x=3@ (القيمة بوحدة @\mathrm{cm}@).`),
      m("a9c", 1, r`بسّط: @B=2x\times(-3)+7x-4+9@`),
      m("a9d", 2, r`بسّط: @C=3x-5-(x-2)+4x@`),
    ],
  },
  {
    id: "a10",
    section: 1,
    intro: r`أجب عن الفروع الآتية.`,
    parts: [
      m("a10a", 1, r`احسب واكتب الناتج على صورة قوة للعدد @10@: @\dfrac{10^{7}\times10^{-3}}{10^{2}}@`),
      m("a10b", 1, r`اكتب العدد @0.00045@ بالصيغة المعيارية.`),
      m("a10c", 1, r`احسب واكتب الناتج بالصيغة المعيارية: @(3\times10^{5})\times(2\times10^{-2})@`),
      m("a10d", 2, r`احسب واكتب الناتج بالصيغة المعيارية: @\dfrac{7.2\times10^{6}}{4\times10^{2}}@`),
    ],
  },
];

export const allParts: { q: Question; p: Part; qi: number }[] = questions.flatMap((q, qi) => q.parts.map((p) => ({ q, p, qi })));
export const sectionTotals = [0, 1].map((s) =>
  questions.filter((q) => q.section === s).reduce((a, q) => a + q.parts.reduce((b, p) => b + p.marks, 0), 0),
);
export const questionMarks = (q: Question) => q.parts.reduce((a, p) => a + p.marks, 0);
export const PART_COUNT = allParts.length;

export type Answers = Record<string, string>;
export type Result = {
  name: string;
  answers: Answers;
  scores: Record<string, number>;
  total: number;
  geo: number;
  alg: number;
};
