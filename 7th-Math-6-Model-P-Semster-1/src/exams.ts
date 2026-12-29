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

/* ═════════ النموذج P ═════════ */
const P: Group[] = [
  g1([
    mcq(1, r`ناتج |-\dfrac{5}{6}+\left(-\dfrac{1}{3}\right)| يساوي:`, [r`|-\frac{6}{9}|`, r`|-\frac{1}{2}|`, r`|-\frac{7}{6}|`, r`|\frac{7}{6}|`], 2, r`|-\frac56-\frac26=-\frac76|.`),
    mcq(2, r`النقطة |(0,-4)| تقع:`, ["في الربع الثالث", "على محور الفواصل", "على محور التراتيب", "في الربع الرابع"], 2, "فاصلتها صفر فهي على محور التراتيب، ولا تنتمي لأي ربع."),
    mcq(3, "الترتيب التصاعدي الصحيح هو:", [r`|-2<-6<1|`, r`|-6<-2<1|`, r`|1<-2<-6|`, r`|-6<1<-2|`], 1, "من الأصغر إلى الأكبر على مستقيم الأعداد."),
    mcq(4, "له ثلاثة محاور تناظر وليس له مركز تناظر:", ["المربع", "المثلث المتساوي الأضلاع", "المثلث المتساوي الساقين", "المعين"], 1, "محاور المثلث المتساوي الأضلاع ثلاثة، ولا ينطبق على نفسه بنصف دورة."),
    mcq(5, "رباعي قطراه متناصفان، فهو حتماً:", ["مستطيل", "معين", "متوازي أضلاع", "مربع"], 2, "تناصف القطرين يكفي ليكون متوازي أضلاع."),
    mcq(6, "مستقيمان متوازيان يقطعهما ثالث؛ زاويتان داخليتان على جانبين مختلفين من القاطع وغير متجاورتين هما:", ["متماثلتان", "متبادلتان داخلياً", "متقابلتان بالرأس", "متتامتان"], 1, "هذا وصف الزاويتين المتبادلتين داخلياً."),
    mcq(7, r`العدد |6| هو حل للمعادلة:`, [r`|3x=12|`, r`|x+6=0|`, r`|2(x-1)=10|`, r`|\frac{x}{3}=3|`], 2, r`|2\times(6-1)=10| ✓`),
  ]),
  g2([
    fill(1, r`معين طول ضلعه |2x-3|. العبارة المعبّرة عن محيطه بأبسط صورة ........`, { t: "expr", label: "المحيط", ans: "8x-12", tex: "8x-12" }, r`|P=4(2x-3)=8x-12|.`),
    fill(2, r`|........\div(-4)=-3|`, n("العدد المناسب", 12), r`|(-3)\times(-4)=12|.`),
    fill(3, r`الترميز العلمي للعدد |12.5| مليون هو ........`, { t: "sci", label: "الترميز العلمي", ans: 12500000, tex: r`1.25\times10^{7}` }, r`|12\,500\,000=1.25\times10^{7}|.`),
    fill(4, r`|-1<\;........\;<0|`, { t: "between", label: "عدد مناسب", lo: -1, hi: 0, tex: "-0.5" }, r`مثل |-\frac12|.`),
  ]),
  ex1([
    expr("1) A", r`اختصر: |-6y+\dfrac{7}{4}x-2+\dfrac{1}{4}x+9y-3|`, 25, "2x+3y-5", "2x+3y-5", r`|(\frac74+\frac14)x+(9-6)y-5=2x+3y-5|.`),
    expr("1) B", r`انشر ثم اختصر: |4(x-3)-(5-2x)|`, 25, "6x-17", "6x-17", r`|4x-12-5+2x=6x-17|.`),
    num("2) المعادلة", r`حل المعادلة: |\dfrac{4y+2}{5}=-6|`, 30, "-8", "y=-8", r`|4y+2=-30|، ثم |4y=-32| و |y=-8|.`, "قيمة y"),
  ]),
  ex2({
    intro: r`|ABC| مثلث قائم في |B|، فيه |AB=3| و |BC=4|. (رؤوسه: |A(5,7)|، |B(5,4)|، |C(9,4)|)`,
    given: { A: [5, 7], B: [5, 4], C: [9, 4] },
    lines: [["A", "B"], ["B", "C"], ["C", "A"]],
    solved: [["C", "D"], ["D", "E"], ["E", "A"], ["A", "D"], ["C", "E"]],
    find: { D: [5, 1], E: [1, 4] },
    drawText: "ارسم المثلث على الشبكة (انقل رؤوسه).",
    symText: r`ارسم |D| نظيرة |A| بالنسبة إلى |B|، و |E| نظيرة |C| بالنسبة إلى |B|.`,
    quad: "ACDE",
    types: TYPES,
    type: 2,
    reasons: [
      ["B منتصف [AD] ومنتصف [CE]", true],
      ["القطران متساويان AD = CE", false],
      ["القطران متعامدان لأن المثلث قائم في B", true],
      ["متوازي أضلاع متعامد القطرين هو معين", true],
    ],
    whySym: r`|B| منتصف |[AD]| فتكون |D(5,1)|، ومنتصف |[CE]| فتكون |E(1,4)|.`,
    whyType: r`القطران متناصفان ومتعامدان فـ |ACDE| معين. وليس مربعاً لأن |AD=6| و |CE=8|.`,
  }),
  ex3([
    num("A", r`|\dfrac{36\div(-4)-(-1)}{[3-(-5)]\div(-2)}|`, 25, "2", "2", r`البسط |-9+1=-8|، المقام |8\div(-2)=-4|، الناتج |2|.`),
    num("B", r`|-\dfrac{3}{8}-\left(\dfrac{1}{4}-\dfrac{5}{4}\right)+\dfrac{1}{2}|`, 25, "9/8", r`\frac{9}{8}`, r`القوس |=-1|، فالناتج |-\frac38+1+\frac12=\frac98|.`),
    num("C", r`|-\dfrac{16}{25}\div\dfrac{8}{-15}|`, 25, "6/5", r`\frac{6}{5}`, r`|-\frac{16}{25}\times(-\frac{15}{8})=\frac{240}{200}=\frac65|.`),
  ]),
  prob1({ n: ["X", "Y", "Z", "W"], feet: ["H", "K"], cond: "supp", b: 25, s: 20, cos: 0.6, h1: 16, h2: 20, mirror: true, labels: [] }, { variant: "area" }),
  prob2(
    r`دائرة مركزها |O| ونصف قطرها |6|، و |[AC]| و |[BD]| قطران فيها، حيث |\widehat{AOB}=60^\circ|.`,
    { pts: { A: 120, B: 60, C: 300, D: 240 }, diam: [["A", "C"], ["B", "D"]], mark: ["A", "B", "60°"] },
    [
      [r`لماذا يكون الرباعي |ABCD| متوازي أضلاع؟`, [one("السبب", ["لأن AOB زاوية حادة", "لأن قطريه متناصفان", "لأن أضلاعه متساوية", "لأن قطريه متعامدان"], 1)], r`|O| منتصف |[AC]| و |[BD]|.`],
      [r`أثبت أن |ABCD| مستطيل.`, [many("اختر خطوات البرهان الصحيحة", [["ABCD متوازي أضلاع", true], ["AC = BD = 12", true], ["AB = BC", false], ["متوازي أضلاع متساوي القطرين مستطيل", true]])], r`|AC=BD=2\times6=12|، ومتوازي الأضلاع المتساوي القطرين مستطيل.`],
      [r`كيف نأخذ القطرين ليصبح |ABCD| معيناً؟`, [one("الشرط", ["متعامدين", "الزاوية بينهما 60°", "متطابقين"], 0)], r`القطران المتعامدان يجعلانه معيناً ومن ثم مربعاً.`],
      [r`احسب طول |[AB]| وقياس |\widehat{BOC}|.`, [n("طول AB", 6), n("∠BOC بالدرجات", 120)], r`المثلث |AOB| متساوي الساقين وزاوية رأسه |60^\circ| فهو متساوي الأضلاع: |AB=6|. و |\widehat{BOC}=180^\circ-60^\circ=120^\circ|.`],
    ],
  ),
];

export const models: Model[] = [
  { id: "p", letter: "P", theme: "Rose Gold Glow", themeAr: "توهّج الذهب الوردي", groups: P },
];

export const TOTAL = 600;
export const groupMarks = (g: Group) => g.branches.reduce((s, b) => s + b.m, 0);
