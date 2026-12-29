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

/* ═════════ النموذج Q ═════════ */
const Q: Group[] = [
  g1([
    mcq(1, r`الفرق |\dfrac{1}{5}-(-2)| يساوي:`, [r`|-\frac95|`, r`|\frac{11}{5}|`, r`|\frac35|`, r`|-\frac{11}{5}|`], 1, r`|\frac15+2=\frac15+\frac{10}{5}=\frac{11}{5}|.`),
    mcq(2, r`إذا كان |x\times y>0| و |x+y<0| فالنقطة |(x,y)| تقع في الربع:`, ["الأول", "الثاني", "الثالث", "الرابع"], 2, "الجداء موجب فالإشارتان متماثلتان، والمجموع سالب فكلاهما سالب: الربع الثالث."),
    mcq(3, "أقرب الأعداد الآتية إلى الصفر:", [r`|-0.7|`, r`|-0.07|`, r`|0.17|`, r`|-0.71|`], 1, r`البعد عن الصفر: |0.07| هو الأصغر.`),
    mcq(4, "قطراه محورا تناظر له وزواياه ليست قوائم:", ["المستطيل", "المعين", "متوازي الأضلاع العام", "شبه المنحرف"], 1, "قطرا المعين محورا تناظر له."),
    mcq(5, r`مستطيل |ABCD| فيه |AB=BC|، فهو:`, ["معين غير مربع", "مربع", "شبه منحرف", "متوازي أضلاع فقط"], 1, "مستطيل تساوى فيه ضلعان متجاوران هو مربع."),
    mcq(6, r`في متوازي الأضلاع |ABCD|، الزاويتان المتتاليتان |\widehat{A}| و |\widehat{B}|:`, ["متتامتان", "متساويتان دائماً", "متكاملتان", "متقابلتان بالرأس"], 2, r`مجموع كل زاويتين متتاليتين |180^\circ|.`),
    mcq(7, r`العدد |\dfrac{1}{2}| هو حل للمعادلة:`, [r`|2x=4|`, r`|x+\frac12=0|`, r`|4x-1=1|`, r`|6x=2|`], 2, r`|4\times\frac12-1=1| ✓`),
  ]),
  g2([
    fill(1, r`مستطيل طوله |x| وعرضه أقل من طوله بمقدار |5|. العبارة المعبّرة عن محيطه ........`, { t: "expr", label: "المحيط", ans: "4x-10", tex: "4x-10" }, r`|P=2\,(x+x-5)=4x-10|.`),
    fill(2, r`|9-\;........\;=15|`, n("العدد المناسب", -6), r`|9-(-6)=15|.`),
    fill(3, r`يبعد القمر عن الأرض نحو |384| ألف كيلومتر، وترميز العدد علمياً ........`, { t: "sci", label: "الترميز العلمي", ans: 384000, tex: r`3.84\times10^{5}` }, r`|384\,000=3.84\times10^{5}|.`),
    fill(4, r`|-\dfrac{3}{2}<\;........\;<-\dfrac{5}{4}|`, { t: "between", label: "عدد مناسب", lo: -1.5, hi: -1.25, tex: r`-\frac{11}{8}` }, r`|-\frac{12}{8}<-\frac{11}{8}<-\frac{10}{8}|.`),
  ]),
  ex1([
    expr("1) A", r`اختصر: |\dfrac{13}{5}x-7y+1+\dfrac{2}{5}x+3y-8|`, 25, "3x-4y-7", "3x-4y-7", r`|(\frac{13}{5}+\frac25)x+(-7+3)y-7=3x-4y-7|.`),
    expr("1) B", r`انشر ثم اختصر: |-2(5x-4)+3(2x+1)|`, 25, "-4x+11", "-4x+11", r`|-10x+8+6x+3=-4x+11|.`),
    num("2) المعادلة", r`حل المعادلة: |\dfrac{2(y-3)}{3}=4|`, 30, "9", "y=9", r`|2(y-3)=12|، ثم |y-3=6| و |y=9|.`, "قيمة y"),
  ]),
  ex2({
    intro: r`|ABC| مثلث قائم في |A| ومتساوي الساقين، و |M| منتصف |[BC]|. (رؤوسه: |A(3,2)|، |B(3,6)|، |C(7,2)|)`,
    given: { A: [3, 2], B: [3, 6], C: [7, 2] },
    lines: [["A", "B"], ["B", "C"], ["C", "A"]],
    solved: [["B", "D"], ["D", "C"], ["A", "D"]],
    find: { D: [7, 6] },
    drawText: "ارسم المثلث على الشبكة (انقل رؤوسه).",
    symText: r`ارسم |D| نظيرة |A| بالنسبة إلى |M(5,4)|.`,
    quad: "ABDC",
    types: TYPES,
    type: 3,
    reasons: [
      ["M منتصف كل من القطرين [BC] و [AD]", true],
      ["فيه زاوية قائمة في A", true],
      ["فيه ضلعان متتاليان متساويان AB = AC", true],
      ["ليس فيه أي محور تناظر", false],
    ],
    whySym: r`من |A(3,2)| إلى |M(5,4)|: يميناً |2| وأعلى |2|، ونكرر فنحصل على |D(7,6)|.`,
    whyType: r`متوازي أضلاع (القطران متناصفان)، وفيه زاوية قائمة (مستطيل)، وضلعان متتاليان متساويان (معين)، إذن هو مربع.`,
  }),
  ex3([
    num("A", r`|\dfrac{4\times(-6)+(-3)\times(-2)}{-20-(-11)}|`, 25, "2", "2", r`البسط |-24+6=-18|، المقام |-20+11=-9|، الناتج |2|.`),
    num("B", r`|\dfrac{11}{12}-\left(\dfrac{3}{4}-\dfrac{1}{3}\right)-\dfrac{5}{4}|`, 25, "-3/4", r`-\frac{3}{4}`, r`القوس |=\frac{5}{12}|، فالناتج |\frac{11}{12}-\frac{5}{12}-\frac{15}{12}=-\frac34|.`),
    num("C", r`|-\dfrac{4}{7}\div\left(-\dfrac{2}{21}\right)|`, 25, "6", "6", r`|\frac47\times\frac{21}{2}=6|.`),
  ]),
  prob1({ n: ["P", "Q", "R", "S"], feet: ["T", "U"], ext: "V", cond: "alt", b: 15, s: 12.5, cos: 0.6, h1: 10, h2: 12, mirror: true, labels: [] }, { variant: "both" }),
  prob2(
    r`دائرة مركزها |O|، و |[MP]| و |[NQ]| قطران متعامدان فيها.`,
    { pts: { M: 165, N: 75, P: 345, Q: 255 }, diam: [["M", "P"], ["N", "Q"]], mark: ["M", "N", "90°"] },
    [
      [r`لماذا يكون الرباعي |MNPQ| متوازي أضلاع؟`, [one("السبب", ["لأن قطريه متناصفان في O", "لأن فيه ضلعين متساويين", "لأنه داخل دائرة فقط"], 0)], r`|O| منتصف كل من القطرين.`],
      [r`أثبت أن |MNPQ| مربع.`, [many("اختر خطوات البرهان الصحيحة", [["MP = NQ (قطرا الدائرة)", true], ["MP ⊥ NQ", true], ["القطران متوازيان", false], ["متوازي أضلاع قطراه متساويان ومتعامدان مربع", true]])], r`تساوي القطرين يعطي مستطيلاً وتعامدهما يعطي معيناً، فهو مربع.`],
      [r`كيف نأخذ القطرين ليصبح |MNPQ| مستطيلاً غير مربع؟`, [one("الشرط", ["متعامدين", "غير متعامدين", "متساويين مع تعامدهما"], 1)], r`يبقى القطران متساويين ومتناصفين (مستطيل)، وعدم تعامدهما يمنع أن يكون مربعاً.`],
      [r`احسب قياس |\widehat{OMN}| و |\widehat{MNP}|.`, [n("∠OMN بالدرجات", 45), n("∠MNP بالدرجات", 90)], r`المثلث |MON| قائم ومتساوي الساقين فـ |\widehat{OMN}=45^\circ|، وزاوية المربع |\widehat{MNP}=90^\circ|.`],
    ],
  ),
];

export const models: Model[] = [
  { id: "q", letter: "Q", theme: "Berry Macaron", themeAr: "ماكرون التوت", groups: Q },
];

export const TOTAL = 600;
export const groupMarks = (g: Group) => g.branches.reduce((s, b) => s + b.m, 0);
