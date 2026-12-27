/**
 * مفاتيح التصحيح للنموذج ب: الحل النموذجي، المعايير، الأوزان، والفحوص.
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
  mcq("ب: @−5x − 7@. نظير العبارة هو سالبها: @−(5x + 7) = −5x − 7@.", 1),
  mcq("ب: @10^−2@. عند الضرب نجمع الأسس: @10^(3 + (−5)) = 10^−2@.", 1),
  mcq(
    "أ: @ABM'M@. الانسحاب الذي ينقل @A@ إلى @B@ ينقل @M@ إلى @M'@، فالقطعة @AB@ والقطعة @MM'@ متوازيتان ومتساويتان، والقطعة @AM@ والقطعة @BM'@ متوازيتان ومتساويتان.",
    0,
  ),
  mcq("د: @5√2@. @√50 = √(25 × 2) = √25 × √2 = 5√2@.", 3),
  mcq("أ: @1/6@. نوحّد المقامين: @−2/3 + 5/6 = −4/6 + 5/6 = 1/6@.", 0),
  mcq("ب: يوازي الضلع الثالث. هذه هي مبرهنة المنتصفين في المثلث.", 1),
  mcq("ب: @AI = 9 cm@. المنتصف يقسم القطعة إلى نصفين متساويين: @AI = AB / 2 = 18 / 2 = 9 cm@.", 1),

  /* ── أولاً · السؤال الثاني: إكمال الفراغات ── */
  fill("@(−3/4) × (8/9) = −24/36 = −2/3@. نضرب البسطين والمقامين ثم نختزل.", {
    kind: "num",
    value: -2 / 3,
    form: "frac",
  }),
  fill("@(2/3)^3 = 2^3 / 3^3 = 8/27@. نرفع البسط والمقام للأس معًا.", {
    kind: "num",
    value: 8 / 27,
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
  part("@1/18 + 5/8 = 4/72 + 45/72 = 49/72@. المقام المشترك @72@، والناتج مختزل.", {
    kind: "num",
    value: 49 / 72,
    form: "frac",
  }),
  part("@5/8 ÷ (−7/10) = 5/8 × (−10/7) = −50/56 = −25/28@. القسمة ضرب في المقلوب، ثم نختزل.", {
    kind: "num",
    value: -25 / 28,
    form: "frac",
  }),
  part("@1/18 × (−7/10) = −7/180@. إشارة الناتج سالبة لأن عاملاً سالبًا وآخر موجبًا.", {
    kind: "num",
    value: -7 / 180,
    form: "frac",
  }),

  /* ── ثانياً · التمرين الثاني: قوى العدد 10 والصيغة المعيارية ── */
  part("@(10^6 × 10^−2) / 10^3 = 10^(6−2) / 10^3 = 10^4 / 10^3 = 10^(4−3) = 10^1@. عند الضرب نجمع الأسس وعند القسمة نطرحها.", {
    kind: "num",
    value: 10,
    form: "power10",
  }),
  part("@3.75 × 10^−3 = 0.00375@. الأس السالب ينقل الفاصلة العشرية @3@ خانات إلى اليسار.", {
    kind: "num",
    value: 0.00375,
  }),
  part("@0.00042 = 4.2 × 10^−4@. نحرك الفاصلة حتى يصبح المعامل بين @1@ و @10@، ونعدّ الخانات لتحديد الأس.", {
    kind: "num",
    value: 4.2e-4,
    form: "standard",
  }),

  /* ── ثانياً · التمرين الثالث: القوى والجذور والعبارات العددية ── */
  part("@C = 2(−2)^2 − 5(−2) + 3 = 2 × 4 + 10 + 3 = 8 + 10 + 3 = 21@. انتبه: تربيع @−2@ يعطي @4@ لا @−4@.", {
    kind: "num",
    value: 21,
  }),
  key(
    "@√80 = √(16 × 5) = 4√5@ و @√45 = √(9 × 5) = 3√5@. نبحث عن أكبر مربع كامل يقسم العدد.",
    ["تبسيط @√80@", "تبسيط @√45@"],
    [10, 10],
    [[0], [1]],
    [
      { kind: "num", value: 4 * Math.sqrt(5), form: "radical" },
      { kind: "num", value: 3 * Math.sqrt(5), form: "radical" },
    ],
  ),
  part("@√80 + √45 = 4√5 + 3√5 = 7√5@. بعد التبسيط يصبح الجذران من النوع نفسه فيجمعان كحدين متشابهين.", {
    kind: "num",
    value: 7 * Math.sqrt(5),
    form: "radical",
  }),

  /* ── ثانياً · التمرين الرابع: الحساب بالرموز ── */
  part("@A = 3x − (x^2 − 2x + 4) = 3x − x^2 + 2x − 4 = −x^2 + 5x − 4@. طرح قوس يغيّر إشارة كل حد داخله.", {
    kind: "expr",
    expr: "-x^2+5x-4",
    plain: true,
  }),
  part("@A = −(−1)^2 + 5(−1) − 4 = −1 − 5 − 4 = −10@. عوّض بكل قيمة مع إشارتها.", {
    kind: "num",
    value: -10,
  }),
  part("نظير العبارة @B = 2x + 3@ هو @−B = −(2x + 3) = −2x − 3@.", {
    kind: "expr",
    expr: "-2x-3",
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
    "من التطابق نستنتج أن الأضلاع المتناظرة متساوية: @AB = EF@. بما أن @EF = 10 cm@ إذن @AB = 10 cm@.",
    ["الاستنتاج", "التعليل"],
    [10, 10],
    [[0], [1]],
    [
      { kind: "len", value: 10 },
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
    "من المبرهنة نفسها طول القطعة الواصلة بين المنتصفين يساوي نصف الضلع الثالث: @IJ = BC / 2 = 10 / 2 = 5 cm@.",
    ["الناتج"],
    [20],
    [[0]],
    [{ kind: "len", value: 5 }],
  ),
  key(
    "الرباعي @IJCK@: فيه @IJ ∥ KC@ (لأن @IJ ∥ BC@ و @K@ على @[BC]@) و @IJ = KC = 5 cm@ (لأن @K@ منتصف @[BC]@). رباعي فيه ضلعان متوازيان ومتساويان هو متوازي أضلاع.",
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
  key("@AM/AB = AN/AC@ أي @2/6 = 3/AC@، ومنه @AC = 3 × 6 / 2 = 9 cm@.", ["الناتج"], [15], [[0]], [
    { kind: "len", value: 9 },
  ]),
  key("@MN/BC = AM/AB@ أي @MN/9 = 2/6@، ومنه @MN = 9 × 2 / 6 = 3 cm@.", ["الناتج"], [15], [[0]], [
    { kind: "len", value: 3 },
  ]),
  key(
    "@MB = AB − AM = 6 − 2 = 4 cm@ و @NC = AC − AN = 9 − 3 = 6 cm@.",
    ["MB", "NC"],
    [10, 10],
    [[0], [1]],
    [{ kind: "len", value: 4 }, { kind: "len", value: 6 }],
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
    "مركز الثقل يقسم كل متوسط بنسبة @2 : 1@ من الرأس. لدينا @AG = 4 cm@ و @GM = 2 cm@، إذن @AG / GM = 4 / 2 = 2@، ومنه ف@G@ مركز ثقل المثلث.",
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
    "بما أن @AM = AG + GM = 4 + 2 = 6 cm@، نتحقق من النسب: @AG / AM = 4 / 6 = 2/3@ و @GM / AM = 2 / 6 = 1/3@، أي أن @AG = 2 GM@ دائمًا.",
    ["النسب"],
    [15],
    [[0]],
    [{ kind: "text", any: ["ag/gm=2", "ag=2gm", "ag/gm=2/1", "2:1", "ag=4", "gm=2"] }],
  ),
  key(
    "المستقيم @(d)@ عمودي على @(BC)@ في منتصفه @M@، إذن هو محور القطعة @[BC]@ (المنصف العمودي لها). كل نقطة @N@ على @(d)@ متساوية البعد عن @B@ و @C@، لذا @NB = NC@.",
    ["اسم المستقيم", "المقارنة"],
    [10, 5],
    [[0], [1]],
    [
      { kind: "text", any: ["محور", "منصف", "عمود منصف", "عمودي"] },
      { kind: "text", any: ["nb=nc", "nc=nb", "nb = nc", "nc = nb", "متساويتان", "متساوي"] },
    ],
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
