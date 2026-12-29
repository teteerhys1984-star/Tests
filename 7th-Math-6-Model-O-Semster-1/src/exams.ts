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

/* ═════════ النموذج O ═════════ */
const O: Group[] = [
  g1([
    mcq(1, r`العدد الذي إذا طرحنا منه |-\dfrac{1}{2}| كان الناتج |2| هو:`, [r`|\frac52|`, r`|\frac32|`, r`|-\frac32|`, r`|1|`], 1, r`|\square-(-\frac12)=2| أي |\square+\frac12=2| ومنه |\square=\frac32|.`),
    mcq(2, r`نظيرة النقطة |(2,5)| بالنسبة إلى المبدأ تقع في الربع:`, ["الأول", "الثاني", "الثالث", "الرابع"], 2, r`النظيرة |(-2,-5)| وتقع في الربع الثالث.`),
    mcq(3, "أكبر هذه الأعداد هو:", [r`|-\frac34|`, r`|-\frac12|`, r`|-\frac58|`, r`|-\frac78|`], 1, r`بتوحيد المقامات: |-\frac68,-\frac48,-\frac58,-\frac78|، والأكبر |-\frac48|.`),
    mcq(4, "له أربعة محاور تناظر:", ["المستطيل", "المعين", "المربع", "متوازي الأضلاع"], 2, "للمربع محورا المنتصفات وقطراه."),
    mcq(5, r`معين |ABCD| إحدى زواياه قائمة، فهو:`, ["مستطيل غير مربع", "مربع", "شبه منحرف", "مثلث"], 1, "معين بزاوية قائمة هو مربع."),
    mcq(6, r`الزاوية |\widehat{A}=28^\circ| والزاوية |\widehat{B}=62^\circ|، نقول إنهما:`, ["متكاملتان", "متتامتان", "متقابلتان بالرأس", "متبادلتان"], 1, r`|28^\circ+62^\circ=90^\circ|.`),
    mcq(7, r`العدد |-4| هو حل للمعادلة:`, [r`|2x=8|`, r`|x-4=0|`, r`|\frac{x}{2}+5=3|`, r`|3-x=-1|`], 2, r`|\frac{-4}{2}+5=-2+5=3| ✓`),
  ]),
  g2([
    fill(1, r`مربع طول ضلعه |x+5|. العبارة المعبّرة عن محيطه بأبسط صورة هي ........`, { t: "expr", label: "المحيط", ans: "4x+20", tex: "4x+20" }, r`|P=4(x+5)=4x+20|.`),
    fill(2, r`|(-6)\times\;........\;=42|`, n("العدد المناسب", -7), r`|42\div(-6)=-7|.`),
    fill(3, r`المسافة بين الأرض والشمس نحو |150| مليون كيلومتر، وترميزها العلمي ........`, { t: "sci", label: "الترميز العلمي", ans: 150000000, tex: r`1.5\times10^{8}` }, r`|150\,000\,000=1.5\times10^{8}|.`),
    fill(4, r`|-0.3<\;........\;<-0.2|`, { t: "between", label: "عدد مناسب", lo: -0.3, hi: -0.2, tex: "-0.25" }, r`مثل |-0.25| أو |-0.21|.`),
  ]),
  ex1([
    expr("1) A", r`اختصر: |\dfrac{1}{3}x+y-4+\dfrac{2}{3}x-6y+10|`, 25, "x-5y+6", "x-5y+6", r`|(\frac13+\frac23)x+(1-6)y+6=x-5y+6|.`),
    expr("1) B", r`انشر ثم اختصر: |5(2-x)-2(3-4x)|`, 25, "3x+4", "3x+4", r`|10-5x-6+8x=3x+4|.`),
    num("2) المعادلة", r`حل المعادلة: |\dfrac{y}{2}+\dfrac{y}{3}=10|`, 30, "12", "y=12", r`نضرب في |6|: |3y+2y=60| ومنه |5y=60| و |y=12|.`, "قيمة y"),
  ]),
  ex2({
    intro: r`|ABC| مثلث قائم في |A| ومتساوي الساقين. (رؤوسه: |A(5,4)|، |B(8,4)|، |C(5,7)|)`,
    given: { A: [5, 4], B: [8, 4], C: [5, 7] },
    lines: [["A", "B"], ["B", "C"], ["C", "A"]],
    solved: [["C", "D"], ["D", "E"], ["E", "B"], ["B", "D"], ["C", "E"]],
    find: { D: [2, 4], E: [5, 1] },
    drawText: "ارسم المثلث على الشبكة (انقل رؤوسه).",
    symText: r`ارسم |D| نظيرة |B| بالنسبة إلى |A|، و |E| نظيرة |C| بالنسبة إلى |A|.`,
    quad: "BCDE",
    types: TYPES,
    type: 3,
    reasons: [
      ["A منتصف [BD] ومنتصف [CE]", true],
      ["AB = AC إذن القطران متساويان BD = CE", true],
      ["القطران متعامدان لأن المثلث قائم في A", true],
      ["أضلاعه المتقابلة غير متوازية", false],
    ],
    whySym: r`|A| منتصف |[BD]| فتكون |D(2,4)|، و |A| منتصف |[CE]| فتكون |E(5,1)|.`,
    whyType: r`القطران متناصفان (متوازي أضلاع)، ومتساويان (مستطيل)، ومتعامدان (معين)، فالرباعي |BCDE| مربع.`,
  }),
  ex3([
    num("A", r`|\dfrac{-15-[6-(-3)]}{(7-10)\times(-2)}|`, 25, "-4", "-4", r`البسط |-15-9=-24|، المقام |(-3)(-2)=6|، الناتج |-4|.`),
    num("B", r`|\dfrac{2}{3}-\left(\dfrac{5}{2}-1\right)+\dfrac{1}{6}|`, 25, "-2/3", r`-\frac{2}{3}`, r`|\frac46-\frac96+\frac16=-\frac46=-\frac23|.`),
    num("C", r`|\left(-\dfrac{9}{14}\right)\div\dfrac{27}{7}|`, 25, "-1/6", r`-\frac{1}{6}`, r`|-\frac{9}{14}\times\frac{7}{27}=-\frac16|.`),
  ]),
  prob1({ n: ["R", "S", "T", "U"], feet: ["V", "W"], ext: "X", cond: "corr", b: 20, s: 15, cos: 0.6, h1: 12, h2: 16, labels: [] }, { variant: "both" }),
  prob2(
    r`دائرة مركزها |O|، و |[RT]| و |[SU]| قطران فيها، حيث |\widehat{ORS}=35^\circ|.`,
    { pts: { R: 215, S: 325, T: 35, U: 145 }, diam: [["R", "T"], ["S", "U"]], vmark: ["R", "S", "35°"] },
    [
      [r`لماذا يكون الرباعي |RSTU| متوازي أضلاع؟`, [one("السبب", ["لأن قطريه متعامدان", "لأن أضلاعه متساوية", "لأن قطريه متناصفان في المركز O", "لأن زواياه متساوية فقط"], 2)], r`المركز |O| منتصف كل قطر.`],
      [r`أثبت أن |RSTU| مستطيل.`, [many("اختر خطوات البرهان الصحيحة", [["RT = SU (قطران في دائرة واحدة)", true], ["RS = ST", false], ["RSTU متوازي أضلاع", true], ["متوازي أضلاع متساوي القطرين هو مستطيل", true]])], r`متوازي أضلاع قطراه متساويان فهو مستطيل.`],
      [r`كيف نأخذ القطرين ليكون |RSTU| معيناً؟`, [one("الشرط", ["أن يتعامدا", "أن يتطابقا", "أن تكون الزاوية بينهما 45°"], 0)], r`إذا تعامد القطران صار المستطيل معيناً (أي مربعاً).`],
      [r`احسب قياس |\widehat{ROS}| و |\widehat{SOT}|.`, [n("∠ROS بالدرجات", 110), n("∠SOT بالدرجات", 70)], r`المثلث |ORS| متساوي الساقين |OR=OS| فـ |\widehat{OSR}=35^\circ| و |\widehat{ROS}=180^\circ-70^\circ=110^\circ|، ثم |\widehat{SOT}=180^\circ-110^\circ=70^\circ|.`],
    ],
  ),
];

export const models: Model[] = [
  { id: "o", letter: "O", theme: "Pastel Royalty", themeAr: "الملكي الهادئ", groups: O },
];

export const TOTAL = 600;
export const groupMarks = (g: Group) => g.branches.reduce((s, b) => s + b.m, 0);
