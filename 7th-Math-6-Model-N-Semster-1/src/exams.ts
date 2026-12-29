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

/* ═════════ النموذج N ═════════ */
const N: Group[] = [
  g1([
    mcq(1, r`معاكس ناتج |\dfrac{1}{4}-\dfrac{3}{2}| هو:`, [r`|-\frac54|`, r`|\frac54|`, r`|\frac74|`, r`|-\frac12|`], 1, r`|\frac14-\frac64=-\frac54|، ومعاكسه |\frac54|.`),
    mcq(2, r`النقطة |N(a,b)| حيث |a<0| و |b>0| تقع في الربع:`, ["الأول", "الثاني", "الثالث", "الرابع"], 1, "فاصلة سالبة وترتيب موجب: الربع الثاني."),
    mcq(3, "غاصت أربع غواصات تحت سطح البحر، والأعمق بينها عند المنسوب:", [r`|-35\text{ m}|`, r`|-120\text{ m}|`, r`|-80\text{ m}|`, r`|-95\text{ m}|`], 1, r`الأعمق هو الأصغر: |-120|.`),
    mcq(4, "له مركز تناظر وليس له أي محور تناظر:", ["المعين", "متوازي الأضلاع (غير معين وغير مستطيل)", "المثلث المتساوي الأضلاع", "الدائرة"], 1, "متوازي الأضلاع العام ينطبق على نفسه بنصف دورة، ولا ينطبق بأي طيّ."),
    mcq(5, r`متوازي أضلاع قطراه متساويان في الطول، فهو:`, ["معين", "مستطيل", "شبه منحرف", "طائرة ورقية"], 1, "تساوي القطرين في متوازي الأضلاع يعني أنه مستطيل."),
    mcq(6, r`مستقيمان متقاطعان في |O|، والزاويتان |\widehat{AOB}| و |\widehat{COD}| أضلاع إحداهما امتداد لأضلاع الأخرى، وقياس كل منهما |72^\circ|. هما:`, ["متتامتان", "متقابلتان بالرأس", "متكاملتان", "متجاورتان"], 1, "هذا تعريف الزاويتين المتقابلتين بالرأس."),
    mcq(7, r`العدد |5| هو حل للمعادلة:`, [r`|2x+1=9|`, r`|\frac{x}{5}=5|`, r`|3x-7=8|`, r`|x+5=0|`], 2, r`|3\times5-7=15-7=8| ✓`),
  ]),
  g2([
    fill(1, r`متوازي أضلاع طول أحد أضلاعه |x|، وطول الضلع المجاور له يساوي ضعفي |x| ناقص |1|. العبارة المعبّرة عن محيطه ........`, { t: "expr", label: "المحيط", ans: "6x-2", tex: "6x-2" }, r`|P=2\,(x+2x-1)=6x-2|.`),
    fill(2, r`|........-(-5)=2|`, n("العدد المناسب", -3), r`|\square+5=2| ومنه |\square=2-5=-3|.`),
    fill(3, r`الترميز العلمي لعدد سكان مدينة يبلغ |93| ألفاً هو ........`, { t: "sci", label: "الترميز العلمي", ans: 93000, tex: r`9.3\times10^{4}` }, r`|93\,000=9.3\times10^{4}|.`),
    fill(4, r`|-\dfrac{1}{2}<\;........\;<-\dfrac{1}{4}|`, { t: "between", label: "عدد مناسب", lo: -0.5, hi: -0.25, tex: r`-\frac{3}{8}` }, r`نكتب |-\frac48| و |-\frac28| فنجد |-\frac38| بينهما.`),
  ]),
  ex1([
    expr("1) A", r`اختصر: |0.5x+4y-9+1.5x-y+3|`, 25, "2x+3y-6", "2x+3y-6", r`|(0.5+1.5)x+(4-1)y+(-9+3)=2x+3y-6|.`),
    expr("1) B", r`انشر ثم اختصر: |-(3x-7)+4(2x-1)|`, 25, "5x+3", "5x+3", r`إشارة السالب أمام القوس تغيّر إشارات حدوده: |-3x+7+8x-4=5x+3|.`),
    num("2) المعادلة", r`حل المعادلة: |\dfrac{5-y}{4}=-2|`, 30, "13", "y=13", r`|5-y=-8|، ثم |-y=-13| ومنه |y=13|.`, "قيمة y"),
  ]),
  ex2({
    intro: r`|ABC| مثلث متساوي الساقين |AB=AC|، و |M| منتصف القاعدة |[BC]|. (رؤوسه: |A(5,8)|، |B(2,4)|، |C(8,4)|)`,
    given: { A: [5, 8], B: [2, 4], C: [8, 4] },
    lines: [["A", "B"], ["B", "C"], ["C", "A"]],
    solved: [["B", "D"], ["D", "C"], ["A", "D"]],
    find: { D: [5, 0] },
    drawText: "ارسم المثلث على الشبكة (انقل رؤوسه).",
    symText: r`ارسم |D| نظيرة |A| بالنسبة إلى |M(5,4)|.`,
    quad: "ABDC",
    types: TYPES,
    type: 2,
    reasons: [
      ["فيه زاوية قائمة في A", false],
      ["M منتصف [BC] ومنتصف [AD]، فالقطران متناصفان", true],
      ["AB = AC: ضلعان متتاليان متساويان في متوازي أضلاع", true],
      ["القطران متساويان BC = AD", false],
    ],
    whySym: r`من |A(5,8)| إلى |M(5,4)| ننزل |4| وحدات، فننزل |4| أخرى: |D(5,0)|.`,
    whyType: r`القطران متناصفان في |M| فهو متوازي أضلاع، و |AB=AC| فهو معين. وليس مربعاً لأن |BC=6| بينما |AD=8|.`,
  }),
  ex3([
    num("A", r`|\dfrac{(-8)\times3-(-4)}{(-2)\times(-5)}|`, 25, "-2", "-2", r`البسط |-24+4=-20|، المقام |10|، الناتج |-2|.`),
    num("B", r`|\dfrac{7}{10}+\left(\dfrac{1}{5}-2\right)-\dfrac{1}{2}|`, 25, "-8/5", r`-\frac{8}{5}`, r`|\frac{7}{10}-\frac{18}{10}-\frac{5}{10}=-\frac{16}{10}=-\frac85|.`),
    num("C", r`|\dfrac{7}{12}\div\left(-\dfrac{21}{8}\right)|`, 25, "-2/9", r`-\frac{2}{9}`, r`|\frac{7}{12}\times(-\frac{8}{21})=-\frac{56}{252}=-\frac29|.`),
  ]),
  prob1({ n: ["K", "L", "M", "N"], feet: ["P", "Q"], ext: "T", cond: "alt", b: 15, s: 10, cos: 0.6, h1: 8, h2: 12, labels: [] }, { variant: "per" }),
  prob2(
    r`دائرتان لهما المركز نفسه |O|. |[KM]| قطر في الدائرة الكبرى، و |[LN]| قطر في الصغرى، و |[KM]\perp[LN]|، و |\widehat{OKL}=35^\circ|.`,
    { pts: { K: 180, L: 90, M: 0, N: 270 }, diam: [["K", "M"], ["L", "N"]], mark: ["K", "L", "90°"], vmark: ["K", "L", "35°"], concentric: 0.7 },
    [
      [r`لماذا يكون الرباعي |KLMN| متوازي أضلاع؟`, [one("السبب", ["لأن قطريه متساويان", "لأن O منتصف كل من قطريه", "لأن الدائرتين متساويتان", "لأن فيه زاوية قائمة"], 1)], r`|O| منتصف |[KM]| ومنتصف |[LN]| لأنه مركز الدائرتين.`],
      [r`أثبت أن |KLMN| معين.`, [many("اختر خطوات البرهان الصحيحة", [["KLMN متوازي أضلاع", true], ["KM = LN", false], ["القطران متعامدان (معطى)", true], ["متوازي الأضلاع المتعامد القطرين معين", true]])], r`متوازي أضلاع قطراه متعامدان فهو معين.`],
      [r`كيف نأخذ نصفي قطري الدائرتين ليصبح |KLMN| مربعاً؟`, [one("الشرط", ["متساويين (تنطبق الدائرتان)", "الكبير ضعف الصغير", "لا يمكن ذلك أبداً"], 0)], r`المعين المتساوي القطرين مربع، فيجب أن يكون |KM=LN| أي نصفا القطرين متساويان.`],
      [r`احسب قياس |\widehat{OLK}| و |\widehat{KLM}|.`, [n("∠OLK بالدرجات", 55), n("∠KLM بالدرجات", 110)], r`المثلث |KOL| قائم في |O|، فـ |\widehat{OLK}=90^\circ-35^\circ=55^\circ|. والقطر في المعين ينصف الزاوية: |\widehat{KLM}=2\times55^\circ=110^\circ|.`],
    ],
  ),
];

export const models: Model[] = [
  { id: "n", letter: "N", theme: "Lavender Dream", themeAr: "حلم اللافندر", groups: N },
];

export const TOTAL = 600;
export const groupMarks = (g: Group) => g.branches.reduce((s, b) => s + b.m, 0);
