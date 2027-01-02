import { anyVal, normalize, polySeg, segs } from "./calc";

export type Crit = { t: string; w: number; f: (a: string[]) => number };
export type Item = {
  g: number;
  kind: "mcq" | "tf" | "fill" | "calc";
  tag: string;
  sec: string;
  src: string;
  ctx?: string;
  fig?: "ex2" | "p2";
  q: string;
  choices?: string[];
  fields: string[];
  tools: string[];
  letters?: string;
  sol: string;
  crit: Crit[];
  correct?: number | boolean; // mcq index / tf value
  correctText?: string; // fill
  m: number; // marks in the original 600-point scale
};
export type Result = {
  name: string;
  answers: string[][];
  scores: number[][];
  total: number;
};

/** The source image gives 600 marks; the exam is reported out of 100 (÷ 6). */
export const SCALE = 6;
export const sc = (p: number) => Number((p / SCALE).toFixed(2));
export const fmt = (p: number) => String(sc(p));

export const titles = ["أولاً", "ثانياً", "ثالثاً"];
export const groupHeads = [
  "أجب عن الأسئلة الثلاثة الآتية",
  "حل التمارين الأربعة الآتية",
  "حل المسألتين الآتيتين",
];
export const letters = "ABCD";

const z = (s: string) =>
  normalize(s)
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/∥/g, "//");
const has = (s: string, re: RegExp) => re.test(z(s));
const PAR = "\\;\\mathbin{/\\!/}\\;";
const meth = (s: string, ok: boolean) =>
  s.trim().length >= 3 ? 1 : ok ? 0.5 : 0;
const formExact = (s: string, re: RegExp) =>
  segs(s).some((g) => re.test(normalize(g)));
const sci = (res: string, re: RegExp, value: number) =>
  formExact(res, re) ? 1 : anyVal(res, value) ? 0.5 : 0;

type Base = Omit<Item, "m" | "tools" | "fields" | "kind"> & {
  kind?: Item["kind"];
  fields?: string[];
  tools?: string[];
};
const mk = (b: Base): Item => ({
  kind: "calc",
  fields: [""],
  tools: [],
  ...b,
  m: b.crit.reduce((s, c) => s + c.w, 0),
});

const S1 = "السؤال الأول: اختر الإجابة الصحيحة وانقلها إلى ورقة إجابتك";
const S2 = "السؤال الثاني: ضع كلمة (صح) أو (غلط) أمام كل عبارة";
const S3 = "السؤال الثالث: انقل العبارات الآتية إلى ورقة إجابتك ثم أكملها";
const P1 = "الصورة 1";
const P2 = "الصورة 2";

const mcq = (
  tag: string,
  n: number,
  q: string,
  choices: string[],
  ok: number,
  sol: string,
): Item =>
  mk({
    g: 0,
    kind: "mcq",
    tag,
    sec: `السؤال الأول · ${n})`,
    src: `${P1} · أولاً · السؤال الأول · ${n}`,
    ctx: S1,
    q,
    choices,
    correct: ok,
    sol,
    crit: [{ t: "اختيار الإجابة الصحيحة", w: 10, f: (a) => (a[0] === String(ok) ? 1 : 0) }],
  });

const tf = (tag: string, n: number, q: string, ok: boolean, sol: string): Item =>
  mk({
    g: 0,
    kind: "tf",
    tag,
    sec: `السؤال الثاني · ${n})`,
    src: `${P1} · أولاً · السؤال الثاني · ${n}`,
    ctx: S2,
    q,
    correct: ok,
    sol,
    crit: [
      { t: "الحكم الصحيح (صح / غلط)", w: 10, f: (a) => (a[0] === (ok ? "T" : "F") ? 1 : 0) },
    ],
  });

const fill = (
  tag: string,
  n: number,
  q: string,
  re: RegExp,
  correctText: string,
  sol: string,
): Item =>
  mk({
    g: 0,
    kind: "fill",
    tag,
    sec: `السؤال الثالث · ${n})`,
    src: `${P1} · أولاً · السؤال الثالث · ${n}`,
    ctx: S3,
    q,
    correctText,
    sol,
    crit: [{ t: "إكمال العبارة بشكل صحيح", w: 10, f: (a) => (re.test(a[0].replace(/[\u064B-\u0652]/g, "").trim()) ? 1 : 0) }],
  });

const EX1 = "التمرين الأول: أوجد ناتج كلّ مما يأتي بأبسط صورة:";
const ex1 = (
  tag: string,
  n: number,
  q: string,
  value: number,
  exact: RegExp | null,
  sol: string,
  label: string,
): Item =>
  mk({
    g: 1,
    tag,
    sec: `التمرين الأول · ${n})`,
    src: `${P1} · ثانياً · التمرين الأول · ${n}`,
    ctx: EX1,
    q,
    fields: ["خطوات الحل", label],
    tools: ["alg", "ops"],
    sol,
    crit: [
      { t: "خطوات الحل", w: 10, f: (a) => meth(a[0], anyVal(a[1], value, 1e-3)) },
      {
        t: "الناتج بأبسط صورة",
        w: 15,
        f: (a) =>
          exact
            ? formExact(a[1], exact)
              ? 1
              : anyVal(a[1], value, 1e-3)
                ? 0.5
                : 0
            : anyVal(a[1], value, 1e-6)
              ? 1
              : 0,
      },
    ],
  });

const fnA = (x: number) => 6 * x + 19;
const fnB = (x: number) => 2 * x * x + 8 * x + 5;
const EX4 = "التمرين الرابع: لتكن العبارتان الجبريتان:\n@A=5(2x+3)-4(x-1)@\n@B=3x^{2}+5x-2-x^{2}+3x+7@";
const ex4 = (
  tag: string,
  n: number,
  q: string,
  fields: string[],
  sol: string,
  crit: Crit[],
): Item =>
  mk({
    g: 1,
    tag,
    sec: `التمرين الرابع · ${n})`,
    src: `${P2} · ثانياً · التمرين الرابع · ${n}`,
    ctx: EX4,
    q,
    fields,
    tools: ["alg", "ops"],
    sol,
    crit,
  });

const P1CTX = "ليكن العدد @B@ حيث:\n@B=\\dfrac{0.72\\times10^{9}\\times5\\times10^{-2}}{6\\times10^{-3}}@";
const p1 = (
  tag: string,
  n: number,
  q: string,
  fields: string[],
  tools: string[],
  sol: string,
  crit: Crit[],
): Item =>
  mk({
    g: 2,
    tag,
    sec: `المسألة الأولى · ${n})`,
    src: `${P2} · ثالثاً · المسألة الأولى · ${n}`,
    ctx: P1CTX,
    q,
    fields,
    tools,
    sol,
    crit,
  });

const P2CTX =
  "في الشكل المجاور @ABC@ مثلث فيه @AB=10@ و @BC=12@. النقاط @M@ و @N@ و @E@ منتصفات @[AB]@ و @[AC]@ و @[BC]@ بالترتيب. النقطة @D@ نظيرة @M@ بالنسبة إلى @N@.\nالمستقيم @(AE)@ يقطع @(MN)@ في @I@، والمستقيمان @(MC)@ و @(BD)@ يتقاطعان في @O@.";
const p2 = (
  tag: string,
  n: number,
  q: string,
  fields: string[],
  sol: string,
  crit: Crit[],
): Item =>
  mk({
    g: 2,
    tag,
    sec: `المسألة الثانية · ${n})`,
    src: `${P2} · ثالثاً · المسألة الثانية · ${n}`,
    ctx: P2CTX,
    fig: "p2",
    q,
    fields,
    tools: ["geo", "alg", "ops"],
    letters: "A B C D E I M N O",
    sol,
    crit,
  });

const PARALLEL = /(\/\/|مواز|يوازي|موازي)/;

export const items: Item[] = [
  // ───────── أولاً · السؤال الأول ─────────
  mcq(
    "1.1",
    1,
    "@ABCD@ مربع مساحته @64\\,\\mathrm{cm}^{2}@، صورته وفق انسحاب هي مربع طول ضلعه:",
    ["@8\\,\\mathrm{cm}@", "@8\\,\\mathrm{cm}^{2}@", "@32\\,\\mathrm{cm}@", "@64\\,\\mathrm{cm}^{2}@"],
    0,
    "الانسحاب يحافظ على الأطوال، فصورة المربع مربع مساحته @64\\,\\mathrm{cm}^{2}@ وطول ضلعه @\\sqrt{64}=8\\,\\mathrm{cm}@. الإجابة: A.",
  ),
  mcq(
    "1.2",
    2,
    "ناتج ضرب العدد @24@ في النظير الجمعي للعدد @\\dfrac{-3}{4}@ يساوي:",
    ["@18@", "@-18@", "@32@", "@-32@"],
    0,
    "النظير الجمعي للعدد @\\dfrac{-3}{4}@ هو @\\dfrac{3}{4}@، و @24\\times\\dfrac{3}{4}=18@. الإجابة: A.",
  ),
  mcq(
    "1.3",
    3,
    "العدد الذي إذا قُسم على @\\dfrac{4}{7}@ كان خارج القسمة @\\dfrac{2}{7}@ هو:",
    ["@\\dfrac{1}{2}@", "@2@", "@\\dfrac{8}{49}@", "@\\dfrac{49}{8}@"],
    2,
    "المقسوم = خارج القسمة × المقسوم عليه = @\\dfrac{2}{7}\\times\\dfrac{4}{7}=\\dfrac{8}{49}@. الإجابة: C.",
  ),
  mcq(
    "1.4",
    4,
    "قيمة @\\sqrt{2^{8}}@ تساوي:",
    ["@256@", "@64@", "@16@", "@4@"],
    2,
    "@\\sqrt{2^{8}}=2^{4}=16@. الإجابة: C.",
  ),
  // ───────── أولاً · السؤال الثاني ─────────
  tf(
    "2.1",
    1,
    "قيمة @x@ في التناسب @\\dfrac{\\sqrt{3}}{5}=\\dfrac{\\sqrt{27}}{x}@ تساوي @15@.",
    true,
    "@x=\\dfrac{5\\sqrt{27}}{\\sqrt{3}}=5\\sqrt{9}=15@. العبارة صحيحة.",
  ),
  tf(
    "2.2",
    2,
    "في متوازي الأضلاع @ABCD@، وفق الانسحاب الذي ينقل @D@ إلى @C@، تكون صورة @A@ هي @B@.",
    true,
    "في متوازي الأضلاع @\\overrightarrow{DC}=\\overrightarrow{AB}@، فالانسحاب الذي ينقل @D@ إلى @C@ ينقل @A@ إلى @B@. العبارة صحيحة.",
  ),
  tf(
    "2.3",
    3,
    "يتطابق مثلثان إذا تساوت قياسات الزوايا الثلاث في أحدهما مع نظائرها في الآخر.",
    false,
    "تساوي الزوايا يحقق التشابه فقط وليس التطابق (قد تختلف الأطوال). العبارة غلط.",
  ),
  // ───────── أولاً · السؤال الثالث ─────────
  fill(
    "3.1",
    1,
    "قطرا المستطيل متساويان في الطول و ........",
    /(ينصف|منتصف|ينصفان)/,
    "ينصف كل منهما الآخر (يتقاطعان في منتصفيهما)",
    "قطرا المستطيل متساويان في الطول وينصف كل منهما الآخر.",
  ),
  fill(
    "3.2",
    2,
    "المستقيمان العموديان على مستقيم ثالث في مستوٍ واحد هما مستقيمان ........",
    /متواز/,
    "متوازيان",
    "المستقيمان العموديان على مستقيم ثالث في مستوٍ واحد هما مستقيمان متوازيان.",
  ),
  fill(
    "3.3",
    3,
    "@C@ دائرة نصف قطرها @R@، صورتها وفق انسحاب هي الدائرة @C'@ التي نصف قطرها ........",
    /(^|[^A-Za-z])R([^A-Za-z]|$)/i,
    "R",
    "الانسحاب يحافظ على الأطوال، فنصف قطر @C'@ يساوي @R@.",
  ),
  // ───────── ثانياً · التمرين الأول ─────────
  ex1(
    "1.1",
    1,
    "@\\dfrac{10^{5}\\times(10^{-2})^{2}}{10^{-3}\\times10^{2}}@",
    100,
    null,
    "@\\dfrac{10^{5}\\times10^{-4}}{10^{-1}}=\\dfrac{10^{1}}{10^{-1}}=10^{2}=100@",
    "الناتج",
  ),
  ex1(
    "1.2",
    2,
    "@\\dfrac{\\sqrt{3^{2}\\times10}}{\\sqrt{120}}@",
    Math.sqrt(3) / 2,
    /^(√3\/2|√\(3\)\/2|\(√3\)\/2|√\(3\/4\)|√3\/√4|\(1\/2\)√3|0\.5√3|1\/2√3)$/,
    "@\\dfrac{\\sqrt{90}}{\\sqrt{120}}=\\sqrt{\\dfrac{90}{120}}=\\sqrt{\\dfrac{3}{4}}=\\dfrac{\\sqrt{3}}{2}@",
    "الناتج",
  ),
  ex1(
    "1.3",
    3,
    "@\\dfrac{1-\\frac{1}{3}}{1+\\frac{1}{3}}\\times\\dfrac{2-\\frac{1}{2}}{1+\\frac{1}{4}}@",
    3 / 5,
    null,
    "@\\dfrac{2/3}{4/3}=\\dfrac{1}{2}@ ، @\\dfrac{3/2}{5/4}=\\dfrac{6}{5}@ ، فالناتج @\\dfrac{1}{2}\\times\\dfrac{6}{5}=\\dfrac{3}{5}@",
    "الناتج",
  ),
  // ───────── ثانياً · التمرين الثاني ─────────
  mk({
    g: 1,
    tag: "2",
    sec: "التمرين الثاني",
    src: `${P2} · ثانياً · التمرين الثاني`,
    ctx: `التمرين الثاني: في الشكل المجاور @OMN@ مثلث، @P@ نقطة من @[OM]@ و @Q@ نقطة من @[ON]@، حيث @(PQ)${PAR}(MN)@.\nإذا كان: @MN=24@ ، @OM=18@ ، @ON=10@ ، @OP=6@.`,
    fig: "ex2",
    q: "المطلوب: احسب كلاً من الطولين @OQ@ و @PQ@.",
    fields: ["حساب @OQ@", "حساب @PQ@"],
    tools: ["geo", "alg", "ops"],
    letters: "O M N P Q",
    sol: "بما أن @(PQ)\\;\\mathbin{/\\!/}\\;(MN)@ فحسب مبرهنة طالس: @\\dfrac{OP}{OM}=\\dfrac{OQ}{ON}=\\dfrac{PQ}{MN}@.\n@\\dfrac{6}{18}=\\dfrac{OQ}{10}\\Rightarrow OQ=\\dfrac{6\\times10}{18}=\\dfrac{10}{3}@\n@\\dfrac{6}{18}=\\dfrac{PQ}{24}\\Rightarrow PQ=\\dfrac{6\\times24}{18}=8@",
    crit: [
      {
        t: "@OQ@: كتابة نسبة طالس",
        w: 15,
        f: (a) => (has(a[0], /(OP\/OM|OQ\/ON|6\/18|1\/3|طالس|تناسب|ON\/OQ|OM\/OP)/i) ? 1 : 0),
      },
      { t: "@OQ@ = @10/3@", w: 20, f: (a) => (anyVal(a[0], 10 / 3, 0.01) ? 1 : 0) },
      {
        t: "@PQ@: كتابة نسبة طالس",
        w: 15,
        f: (a) => (has(a[1], /(PQ\/MN|OP\/OM|6\/18|PQ\/24|1\/3|طالس|تناسب|MN\/PQ)/i) ? 1 : 0),
      },
      { t: "@PQ@ = @8@", w: 25, f: (a) => (anyVal(a[1], 8) ? 1 : 0) },
    ],
  }),
  // ───────── ثانياً · التمرين الثالث ─────────
  mk({
    g: 1,
    tag: "3",
    sec: "التمرين الثالث",
    src: `${P2} · ثانياً · التمرين الثالث`,
    q: "أنتج معمل @400@ قطعة، بيع منها في الأسبوع الأول @25\\%@، ثم بيع في الأسبوع الثاني @\\dfrac{1}{3}@ الكمية المتبقية. وفي نهاية الأسبوع الثاني طُلب منه @180@ قطعة، فهل يملك المعمل ما يكفي لتلبية هذا الطلب؟ علّل إجابتك بالحساب.",
    fields: ["الحساب", "الإجابة والتعليل"],
    tools: ["ops", "alg"],
    sol: "مبيعات الأسبوع الأول: @400\\times25\\%=100@ قطعة، المتبقي @400-100=300@.\nمبيعات الأسبوع الثاني: @\\dfrac{1}{3}\\times300=100@ قطعة، المتبقي @300-100=200@.\nبما أن @200\\ge180@ فنعم، يملك المعمل ما يكفي لتلبية الطلب.",
    crit: [
      { t: "مبيعات الأسبوع الأول @100@", w: 15, f: (a) => (has(a.join(" "), /100/) ? 1 : 0) },
      { t: "المتبقي بعد الأسبوع الأول @300@", w: 15, f: (a) => (has(a.join(" "), /300/) ? 1 : 0) },
      {
        t: "مبيعات الأسبوع الثاني @100@",
        w: 15,
        f: (a) => {
          const t = z(a.join(" "));
          return (t.match(/100/g) || []).length >= 2 || /(300\*1\/3|1\/3\*300|300\/3|300\*\(?1\/3)/.test(t) ? 1 : 0;
        },
      },
      { t: "المتبقي في نهاية الأسبوع الثاني @200@", w: 15, f: (a) => (has(a.join(" "), /200/) ? 1 : 0) },
      {
        t: "المقارنة @200\\ge180@ والإجابة (نعم)",
        w: 15,
        f: (a) => {
          const t = z(a.join(" "));
          return /200/.test(t) && /(نعم|يكفي|يملك|كاف)/.test(t) && !/(لايكفي|لايملك|غيركاف|^لا)/.test(t) ? 1 : 0;
        },
      },
    ],
  }),
  // ───────── ثانياً · التمرين الرابع ─────────
  ex4("4.1", 1, "اختزل العبارة @A@.", ["خطوات الحل", "@A=@"], "@A=10x+15-4x+4=6x+19@", [
    { t: "فك الأقواس", w: 10, f: (a) => (polySeg(a.join("\n"), fnA, 4) ? 1 : 0) },
    { t: "الاختزال: @A=6x+19@", w: 10, f: (a) => (polySeg(a[1] || a[0], fnA, 2) ? 1 : 0) },
  ]),
  ex4("4.2", 2, "اختزل العبارة @B@.", ["خطوات الحل", "@B=@"], "@B=(3x^{2}-x^{2})+(5x+3x)+(-2+7)=2x^{2}+8x+5@", [
    {
      t: "تجميع الحدود المتشابهة",
      w: 10,
      f: (a) => (a[0].trim().length >= 3 && polySeg(a.join("\n"), fnB, 6, false) ? 1 : 0),
    },
    { t: "الاختزال: @B=2x^{2}+8x+5@", w: 10, f: (a) => (polySeg(a[1] || a[0], fnB, 3) ? 1 : 0) },
  ]),
  ex4("4.3", 3, "احسب قيمة كل من @A@ و @B@ من أجل @x=-2@.", ["قيمة @A@", "قيمة @B@"], "@A=6(-2)+19=7@\n@B=2(-2)^{2}+8(-2)+5=8-16+5=-3@", [
    { t: "@A@: التعويض بـ @x=-2@", w: 5, f: (a) => (has(a[0], /-2/) ? 1 : 0) },
    { t: "@A=7@", w: 12.5, f: (a) => (anyVal(a[0], 7) ? 1 : 0) },
    { t: "@B@: التعويض بـ @x=-2@", w: 5, f: (a) => (has(a[1], /-2/) ? 1 : 0) },
    { t: "@B=-3@", w: 12.5, f: (a) => (anyVal(a[1], -3) ? 1 : 0) },
  ]),
  // ───────── ثالثاً · المسألة الأولى ─────────
  p1(
    "1.1",
    1,
    "احسب ناتج @B@ واكتبه بالصيغة @a\\times10^{8}@.",
    ["خطوات الحل", "@B=@"],
    ["sci", "alg", "ops"],
    "@B=\\dfrac{0.72\\times5\\times10^{9-2}}{6\\times10^{-3}}=\\dfrac{3.6\\times10^{7}}{6\\times10^{-3}}=0.6\\times10^{10}=60\\times10^{8}@ ، فـ @a=60@.",
    [
      { t: "خطوات الحل", w: 10, f: (a) => meth(a[0], anyVal(a[1], 6e9)) },
      { t: "الناتج @60\\times10^{8}@", w: 15, f: (a) => sci(a[1], /^60\*10\^\(?8\)?$/, 6e9) },
    ],
  ),
  p1(
    "1.2",
    2,
    "اكتب العدد @B@ بالصيغة المعيارية (العلمية).",
    ["@B=@"],
    ["sci", "alg", "ops"],
    "@B=60\\times10^{8}=6\\times10^{9}@",
    [{ t: "الصيغة المعيارية @6\\times10^{9}@", w: 25, f: (a) => sci(a[0], /^6\*10\^\(?9\)?$/, 6e9) }],
  ),
  p1(
    "1.3",
    3,
    "احصر العدد @B@ بين قوتين متتاليتين للعدد @10@.",
    ["الحصر"],
    ["sci", "cmp", "alg", "ops"],
    "@10^{9}<6\\times10^{9}<10^{10}@ أي @10^{9}<B<10^{10}@",
    [
      {
        t: "@10^{9}<B<10^{10}@",
        w: 25,
        f: (a) => {
          const t = z(a[0]);
          if (/10\^\(?9\)?[<≤].*[<≤]10\^\(?10\)?/.test(t) || /10\^\(?10\)?[>≥].*[>≥]10\^\(?9\)?/.test(t)) return 1;
          return /10\^\(?9\)?/.test(t) && /10\^\(?10\)?/.test(t) ? 0.5 : 0;
        },
      },
    ],
  ),
  p1(
    "1.4",
    4,
    "إذا كان @C=4\\times10^{8}@ فاحسب @B+C@ واكتبه بالصيغة المعيارية.",
    ["خطوات الحل", "@B+C=@"],
    ["sci", "alg", "ops"],
    "@B+C=6\\times10^{9}+4\\times10^{8}=60\\times10^{8}+4\\times10^{8}=64\\times10^{8}=6.4\\times10^{9}@",
    [
      { t: "خطوات الحل", w: 10, f: (a) => meth(a[0], anyVal(a[1], 6.4e9)) },
      { t: "الناتج @6.4\\times10^{9}@", w: 15, f: (a) => sci(a[1], /^6\.4\*10\^\(?9\)?$/, 6.4e9) },
    ],
  ),
  // ───────── ثالثاً · المسألة الثانية ─────────
  p2("2.1", 1, `أثبت أن @(MN)${PAR}(BC)@، ثم احسب @MN@.`, ["البرهان", "حساب @MN@"],
    "@M@ و @N@ منتصفا @[AB]@ و @[AC]@، والمستقيم الواصل بين منتصفي ضلعين في مثلث يوازي الضلع الثالث ويساوي نصفه، فإن @(MN)\\;\\mathbin{/\\!/}\\;(BC)@ و @MN=\\dfrac{BC}{2}=\\dfrac{12}{2}=6@.",
    [
      { t: "التبرير: @M@ و @N@ منتصفا ضلعين (المستقيم الواصل بين منتصفي ضلعين)", w: 5, f: (a) => (has(a[0], /منتصف/) ? 1 : 0) },
      { t: "النتيجة @(MN)\\;\\mathbin{/\\!/}\\;(BC)@", w: 5, f: (a) => (has(a[0], PARALLEL) ? 1 : 0) },
      { t: "@MN=6@", w: 5, f: (a) => (anyVal(a[1], 6) || anyVal(a[0], 6) ? 1 : 0) },
    ]),
  p2("2.2", 2, "أثبت أن @I@ منتصف @[AE]@، ثم استنتج أنه منتصف @[MN]@.", ["إثبات أن @I@ منتصف @[AE]@", "استنتاج أن @I@ منتصف @[MN]@"],
    "في المثلث @ABE@: @M@ منتصف @[AB]@ و @(MI)\\;\\mathbin{/\\!/}\\;(BE)@ لأن @I\\in(MN)@ و @(MN)\\;\\mathbin{/\\!/}\\;(BC)@، فـ @I@ منتصف @[AE]@ و @MI=\\dfrac{BE}{2}=3@.\nفي المثلث @AEC@: @N@ منتصف @[AC]@ و @(IN)\\;\\mathbin{/\\!/}\\;(EC)@، فـ @IN=\\dfrac{EC}{2}=3@.\nإذن @MI=IN=3@ و @I@ يقع على @[MN]@، فـ @I@ منتصف @[MN]@.",
    [
      { t: "@I@ منتصف @[AE]@ (مستقيم يمر من منتصف ضلع ويوازي ضلعًا آخر)", w: 10, f: (a) => (has(a[0], /منتصف/) && has(a[0], PARALLEL) ? 1 : has(a[0], /منتصف/) ? 0.5 : 0) },
      { t: "@MI=IN=3@", w: 10, f: (a) => (has(a[1], /(MI=IN|IN=MI|MI=3|IN=3)/i) ? 1 : has(a.join(" "), /3/) ? 0.5 : 0) },
      { t: "الاستنتاج: @I@ منتصف @[MN]@", w: 10, f: (a) => (has(a[1], /منتصف/) ? 1 : 0) },
    ]),
  p2("2.3", 3, `أثبت تطابق المثلثين @AMN@ و @CDN@، واستنتج أن @MB=CD@ وأن @(CD)${PAR}(AB)@.`, ["تطابق المثلثين @AMN@ و @CDN@", "الاستنتاج"],
    "في المثلثين @AMN@ و @CDN@: @NA=NC@ (@N@ منتصف @[AC]@)، @NM=ND@ (@D@ نظيرة @M@ بالنسبة إلى @N@)، @\\widehat{ANM}=\\widehat{CND}@ (متقابلتان بالرأس). فالمثلثان متطابقان (ضلعان وزاوية محصورة).\nومنه @AM=CD@، وبما أن @AM=MB@ فإن @MB=CD@.\nكما أن @\\widehat{NAM}=\\widehat{NCD}@ وهما متبادلتان داخلياً بين @(AB)@ و @(CD)@ بالقاطع @(AC)@، فـ @(CD)\\;\\mathbin{/\\!/}\\;(AB)@.",
    [
      { t: "@NA=NC@ لأن @N@ منتصف @[AC]@", w: 5, f: (a) => (has(a[0], /(NA=NC|AN=NC|AN=CN|NA=CN|NC=NA|CN=AN|منتصف\[?AC)/i) ? 1 : 0) },
      { t: "@NM=ND@ لأن @D@ نظيرة @M@ بالنسبة إلى @N@", w: 5, f: (a) => (has(a[0], /(NM=ND|MN=ND|MN=DN|NM=DN|ND=NM|DN=MN|نظيرة|منتصف\[?MD)/i) ? 1 : 0) },
      { t: "الزاويتان @ANM@ و @CND@ متقابلتان بالرأس", w: 5, f: (a) => (has(a[0], /(ANM|MNA|CND|DNC|متقابل|الرأس)/i) ? 1 : 0) },
      { t: "حالة التطابق (ضلعان وزاوية محصورة) والتطابق", w: 5, f: (a) => (has(a[0], /(تطابق|متطابق|≅|ضلعان|ضلعين)/) ? 1 : 0) },
      { t: "@MB=CD@", w: 5, f: (a) => (has(a[1], /(MB=CD|CD=MB|AM=CD|CD=AM|MB=AM)/i) ? 1 : 0) },
      { t: "@(CD)\\;\\mathbin{/\\!/}\\;(AB)@ (زاويتان متبادلتان)", w: 5, f: (a) => (has(a[1], PARALLEL) || has(a[1], /متبادل/) ? 1 : 0) },
    ]),
  p2("2.4", 4, `أثبت أن @BMDC@ متوازي أضلاع، ثم أثبت أن @(ON)${PAR}(AB)@ واحسب @ON@.`, ["إثبات أن @BMDC@ متوازي أضلاع", "إثبات @(ON)\\;\\mathbin{/\\!/}\\;(AB)@ وحساب @ON@"],
    "@(MB)\\;\\mathbin{/\\!/}\\;(CD)@ و @MB=CD@ (من السؤال السابق)، فالرباعي @BMDC@ فيه ضلعان متقابلان متوازيان ومتساويان، إذن هو متوازي أضلاع.\nقطراه @[BD]@ و @[MC]@ يتقاطعان في @O@ منتصف كل منهما، فـ @O@ منتصف @[MC]@ و @N@ منتصف @[MD]@.\nفي المثلث @MCD@: @(ON)\\;\\mathbin{/\\!/}\\;(CD)@ و @ON=\\dfrac{CD}{2}@، وبما أن @(CD)\\;\\mathbin{/\\!/}\\;(AB)@ فإن @(ON)\\;\\mathbin{/\\!/}\\;(AB)@.\n@CD=MB=\\dfrac{AB}{2}=5@ ، إذن @ON=\\dfrac{5}{2}=2.5@.",
    [
      { t: "@BMDC@ متوازي أضلاع: ضلعان متقابلان متوازيان ومتساويان", w: 8, f: (a) => ((has(a[0], PARALLEL) ? 1 : 0) + (has(a[0], /(MB=CD|CD=MB|متساوي|متقابلان|ضلعان)/i) ? 1 : 0)) / 2 },
      { t: "@O@ منتصف @[MC]@ (قطرا متوازي الأضلاع ينصف كل منهما الآخر)", w: 4, f: (a) => (has(a.join(" "), /(منتصف|قطر|ينصف)/) ? 1 : 0) },
      { t: "@(ON)\\;\\mathbin{/\\!/}\\;(CD)@ ومنه @(ON)\\;\\mathbin{/\\!/}\\;(AB)@", w: 5, f: (a) => (has(a[1], PARALLEL) ? 1 : 0) },
      { t: "@ON=2.5@", w: 8, f: (a) => (anyVal(a[1], 2.5) ? 1 : 0) },
    ]),
];

export const totals = titles.map((_, j) => items.filter((q) => q.g === j).reduce((s, q) => s + q.m, 0));
export const TOTAL = totals.reduce((s, x) => s + x, 0);

export function grade(answers: string[][]): number[][] {
  return items.map((q, i) =>
    q.crit.map((c) => {
      const a = q.fields.map((_, j) => answers[i]?.[j] ?? "");
      try {
        return c.w * c.f(a);
      } catch {
        return 0;
      }
    }),
  );
}
export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
export const totalOf = (scores: number[][]) => sc(sum(scores.flat()));
export const blank = () => items.map((q) => q.fields.map(() => ""));

export function answerText(q: Item, a: string[]): string {
  if (q.kind === "mcq") {
    const j = Number.parseInt(a[0]);
    return Number.isNaN(j) ? "—" : `${letters[j]}) ${q.choices![j]}`;
  }
  if (q.kind === "tf") return a[0] === "T" ? "صح" : a[0] === "F" ? "غلط" : "—";
  return a.map((s, j) => (q.kind === "fill" ? "" : q.fields[j] + ": ") + (s.trim() || "—")).join("\n");
}
export function correctText(q: Item): string {
  if (q.kind === "mcq") return `${letters[q.correct as number]}) ${q.choices![q.correct as number]}`;
  if (q.kind === "tf") return q.correct ? "صح" : "غلط";
  if (q.kind === "fill") return q.correctText!;
  return q.sol;
}
