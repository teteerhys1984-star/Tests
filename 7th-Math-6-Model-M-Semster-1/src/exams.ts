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

/* ═════════ النموذج M ═════════ */
const M: Group[] = [
  g1([
    mcq(1, r`ناتج |-\dfrac{2}{3}-(-1)| يساوي:`, [r`|-\frac{5}{3}|`, r`|\frac{1}{3}|`, r`|-\frac{1}{3}|`, r`|\frac{5}{3}|`], 1, r`طرح عدد يعني جمع معاكسه: |-\frac23+1=-\frac23+\frac33=\frac13|.`),
    mcq(2, "النقطة التي تقع في الربع الرابع هي:", [r`|(-4,5)|`, r`|(-4,-5)|`, r`|(4,-5)|`, r`|(4,5)|`], 2, "في الربع الرابع الفاصلة موجبة والترتيب سالب."),
    mcq(3, "سُجّلت درجات الحرارة في أربع مدن صباحاً، فأبرد مدينة حرارتها:", [r`|-4^\circ|`, r`|-11^\circ|`, r`|-9^\circ|`, r`|0^\circ|`], 1, r`على مستقيم الأعداد |-11<-9<-4<0|، فالأصغر هو الأبرد.`),
    mcq(4, "الشكل الذي له محورا تناظر فقط هو:", ["المربع", "المستطيل", "الدائرة", "المثلث المتساوي الساقين"], 1, "للمستطيل محوران يمران بمنتصفي كل ضلعين متقابلين، وأقطاره ليست محاور تناظر."),
    mcq(5, r`متوازي أضلاع |ABCD| قطراه متعامدان، فهو:`, ["مستطيل", "معين", "شبه منحرف", "مثلث"], 1, "متوازي الأضلاع المتعامد القطرين معين."),
    mcq(6, r`زاويتان قياساهما |115^\circ| و |65^\circ|، نقول إنهما:`, ["متتامتان", "متكاملتان", "متقابلتان بالرأس", "متساويتان"], 1, r`|115^\circ+65^\circ=180^\circ|، فهما متكاملتان.`),
    mcq(7, r`العدد |-2| هو حل للمعادلة:`, [r`|x-2=0|`, r`|2x=4|`, r`|3x+8=2|`, r`|5-x=3|`], 2, r`بالتعويض: |3\times(-2)+8=-6+8=2| ✓`),
  ]),
  g2([
    fill(1, r`مثلث متساوي الساقين طول قاعدته |x|، وطول كل ساق يزيد على القاعدة بمقدار |4|. العبارة الجبرية المعبّرة عن محيطه هي ........`, { t: "expr", label: "المحيط", ans: "3x+8", tex: "3x+8" }, r`|P=x+(x+4)+(x+4)=3x+8|.`),
    fill(2, r`|-7+\;........\;=-3|`, n("العدد المناسب", 4), r`العدد المطلوب |=-3-(-7)=-3+7=4|.`),
    fill(3, r`الترميز العلمي للعدد |4| ملايين و |700| ألف هو ........`, { t: "sci", label: "الترميز العلمي", ans: 4700000, tex: r`4.7\times10^{6}` }, r`|4\,700\,000=4.7\times 10^{6}|.`),
    fill(4, r`|-5<\;........\;<-4|`, { t: "between", label: "عدد مناسب", lo: -5, hi: -4, tex: "-4.5" }, r`أي عدد بين |-5| و |-4| مقبول، مثل |-4.5| أو |-\frac{9}{2}|.`),
  ]),
  ex1([
    expr("1) A", r`اختصر: |\dfrac{5}{2}x+3y-7-\dfrac{1}{2}x-5y+2|`, 25, "2x-2y-5", "2x-2y-5", r`نجمع الحدود المتشابهة: |(\frac52-\frac12)x+(3-5)y+(-7+2)=2x-2y-5|.`),
    expr("1) B", r`انشر ثم اختصر: |2(4x-1)-5(x-3)|`, 25, "3x+13", "3x+13", r`|8x-2-5x+15=3x+13|، لاحظ أن |-5\times(-3)=+15|.`),
    num("2) المعادلة", r`حل المعادلة: |\dfrac{3y+6}{3}=7|`, 30, "5", "y=5", r`نضرب الطرفين في |3|: |3y+6=21|، ثم |3y=15|، ومنه |y=5|.`, "قيمة y"),
  ]),
  ex2({
    intro: r`|ABC| مثلث قائم في |A|، و |M| منتصف الوتر |[BC]|. (رؤوسه: |A(2,2)|، |B(2,5)|، |C(7,2)|)`,
    given: { A: [2, 2], B: [2, 5], C: [7, 2] },
    lines: [["A", "B"], ["B", "C"], ["C", "A"]],
    solved: [["B", "D"], ["D", "C"], ["A", "D"]],
    find: { D: [7, 5] },
    drawText: "ارسم المثلث على الشبكة (انقل رؤوسه).",
    symText: r`ارسم |D| نظيرة |A| بالنسبة إلى |M(4.5,\,3.5)|.`,
    quad: "ABDC",
    types: TYPES,
    type: 1,
    reasons: [
      ["M منتصف [BC] ومنتصف [AD]، فالقطران متناصفان", true],
      ["القطران متعامدان", false],
      ["الرباعي متوازي أضلاع فيه زاوية قائمة في A", true],
      ["فيه ضلعان متتاليان متساويان AB = AC", false],
    ],
    whySym: r`|M| منتصف |[AD]|: ننتقل من |A| إلى |M| بمقدار |2.5| يميناً و |1.5| للأعلى، ونكرر من |M| فنحصل على |D(7,5)|.`,
    whyType: r`|M| منتصف |[BC]| ومنتصف |[AD]| فالرباعي |ABDC| متوازي أضلاع، وفيه |\widehat{A}=90^\circ|، إذن هو مستطيل. وليس مربعاً لأن |AB=3| و |AC=5|.`,
  }),
  ex3([
    num("A", r`|\dfrac{[5-(-7)]-(-2+8)}{(2-6)\times(4-5)}|`, 25, "3/2", r`\frac{3}{2}`, r`البسط: |12-6=6|. المقام: |(-4)\times(-1)=4|. الناتج |\frac64=\frac32|.`),
    num("B", r`|\dfrac{5}{6}-\left(1+\dfrac{1}{3}\right)-\dfrac{1}{4}|`, 25, "-3/4", r`-\frac{3}{4}`, r`|\frac{10}{12}-\frac{16}{12}-\frac{3}{12}=-\frac{9}{12}=-\frac34|.`),
    num("C", r`|-\dfrac{5}{9}\div\left(-\dfrac{20}{27}\right)|`, 25, "3/4", r`\frac{3}{4}`, r`نضرب في المقلوب: |\frac59\times\frac{27}{20}=\frac{135}{180}=\frac34|.`),
  ]),
  prob1({ n: ["E", "F", "G", "H"], feet: ["I", "J"], cond: "supp", b: 10, s: 7.5, cos: 0.6, h1: 6, h2: 8, labels: [] }, { variant: "both" }),
  prob2(
    r`دائرة مركزها |O|، و |[EG]| و |[FH]| قطران فيها، حيث |\widehat{EOF}=50^\circ|.`,
    { pts: { E: 130, F: 80, G: 310, H: 260 }, diam: [["E", "G"], ["F", "H"]], mark: ["E", "F", "50°"] },
    [
      [r`لماذا يكون الرباعي |EFGH| متوازي أضلاع؟`, [one("السبب", ["لأن قطريه متعامدان", "لأن قطريه متناصفان في O", "لأن أضلاعه الأربعة متساوية", "لأن فيه ضلعين فقط متوازيين"], 1)], r`|O| مركز الدائرة فهو منتصف كل من القطرين، والرباعي المتناصف القطرين متوازي أضلاع.`],
      [r`أثبت أن |EFGH| مستطيل.`, [many("اختر خطوات البرهان الصحيحة", [["EFGH متوازي أضلاع", true], ["EG = FH لأنهما قطران في الدائرة نفسها", true], ["EG ⊥ FH", false], ["متوازي الأضلاع المتساوي القطرين مستطيل", true]])], r`|EFGH| متوازي أضلاع، وقطراه متساويان |EG=FH=2R|، فهو مستطيل.`],
      [r`كيف نأخذ القطرين |[EG]| و |[FH]| ليصبح الرباعي معيناً؟`, [one("الشرط", ["متعامدين", "متوازيين", "الزاوية بينهما 60°", "لا يمكن ذلك"], 0)], r`نأخذهما متعامدين، فيصبح المستطيل معيناً أيضاً، أي مربعاً.`],
      [r`احسب قياس |\widehat{FOG}| و |\widehat{OEF}|.`, [n("∠FOG بالدرجات", 130), n("∠OEF بالدرجات", 65)], r`|\widehat{FOG}=180^\circ-50^\circ=130^\circ| (متكاملتان على استقامة |EG|). والمثلث |OEF| متساوي الساقين |OE=OF| فـ |\widehat{OEF}=(180^\circ-50^\circ)\div2=65^\circ|.`],
    ],
  ),
];

export const models: Model[] = [
  { id: "m", letter: "M", theme: "Coral Ballet", themeAr: "المرجاني الراقص", groups: M },
];

export const TOTAL = 600;
export const groupMarks = (g: Group) => g.branches.reduce((s, b) => s + b.m, 0);
