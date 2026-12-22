import { useState } from "react";
import { Fig, type Item } from "@/components/Scene";
import { Tx, MB, r, amWrap } from "@/components/Math";
import { Btn, Callout, FigCard, H, P, Quiz, Stepper, Pill, type Step } from "@/components/ui";
import { TriangleLab } from "@/components/labs";
import { Grid, Panel } from "@/content/shared";
import type { Section } from "@/content/types";
import { ACUTE, COL, OBTUSE, RIGHT, type Tri, altKit, triItems } from "@/lib/kits";
import { type P as Pt, add, sub, orthocenter, foot } from "@/lib/geo";

const frame = (x0: number, y0: number, x1: number, y1: number): Item => ({
  t: "poly",
  pts: [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
});

/* ---------------------------------------------------------------- */
function DefTab() {
  const T = ACUTE;
  const def: Item[] = [...triItems(T), ...altKit(T, { from: [0], point: false, feet: ["P"] }), { t: "txt", p: [2.6, 5.2], s: "(d)", math: true, c: COL.alt, dx: 22, dy: -16, size: 19 }];
  const both: Item[] = [
    ...triItems(T),
    { t: "line", a: [4, 0], b: [4, 1], c: COL.axis, w: 2.6 },
    { t: "right", at: [4, 0], d1: [8, 0], d2: [4, 1], c: COL.axis },
    { t: "tick", a: [0, 0], b: [4, 0], n: 2, c: COL.axis },
    { t: "tick", a: [4, 0], b: [8, 0], n: 2, c: COL.axis },
    { t: "pt", p: [4, 0], l: "M", c: COL.axis, pos: "s" },
    ...altKit(T, { from: [0], point: false, feet: ["H"] }),
  ];
  return (
    <div className="space-y-5">
      <P>
        تخيّل أنك تعلّق خيط شاقول من قمّة المثلث (الرأس $A$) وتتركه يسقط نحو الأرض (الضلع $(BC)$). الخيط يسقط **عمودياً** فيلامس الضلع في نقطة تسمّى
        **مسقط** الرأس. المستقيم الذي رسمه الخيط هو **الارتفاع**.
      </P>
      <div className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
        <Callout kind="def" title="ارتفاع المثلث">
          <P>
            ارتفاع المثلث هو **المستقيم المارّ بأحد رؤوسه والعمودي على الضلع المقابل** لهذا الرأس.
          </P>
          <p className="text-sm leading-8 text-muted">
            <Tx>
              في الشكل المجاور نقول إنّ النقطة $P$ هي موقع الارتفاع $(d)$ المرسوم من $A$، وهي **مسقط** $A$ على $(BC)$. ونسمّي أحياناً القطعة $[AP]$ «الارتفاع المرسوم من $A$».
            </Tx>
          </p>
        </Callout>
        <FigCard items={def} w={380} maxH={300} alt="مثلث ABC وارتفاعه d المرسوم من A والعمودي على BC في النقطة P" caption="الارتفاع من A: يبدأ من الرأس وينتهي بزاوية قائمة على الضلع المقابل." />
      </div>

      <Callout kind="warn" title="الارتفاع ليس المحور!">
        <P>
          كلاهما **عمودي** على $[BC]$، والفرق في **مكان المرور**: المحور يمرّ بـ **منتصف** الضلع (ولا يهمّه الرأس)، أما الارتفاع فيمرّ بـ **الرأس** $A$ (ولا يهمّه المنتصف). لذلك
          ترى في الشكل أدناه مستقيمين متوازيين مختلفين، لأنّهما عموديان على $[BC]$ معاً.
        </P>
        <div className="mt-2 grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <FigCard items={both} w={360} maxH={280} alt="المحور والارتفاع عموديان على BC وهما متوازيان" />
          <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
            <li>
              <span className="font-bold text-axis">المحور</span>: عمودي + يمرّ بالمنتصف $M$.
            </li>
            <li>
              <span className="font-bold text-alt">الارتفاع</span>: عمودي + يمرّ بالرأس $A$.
            </li>
            <li>
              <Tx>{r`ويكونان المستقيم نفسه فقط إذا كان $AB = AC$.`}</Tx>
            </li>
          </ul>
        </div>
      </Callout>

      <Callout kind="enrich" title="إثراء: الارتفاع هو «القياس الحقيقي للطول»">
        <P>
          {r`الارتفاع هو الذي نستعمله في قانون المساحة. ولأنّ للمثلث ثلاثة ارتفاعات (واحد لكل ضلع)، فيمكن حساب المساحة $\mathcal{S}$ بثلاث طرق، وكلها تعطي الناتج نفسه:`}
        </P>
        <MB>{r`\mathcal{S}=\frac{a\times h_a}{2}=\frac{b\times h_b}{2}=\frac{c\times h_c}{2}`}</MB>
        <P>
          {r`حيث $h_a$ هو الارتفاع على الضلع $a = BC$. هذه المساواة ستنفعنا لحساب ارتفاع مجهول عندما نعرف المساحة (انظر المسألتين $2$ و$10$). وستراها «حيّة» في مختبر التبويب التالي.`}
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function WhereTab() {
  const mk = (T: Tri): Item[] => [...triItems(T), ...altKit(T, {})];
  return (
    <div className="space-y-5">
      <Callout kind="prop" title="خاصّة وتعريف">
        <P>
          **الارتفاعات الثلاثة في المثلث تلتقي في نقطة واحدة $H$**، تسمّى **مركز تعامد المثلث** (أو ملتقى الارتفاعات).
        </P>
      </Callout>
      <P>
        لكن موضع $H$ يتغيّر بحسب نوع المثلث. في المثلث المنفرج يسقط الارتفاع **خارج** الضلع، فنُمدّد الضلع (بخط متقطّع) لنصل إلى قدم الارتفاع:
      </P>
      <Grid cols={3}>
        <Panel title="مثلث حاد الزوايا" kind="alt">
          <Fig items={mk(ACUTE)} w={320} maxH={290} pad={30} alt="مثلث حاد الزوايا ومركز التعامد داخله" />
          <p className="px-3 pb-3 text-center text-sm text-ink-2">
            <Tx>$H$</Tx> **داخل** المثلث
          </p>
        </Panel>
        <Panel title="منفرج الزاوية في A" kind="alt">
          <Fig items={mk(OBTUSE)} w={320} maxH={290} pad={30} alt="مثلث منفرج الزاوية ومركز التعامد خارجه" />
          <p className="px-3 pb-3 text-center text-sm text-ink-2">
            <Tx>$H$</Tx> **خارج** المثلث
          </p>
        </Panel>
        <Panel title="قائم الزاوية في A" kind="alt">
          <Fig items={mk(RIGHT)} w={320} maxH={290} pad={30} alt="مثلث قائم الزاوية ومركز التعامد عند رأس الزاوية القائمة" />
          <p className="px-3 pb-3 text-center text-sm text-ink-2">
            <Tx>$H = A$</Tx> رأس القائمة
          </p>
        </Panel>
      </Grid>
      <Callout kind="note" title="لماذا $H = A$ في المثلث القائم؟">
        <P>
          {r`إذا كان $\widehat{A} = 90\deg$ فالضلعان $[AB]$ و$[AC]$ متعامدان. الضلع $[AB]$ يمرّ بالرأس $B$ وهو عمودي على $(AC)$، فهو **الارتفاع من $B$**. وكذلك $[AC]$ هو **الارتفاع من $C$**. وهذان الارتفاعان يتقاطعان في $A$، فمركز التعامد هو $A$.`}
        </P>
      </Callout>
      <H kind="alt" sub="ارتفاعات ومساحات وموقع H">مختبر الارتفاعات</H>
      <TriangleLab mode="alt" presets={["acute", "right", "obtuse", "isos", "equi"]} />
      <Callout kind="tip">
        <P>
          راقب القيم $h_a$ و$h_b$ و$h_c$ وهي تتغيّر أثناء السحب، بينما تبقى المساحة المحسوبة بالطرق الثلاث **ثابتة ومتساوية** (إن لم تحرّك الرؤوس). وجرّب «منفرج في A» لترى $H$ تخرج من المثلث.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function BuildTab() {
  const T = ACUTE;
  const Pp: Pt = [2.6 - Math.sqrt(6.2 * 6.2 - 5.2 * 5.2), 0];
  const Qq: Pt = [2.6 + Math.sqrt(6.2 * 6.2 - 5.2 * 5.2), 0];
  const Rr: Pt = [2.6, -Math.sqrt(25 - Math.pow(Qq[0] - 2.6, 2))];
  const base: Item[] = [frame(-1.8, -4.6, 8.8, 6.2), ...triItems(T), { t: "line", a: [0, 0], b: [8, 0], c: COL.muted, w: 1.4 }];
  const deg = (p: Pt, c: Pt) => (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;
  const aP = deg(Rr, Pp);
  const aQ = deg(Rr, Qq);
  const steps: Step[] = [
    {
      title: "الهدف",
      text: r`نريد رسم **الارتفاع من $A$**، أي المستقيم المارّ بـ $A$ والعمودي على $(BC)$. سنمدّ المستقيم $(BC)$ (خطّ رمادي) لنملك مجالاً أوسع للأقواس.`,
      items: [],
    },
    {
      title: "قوس مركزه $A$",
      text: r`نضع رأس الفرجار في $A$ ونفتحه فتحة **كافية** ليقطع المستقيم $(BC)$ في نقطتين $P$ و$Q$. نرسم القوس الذي يقطع $(BC)$.`,
      items: [
        { t: "carc", c: T[0], r: 6.2, a0: -132, a1: -48, stroke: COL.muted, w: 1.8 },
        { t: "pt", p: Pp, l: "P", c: COL.alt, pos: "nw", size: 16 },
        { t: "pt", p: Qq, l: "Q", c: COL.alt, pos: "ne", size: 16 },
      ],
    },
    {
      title: "قوسان متقاطعان",
      text: r`من $P$ ثم من $Q$ نرسم قوسين بفتحة واحدة أكبر من $\frac{PQ}{2}$ فيتقاطعان تحت المستقيم في نقطة $R$.`,
      items: [
        { t: "carc", c: Pp, r: 5, a0: aP - 18, a1: aP + 18, stroke: COL.muted, w: 1.8 },
        { t: "carc", c: Qq, r: 5, a0: aQ - 18, a1: aQ + 18, stroke: COL.muted, w: 1.8 },
        { t: "pt", p: Rr, l: "R", c: COL.alt, pos: "s", size: 16 },
      ],
    },
    {
      title: "نرسم $(AR)$",
      text: r`بالمسطرة نصل $A$ بـ $R$. المستقيم $(AR)$ هو **الارتفاع** من $A$. نسمّي نقطة تقاطعه مع $(BC)$ بالنقطة $H$ — مسقط $A$.`,
      items: [
        { t: "line", a: T[0], b: Rr, c: COL.alt, w: 3 },
        { t: "pt", p: [2.6, 0], l: "H", c: COL.alt, pos: "ne", size: 16 },
        { t: "right", at: [2.6, 0], d1: T[0], d2: [8, 0], c: COL.alt },
      ],
    },
    {
      title: "لماذا هو عمودي؟",
      text: r`لأنّ $AP = AQ$ و$RP = RQ$، فالنقطتان $A$ و$R$ كلتاهما على **محور** القطعة $[PQ]$. إذن $(AR)$ هو محور $[PQ]$، وبالتالي $(AR) \perp (PQ)$، أي $(AR) \perp (BC)$. ✔ (ها قد عاد المحور ليخدم الارتفاع!)`,
      items: [],
      hl: [
        { t: "seg", a: T[0], b: Pp, c: COL.alt, dash: "5 4", w: 1.7 },
        { t: "seg", a: T[0], b: Qq, c: COL.alt, dash: "5 4", w: 1.7 },
        { t: "seg", a: Rr, b: Pp, c: COL.alt, dash: "5 4", w: 1.7 },
        { t: "seg", a: Rr, b: Qq, c: COL.alt, dash: "5 4", w: 1.7 },
        { t: "tick", a: T[0], b: Pp, n: 1, c: COL.alt },
        { t: "tick", a: T[0], b: Qq, n: 1, c: COL.alt },
        { t: "tick", a: Rr, b: Pp, n: 2, c: COL.alt },
        { t: "tick", a: Rr, b: Qq, n: 2, c: COL.alt },
      ],
    },
  ];
  return (
    <div className="space-y-5">
      <Stepper steps={steps} base={base} kind="alt" alt="خطوات رسم الارتفاع بالفرجار" />
      <Callout kind="tip" title="الطريقة الأسرع: الكوس (المثلث القائم)">
        <P>
          نضع أحد ضلعَي القائمة في الكوس على الضلع $[BC]$، ونمرّر الضلع الثاني الحرّ من الكوس بالرأس $A$ بتحريك الكوس **على طول** $[BC]$، ثم نرسم المستقيم. هذه أسرع طريقة
          في الدفتر.
        </P>
      </Callout>
      <Callout kind="warn" title="المثلث المنفرج: مدّ الضلع أولاً">
        <P>
          إذا كانت إحدى زوايا المثلث منفرجة، فإنّ قدم الارتفاع من الرأسين الآخرين يقع على **امتداد** الضلع المقابل. نمدّ نصف المستقيم (مثلاً $[CA)$ لرسم الارتفاع من $B$) ثم نرسم العمود
          على هذا الامتداد.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function ProofTab() {
  const [A, B, C] = ACUTE;
  const M: Pt = sub(add(A, B), C);
  const Pp: Pt = sub(add(A, C), B);
  const N: Pt = sub(add(B, C), A);
  const H = orthocenter(A, B, C);
  const base: Item[] = [frame(-7, -6.6, 12.2, 6.6), ...triItems(ACUTE)];
  const big: Item[] = [
    { t: "line", a: A, b: add(A, [1, 0]), c: COL.tri, dash: "7 5", w: 1.8, op: 0.8 },
    { t: "line", a: B, b: add(B, sub(C, A)), c: COL.tri, dash: "7 5", w: 1.8, op: 0.8 },
    { t: "line", a: C, b: add(C, sub(B, A)), c: COL.tri, dash: "7 5", w: 1.8, op: 0.8 },
    { t: "poly", pts: [M, N, Pp], fill: "rgba(107,92,201,0.05)", stroke: COL.tri, w: 1.6, dash: "7 5" },
    { t: "pt", p: M, l: "M", c: COL.tri, pos: "nw" },
    { t: "pt", p: N, l: "N", c: COL.tri, pos: "s" },
    { t: "pt", p: Pp, l: "P", c: COL.tri, pos: "ne" },
  ];
  const steps: Step[] = [
    {
      title: "نبدأ بالمثلث $ABC$",
      text: r`نريد أن نثبت أنّ **ارتفاعاته الثلاثة تتلاقى**. الفكرة الذكيّة: سنبني مثلثاً أكبر نستفيد فيه من خاصّة **المحاور** التي تعلّمناها.`,
      items: [],
    },
    {
      title: "ثلاثة مستقيمات موازية",
      text: r`من كل رأس نرسم مستقيماً **يوازي الضلع المقابل**. تتقاطع المستقيمات الثلاثة مثنى مثنى في $M$ و$N$ و$P$، فيتشكّل المثلث الكبير $MNP$.`,
      items: big,
    },
    {
      title: "$A$ منتصف $[MP]$",
      text: r`الرباعي $MACB$ متوازي أضلاع (كل ضلعين متقابلين متوازيان) فـ $MA = BC$. والرباعي $ABCP$ متوازي أضلاع فـ $AP = BC$. إذن $MA = AP$، أي **$A$ منتصف $[MP]$**.`,
      items: [
        { t: "tick", a: M, b: A, n: 1, c: COL.tri },
        { t: "tick", a: A, b: Pp, n: 1, c: COL.tri },
        { t: "tick", a: B, b: C, n: 1, c: COL.tri },
      ],
    },
    {
      title: "وكذلك $B$ و$C$",
      text: r`بالطريقة نفسها: $B$ منتصف $[MN]$ (لأنّ $MB = AC = BN$)، و$C$ منتصف $[NP]$ (لأنّ $NC = AB = CP$). رؤوس المثلث $ABC$ هي **منتصفات** أضلاع $MNP$.`,
      items: [
        { t: "tick", a: M, b: B, n: 2, c: COL.tri },
        { t: "tick", a: B, b: N, n: 2, c: COL.tri },
        { t: "tick", a: A, b: C, n: 2, c: COL.tri },
        { t: "tick", a: N, b: C, n: 3, c: COL.tri },
        { t: "tick", a: C, b: Pp, n: 3, c: COL.tri },
        { t: "tick", a: A, b: B, n: 3, c: COL.tri },
      ],
    },
    {
      title: "الارتفاع من $A$ هو محور $[MP]$",
      text: r`الارتفاع من $A$ عمودي على $(BC)$، و$(BC) \parallel (MP)$، فهو عمودي على $(MP)$. وهو يمرّ بـ $A$ منتصف $[MP]$. إذن هو **محور** الضلع $[MP]$ في المثلث $MNP$!`,
      items: altKit(ACUTE, { from: [0], point: false, marks: false }),
      hl: [{ t: "right", at: A, d1: Pp, d2: foot(A, B, C), c: COL.alt, s: 12 }],
    },
    {
      title: "وكذلك الارتفاعان الآخران",
      text: r`بالمنطق نفسه: الارتفاع من $B$ هو محور $[MN]$، والارتفاع من $C$ هو محور $[NP]$. **ارتفاعات $ABC$ الثلاثة هي محاور أضلاع $MNP$ الثلاثة.**`,
      items: altKit(ACUTE, { from: [1, 2], point: false, marks: false }),
    },
    {
      title: "فهي تتلاقى!",
      text: r`محاور أضلاع أيّ مثلث تتلاقى في نقطة واحدة (مركز دائرته المحيطة). إذن محاور $MNP$ — أي ارتفاعات $ABC$ — تتلاقى في نقطة واحدة $H$. ∎`,
      items: [
        { t: "circ", c: H, r: Math.hypot(M[0] - H[0], M[1] - H[1]), stroke: COL.axis, dash: "7 5", w: 1.7 },
        { t: "pt", p: H, l: "H", c: COL.alt, r: 5.5, pos: "ne" },
      ],
    },
  ];
  return (
    <div className="space-y-5">
      <P>
        الأمر يبدو سحرياً: ثلاثة خطوط مرسومة من ثلاثة أماكن مختلفة تلتقي في نقطة! والبرهان في الكتاب يستخدم حيلة رائعة. تابعها هنا خطوة خطوة:
      </P>
      <Stepper steps={steps} base={base} kind="alt" w={560} maxH={400} alt="برهان تلاقي ارتفاعات مثلث بإنشاء مثلث أكبر" />
      <Callout kind="enrich" title="ماذا تعلّمنا؟">
        <P>
          برهان تلاقي الارتفاعات **اعتمد على** برهان تلاقي المحاور: الارتفاعات هي محاور لمثلث آخر! هكذا تُبنى الهندسة: كل نتيجة تخدم التي بعدها.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function OrthoSystem() {
  const [A, B, C] = ACUTE;
  const H = orthocenter(A, B, C);
  const pts: Record<string, Pt> = { A, B, C, H };
  const opts: { id: string; names: string[]; center: string }[] = [
    { id: "ABC", names: ["A", "B", "C"], center: "H" },
    { id: "AHB", names: ["A", "H", "B"], center: "C" },
    { id: "AHC", names: ["A", "H", "C"], center: "B" },
    { id: "BHC", names: ["B", "H", "C"], center: "A" },
  ];
  const [sel, setSel] = useState(2);
  const o = opts[sel];
  const T = o.names.map((n) => pts[n]) as Tri;
  const items: Item[] = [
    { t: "poly", pts: [A, B, C], stroke: "#b7c0cc", w: 1.6, dash: "5 5" },
    { t: "poly", pts: T, fill: "rgba(51,91,123,0.08)", stroke: COL.tri, w: 3 },
    ...altKit(T, { point: false, marks: true }),
    { t: "pt", p: pts[o.center], c: COL.alt, r: 10, hollow: true },
    ...Object.entries(pts).map(([n, p]): Item => ({ t: "pt", p, l: n, c: n === o.center ? COL.alt : COL.ink, r: n === o.center ? 5.5 : 4 })),
  ];
  return (
    <div className="rounded-3xl border border-line bg-white p-4 shadow-soft">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink-2">اختر مثلثاً:</span>
        {opts.map((x, i) => (
          <Pill key={x.id} on={sel === i} kind="alt" onClick={() => setSel(i)}>
            <Tx>{`$${x.id}$`}</Tx>
          </Pill>
        ))}
      </div>
      <div className="grid items-center gap-4 md:grid-cols-[1.2fr_1fr]">
        <Fig items={items} w={440} maxH={340} alt="نظام النقاط الأربع A و B و C و H حيث كل نقطة مركز تعامد المثلث المكوَّن من الثلاث الأخرى" />
        <div className="rounded-2xl bg-alt-soft/60 p-4 text-center leading-10">
          <div className="text-ink-2">
            مركز تعامد المثلث <Tx>{`$${o.id}$`}</Tx> هو
          </div>
          <div className="my-1 text-4xl font-extrabold text-alt-dark">
            <Tx>{`$${o.center}$`}</Tx>
          </div>
          <div className="text-sm text-muted">راقب الارتفاعات الثلاثة (المرجانية) كيف تلتقي عند النقطة المحاطة بدائرة.</div>
        </div>
      </div>
    </div>
  );
}

function FindTab() {
  const A = OBTUSE[0];
  const exA: Item[] = [...triItems(OBTUSE), ...altKit(OBTUSE, { from: [0, 1], point: true, hpos: "ne" })];
  const [Aa, Bb, Cc] = ACUTE;
  const Hh = orthocenter(Aa, Bb, Cc);
  const exB: Item[] = [
    ...triItems(ACUTE),
    ...altKit(ACUTE, { from: [0, 2], point: true, feet: ["L", "", "K"], hpos: "ne" }),
    { t: "poly", pts: [Aa, Hh, Cc], stroke: COL.axis, w: 2.2, dash: "6 4", fill: "rgba(107,92,201,0.06)" },
  ];
  void A;
  return (
    <div className="space-y-5">
      <Callout kind="def" title="اكتساب معارف: كيف نحدّد مركز التعامد؟">
        <P>
          لتحديد نقطة تلاقي ارتفاعات مثلث **يكفي رسم ارتفاعين** له؛ فتكون نقطة تقاطعهما هي $H$. (الثالث سيمرّ بها حتماً.)
        </P>
      </Callout>

      <Callout kind="ex" title="مثال ١: مثلث منفرج الزاوية">
        <P>
          {r`ارسم مثلثاً $ABC$ زاويته $\widehat{A}$ منفرجة، وارسم نقطة تلاقي ارتفاعاته $H$.`}
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <div>
            <P>
              **الحل:** نرسم الارتفاع من $A$ (عمودي على $(BC)$)، ونرسم الارتفاع من $B$: ولأنّ قدمه يقع خارج الضلع نمدّ نصف المستقيم $[CA)$ ونرسم العمود عليه من $B$. يتقاطع الارتفاعان في $H$.
            </P>
            <p className="text-sm text-muted">لاحظ أنّ $H$ تقع **خارج** المثلث $ABC$ (فوق $A$).</p>
          </div>
          <FigCard items={exA} w={340} maxH={330} alt="ارتفاعا مثلث منفرج الزاوية يلتقيان خارجه عند H" />
        </div>
      </Callout>

      <Callout kind="ex" title="مثال ٢: مثلث جديد من نقطة التلاقي">
        <P>
          $[AL]$ و$[CK]$ ارتفاعان في المثلث $ABC$، و$H$ نقطة تلاقي ارتفاعاته. أين تقع نقطة تلاقي ارتفاعات المثلث $AHC$؟ اشرح.
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <div>
            <P>
              {r`**الحل:** نبحث عن ارتفاعين في $AHC$.`}
            </P>
            <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
              <li>
                <Tx>{r`$(CH)$ و$(AB)$ متعامدان، إذن $[AB]$ هو الارتفاع المرسوم من $A$.`}</Tx>
              </li>
              <li>
                <Tx>{r`$(AH)$ و$(CB)$ متعامدان، إذن $[CB]$ هو الارتفاع المرسوم من $C$.`}</Tx>
              </li>
              <li>
                <Tx>{r`يتقاطع هذان الارتفاعان في $B$، فنقطة تلاقي ارتفاعات $AHC$ هي **$B$**.`}</Tx>
              </li>
            </ul>
          </div>
          <FigCard items={exB} w={340} maxH={330} alt="المثلث AHC داخل المثلث ABC ومركز تعامده هو B" />
        </div>
      </Callout>

      <H kind="alt" sub="اكتشاف مدهش من المثال ٢">إثراء: أربع نقاط… كلٌّ منها مركز تعامد الثلاث الأخرى</H>
      <OrthoSystem />
      <P>
        في الشكل أربع نقاط $A$ و$B$ و$C$ و$H$: كل واحدة منها هي مركز تعامد المثلث المكوَّن من النقاط الثلاث الأخرى. تسمّى هذه المجموعة **«نظاماً متعامداً»**. وهي مفتاح لحل مسائل كثيرة (ستراها في المسألة $5$).
      </P>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function ExTab() {
  const B: Pt = [0, 0];
  const C: Pt = [4, 0];
  const A: Pt = [-2.5, 5 * Math.sin((120 * Math.PI) / 180)];
  const T: Tri = [A, B, C];
  const items: Item[] = [
    ...triItems(T, ["A", "B", "C"], { poss: [135, 235, 315] }),
    ...altKit(T, { hpos: "ne" }),
    { t: "arc", at: B, from: C, to: A, r: 22, c: COL.ink, l: "120°" },
    { t: "slab", a: B, b: A, s: "5 cm", side: -1 },
    { t: "slab", a: B, b: C, s: "4 cm", side: -1, off: 14 },
  ];
  return (
    <div className="space-y-6">
      <Callout kind="ex" title="تحقّق من فهمك (من الكتاب): حالة 120°">
        <P>
          {r`ارسم مثلثاً $ABC$ بحيث $\widehat{B} = 120\deg$ و$BA = 5\cm$ و$BC = 4\cm$، ثم عيّن نقطة تلاقي ارتفاعاته.`}
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <ol className="list-decimal space-y-2 ps-6 leading-9 text-ink-2">
            <li>نرسم $[BC]$ بطول $4\cm$، ثم بالمنقلة زاوية $120\deg$ عند $B$ ونقيس عليها $BA = 5\cm$.</li>
            <li>{r`الزاوية $\widehat{B}$ منفرجة، فنتوقّع أنّ $H$ **خارج** المثلث.`}</li>
            <li>
              نرسم الارتفاع من $A$ على امتداد $(BC)$ (نمدّد $[CB)$ خلف $B$) ثم الارتفاع من $C$ على امتداد $(AB)$.
            </li>
            <li>تقاطعهما هو $H$، وتقع فوق $B$ كما في الشكل.</li>
          </ol>
          <FigCard items={items} w={360} maxH={360} alt="مثلث منفرج عند B فيه ارتفاعان على امتدادي ضلعين يلتقيان خارج المثلث" />
        </div>
      </Callout>

      <Quiz
        kind="alt"
        items={[
          {
            q: r`في المثلث القائم في $A$، نقطة تلاقي الارتفاعات هي:`,
            opts: ["منتصف الوتر", "الرأس $A$", "الرأس $B$", "خارج المثلث"],
            a: 1,
            why: r`الضلعان $[AB]$ و$[AC]$ متعامدان، فكلٌّ منهما ارتفاع في المثلث (من $B$ ومن $C$) ويلتقيان في $A$.`,
          },
          {
            q: "كم ارتفاعاً نحتاج لرسمه لنحدّد مركز التعامد؟",
            opts: [r`$1$`, r`$2$`, r`$3$`, r`$4$`],
            a: 1,
            why: "ارتفاعان يكفيان؛ نقطة تقاطعهما هي $H$ والثالث يمرّ بها.",
          },
          {
            q: "في أيّ مثلث تقع نقطة تلاقي الارتفاعات خارجه؟",
            opts: ["الحاد الزوايا", "القائم الزاوية", "المنفرج الزاوية", "المتساوي الأضلاع"],
            a: 2,
            why: "في المثلث المنفرج يسقط الارتفاعان من الرأسين الحادّين على امتدادي ضلعين، فيلتقي الثلاثة خارج المثلث.",
          },
          {
            q: r`الارتفاع المرسوم من $B$ في المثلث $ABC$ هو المستقيم المارّ بـ $B$ والعمودي على:`,
            opts: [r`$(AB)$`, r`$(BC)$`, r`$(AC)$`, r`$(AH)$`],
            a: 2,
            why: r`الارتفاع عمودي على الضلع **المقابل** للرأس، والمقابل لـ $B$ هو $[AC]$.`,
          },
          {
            q: r`$H$ مركز تعامد $ABC$. مركز تعامد المثلث $BHC$ هو:`,
            opts: [r`$A$`, r`$B$`, r`$C$`, r`$H$`],
            a: 0,
            why: r`النظام المتعامد: كل نقطة من $A, B, C, H$ هي مركز تعامد المثلث المكوّن من الثلاث الأخرى. فمركز تعامد $BHC$ هو $A$.`,
          },
        ]}
      />
      <div className="flex justify-center">
        <Btn variant="ghost" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          العودة إلى أعلى الصفحة
        </Btn>
      </div>
    </div>
  );
}

export const altitudeSection: Section = {
  id: "altitude",
  title: "الدرس ٢ · الارتفاع",
  short: "الارتفاع",
  kind: "alt",
  icon: <span className="font-bold">⊥</span>,
  tagline: "ارتفاع مثلث — المستقيم الساقط من الرأس عمودياً، ومركز التعامد H.",
  tabs: [
    { id: "def", title: "ما هو الارتفاع؟", render: amWrap(DefTab) },
    { id: "where", title: "أين تقع H؟ (مختبر)", render: amWrap(WhereTab) },
    { id: "build", title: "الإنشاء", render: amWrap(BuildTab) },
    { id: "proof", title: "لماذا تتلاقى؟ (برهان)", render: amWrap(ProofTab) },
    { id: "find", title: "تحديد مركز التعامد", render: amWrap(FindTab) },
    { id: "ex", title: "أمثلة وتدريب", render: amWrap(ExTab) },
  ],
};
