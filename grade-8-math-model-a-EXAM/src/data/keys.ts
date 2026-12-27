/**
 * مفاتيح التصحيح للنموذج أ: الحل النموذجي، المعايير، الأوزان، والفحوص.
 *
 * كل سؤال فرعي له معايير تجموع علامته، وكل معيار له «فحص» يقبل الإجابة
 * بمختلف صيغها الصحيحة. مجموع كل الأوزان = 600 درجة.
 */
import { TOTAL_MARKS, items, type Item } from "./exam";

export type Form = "frac" | "power10" | "standard" | "radical";

/**
 * أنواع الفحوص المدعومة:
 *  · mcq     تطابق رقم الخيار الصحيح
 *  · num     قيمة عددية مكافئة، مع اشتراط صيغة إن لزم (كسر مختزل/قوة/معيارية/جذر)
 *  · len     قيمة عددية تُعامل كطول بالسنتيمتر (تُقبل mm / m / km)
 *  · expr    عبارة جبرية مكافئة عند نقاط العيّنة
 *  · text    وجود إحدى العبارات المفتاحية
 *  · all     وجود كل العبارات المفتاحية
 *  · groups  كل مجموعة عبارات يجب أن يتحقق أحد أفرادها
 */
export type Check =
  | { kind: "mcq"; correct: number }
  | { kind: "num"; value: number; form?: Form }
  | { kind: "len"; value: number }
  | { kind: "expr"; expr: string; plain?: boolean }
  | { kind: "text"; any: string[] }
  | { kind: "all"; all: string[] }
  | { kind: "groups"; groups: string[][] };

export interface ItemKey {
  /** الحل النموذجي المعروض بعد التسليم ومنطقة المعلم (يدعم @...@) */
  solution: string;
  /** نص المعايير */
  criteria: string[];
  /** وزن كل معيار بالعلامات */
  weights: number[];
  /** لكل حقل: أرقام المعايير التي تُقيَّم منه */
  fieldCriteria: number[][];
  /** فحص كل معيار (بنفس ترتيب criteria) */
  checks: Check[];
  /** فهرس الخيار الصحيح (0..3) لأسئلة الاختيار من متعدد */
  correct?: number;
}

const key = (
  solution: string,
  criteria: string[],
  weights: number[],
  fieldCriteria: number[][],
  checks: Check[],
  correct?: number,
): ItemKey => ({
  solution,
  criteria,
  weights,
  fieldCriteria,
  checks,
  ...(correct === undefined ? {} : { correct }),
});

const mcq = (solution: string, correct: number): ItemKey =>
  key(solution, ["الاختيار الصحيح"], [10], [[0]], [{ kind: "mcq", correct }], correct);

const fill = (solution: string, check: Check): ItemKey =>
  key(solution, ["الإجابة الصحيحة"], [7.5], [[0]], [check]);

const part = (solution: string, check: Check, weight = 20): ItemKey =>
  key(solution, ["الناتج الصحيح"], [weight], [[0]], [check]);

export const KEYS: ItemKey[] = [
  /* ── أولاً · السؤال الأول: الاختيار من متعدد ── */
  mcq("ب: @−3x + 5@. نظير العبارة هو سالبها: @−(3x − 5) = −3x + 5@.", 1),
  mcq("ب: @10^−3@. عند الضرب نجمع الأسس: @10^(4 + (−7)) = 10^−3@.", 1),
  mcq(
    "أ: @ABM'M@. الانسحاب الذي ينقل @A@ إلى @B@ ينقل @M@ إلى @M'@، فالقطعة @AB@ والقطعة @MM'@ متوازيتان ومتساويتان، والقطعة @AM@ والقطعة @BM'@ متوازيتان ومتساويتان.",
    0,
  ),
  mcq("أ: @6√3@. @√108 = √(36 × 3) = √36 × √3 = 6√3@.", 0),
  mcq("ب: @−1/24@. المقام المشترك @24@: @7/12 = 14/24@ و @5/8 = 15/24@، إذن @14/24 − 15/24 = −1/24@.", 1),
  mcq("ب: يوازي الضلع الثالث. هذه هي مبرهنة المنتصفين في المثلث.", 1),
  mcq("ب: @AI = 7 cm@. المنتصف يقسم القطعة إلى نصفين متساويين: @AI = AB / 2 = 14 / 2 = 7 cm@.", 1),

  /* ── أولاً · السؤال الثاني: إكمال الفراغات ── */
  fill("@(−5/6) × (9/10) = −45/60 = −3/4@. نضرب البسطين والمقامين ثم نختزل بالقاسم المشترك @15@.", {
    kind: "num",
    value: -3 / 4,
    form: "frac",
  }),
  fill("@(3/5)^3 = 3^3 / 5^3 = 27/125@. نرفع البسط والمقام للأس معًا.", {
    kind: "num",
    value: 27 / 125,
    form: "frac",
  }),
  fill(
    "يحافظ الانسحاب على الأطوال (المسافات) وعلى الاتجاهات (الزوايا)، فهو تحويل هندسي لا يغيّر الشكل ولا القياسات.",
    {
      kind: "groups",
      groups: [["الأطوال", "المسافات"], ["الاتجاهات", "الزوايا", "التوازي"]],
    },
  ),
  fill("تسمّى نقطة تلاقي متوسطات المثلث مركز الثقل، ويرمز لها عادة بالحرف @G@.", {
    kind: "text",
    any: ["مركز الثقل", "مركز الوزن"],
  }),

  /* ── ثانياً · التمرين الأول: العمليات على الكسور ── */
  part("@7/9 − 5/12 = 28/36 − 15/36 = 13/36@. المقام المشترك @36@، والناتج مختزل لأن القاسم المشترك لـ @13@ و @36@ هو @1@.", {
    kind: "num",
    value: 13 / 36,
    form: "frac",
  }),
  part("@−8/15 ÷ 4/25 = −8/15 × 25/4 = −200/60 = −10/3@. القسمة ضرب في المقلوب، ثم نختزل بالمقام المشترك @20@.", {
    kind: "num",
    value: -10 / 3,
    form: "frac",
  }),
  part("@(−3/7) × (1/49) = −3 / 343@. إشارة الناتج سالبة لأن عاملاً سالبًا وآخر موجبًا، والعددين @3@ و @343@ أوليان فيما بينهما.", {
    kind: "num",
    value: -3 / 343,
    form: "frac",
  }),

  /* ── ثانياً · التمرين الثاني: قوى العدد 10 والصيغة المعيارية ── */
  part("@(10^7 × 10^−3) / 10^2 = 10^(7−3) / 10^2 = 10^4 / 10^2 = 10^(4−2) = 10^2@. عند الضرب نجمع الأسس وعند القسمة نطرحها.", {
    kind: "num",
    value: 100,
    form: "power10",
  }),
  part("@4.26 × 10^−4 = 0.000426@. الأس السالب ينقل الفاصلة العشرية @4@ خانات إلى اليسار.", {
    kind: "num",
    value: 0.000426,
  }),
  part("@0.0000735 = 7.35 × 10^−5@. نحرك الفاصلة حتى يصبح المعامل بين @1@ و @10@، ونعدّ الخانات لتحديد الأس.", {
    kind: "num",
    value: 7.35e-5,
    form: "standard",
  }),

  /* ── ثانياً · التمرين الثالث: القوى والجذور والعبارات العددية ── */
  part("@C = 3(−2)^2 − 4(−2) + 2 = 3 × 4 + 8 + 2 = 12 + 8 + 2 = 22@. انتبه: تربيع @−2@ يعطي @4@ لا @−4@.", {
    kind: "num",
    value: 22,
  }),
  key(
    "@√75 = √(25 × 3) = 5√3@ و @√48 = √(16 × 3) = 4√3@. نبحث عن أكبر مربع كامل يقسم العدد.",
    ["تبسيط @√75@", "تبسيط @√48@"],
    [10, 10],
    [[0], [1]],
    [
      { kind: "num", value: 5 * Math.sqrt(3), form: "radical" },
      { kind: "num", value: 4 * Math.sqrt(3), form: "radical" },
    ],
  ),
  part("@√75 + √48 = 5√3 + 4√3 = 9√3@. بعد التبسيط يصبح الجذران من النوع نفسه فيجمعان كحدين متشابهين.", {
    kind: "num",
    value: 9 * Math.sqrt(3),
    form: "radical",
  }),

  /* ── ثانياً · التمرين الرابع: الحساب بالرموز ── */
  part("@A = 4x − (2x^2 − 3x + 5) = 4x − 2x^2 + 3x − 5 = −2x^2 + 7x − 5@. طرح قوس يغيّر إشارة كل حد داخله.", {
    kind: "expr",
    expr: "-2x^2+7x-5",
    plain: true,
  }),
  part("@A = −2(−1)^2 + 7(−1) − 5 = −2 − 7 − 5 = −14@. عوّض بكل قيمة مع إشارتها.", {
    kind: "num",
    value: -14,
  }),
  part("نظير العبارة @B = 5x − 2@ هو @−B = −(5x − 2) = −5x + 2@.", {
    kind: "expr",
    expr: "-5x+2",
  }),

  /* ── ثانياً · التمرين الخامس: تطابق المثلثات ── */
  part(
    "الزاويتان @AMB@ و @EMF@ متقابلتان بالرأس لأن المستقيمين @(AB)@ و @(EF)@ يتقاطعان في النقطة @M@، وكل زاوية محصورة بين الشعاعين المتقابلتين للأخرى.",
    { kind: "text", any: ["متقابلتان بالرأس", "متقابلتين بالرأس", "متقابل"] },
  ),
  key(
    "في المثلثين @AMB@ و @EMF@: @AM = ME@ و @BM = MF@ (معطى)، والزاوية المحصورة @AMB = EMF@ لأنهما متقابلتان بالرأس. إذن المثلثان متطابقان بحالة ض ز ض (ضلع، زاوية، ضلع).",
    ["تساوي الضلعين", "حالة التطابق"],
    [10, 10],
    [[0, 1]],
    [
      { kind: "all", all: ["am=me", "bm=mf"] },
      { kind: "text", any: ["ض ز ض", "ضلع زاوية ضلع", "sas", "sis", "ض.ز.ض"] },
    ],
  ),
  key(
    "من التطابق نستنتج أن الأضلاع المتناظرة متساوية: @AB = EF@. بما أن @EF = 9 cm@ إذن @AB = 9 cm@.",
    ["الاستنتاج", "التعليل"],
    [10, 10],
    [[0], [1]],
    [
      { kind: "len", value: 9 },
      { kind: "text", any: ["تطابق", "متطابقان", "طبوق", "متناظر"] },
    ],
  ),

  /* ── ثالثاً · المسألة الأولى: نظرية المنتصفين ── */
  key(
    "بما أن @I@ منتصف @[AB]@ و @J@ منتصف @[AC]@، فإن المستقيم @(IJ)@ يمر بمنتصفي ضلعين في المثلث @ABC@، ومن مبرهنة المنتصفين فهو يوازي الضلع الثالث @(BC)@.",
    ["البرهان"],
    [25],
    [[0]],
    [{ kind: "groups", groups: [["منتصف"], ["يوازي", "يوازى", "∥", "واز"]] }],
  ),
  key(
    "من المبرهنة نفسها طول القطعة الواصلة بين المنتصفين يساوي نصف الضلع الثالث: @IJ = BC / 2 = 16 / 2 = 8 cm@.",
    ["الناتج"],
    [20],
    [[0]],
    [{ kind: "len", value: 8 }],
  ),
  key(
    "الرباعي @IJCK@: فيه @IJ ∥ KC@ (لأن @IJ ∥ BC@ و @K@ على @[BC]@) و @IJ = KC = 8 cm@ (لأن @K@ منتصف @[BC]@). رباعي فيه ضلعان متوازيان ومتساويان هو متوازي أضلاع.",
    ["الاستنتاج", "التعليل"],
    [15, 10],
    [[0], [1]],
    [
      { kind: "text", any: ["متوازي الأضلاع", "متوازي"] },
      { kind: "text", any: ["نصف", "bc/2", "يوازي", "يوازى", "∥", "واز"] },
    ],
  ),

  /* ── ثالثاً · المسألة الثانية: النسب الثلاث المتناسبة ── */
  key(
    "بما أن @(MN) ∥ (BC)@ في المثلث @ABC@، فإن مبرهنة طاليس تعطي النسب الثلاث المتساوية: @AM/AB = AN/AC = MN/BC@.",
    ["النسب"],
    [15],
    [[0]],
    [{ kind: "groups", groups: [["am/ab", "ab/am"], ["an/ac", "ac/an"], ["mn/bc", "bc/mn"]] }],
  ),
  key("@AM/AB = AN/AC@ أي @4/10 = 6/AC@، ومنه @AC = 6 × 10 / 4 = 15 cm@.", ["الناتج"], [15], [[0]], [
    { kind: "len", value: 15 },
  ]),
  key("@MN/BC = AM/AB@ أي @MN/15 = 4/10@، ومنه @MN = 15 × 4 / 10 = 6 cm@.", ["الناتج"], [15], [[0]], [
    { kind: "len", value: 6 },
  ]),
  key(
    "@MB = AB − AM = 10 − 4 = 6 cm@ و @NC = AC − AN = 15 − 6 = 9 cm@.",
    ["MB", "NC"],
    [10, 10],
    [[0], [1]],
    [{ kind: "len", value: 6 }, { kind: "len", value: 9 }],
  ),

  /* ── ثالثاً · المسألة الثالثة: المتوسط ومركز الثقل ── */
  key(
    "القطعة @[AM]@ تصل بين رأس المثلث @A@ ومنتصف الضلع المقابل @[BC]@، فهي متوسط للمثلث.",
    ["الاسم"],
    [15],
    [[0]],
    [{ kind: "text", any: ["متوسط", "الوسيط"] }],
  ),
  key(
    "مركز الثقل يقسم كل متوسط بنسبة @2 : 1@ من الرأس. لدينا @AG = 6 cm@ و @GM = 3 cm@، إذن @AG / GM = 6 / 3 = 2@، ومنه ف@G@ مركز ثقل المثلث.",
    ["البرهان"],
    [20],
    [[0]],
    [
      {
        kind: "groups",
        groups: [["ag", "gm"], ["ag/gm=2", "ag=2gm", "2:1", "2/1", "النسبة"]],
      },
    ],
  ),
  key(
    "بما أن @AM = AG + GM = 6 + 3 = 9 cm@، نتحقق من النسب: @AG / AM = 6 / 9 = 2/3@ و @GM / AM = 3 / 9 = 1/3@، أي أن @AG = 2 GM@ دائمًا.",
    ["النسب"],
    [15],
    [[0]],
    [{ kind: "text", any: ["ag/gm=2", "ag=2gm", "ag/gm=2/1", "2:1", "ag=6", "gm=3"] }],
  ),
  key(
    "المستقيم @(d)@ عمودي على @(BC)@ في منتصفه @M@، إذن هو محور القطعة @[BC]@ (المنصف العمودي لها). كل نقطة @N@ على @(d)@ متساوية البعد عن @B@ و @C@، لذا @NB = NC@.",
    ["الاسم"],
    [15],
    [[0]],
    [{ kind: "text", any: ["محور", "منصف", "عمود منصف", "عمودي"] }],
  ),
];

/** علامة السؤال الفرعي = مجموع أوزان معاييره */
export function itemMarks(item: Item, k: ItemKey = KEYS[item.n - 1]): number {
  return k.weights.reduce((s, w) => s + w, 0);
}

export function validateKeys() {
  if (KEYS.length !== items.length) throw new Error("keys count");
  items.forEach((item, i) => {
    const k = KEYS[i];
    if (k.fieldCriteria.length !== item.fields.length) throw new Error(`fields ${item.n}`);
    if (k.criteria.length !== k.weights.length) throw new Error(`criteria ${item.n}`);
    if (k.checks.length !== k.criteria.length) throw new Error(`checks ${item.n}`);
    const seen = new Set<number>();
    for (const group of k.fieldCriteria)
      for (const c of group) {
        if (c < 0 || c >= k.criteria.length || seen.has(c)) throw new Error(`mapping ${item.n}`);
        seen.add(c);
      }
    if (seen.size !== k.criteria.length) throw new Error(`unmapped ${item.n}`);
    if (item.choices && (k.correct === undefined || k.correct < 0 || k.correct >= item.choices.length))
      throw new Error(`correct ${item.n}`);
    if (!item.choices && k.correct !== undefined) throw new Error(`unexpected correct ${item.n}`);
  });
  const total = KEYS.reduce((s, k) => s + k.weights.reduce((a, w) => a + w, 0), 0);
  if (total !== TOTAL_MARKS) throw new Error(`total ${total}`);
  const byMain = [0, 1, 2].map((m) =>
    items.filter((it) => it.main === m).reduce((s, it) => s + itemMarks(it), 0),
  );
  if (byMain.join(",") !== "100,300,200") throw new Error(`sections ${byMain}`);
}

validateKeys();
