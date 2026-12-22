import { Fig, Board, type Item } from "@/components/Scene";
import { Tx, MB, M, r, amWrap } from "@/components/Math";
import { Callout, FigCard, H, P, Quiz, Stepper, Stat, type Step } from "@/components/ui";
import { HangLab, TriangleLab } from "@/components/labs";
import { Grid } from "@/content/shared";
import type { Section } from "@/content/types";
import { ACUTE, COL, medKit, triItems, type Tri } from "@/lib/kits";
import { type P as Pt, area, centroid, f1, mid, mul, add, sub } from "@/lib/geo";
import { useState } from "react";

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
  const def: Item[] = [...triItems(T), ...medKit(T, { from: [0], point: false, mids: ["M"] })];
  const Mm = mid(T[1], T[2]);
  const both: Item[] = [
    ...triItems(T),
    { t: "seg", a: Mm, b: [Mm[0], 3.6], c: COL.axis, w: 2.6 },
    { t: "seg", a: Mm, b: [Mm[0], -1.2], c: COL.axis, w: 2.6 },
    { t: "right", at: Mm, d1: T[2], d2: [Mm[0], 3.6], c: COL.axis },
    ...medKit(T, { from: [0], point: false, mids: ["M"], marks: true }),
  ];
  return (
    <div className="space-y-5">
      <P>
        تخيّل أنك تحمل مثلثاً من الورق المقوّى وتريد أن تتوازن عليه بإصبعك. ستحتاج إلى خطوط تصل **كل رأس بمنتصف الضلع المقابل**. هذه الخطوط هي **المتوسطات**.
      </P>
      <div className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
        <Callout kind="def" title="المتوسط في المثلث">
          <P>
            المتوسط المرسوم من الرأس $A$ في المثلث $ABC$ هو **المستقيم المارّ بالنقطة $A$ وبمنتصف الضلع المقابل $[BC]$**.
          </P>
          <p className="text-sm leading-8 text-muted">
            <Tx>في الشكل: نقول إنّ القطعة $[AM]$ هي المتوسط المرسوم من $A$ في المثلث $ABC$، حيث $M$ منتصف $[BC]$.</Tx>
          </p>
        </Callout>
        <FigCard items={def} w={380} maxH={300} alt="مثلث ABC والمتوسط AM حيث M منتصف BC" caption="المتوسط من A: يصل الرأس بمنتصف الضلع المقابل (شرطتان متماثلتان على نصفَي BC)." />
      </div>

      <Callout kind="warn" title="المتوسط ليس المحور!">
        <P>
          كلاهما يمرّ بمنتصف $[BC]$. لكنّ **المحور** عمودي على $[BC]$ ولا يهمّه الرأس، أما **المتوسط** فيصل بالرأس $A$ ولا يلزم أن يكون عمودياً. في الشكل: كلاهما يخرج من $M$، لكن
          أحدهما يتجه إلى $A$ والآخر يقف عمودياً.
        </P>
        <div className="mt-2 grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <FigCard items={both} w={360} maxH={290} alt="المتوسط والمحور يمرّان بمنتصف BC لكن المحور عمودي والمتوسط يصل إلى الرأس" />
          <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
            <li>
              <span className="font-bold text-med-dark">المتوسط</span>: منتصف + **رأس** (زاوية أيّ قياس).
            </li>
            <li>
              <span className="font-bold text-axis">المحور</span>: منتصف + **عمودي** (لا يهمّه الرأس).
            </li>
            <li>يتطابقان فقط عندما يكون $AB = AC$.</li>
          </ul>
        </div>
      </Callout>

      <Callout kind="note" title="ثلاثة متوسطات… وكلها داخل المثلث">
        <P>
          للمثلث ثلاثة متوسطات (واحد من كل رأس)، وهي **دائماً داخل المثلث** مهما كان نوعه (حاد، قائم، منفرج)؛ لأنّها تصل رأساً بنقطة من الضلع المقابل.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function ProofTab() {
  const A: Pt = [2.4, 6];
  const B: Pt = [0, 0];
  const C: Pt = [9, 0];
  const J = mid(A, B);
  const I = mid(A, C);
  const G = centroid(A, B, C);
  const D: Pt = [2 * G[0] - A[0], 2 * G[1] - A[1]];
  const K = mid(B, C);
  const T: Tri = [A, B, C];
  const c = COL.med;
  const base: Item[] = [frame(-1.2, -3.2, 10.4, 7.4), ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] })];
  const steps: Step[] = [
    {
      title: "المثلث ومتوسطان",
      text: r`في المثلث $ABC$: $I$ منتصف $[AC]$ و$J$ منتصف $[AB]$. المتوسطان $(BI)$ و$(CJ)$ يتقاطعان في $G$. **سنثبت أنّ $(AG)$ هو المتوسط الثالث.**`,
      items: [
        { t: "seg", a: B, b: I, c, w: 2.6 },
        { t: "seg", a: C, b: J, c, w: 2.6 },
        { t: "tick", a: A, b: J, n: 1, c },
        { t: "tick", a: J, b: B, n: 1, c },
        { t: "tick", a: A, b: I, n: 2, c },
        { t: "tick", a: I, b: C, n: 2, c },
        { t: "pt", p: J, l: "J", c, pos: 180 },
        { t: "pt", p: I, l: "I", c, pos: 0 },
        { t: "pt", p: G, l: "G", c: COL.alt, r: 5, pos: 300 },
      ],
    },
    {
      title: "نصنع النقطة $D$",
      text: r`نرسم $D$ صورة $A$ وفق التناظر المركزي الذي مركزه $G$، أي أنّ **$G$ منتصف $[AD]$**. ونسمّي $K$ نقطة تقاطع $(AD)$ مع $(BC)$.`,
      items: [
        { t: "seg", a: A, b: D, c: COL.ink, w: 2, dash: "7 5" },
        { t: "tick", a: A, b: G, n: 3, c: COL.ink },
        { t: "tick", a: G, b: D, n: 3, c: COL.ink },
        { t: "pt", p: D, l: "D", c: COL.ink, pos: "s" },
        { t: "pt", p: K, l: "K", c: COL.alt, pos: 90, size: 16 },
      ],
    },
    {
      title: "$(JG) \\parallel (BD)$",
      text: r`في المثلث $ABD$: $J$ منتصف $[AB]$ و$G$ منتصف $[AD]$. المستقيم الواصل بين منتصفي ضلعين **يوازي الضلع الثالث ويساوي نصفه**: $(JG) \parallel (BD)$ و$BD = 2\,JG$.`,
      items: [
        { t: "seg", a: B, b: D, c: COL.tri, w: 2.2 },
        { t: "seg", a: J, b: G, c: COL.tri, w: 3.6, op: 0.85 },
      ],
    },
    {
      title: "$(IG) \\parallel (CD)$",
      text: r`في المثلث $ACD$ بالمثل: $I$ منتصف $[AC]$ و$G$ منتصف $[AD]$، فـ $(IG) \parallel (CD)$ و$CD = 2\,IG$.`,
      items: [
        { t: "seg", a: C, b: D, c: COL.tri, w: 2.2 },
        { t: "seg", a: I, b: G, c: COL.tri, w: 3.6, op: 0.85 },
      ],
    },
    {
      title: "$BGCD$ متوازي أضلاع",
      text: r`$J, G, C$ على استقامة واحدة، لذا $(BD) \parallel (GC)$. و$I, G, B$ على استقامة واحدة، لذا $(CD) \parallel (GB)$. الرباعي $BGCD$ ضلعاه المتقابلان متوازيان، إذن هو **متوازي أضلاع**.`,
      items: [{ t: "poly", pts: [B, G, C, D], fill: "rgba(31,155,137,0.12)", stroke: c, w: 2 }],
    },
    {
      title: "$K$ منتصف $[BC]$",
      text: r`قطرا متوازي الأضلاع $[BC]$ و$[GD]$ يتناصفان، أي أنّ $K$ منتصف $[BC]$. إذن $(AK)$ يصل $A$ بمنتصف $[BC]$: هو **المتوسط الثالث**، ويمرّ بـ $G$. فالمتوسطات الثلاثة تتلاقى في $G$! ✔`,
      items: [
        { t: "seg", a: A, b: K, c, w: 2.6 },
        { t: "tick", a: B, b: K, n: 4, c: COL.alt },
        { t: "tick", a: K, b: C, n: 4, c: COL.alt },
      ],
    },
    {
      title: "اكتشاف: خاصّة الثلثين",
      text: r`$K$ منتصف $[GD]$ و$G$ منتصف $[AD]$ ⟸ $AG = GD = 2\,GK$. وبما أنّ $BGCD$ متوازي أضلاع: $BG = CD = 2\,IG$ و$CG = BD = 2\,JG$. إذن $BG = 2GI$ و$CG = 2GJ$ و$AG = 2GK$. ∎`,
      items: [],
    },
  ];
  return (
    <div className="space-y-5">
      <P>
        **نشاط:** ارسم المتوسطات الثلاثة في مثلث ما. ماذا تلاحظ؟ جرّب في المختبر؛ اسحب الرؤوس كما تشاء:
      </P>
      <TriangleLab mode="med" presets={["acute", "right", "obtuse", "isos", "equi"]} />
      <Callout kind="prop" title="خاصّة وتعريف">
        <P>
          **المتوسطات الثلاثة في المثلث تلتقي في نقطة واحدة $G$**، تُسمّى **مركز ثقل المثلث**.
        </P>
      </Callout>
      <H kind="med" sub="برهان الكتاب بالتناظر المركزي">لماذا تلتقي المتوسطات؟</H>
      <Stepper steps={steps} base={base} kind="med" w={560} maxH={400} alt="برهان تلاقي متوسطات المثلث بالتناظر المركزي" />
    </div>
  );
}

/* ---------------------------------------------------------------- */
function ThirdTab() {
  const bar: Item[] = [
    frame(-1, -2.4, 10, 2),
    { t: "seg", a: [0, 0], b: [6, 0], c: COL.med, w: 7 },
    { t: "seg", a: [6, 0], b: [9, 0], c: COL.alt, w: 7 },
    { t: "pt", p: [0, 0], l: "A", pos: 90 },
    { t: "pt", p: [3, 0], c: COL.muted, hollow: true, r: 4 },
    { t: "pt", p: [6, 0], l: "G", c: COL.ink, pos: 90 },
    { t: "pt", p: [9, 0], l: "A'", pos: 90 },
    { t: "txt", p: [3, -1.15], s: "ثلثان", ar: true, c: COL.med, bold: true, size: 17 },
    { t: "txt", p: [7.5, -1.15], s: "ثلث", ar: true, c: COL.alt, bold: true, size: 17 },
  ];
  return (
    <div className="space-y-5">
      <Callout kind="prop" title="خواص مركز الثقل (الثلثان)">
        <P>
          نقطة تلاقي متوسطات المثلث $ABC$، ولتكن $G$، تقع **في نهاية الثلث الثاني** من كل متوسط بدءاً من الرأس، أي:
        </P>
        <MB>{r`AG=\frac{2}{3}\,AA',\qquad BG=\frac{2}{3}\,BB',\qquad CG=\frac{2}{3}\,CC'`}</MB>
        <p className="text-center text-sm text-muted">
          (حيث $A'$ و$B'$ و$C'$ منتصفات $[BC]$ و$[CA]$ و$[AB]$) — وبعبارة أخرى: $AG = 2\,GA'$.
        </p>
      </Callout>
      <FigCard items={bar} w={560} maxH={180} alt="المتوسط AA' مقسوم إلى ثلاثة أجزاء متساوية والنقطة G بعد جزأين من A" caption={<Tx>قسّمنا المتوسط $[AA']$ إلى ثلاثة أجزاء متساوية: $G$ بعد جزأين من الرأس $A$ وقبل جزء واحد من $A'$.</Tx>} />

      <H kind="med" sub="اسحب الرؤوس وراقب النسبة">اختبر الثلثين بنفسك</H>
      <TriangleLab mode="med" presets={["acute", "right", "obtuse", "isos", "equi"]} />
      <Callout kind="tip">
        <P>
          لاحظ أنّ النسبة $AG \div GA'$ تبقى **$2$ دائماً** مهما غيّرنا المثلث. هذا هو سرّ المتوسطات.
        </P>
      </Callout>

      <Callout kind="def" title="اكتساب معارف: كيف نرسم مركز ثقل مثلث؟">
        <P>يكفي رسم **متوسطين** فقط؛ نقطة تقاطعهما هي مركز الثقل. (يمكن أيضاً تعيينه مباشرةً بأخذ ثلثي أحد المتوسطات من الرأس.)</P>
      </Callout>

      <Callout kind="note" title="التعرّف على مركز الثقل">
        <P>
          {r`إذا كانت $G$ على المتوسط $[AM]$ وتحقّق $AG = 2\,GM$ (أي $AG = \frac{2}{3}AM$) فهي **مركز ثقل** المثلث. وكذلك كل نقطة تقاطع متوسطين.`}
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function GravityTab() {
  return (
    <div className="space-y-5">
      <P>
        في الفيزياء يُسمّى $G$ «**مركز ثقل**» الصفيحة المثلثية المتجانسة. إذا علّقت الصفيحة من نقطة منها، فإنّ **خيط الشاقول** المارّ بنقطة التعليق يمرّ بالنقطة $G$. جرّب التجربة بنفسك:
      </P>
      <HangLab />
      <Callout kind="enrich" title="ماذا حدث؟">
        <P>
          عند التعليق من نقطة، تدور الصفيحة حتى يصير مركز ثقلها **تحت نقطة التعليق مباشرة** (لأنّ الثقل يسحب $G$ نحو الأسفل). فإذا علّقناها من نقطتين مختلفتين وأخذنا تقاطع خطّي الشاقول
          حصلنا على $G$. والمثير أنّ هذه النقطة هي نفسها نقطة تقاطع **المتوسطات**!
        </P>
      </Callout>
      <Grid cols={3}>
        {[
          ["التوازن على رأس دبّوس", "الصفيحة المثلثية تتوازن أفقياً إذا ارتكزت على دبّوس عند $G$ تماماً."],
          ["الأحمال والجسور", "يحسب المهندسون مركز ثقل العناصر المثلثية لتوزيع الأحمال في الجسور والأسقف."],
          ["الألعاب والروبوتات", "تتوازن الروبوتات والدرّاجات حين يكون مركز ثقلها فوق نقطة ارتكازها."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line bg-white p-4 shadow-soft">
            <div className="mb-1 font-bold text-med-dark">{t}</div>
            <div className="text-sm leading-8 text-ink-2">
              <Tx>{d}</Tx>
            </div>
          </div>
        ))}
      </Grid>
      <Callout kind="enrich" title="للمتميّزين: G هو «متوسط» الرؤوس">
        <P>
          {r`إذا كانت إحداثيات الرؤوس $A(x_A, y_A)$ و$B(x_B, y_B)$ و$C(x_C, y_C)$ فإنّ مركز الثقل هو المتوسط الحسابي للإحداثيات:`}
        </P>
        <MB>{r`G\left(\frac{x_A+x_B+x_C}{3}\,,\ \frac{y_A+y_B+y_C}{3}\right)`}</MB>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
const TINT = ["#1f9b89", "#6b5cc9", "#dd6a4f", "#d69a1c", "#335b7b", "#8f6bb3"];

function SixAreas() {
  const [T, setT] = useState<Tri>([
    [6.4, 8.4],
    [2.2, 1.8],
    [13.2, 2.6],
  ]);
  const [A, B, C] = T;
  const G = centroid(A, B, C);
  const A1 = mid(B, C);
  const B1 = mid(C, A);
  const C1 = mid(A, B);
  const tris: Tri[] = [
    [A, C1, G],
    [C1, B, G],
    [B, A1, G],
    [A1, C, G],
    [C, B1, G],
    [B1, A, G],
  ];
  const setV = (i: number) => (p: Pt) => {
    const n = [...T] as Tri;
    n[i] = p;
    if (area(...n) > 3) setT(n);
  };
  const items: Item[] = [
    ...tris.map((t, i): Item => ({ t: "poly", pts: t, fill: TINT[i], op: 0.28, stroke: "#fff", w: 2 })),
    { t: "poly", pts: T, stroke: COL.tri, w: 3 },
    ...medKit(T, { marks: false, point: true }),
    ...T.map((p, i): Item => ({ t: "pt", p, l: "ABC"[i], c: COL.ink })),
    ...tris.map((t, i): Item => {
      const c = centroid(...t);
      return { t: "txt", p: c, s: f1(area(...t)), c: TINT[i], size: 14, bold: true, dy: 1 };
    }),
  ];
  const S = area(A, B, C);
  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft md:p-5">
      <Board
        box={[0, -0.5, 16, 10.5]}
        w={640}
        items={items}
        handles={T.map((p, i) => ({ id: "ABC"[i], p, onMove: setV(i), c: COL.tri }))}
        alt="مثلث مقسّم بمتوسطاته إلى ستة مثلثات متساوية المساحة"
        className="border border-line bg-paper/70"
      />
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="مساحة المثلث $ABC$" value={<M>{`${f1(S)}\\cmsq`}</M>} />
        <Stat label="مساحة كل مثلث صغير" value={<M>{`${f1(S / 6)}\\cmsq`}</M>} kind="med" ok />
        <Stat label="عدد المثلثات المتساوية" value={<M>6</M>} />
        <Stat label="مساحة $GBC$" value={<M>{`${f1(area(G, B, C))}\\cmsq = \\frac{S}{3}`}</M>} kind="med" />
      </div>
    </div>
  );
}

function AreaTab() {
  return (
    <div className="space-y-5">
      <P>
        للمتوسطات خاصّة جميلة تتعلّق بالمساحة: **المتوسطات الثلاثة تقسم المثلث إلى ستة مثلثات صغيرة، لها جميعاً المساحة نفسها!** اسحب الرؤوس وراقب الأعداد المكتوبة داخل المثلثات:
      </P>
      <SixAreas />
      <Callout kind="proof" title="لماذا؟">
        <ul className="list-decimal space-y-3 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`**المتوسط ينصّف المساحة:** المثلثان $ABA'$ و$AA'C$ لهما الارتفاع نفسه (من $A$ على $(BC)$) وقاعدتاهما متساويتان $BA' = A'C$، فمساحتاهما متساويتان.`}</Tx>
          </li>
          <li>
            <Tx>{r`**المثلث $GBC$ ثلث المثلث $ABC$:** لهما القاعدة نفسها $[BC]$، وارتفاع $G$ على $(BC)$ هو **ثلث** ارتفاع $A$ لأنّ $GA' = \frac{1}{3}AA'$. إذن $\mathcal{S}_{GBC} = \frac{1}{3}\mathcal{S}$. وكذلك المثلثان $GCA$ و$GAB$.`}</Tx>
          </li>
          <li>
            <Tx>{r`**نقسم كل ثلث إلى نصفين:** $[GA']$ متوسط في المثلث $GBC$، فيقسمه إلى مثلثين متساويين، مساحة كل منهما $\frac{1}{6}\mathcal{S}$. ونكرّر على المثلثين الآخرين.`}</Tx>
          </li>
        </ul>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function ExTab() {
  const A: Pt = [0, 0];
  const B: Pt = [6, 0];
  const C: Pt = [8, 3.2];
  const D: Pt = [2, 3.2];
  const O = mid(A, C);
  const Mm = mid(A, B);
  const G = centroid(A, B, C);
  const par: Item[] = [
    { t: "poly", pts: [A, B, C, D], fill: COL.triFill, stroke: COL.tri, w: 2.8 },
    { t: "seg", a: A, b: C, c: COL.muted, w: 1.6, dash: "6 5" },
    { t: "seg", a: B, b: D, c: COL.med, w: 2.6 },
    { t: "seg", a: C, b: Mm, c: COL.med, w: 2.6 },
    { t: "tick", a: A, b: Mm, n: 2, c: COL.med },
    { t: "tick", a: Mm, b: B, n: 2, c: COL.med },
    { t: "pt", p: A, l: "A", pos: 225 },
    { t: "pt", p: B, l: "B", pos: 315 },
    { t: "pt", p: C, l: "C", pos: 45 },
    { t: "pt", p: D, l: "D", pos: 135 },
    { t: "pt", p: O, l: "O", c: COL.muted, pos: 90, r: 3.5 },
    { t: "pt", p: Mm, l: "M", c: COL.med, pos: 270 },
    { t: "pt", p: G, l: "G", c: COL.alt, r: 5, pos: 300 },
  ];
  const e1: Item[] = [
    { t: "poly", pts: [[0, 0], [8, 0], [3.2, 4.6]], fill: COL.triFill, stroke: COL.tri, w: 2.8 },
    { t: "seg", a: [3.2, 4.6], b: [4, 0], c: COL.med, w: 2.6 },
    { t: "pt", p: [0, 0], l: "B", pos: 225 },
    { t: "pt", p: [8, 0], l: "C", pos: 315 },
    { t: "pt", p: [3.2, 4.6], l: "A", pos: 90 },
    { t: "pt", p: [4, 0], l: "M", c: COL.med, pos: 270 },
    { t: "pt", p: [3.2 + (4 - 3.2) * (2 / 3), 4.6 * (1 / 3)], l: "G", c: COL.alt, r: 5, pos: 0 },
    { t: "tick", a: [0, 0], b: [4, 0], n: 2, c: COL.med },
    { t: "tick", a: [4, 0], b: [8, 0], n: 2, c: COL.med },
    { t: "slab", a: [3.2, 4.6], b: [3.2 + (4 - 3.2) * (2 / 3), 4.6 * (1 / 3)], s: "2.4", side: 1, c: COL.med },
    { t: "slab", a: [3.2 + (4 - 3.2) * (2 / 3), 4.6 * (1 / 3)], b: [4, 0], s: "1.2", side: 1, c: COL.alt },
  ];
  void add;
  void sub;
  void mul;
  return (
    <div className="space-y-6">
      <Callout kind="ex" title="مثال ١ (من الكتاب): هل $G$ هي مركز الثقل؟">
        <P>
          في المثلث $ABC$: $M$ منتصف $[BC]$، و$G \in [AM]$، $AG = 2.4\cm$ و$GM = 1.2\cm$. اشرح لماذا $G$ هي مركز ثقل المثلث $ABC$.
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <div>
            <P>
              {r`**الحل:** $M$ منتصف $[BC]$ إذن $[AM]$ متوسط في المثلث $ABC$. ولدينا:`}
            </P>
            <MB>{r`AG = 2.4 = 2\times 1.2 = 2\,GM \;\Longrightarrow\; AG=\frac{2}{3}\,AM`}</MB>
            <P>إذن $G$ تقع في نهاية الثلث الثاني من المتوسط $[AM]$ بدءاً من $A$، فهي **مركز ثقل** المثلث. ∎</P>
          </div>
          <FigCard items={e1} w={340} maxH={270} alt="مثلث ABC والمتوسط AM والنقطة G بحيث AG يساوي ضعف GM" />
        </div>
      </Callout>

      <Callout kind="ex" title="مثال ٢ (من الكتاب): متوازي أضلاع">
        <P>
          $ABCD$ متوازي أضلاع مركزه $O$. $M$ منتصف $[AB]$، و$G$ نقطة تقاطع $(CM)$ و$(BD)$. اشرح لماذا $G$ هي مركز ثقل المثلث $ABC$.
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <ul className="list-disc space-y-3 ps-6 leading-9 text-ink-2">
            <li>
              <Tx>{r`في $ABC$: $M$ منتصف $[AB]$ إذن $[CM]$ **متوسط**.`}</Tx>
            </li>
            <li>
              <Tx>{r`قطرا متوازي الأضلاع $[AC]$ و$[BD]$ متناصفان في $O$، فـ $O$ منتصف $[AC]$ إذن $[BO]$ **متوسط آخر**.`}</Tx>
            </li>
            <li>
              <Tx>{r`$G = (CM)\cap(BO)$ نقطة تقاطع متوسطين، فهي **مركز ثقل** $ABC$. ∎`}</Tx>
            </li>
          </ul>
          <FigCard items={par} w={360} maxH={270} alt="متوازي أضلاع ABCD ومتوسطان في المثلث ABC يلتقيان في G" />
        </div>
      </Callout>

      <Quiz
        kind="med"
        items={[
          {
            q: r`$G$ مركز ثقل $ABC$ و$AA' = 12\cm$. قيمة $AG$ هي:`,
            opts: [r`$4\cm$`, r`$6\cm$`, r`$8\cm$`, r`$9\cm$`],
            a: 2,
            why: r`$$AG = \frac{2}{3}\times 12 = 8\cm$$`,
          },
          {
            q: r`$G$ مركز ثقل $ABC$ و$GB' = 3\cm$. طول المتوسط $[BB']$ هو:`,
            opts: [r`$6\cm$`, r`$9\cm$`, r`$4.5\cm$`, r`$12\cm$`],
            a: 1,
            why: r`$GB' = \frac{1}{3}BB'$ إذن $BB' = 3\times 3 = 9\cm$ (و$BG = 6\cm$).`,
          },
          {
            q: "أين يقع مركز ثقل المثلث؟",
            opts: ["داخل المثلث دائماً", "خارجه في المنفرج", "على أحد أضلاعه في القائم", "عند أحد رؤوسه"],
            a: 0,
            why: "المتوسطات كلها داخل المثلث فنقطة تلاقيها $G$ داخله دائماً في كل أنواع المثلثات.",
          },
          {
            q: "متى يكون المتوسط المرسوم من $A$ عمودياً على $[BC]$؟",
            opts: [r`دائماً`, r`إذا كان $AB = AC$`, r`إذا كان $AB = BC$`, r`إذا كان المثلث قائماً في $B$`],
            a: 1,
            why: r`إذا كان $AB = AC$ فإنّ $A$ على محور $[BC]$ فالمستقيم $(AM)$ هو المحور نفسه، فهو عمودي على $[BC]$.`,
          },
          {
            q: "كم متوسطاً نحتاج لرسمه لتحديد مركز الثقل؟",
            opts: [r`$1$`, r`$2$`, r`$3$`, r`$6$`],
            a: 1,
            why: "متوسطان يكفيان؛ نقطة تقاطعهما هي $G$.",
          },
        ]}
      />
    </div>
  );
}

export const medianSection: Section = {
  id: "median",
  title: "الدرس ٣ · المتوسط",
  short: "المتوسط",
  kind: "med",
  icon: <span className="font-bold">◭</span>,
  tagline: "المتوسط في المثلث — يصل الرأس بمنتصف الضلع المقابل، ومركز الثقل G وسرّ الثلثين.",
  tabs: [
    { id: "def", title: "ما هو المتوسط؟", render: amWrap(DefTab) },
    { id: "proof", title: "تلاقي المتوسطات", render: amWrap(ProofTab) },
    { id: "third", title: "سرّ الثلثين", render: amWrap(ThirdTab) },
    { id: "gravity", title: "مركز الثقل (تجربة)", render: amWrap(GravityTab) },
    { id: "area", title: "المتوسطات والمساحة", render: amWrap(AreaTab) },
    { id: "ex", title: "أمثلة وتدريب", render: amWrap(ExTab) },
  ],
};

// keep Fig import used for tree-shaking friendliness in some builds
export const _figRef = Fig;
