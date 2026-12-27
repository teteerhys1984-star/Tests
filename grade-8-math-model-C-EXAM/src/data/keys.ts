/**
 * مفاتيح التصحيح للنموذج ج: الحل النموذجي، المعايير، الأوزان، والفحوص.
 * مجموع كل الأوزان = 600 درجة، وتوزيع الأقسام = 100 + 300 + 200.
 */
import { TOTAL_MARKS, items, type Item } from "./exam";

export type Form = "frac" | "power10" | "standard" | "radical";

export type Check =
  | { kind: "mcq"; correct: number | number[] }
  | { kind: "num"; value: number; form?: Form }
  | { kind: "len"; value: number }
  | { kind: "expr"; expr: string; plain?: boolean }
  | { kind: "text"; any: string[] }
  | { kind: "all"; all: string[] }
  | { kind: "groups"; groups: string[][] };

export interface ItemKey {
  solution: string;
  criteria: string[];
  weights: number[];
  /** لكل حقل: أرقام المعايير التي تُقيَّم منه */
  fieldCriteria: number[][];
  checks: Check[];
  /** الخيار الافتراضي للمعرض؛ قد يقبل الفحص أكثر من خيار مكافئ */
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

const mcq = (solution: string, correct: number, accepted?: number[]): ItemKey =>
  key(
    solution,
    ["الاختيار الصحيح"],
    [10],
    [[0]],
    [{ kind: "mcq", correct: accepted ?? correct }],
    correct,
  );

const fill = (solution: string, check: Check): ItemKey =>
  key(solution, ["الإجابة الصحيحة"], [7.5], [[0]], [check]);

const part = (solution: string, check: Check, weight = 20): ItemKey =>
  key(solution, ["الناتج الصحيح"], [weight], [[0]], [check]);

export const KEYS: ItemKey[] = [
  /* ── أولاً · السؤال الأول: الاختيار من متعدد ── */
  mcq("ب: @2/3@. داخل القوس @3/4 − 7/12 = 1/6@، ثم @5/6 − 1/6 = 2/3@.", 1),
  mcq("أ: @10^−1@. نجمع الأسس عند الضرب ونطرحها عند القسمة: @−3 + 7 − 5 = −1@.", 0),
  mcq("أ: متوازي أضلاع. الانسحاب يجعل @AB@ و @MM'@ متوازيين ومتساويين، ويجعل @AM@ و @BM'@ متوازيين ومتساويين.", 0),
  mcq("أ: @3√3@. @√192 = 8√3@ و @√75 = 5√3@، لذلك الفرق @3√3@.", 0),
  // الخياران ج ود في ورقة النموذج متكافئان رياضياً؛ نقبل كليهما دون تغيير الورقة.
  mcq("ج أو د: @−2x + 7 = 7 − 2x@. نظير @2x − 7@ هو سالبها، والصيغتان مكافئتان.", 2, [2, 3]),
  mcq("ب: مثلثين متساويي المساحة. المتوسط يقسم القاعدة إلى جزأين متساويين والارتفاع واحد، لذا مساحتا المثلثين متساويتان.", 1),
  mcq("ب: @4 cm@. مركز الثقل يقسم المتوسط بنسبة @2 : 1@ من الرأس، إذن @GM = AG / 2 = 4 cm@.", 1),

  /* ── أولاً · السؤال الثاني: إكمال الفراغات ── */
  fill("@−5/9 × 27/10 = −135/90 = −3/2@.", { kind: "num", value: -3 / 2, form: "frac" }),
  fill("@(−3/4)^2 = 9/16@. نرفع البسط والمقام للأس معاً.", { kind: "num", value: 9 / 16, form: "frac" }),
  key(
    "يحافظ الانسحاب على الأطوال (المسافات) وعلى الاتجاهات (الزوايا).",
    ["المحافظة على الطول/المسافة", "المحافظة على الاتجاه/الزاوية"],
    [3.75, 3.75],
    [[0], [1]],
    [
      { kind: "text", any: ["الأطوال", "المسافات", "الطول", "المسافة"] },
      { kind: "text", any: ["الاتجاهات", "الزوايا", "الزاوية", "التوازي"] },
    ],
  ),
  key(
    "يقسم مركز الثقل المتوسط بنسبة @2 : 1@ من جهة الرأس إلى جهة منتصف الضلع.",
    ["النسبة من جهة الرأس", "النسبة من جهة منتصف الضلع"],
    [3.75, 3.75],
    [[0], [1]],
    [
      { kind: "text", any: ["2:1", "2 : 1", "2", "اثنان"] },
      { kind: "text", any: ["1", "1:2", "1 : 2", "واحد"] },
    ],
  ),

  /* ── ثانياً · التمرين الأول: الكسور ── */
  part("@7/8 − (5/6 − 1/4) = 7/8 − 7/12 = 21/24 − 14/24 = 7/24@.", {
    kind: "num", value: 7 / 24, form: "frac",
  }),
  part("@−14/15 ÷ 7/10 = −14/15 × 10/7 = −4/3@.", {
    kind: "num", value: -4 / 3, form: "frac",
  }),
  part("@[(−2/3)^2 − 1/6] ÷ 1/2 = (4/9 − 1/6) × 2 = (5/18) × 2 = 5/9@.", {
    kind: "num", value: 5 / 9, form: "frac",
  }),

  /* ── ثانياً · التمرين الثاني: قوى العدد 10 ── */
  part("@(10^6 × 10^−3 × 10^2) / 10^7 = 10^(6−3+2−7) = 10^−2@.", {
    kind: "num", value: 0.01, form: "power10",
  }, 15),
  part("@6.085 × 10^−3 = 0.006085@.", { kind: "num", value: 0.006085 }, 15),
  part("@0.000508 = 5.08 × 10^−4@.", {
    kind: "num", value: 5.08e-4, form: "standard",
  }, 15),
  key(
    "@A = B@ لأن @35 × 10^−5 = 3.5 × 10^1 × 10^−5 = 3.5 × 10^−4@.",
    ["المقارنة", "التعليل"],
    [7.5, 7.5],
    [[0], [1]],
    [
      { kind: "text", any: ["a=b", "متساويان", "متساوي"] },
      { kind: "groups", groups: [["3.5", "35"], ["10^-4", "10^(-4)", "10^{-4}", "0.00035"]] },
    ],
  ),

  /* ── ثانياً · التمرين الثالث: القوى والجذور والتعويض ── */
  part("@C = 2(−2)^2 − 5(−2) + 3 = 8 + 10 + 3 = 21@.", { kind: "num", value: 21 }, 15),
  key(
    "@√180 = √(36 × 5) = 6√5@ و @√245 = √(49 × 5) = 7√5@.",
    ["تبسيط @√180@", "تبسيط @√245@"],
    [7.5, 7.5],
    [[0], [1]],
    [
      { kind: "num", value: 6 * Math.sqrt(5), form: "radical" },
      { kind: "num", value: 7 * Math.sqrt(5), form: "radical" },
    ],
  ),
  part("@2√180 − √245 = 12√5 − 7√5 = 5√5@.", {
    kind: "num", value: 5 * Math.sqrt(5), form: "radical",
  }, 15),
  key(
    "نعم: @√180 = 6√5@ لأن @180 = 36 × 5@، وبالتالي @√(36 × 5) = 6√5@.",
    ["التساوي", "البرهان"],
    [7.5, 7.5],
    [[0], [1]],
    [
      { kind: "text", any: ["نعم", "متساويان", "متساوي"] },
      { kind: "groups", groups: [["√180", "sqrt(180)", "sqrt180", "180=36*5"], ["6√5", "6*sqrt(5)", "6sqrt(5)", "180=36*5"]] },
    ],
  ),

  /* ── ثانياً · التمرين الرابع: الحساب بالرموز ── */
  part("@A = 3(2x − 1) − [x − (2x + 5)] = 6x − 3 − (−x − 5) = 7x + 2@.", {
    kind: "expr", expr: "7x+2", plain: true,
  }, 15),
  part("نظير @A = 7x + 2@ هو @−A = −7x − 2@.", {
    kind: "expr", expr: "-7x-2", plain: true,
  }, 15),
  part("@A = 7(−2) + 2 = −12@.", { kind: "num", value: -12 }, 15),
  part("@7x + 2 = 16@، إذن @7x = 14@ و @x = 2@.", { kind: "num", value: 2 }, 15),

  /* ── ثانياً · التمرين الخامس: تطابق المثلثات ── */
  key(
    "الزاويتان @AOB@ و @COD@ متقابلتان بالرأس لأنهما عند تقاطع المستقيمين @(AC)@ و @(BD)@، لذلك @AOB = COD@.",
    ["العلاقة والتعليل"],
    [15],
    [[0]],
    [{ kind: "groups", groups: [["متقابلتان", "متقابلتين", "متقابل"], ["متساويتان", "aob=cod"]] }],
  ),
  key(
    "@AO = OC@ و @BO = OD@ (معطى)، و @AOB = COD@ (متقابلتان بالرأس). إذن المثلثان متطابقان بحالة ض ز ض.",
    ["البرهان"],
    [15],
    [[0]],
    [{ kind: "groups", groups: [["ao=oc", "ao و oc"], ["bo=od", "bo و od"], ["ض ز ض", "ضلع زاوية ضلع", "sas", "sis"]] }],
  ),
  key(
    "من تطابق المثلثين @AOB@ و @COD@، الأضلاع المتناظرة متساوية، لذا @CD = AB = 11 cm@.",
    ["CD", "التعليل"],
    [7.5, 7.5],
    [[0], [1]],
    [
      { kind: "len", value: 11 },
      { kind: "text", any: ["تطابق", "متطابقان", "متناظر"] },
    ],
  ),
  key(
    "@AB = CD@ لأن الأضلاع المتناظرة في المثلثين المتطابقين متساوية.",
    ["العلاقة", "طريقة الاستنتاج"],
    [7.5, 7.5],
    [[0], [1]],
    [
      { kind: "text", any: ["ab=cd", "[ab]=[cd]", "متساويتان", "متساوية"] },
      { kind: "text", any: ["تطابق", "متطابقان", "متناظر"] },
    ],
  ),

  /* ── ثالثاً · المسألة الأولى: نظرية المنتصفين ── */
  key(
    "@I@ و @J@ منتصفا @[AB]@ و @[AC]@، ومن مبرهنة المنتصفين @(IJ) ∥ (BC)@.",
    ["البرهان"], [12.5], [[0]],
    [{ kind: "groups", groups: [["منتصف"], ["يوازي", "يوازى", "∥", "واز"]] }],
  ),
  key(
    "@IJ = BC / 2 = 20 / 2 = 10 cm@ لأن القطعة الواصلة بين منتصفي ضلعين تساوي نصف الضلع الثالث.",
    ["طول @IJ@", "التعليل"], [7.5, 5], [[0], [1]],
    [
      { kind: "len", value: 10 },
      { kind: "text", any: ["نصف", "منتصف", "bc/2"] },
    ],
  ),
  key(
    "@IJ ∥ KC@ و @IJ = KC = 10 cm@، لذا رباعي فيه ضلعان متوازيان ومتساويان هو متوازي أضلاع.",
    ["الاستنتاج", "التعليل"], [7.5, 5], [[0], [1]],
    [
      { kind: "text", any: ["متوازي الأضلاع", "متوازي"] },
      { kind: "groups", groups: [["ij", "kc"], ["10", "نصف"]] },
    ],
  ),
  part("محيط @IJCK = IJ + JC + CK + KI = 10 + 9 + 10 + 9 = 38 cm@.", {
    kind: "len", value: 38,
  }, 12.5),
  key(
    "بما أن @J@ منتصف @[AC]@ والمستقيم المار بها موازٍ لـ @AB@، فإن @L = K@ و @JL = AB / 2 = 7 cm@.",
    ["طول @JL@", "التعليل"], [7.5, 5], [[0], [1]],
    [
      { kind: "len", value: 7 },
      { kind: "text", any: ["l=k", "k=l", "منتصف", "نصف"] },
    ],
  ),

  /* ── ثالثاً · المسألة الثانية: طاليس ── */
  key(
    "بمبرهنة طاليس: @AM/AB = AN/AC = MN/BC@.",
    ["النسب الثلاث"], [12.5], [[0]],
    [{ kind: "groups", groups: [["am/ab", "ab/am"], ["an/ac", "ac/an"], ["mn/bc", "bc/mn"]] }],
  ),
  part("@AM/AB = AN/AC@، أي @9/15 = 12/AC@، ومنه @AC = 20 cm@.", {
    kind: "len", value: 20,
  }, 12.5),
  part("@MN/BC = AM/AB = 9/15 = 3/5@، إذن @MN = 20 × 3/5 = 12 cm@.", {
    kind: "len", value: 12,
  }, 12.5),
  key(
    "@MB = AB − AM = 15 − 9 = 6 cm@ و @NC = AC − AN = 20 − 12 = 8 cm@.",
    ["MB", "NC"], [6.25, 6.25], [[0], [1]],
    [
      { kind: "len", value: 6 },
      { kind: "len", value: 8 },
    ],
  ),
  key(
    "لا: @AP/AB = 5/15 = 1/3@ بينما @AQ/AC = 4/20 = 1/5@، والنسبتان غير متساويتين، لذا @(PQ)@ لا يوازي @(BC)@.",
    ["هل متوازيان؟", "البرهان"], [6.25, 6.25], [[0], [1]],
    [
      { kind: "text", any: ["لا", "غير متوازيان", "غير متوازي"] },
      { kind: "groups", groups: [["5/15", "1/3"], ["4/20", "1/5"]] },
    ],
  ),

  /* ── ثالثاً · المسألة الثالثة: المتوسط ومركز الثقل والمحور ── */
  key(
    "القطعة @[AM]@ متوسط لأن @M@ منتصف @[BC]@، و @(d)@ محور @[BC]@ لأنّه عمودي عليها في منتصفها.",
    ["اسم @AM@", "اسم @(d)@"], [6.25, 6.25], [[0], [1]],
    [
      { kind: "text", any: ["متوسط", "الوسيط"] },
      { kind: "text", any: ["محور", "منصف", "عمود منصف", "عمودي"] },
    ],
  ),
  key(
    "@AG/GM = 10/5 = 2@، أي @AG = 2GM@. مركز الثقل يقسم المتوسط بنسبة @2 : 1@ من الرأس، إذن @G@ مركز الثقل.",
    ["البرهان"], [12.5], [[0]],
    [{ kind: "groups", groups: [["ag", "gm", "10/5"], ["ag/gm=2", "ag=2gm", "2:1", "2/1", "10/5=2", "النسبة"]] }],
  ),
  part("@AM = AG + GM = 10 + 5 = 15 cm@.", { kind: "len", value: 15 }, 12.5),
  key(
    "@(d)@ عمودي على @(BC)@ في منتصفه @M@، فهو محور @[BC]@. كل نقطة @N@ عليه متساوية البعد عن @B@ و @C@، لذا @NB = NC@.",
    ["البرهان"], [12.5], [[0]],
    [{ kind: "groups", groups: [["nb", "nc"], ["محور", "منصف", "متساويتان", "متساوية"]] }],
  ),
  key(
    "@NC = NB = 13 cm@ لأن كل نقطة على محور @[BC]@ متساوية البعد عن @B@ و @C@.",
    ["NC", "التعليل"], [6.25, 6.25], [[0], [1]],
    [
      { kind: "len", value: 13 },
      { kind: "text", any: ["nb=nc", "nc=nb", "محور", "منصف", "متساويتان"] },
    ],
  ),
  key(
    "نعم. خاصية محور القطعة: كل نقطة على @(d)@ متساوية البعد عن طرفي @[BC]@، لذلك @NB = NC@ لجميع نقاط @N@ عليه.",
    ["هل كل نقطة؟", "التعليل"], [6.25, 6.25], [[0], [1]],
    [
      { kind: "text", any: ["نعم", "كل نقطة", "دائمًا", "دائما"] },
      { kind: "text", any: ["محور", "منصف", "متساوية", "متساويتان", "nb=nc", "nc=nb"] },
    ],
  ),
];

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
