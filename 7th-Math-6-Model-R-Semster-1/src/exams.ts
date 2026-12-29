const r = String.raw;

export type Pt = [number, number];
export type Part =
  | { t: "one"; label?: string; options: string[]; ans: number }
  | { t: "many"; label: string; options: string[]; ans: number[] }
  | { t: "num"; label: string; ans: string; tex: string }
  | { t: "expr"; label: string; ans: string; tex: string }
  | { t: "sci"; label: string; ans: number; tex: string }
  | { t: "between"; label: string; lo: number; hi: number; tex: string }
  | { t: "pts"; label: string; ans: Record<string, Pt> };

export type Branch = {
  tab: string;
  text: string;
  m: number;
  parts: Part[];
  why: string;
  work?: boolean; // مساحة خطوات الحل (يراجعها المعلم)
};

export type Grid = { given: Record<string, Pt>; lines: [string, string][]; solved: [string, string][] };
export type Para = {
  n: [string, string, string, string]; // أعلى يسار، أعلى يمين، أسفل يمين، أسفل يسار
  feet: [string, string];
  ext?: string;
  cond: "supp" | "corr" | "alt";
  b: number;
  s: number;
  cos: number;
  h1: number;
  h2: number;
  mirror?: boolean;
  labels: string[];
};
export type Circle = {
  pts: Record<string, number>; // زوايا النقاط بالدرجات
  diam: [string, string][];
  mark?: [string, string, string]; // زاوية مركزية معطاة
  vmark?: [string, string, string]; // زاوية عند رأس بين المركز ونقطة
  concentric?: number;
  wheel?: boolean;
};

export type Group = {
  key: string;
  short: string;
  head: string;
  intro: string;
  branches: Branch[];
  grid?: Grid;
  para?: Para;
  circle?: Circle;
  lab: string[];
};

export type Model = {
  id: string;
  letter: string;
  theme: string;
  themeAr: string;
  groups: Group[];
};

/* ───────── مولّدات مشتركة ───────── */
const mcq = (i: number, text: string, options: string[], ans: number, why: string): Branch => ({
  tab: String(i),
  text,
  m: 15,
  parts: [{ t: "one", options, ans }],
  why,
});
const fill = (i: number, text: string, part: Part, why: string): Branch => ({
  tab: String(i),
  text,
  m: 15,
  parts: [part],
  why,
});
const expr = (tab: string, text: string, m: number, ans: string, tex: string, why: string): Branch => ({
  tab,
  text,
  m,
  parts: [{ t: "expr", label: "أبسط صورة", ans, tex }],
  why,
  work: true,
});
const num = (tab: string, text: string, m: number, ans: string, tex: string, why: string, label = "الناتج"): Branch => ({
  tab,
  text,
  m,
  parts: [{ t: "num", label, ans, tex }],
  why,
  work: true,
});

type Choice = [string, boolean];
const many = (label: string, list: Choice[]): Part => ({
  t: "many",
  label,
  options: list.map((c) => c[0]),
  ans: list.flatMap((c, i) => (c[1] ? [i] : [])),
});
const one = (label: string, options: string[], ans: number): Part => ({ t: "one", label, options, ans });
const n = (label: string, ans: number | string, tex?: string): Part => ({
  t: "num",
  label,
  ans: String(ans),
  tex: tex ?? String(ans),
});

/* ───────── أولاً وثانياً وثالثاً ───────── */
const g1 = (branches: Branch[]): Group => ({
  key: "mcq",
  short: "أولاً",
  head: "أولاً: اختر الإجابة الصحيحة وانقلها إلى ورقة إجابتك",
  intro: "سبعة أسئلة، لكل منها إجابة واحدة صحيحة.",
  branches,
  lab: ["line", "frac", "plane", "symm", "diag", "angles", "balance"],
});
const g2 = (branches: Branch[]): Group => ({
  key: "fill",
  short: "ثانياً",
  head: "ثانياً: املأ الفراغات الآتية بما يناسبها",
  intro: "اكتب ما يناسب الفراغ مستعيناً باللوحة العلمية.",
  branches,
  lab: ["tiles", "line", "sci", "frac"],
});
const ex1 = (branches: Branch[]): Group => ({
  key: "ex1",
  short: "التمرين الأول",
  head: "ثالثاً — التمرين الأول",
  intro: "1) احسب ناتج ما يلي (A و B) بأبسط صورة.  2) حل المعادلة.",
  branches,
  lab: ["tiles", "balance"],
});
const ex3 = (branches: Branch[]): Group => ({
  key: "ex3",
  short: "التمرين الثالث",
  head: "ثالثاً — التمرين الثالث: احسب ناتج ما يلي",
  intro: "التزم بترتيب العمليات من اليسار إلى اليمين واكتب الناتج بأبسط شكل.",
  branches,
  lab: ["frac", "line"],
});

/* ───────── التمرين الثاني: هندسة على الشبكة ───────── */
const ex2 = (o: {
  intro: string;
  given: Record<string, Pt>;
  lines: [string, string][];
  solved: [string, string][];
  find: Record<string, Pt>;
  drawText: string;
  symText: string;
  quad: string;
  types: string[];
  type: number;
  reasons: Choice[];
  whySym: string;
  whyType: string;
}): Group => ({
  key: "ex2",
  short: "التمرين الثاني",
  head: "ثالثاً — التمرين الثاني",
  intro: o.intro,
  grid: { given: o.given, lines: o.lines, solved: o.solved },
  lab: ["symm", "diag"],
  branches: [
    {
      tab: "1",
      text: o.drawText,
      m: 20,
      parts: [{ t: "pts", label: "عيّن النقاط على الشبكة", ans: o.given }],
      why:
        "ننقل كل رأس بحسب إحداثييه (الفاصلة أولاً ثم الترتيب): " +
        Object.entries(o.given)
          .map(([k, p]) => `|${k}(${p[0]},${p[1]})|`)
          .join("، ") +
        ". ثم نصل النقاط بالمسطرة.",
    },
    {
      tab: "2",
      text: o.symText,
      m: 25,
      parts: [{ t: "pts", label: "عيّن النظائر على الشبكة", ans: o.find }],
      why: o.whySym,
    },
    {
      tab: "3",
      text: `ما نوع الرباعي |${o.quad}|؟ وأثبت ذلك.`,
      m: 35,
      parts: [one("نوع الرباعي", o.types, o.type), many("اختر خطوات البرهان الصحيحة (كلها وفقط)", o.reasons)],
      why: o.whyType,
      work: true,
    },
  ],
});
const TYPES = ["متوازي أضلاع فقط", "مستطيل (ليس مربعاً)", "معين (ليس مربعاً)", "مربع"];

/* ───────── المسألة الأولى: متوازي الأضلاع ───────── */
const prob1 = (p: Para, o: { variant: "both" | "per" | "area" }): Group => {
  const [P, Q, R, S] = p.n;
  const [M, G] = p.feet;
  const area = p.b * p.h1;
  const per = 2 * (p.b + p.s);
  const E = p.ext ?? "";
  const cond =
    p.cond === "supp"
      ? r`\widehat{${P}${S}${R}}+\widehat{${Q}${R}${S}}=180^\circ`
      : p.cond === "corr"
        ? r`\widehat{${P}${S}${R}}=\widehat{${Q}${R}${E}}`
        : r`\widehat{${P}${S}${R}}=\widehat{${S}${R}${E}}`;
  const relation = p.cond === "supp" ? 2 : p.cond === "corr" ? 0 : 1;
  const given =
    o.variant === "both"
      ? r`|${P}${M}=${p.h1}|، |${S}${R}=${p.b}|، |${P}${G}=${p.h2}|`
      : o.variant === "per"
        ? r`|${P}${M}=${p.h1}|، |${S}${R}=${p.b}|، ومحيط |${P}${Q}${R}${S}| يساوي |${per}|`
        : r`|${P}${M}=${p.h1}|، |${P}${G}=${p.h2}|، ومساحة |${P}${Q}${R}${S}| تساوي |${area}|`;

  const q2: Branch =
    o.variant === "area"
      ? {
          tab: "2",
          text: r`ما نوع الرباعي |${P}${Q}${R}${S}|؟ ثم احسب طول |[${S}${R}]|.`,
          m: 25,
          parts: [one("نوع الرباعي", ["شبه منحرف", "متوازي أضلاع", "معين", "مستطيل"], 1), n(`طول ${S}${R}`, p.b)],
          why: r`|${P}${Q}\parallel ${S}${R}| (معطى) و |${P}${S}\parallel ${Q}${R}| (من الطلب 1)، فهو متوازي أضلاع. المساحة = القاعدة × الارتفاع: |${area}=${S}${R}\times ${p.h1}| ومنه |${S}${R}=${area}\div ${p.h1}=${p.b}|.`,
          work: true,
        }
      : {
          tab: "2",
          text: r`ما نوع الرباعي |${P}${Q}${R}${S}|؟ ثم احسب مساحته.`,
          m: 25,
          parts: [one("نوع الرباعي", ["شبه منحرف", "متوازي أضلاع", "معين", "مستطيل"], 1), n("المساحة", area)],
          why: r`|${P}${Q}\parallel ${S}${R}| (معطى) و |${P}${S}\parallel ${Q}${R}| (من الطلب 1) فالرباعي متوازي أضلاع، ومساحته |S=${S}${R}\times ${P}${M}=${p.b}\times ${p.h1}=${area}|.`,
          work: true,
        };

  const q3: Branch =
    o.variant === "per"
      ? {
          tab: "3",
          text: r`احسب طول |[${Q}${R}]| ثم الارتفاع |${P}${G}|.`,
          m: 25,
          parts: [n(`طول ${Q}${R}`, p.s), n(`طول ${P}${G}`, p.h2)],
          why: r`محيط متوازي الأضلاع |2(${S}${R}+${Q}${R})=${per}| ومنه |${Q}${R}=${per}\div 2-${p.b}=${p.s}|. والمساحة نفسها بقاعدة أخرى: |${Q}${R}\times ${P}${G}=${area}| ومنه |${P}${G}=${area}\div ${p.s}=${p.h2}|.`,
          work: true,
        }
      : {
          tab: "3",
          text: r`احسب طول |[${Q}${R}]| ثم محيط |${P}${Q}${R}${S}|.`,
          m: 25,
          parts: [n(`طول ${Q}${R}`, p.s), n("المحيط", per)],
          why: r`المساحة لا تتغير بتغيّر القاعدة: |${Q}${R}\times ${P}${G}=${area}| ومنه |${Q}${R}=${area}\div ${p.h2}=${p.s}|. المحيط |P=2\times(${p.b}+${p.s})=${per}|.`,
          work: true,
        };

  return {
    key: "p1",
    short: "المسألة الأولى",
    head: "رابعاً — المسألة الأولى",
    intro:
      r`|${P}${Q}${R}${S}| رباعي فيه |${P}${Q}\parallel ${S}${R}|، و |${cond}|، و |[${P}${M}]\perp(${S}${R})|، و |[${P}${G}]\perp(${Q}${R})|، حيث ` +
      given +
      ".",
    para: p,
    lab: ["area", "angles"],
    branches: [
      {
        tab: "1",
        text: r`أثبت أن |${P}${S}\parallel ${Q}${R}|.`,
        m: 25,
        parts: [
          one("العلاقة بين الزاويتين المعطاتين", ["متماثلتان متساويتان", "متبادلتان داخلياً متساويتان", "داخليتان من جهة واحدة متكاملتان", "متقابلتان بالرأس"], relation),
          one("النتيجة", [r`|${P}${S}\perp ${Q}${R}|`, r`|${P}${S}\parallel ${Q}${R}|`, r`|${P}${S}=${S}${R}|`], 1),
        ],
        why:
          r`القاطع |(${S}${R})| يقطع المستقيمين |(${P}${S})| و |(${Q}${R})| ويصنع معهما الزاويتين في المعطى |${cond}|، وهما ` +
          ["متماثلتان متساويتان", "متبادلتان داخلياً متساويتان", "داخليتان من جهة واحدة متكاملتان"][relation] +
          r`. وبحسب عكس خاصية التوازي يكون |${P}${S}\parallel ${Q}${R}|.`,
        work: true,
      },
      q2,
      q3,
      {
        tab: "4",
        text: "سمِّ من الشكل زاويتين متبادلتين داخلياً، وزاويتين متكاملتين.",
        m: 25,
        parts: [
          one("متبادلتان داخلياً", [r`|\widehat{${Q}${P}${S}}| و |\widehat{${Q}${R}${S}}|`, r`|\widehat{${P}${Q}${S}}| و |\widehat{${Q}${S}${R}}|`, r`|\widehat{${P}${S}${Q}}| و |\widehat{${P}${Q}${S}}|`], 1),
          one("متكاملتان", [r`|\widehat{${Q}${P}${S}}| و |\widehat{${Q}${R}${S}}|`, r`|\widehat{${P}${Q}${S}}| و |\widehat{${Q}${S}${R}}|`, r`|\widehat{${Q}${P}${S}}| و |\widehat{${P}${S}${R}}|`], 2),
        ],
        why: r`بما أن |(${P}${Q})\parallel(${S}${R})| والقطر |[${Q}${S}]| قاطع لهما، فالزاويتان |\widehat{${P}${Q}${S}}| و |\widehat{${Q}${S}${R}}| متبادلتان داخلياً (متساويتان). و |\widehat{${Q}${P}${S}}| و |\widehat{${P}${S}${R}}| داخليتان من جهة واحدة للقاطع |(${P}${S})| فمجموعهما |180^\circ|.`,
      },
    ],
  };
};

/* ───────── المسألة الثانية: الدائرة والأقطار ───────── */
const prob2 = (intro: string, circle: Circle, branches: [string, Part[], string][]): Group => ({
  key: "p2",
  short: "المسألة الثانية",
  head: "رابعاً — المسألة الثانية",
  intro,
  circle,
  lab: ["diag", "symm"],
  branches: branches.map(([text, parts, why], i) => ({ tab: String(i + 1), text, m: 25, parts, why, work: i < 3 })),
});

/* ═════════ النموذج R ═════════ */
const R: Group[] = [
  g1([
    mcq(1, r`ناتج |\left(-\dfrac{3}{2}\right)\times\left(-\dfrac{4}{9}\right)| يساوي:`, [r`|-\frac23|`, r`|\frac23|`, r`|\frac{27}{8}|`, r`|-\frac{7}{11}|`], 1, r`جداء سالبين موجب: |\frac{12}{18}=\frac23|.`),
    mcq(2, "نقطة تبعد 3 وحدات يسار محور التراتيب ووحدتين تحت محور الفواصل هي:", [r`|(3,-2)|`, r`|(-2,-3)|`, r`|(-3,-2)|`, r`|(-3,2)|`], 2, "يسار: فاصلة سالبة، تحت: ترتيب سالب."),
    mcq(3, "أربعة تجّار عليهم ديون، فصاحب أعلى رصيد (أقل دَين) رصيده:", [r`|-2500|`, r`|-900|`, r`|-4000|`, r`|-150|`], 3, r`|-150| هو الأكبر بين الأعداد السالبة.`),
    mcq(4, "له عدد غير منتهٍ من محاور التناظر:", ["المربع", "الدائرة", "المثلث المتساوي الأضلاع", "القطعة المستقيمة"], 1, "كل مستقيم يمر بمركز الدائرة محور تناظر لها."),
    mcq(5, r`متوازي أضلاع فيه ضلعان متتاليان متساويان، فهو:`, ["مستطيل", "معين", "مربع حتماً", "شبه منحرف"], 1, "تساوي ضلعين متتاليين يعطي معيناً."),
    mcq(6, "مستقيمان متوازيان وقاطع؛ زاويتان في الجهة نفسها من القاطع، إحداهما داخلية والأخرى خارجية وغير متجاورتين:", ["متبادلتان", "متماثلتان", "متكاملتان دائماً", "متقابلتان بالرأس"], 1, "هذا وصف الزاويتين المتماثلتين."),
    mcq(7, r`العدد |-1| هو حل للمعادلة:`, [r`|x-1=0|`, r`|3x+3=6|`, r`|5-2x=7|`, r`|4x=4|`], 2, r`|5-2\times(-1)=7| ✓`),
  ]),
  g2([
    fill(1, r`مثلث أطوال أضلاعه ثلاثة أعداد صحيحة متتالية أصغرها |x|. العبارة المعبّرة عن محيطه ........`, { t: "expr", label: "المحيط", ans: "3x+3", tex: "3x+3" }, r`|x+(x+1)+(x+2)=3x+3|.`),
    fill(2, r`|(-2)\times\;........\;=-18|`, n("العدد المناسب", 9), r`|-18\div(-2)=9|.`),
    fill(3, r`الترميز العلمي للعدد |7| مليارات و |900| مليون ........`, { t: "sci", label: "الترميز العلمي", ans: 7900000000, tex: r`7.9\times10^{9}` }, r`|7\,900\,000\,000=7.9\times10^{9}|.`),
    fill(4, r`|-3.2<\;........\;<-3.1|`, { t: "between", label: "عدد مناسب", lo: -3.2, hi: -3.1, tex: "-3.15" }, r`مثل |-3.15|.`),
  ]),
  ex1([
    expr("1) A", r`اختصر: |4x-\dfrac{7}{2}y+8-x+\dfrac{3}{2}y-12|`, 25, "3x-2y-4", "3x-2y-4", r`|3x+(-\frac72+\frac32)y-4=3x-2y-4|.`),
    expr("1) B", r`انشر ثم اختصر: |\dfrac{1}{2}(8x-6)-3(x+2)|`, 25, "x-9", "x-9", r`|4x-3-3x-6=x-9|.`),
    num("2) المعادلة", r`حل المعادلة: |3-\dfrac{2y+1}{3}=-2|`, 30, "7", "y=7", r`|\frac{2y+1}{3}=5|، ثم |2y+1=15| و |y=7|.`, "قيمة y"),
  ]),
  ex2({
    intro: r`|OAB| مثلث متساوي الساقين رأسه |O| حيث |OA=OB=5|. (رؤوسه: |O(5,4)|، |A(1,7)|، |B(1,1)|)`,
    given: { O: [5, 4], A: [1, 7], B: [1, 1] },
    lines: [["O", "A"], ["A", "B"], ["B", "O"]],
    solved: [["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"], ["B", "D"]],
    find: { C: [9, 1], D: [9, 7] },
    drawText: "ارسم المثلث على الشبكة (انقل رؤوسه).",
    symText: r`ارسم |C| نظيرة |A| بالنسبة إلى |O|، و |D| نظيرة |B| بالنسبة إلى |O|.`,
    quad: "ABCD",
    types: TYPES,
    type: 1,
    reasons: [
      ["O منتصف [AC] ومنتصف [BD]", true],
      ["OA = OB إذن AC = BD", true],
      ["AC ⊥ BD", false],
      ["متوازي أضلاع متساوي القطرين هو مستطيل", true],
    ],
    whySym: r`|O| منتصف |[AC]| فتكون |C(9,1)|، ومنتصف |[BD]| فتكون |D(9,7)|.`,
    whyType: r`القطران متناصفان ومتساويان (|AC=BD=10|) فـ |ABCD| مستطيل، بعداه |6| و |8| فليس مربعاً.`,
  }),
  ex3([
    num("A", r`|\dfrac{-(9-14)-[(-7)+(-8)]}{(-1)\times(-4)-(-1)}|`, 25, "4", "4", r`البسط |5-(-15)=20|، المقام |4+1=5|، الناتج |4|.`),
    num("B", r`|-\dfrac{4}{5}-\left(-2+\dfrac{3}{10}\right)+\dfrac{1}{2}|`, 25, "7/5", r`\frac{7}{5}`, r`|-\frac{8}{10}+\frac{17}{10}+\frac{5}{10}=\frac{14}{10}=\frac75|.`),
    num("C", r`|2\dfrac{1}{4}\div\left(-\dfrac{3}{8}\right)|`, 25, "-6", "-6", r`|2\frac14=\frac94|، ثم |\frac94\times(-\frac83)=-6|.`),
  ]),
  prob1({ n: ["D", "E", "F", "G"], feet: ["M", "N"], ext: "Z", cond: "corr", b: 12.5, s: 10, cos: 0.6, h1: 8, h2: 10, mirror: true, labels: [] }, { variant: "area" }),
  prob2(
    r`دولاب هواء دائري مركزه |O|، ذراعاه |[AC]| و |[BD]| قطران تتدلى من أطرافهما أربع مقصورات، و |\widehat{AOD}=140^\circ|.`,
    { pts: { A: 110, B: 70, C: 290, D: 250 }, diam: [["A", "C"], ["B", "D"]], mark: ["A", "D", "140°"], wheel: true },
    [
      [r`لماذا تشكّل المقصورات |ABCD| متوازي أضلاع؟`, [one("السبب", ["لأن O منتصف كل من القطرين", "لأن الدولاب يدور", "لأن AB = BC", "لأن القطرين متعامدان"], 0)], r`المركز ينصف كل قطر.`],
      [r`أثبت أن |ABCD| مستطيل.`, [many("اختر خطوات البرهان الصحيحة", [["ABCD متوازي أضلاع", true], ["AC = BD (قطران للدائرة)", true], ["متوازي أضلاع متساوي القطرين مستطيل", true], ["AOD = 90°", false]])], r`متوازي أضلاع متساوي القطرين فهو مستطيل.`],
      [r`كيف نثبّت الذراعين ليصبح |ABCD| معيناً؟`, [one("الشرط", ["متوازيين", "متعامدين", "بزاوية 140°"], 1)], r`إذا تعامد القطران صار الشكل مربعاً (معيناً).`],
      [r`احسب قياس |\widehat{AOB}| و |\widehat{OAB}|.`, [n("∠AOB بالدرجات", 40), n("∠OAB بالدرجات", 70)], r`|\widehat{AOB}=180^\circ-140^\circ=40^\circ|، والمثلث |OAB| متساوي الساقين: |\widehat{OAB}=(180^\circ-40^\circ)\div2=70^\circ|.`],
    ],
  ),
];

export const models: Model[] = [
  { id: "r", letter: "R", theme: "Mauve Whisper", themeAr: "همس البنفسج الترابي", groups: R },
];

export const TOTAL = 600;
export const groupMarks = (g: Group) => g.branches.reduce((s, b) => s + b.m, 0);
