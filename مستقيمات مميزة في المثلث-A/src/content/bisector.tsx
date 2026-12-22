import { type Item } from "@/components/Scene";
import { Tx, MB, r, amWrap } from "@/components/Math";
import { Callout, FigCard, H, P, Quiz, Stepper, Reveal, type Step } from "@/components/ui";
import { BisDistLab, BisTester, TriangleLab } from "@/components/labs";
import type { Section } from "@/content/types";
import { ACUTE, COL, bisKit, triItems, type Tri } from "@/lib/kits";
import { type P as Pt, incenter, triFromAngles } from "@/lib/geo";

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
  const def: Item[] = [...triItems(T), ...bisKit(T, { from: [0], point: false, feet: ["D"] })];
  return (
    <div className="space-y-5">
      <P>
        **نشاط الطيّ:** ارسم زاوية على ورقة وانسخها ثم اطوِ الورقة بحيث ينطبق ضلعا الزاوية أحدهما على الآخر. أثر الطيّ هو **منصِّف** الزاوية، وهو **محور تناظرها**: ما على يمينه
        ينعكس تماماً على ما على يساره.
      </P>
      <div className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
        <Callout kind="def" title="منصِّف الزاوية">
          <P>
          {r`منصِّف الزاوية $\widehat{A}$ هو **المستقيم المارّ بالنقطة $A$ ويقسم هذه الزاوية إلى زاويتين قياساهما متساويان**.`}
        </P>
          <p className="text-sm leading-8 text-muted">
            {r`في المثلث $ABC$ للزاوية $\widehat{A}$ منصِّف يخرج من $A$ ويلاقي الضلع المقابل $[BC]$ في نقطة $D$. وللمثلث ثلاثة منصِّفات، واحد لكل زاوية.`}
          </p>
        </Callout>
        <FigCard items={def} w={380} maxH={300} alt="مثلث ABC ومنصف الزاوية A يلاقي BC في D" caption="القوسان المتماثلان يدلّان على تساوي الزاويتين الناتجتين." />
      </div>

      <H kind="bis" sub="حرّك الشعاع واكتشف متى يصبح منصِّفاً">مختبر التنصيف</H>
      <BisTester />

      <Callout kind="warn" title="لا تخلط! المنصِّف يتعامل مع الزاوية">
        <P>
          المنصِّف **لا يهتمّ بمنتصف الضلع ولا بالتعامد**؛ كل ما يفعله أنه يشقّ **الزاوية** نصفين. لذلك فهو في الحالة العامة **ليس** متوسطاً (لا يمرّ بمنتصف $[BC]$)، وليس ارتفاعاً (ليس عمودياً على
          $[BC]$). ثلاثتها تتطابق فقط في مثلث متساوي الساقين بالنسبة لرأسه.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function PropTab() {
  return (
    <div className="space-y-5">
      <Callout kind="prop" title="الخاصّة المميّزة للمنصِّف: عدالة ثانية">
        <P>
          **(١)** كل نقطة على منصِّف زاوية تبعد **بُعدين متساويين** عن ضلعيها (البُعد = طول العمود المرسوم من النقطة على الضلع).
        </P>
        <P>
          **(٢)** وبالعكس، كل نقطة داخل الزاوية تبعد بُعدين متساويين عن ضلعيها تقع على منصِّفها.
        </P>
      </Callout>
      <P>
        اسحب النقطة $M$ داخل الزاوية وراقب البُعدين. متى يتساويان؟
      </P>
      <BisDistLab />

      <Callout kind="proof" title="لماذا؟">
        <P>
          {r`ليكن $M$ على منصِّف $\widehat{A}$، و$F_1$ و$F_2$ مسقطاه على الضلعين. في المثلثين القائمين $AMF_1$ و$AMF_2$: الوتر $AM$ مشترك، والزاويتان عند $A$ متساويتان (المنصِّف)، والزاويتان عند $F_1$ و$F_2$ قائمتان. إذن المثلثان **متطابقان** ومنه $MF_1 = MF_2$. ∎`}
        </P>
        <P>
          {r`العكس: إذا كان $MF_1 = MF_2$ فالمثلثان القائمان لهما الوتر نفسه وضلع قائمة متساو، فهما متطابقان، وبالتالي $\widehat{MAF_1} = \widehat{MAF_2}$ أي $M$ على المنصِّف.`}
        </P>
      </Callout>

      <H kind="bis" sub="خاصّتان متشابهتان… لكنّ الفرق مهمّ">المحور والمنصِّف: عدالتان</H>
      <div className="overflow-x-auto rounded-3xl border border-line bg-white shadow-soft">
        <table className="w-full min-w-[520px] text-[0.97rem]">
          <thead>
            <tr>
              <th className="bg-paper-2 p-3 text-start" />
              <th className="bg-axis-soft p-3 text-start text-axis-dark">المحور</th>
              <th className="bg-bis-soft p-3 text-start text-bis-dark">المنصِّف</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["نقطة عليه تبعد بُعدين متساويين عن…", "**نقطتين** (طرفي القطعة)", "**مستقيمين** (ضلعي الزاوية)"],
              ["نقيس البُعد…", "بين نقطتين مباشرةً", "بالعمود على كل ضلع"],
              ["ينتمي إلى…", "ضلع (قطعة)", "زاوية (رأس)"],
              ["يتلاقى ثلاثة منها في…", "$O$ مركز الدائرة المحيطة", "$I$ مركز الدائرة الماسّة"],
            ].map(([a, b, c]) => (
              <tr key={a} className="border-t border-line">
                <td className="p-3 font-semibold text-ink">{a}</td>
                <td className="p-3">{b}</td>
                <td className="p-3">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function BuildTab() {
  const th = (64 * Math.PI) / 180;
  const A: Pt = [0, 0];
  const R1: Pt = [9, 0];
  const R2: Pt = [9 * Math.cos(th), 9 * Math.sin(th)];
  const Pp: Pt = [3, 0];
  const Qq: Pt = [3 * Math.cos(th), 3 * Math.sin(th)];
  const Rr: Pt = [Pp[0] + Qq[0], Pp[1] + Qq[1]];
  const c = COL.bis;
  const base: Item[] = [
    frame(-1.4, -1.4, 9.6, 8.6),
    { t: "seg", a: A, b: R1, c: COL.ink, w: 3 },
    { t: "seg", a: A, b: R2, c: COL.ink, w: 3 },
    { t: "pt", p: A, l: "A", pos: 225 },
  ];
  const steps: Step[] = [
    {
      title: "الزاوية المعطاة",
      text: r`معنا الزاوية $\widehat{A}$ ونريد منصِّفها بالفرجار والمسطرة.`,
      items: [],
    },
    {
      title: "قوس مركزه $A$",
      text: r`نضع رأس الفرجار في $A$ ونرسم قوساً يقطع ضلعي الزاوية في $P$ و$Q$ (بفتحة اختيارية، هنا $3\cm$).`,
      items: [
        { t: "carc", c: A, r: 3, a0: -7, a1: 71, stroke: COL.muted, w: 1.8 },
        { t: "pt", p: Pp, l: "P", c, pos: 300, size: 16 },
        { t: "pt", p: Qq, l: "Q", c, pos: 150, size: 16 },
      ],
    },
    {
      title: "قوس من $P$",
      text: r`ننقل الرأس إلى $P$ ونرسم قوساً **داخل الزاوية** بفتحة تزيد عن نصف $PQ$ (نأخذ الفتحة نفسها).`,
      items: [{ t: "carc", c: Pp, r: 3, a0: 40, a1: 88, stroke: COL.muted, w: 1.8 }],
    },
    {
      title: "قوس من $Q$ بالفتحة نفسها",
      text: r`ثم من $Q$ بالفتحة ذاتها. يتقاطع القوسان في نقطة $R$ داخل الزاوية.`,
      items: [
        { t: "carc", c: Qq, r: 3, a0: -26, a1: 26, stroke: COL.muted, w: 1.8 },
        { t: "pt", p: Rr, l: "R", c, pos: 70, size: 16 },
      ],
    },
    {
      title: "نرسم $(AR)$",
      text: r`نرسم المستقيم $(AR)$: هو **منصِّف** الزاوية $\widehat{A}$، فقد قسمها إلى زاويتين متساويتين.`,
      items: [
        { t: "seg", a: A, b: [Rr[0] * 1.7, Rr[1] * 1.7], c, w: 3.2 },
        { t: "arc", at: A, from: R1, to: Rr, r: 40, n: 2, c, fill: true },
        { t: "arc", at: A, from: Rr, to: R2, r: 40, n: 2, c, fill: true },
      ],
    },
    {
      title: "لماذا ينجح؟",
      text: r`المثلثان $APR$ و$AQR$: $AP = AQ$ (قوس الخطوة ٢)، و$PR = QR$ (القوسان الأخيران بالفتحة نفسها)، و$AR$ ضلع مشترك. إذن متطابقان (ثلاثة أضلاع)، وينتج $\widehat{PAR} = \widehat{QAR}$. ✔`,
      items: [],
      hl: [
        { t: "seg", a: Pp, b: Rr, c, w: 2, dash: "5 4" },
        { t: "seg", a: Qq, b: Rr, c, w: 2, dash: "5 4" },
        { t: "tick", a: A, b: Pp, n: 1, c },
        { t: "tick", a: A, b: Qq, n: 1, c },
        { t: "tick", a: Pp, b: Rr, n: 2, c },
        { t: "tick", a: Qq, b: Rr, n: 2, c },
      ],
    },
  ];
  return (
    <div className="space-y-5">
      <Stepper steps={steps} base={base} kind="bis" alt="خطوات إنشاء منصف زاوية بالفرجار" />
      <Callout kind="tip" title="بالمنقلة">
        <P>
          نقيس الزاوية فإذا كانت $70\deg$ مثلاً، نرسم شعاعاً يصنع $35\deg$ مع أحد الضلعين. سريع، لكنه أقلّ دقّة، ولا يُظهر **سبب** صحّة الإنشاء كما يفعل الفرجار.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function TriTab() {
  return (
    <div className="space-y-5">
      <P>
        **نشاط:** ارسم المنصِّفات الثلاثة لزوايا مثلث. ماذا تلاحظ؟ جرّب في المختبر وأظهر الدائرة الماسّة:
      </P>
      <TriangleLab mode="bis" presets={["acute", "right", "obtuse", "isos", "equi"]} />
      <Callout kind="prop" title="خاصّة وتعريف">
        <P>
          **المنصِّفات الثلاثة لزوايا المثلث تلتقي في نقطة واحدة $I$**، هي **مركز الدائرة الماسّة لأضلاع المثلث من الداخل** (الدائرة المرسومة داخل المثلث).
        </P>
      </Callout>
      <Callout kind="proof" title="لماذا تتلاقى؟ (بخاصّة العدالة الثانية)">
        <P>
          {r`ليكن $I$ تقاطع منصِّفَي $\widehat{B}$ و$\widehat{C}$. ولنرمز بـ $(b_B)$ و$(b_C)$ إلى منصِّفَي $\widehat{B}$ و$\widehat{C}$، وبـ $d(I, \ell)$ إلى بُعد $I$ عن المستقيم $\ell$:`}
        </P>
        <MB>{r`I\in(b_B)\Rightarrow d(I,AB)=d(I,BC)\qquad\qquad I\in(b_C)\Rightarrow d(I,BC)=d(I,CA)`}</MB>
        <P>
          {r`إذن $d(I,AB) = d(I,CA)$ ، أي أنّ $I$ تبعد بُعدين متساويين عن ضلعَي الزاوية $\widehat{A}$، فهي على **منصِّف** $\widehat{A}$. المنصِّفات الثلاثة تمرّ بـ $I$، وتبعد $I$ البُعد $r$ نفسه عن الأضلاع الثلاثة، فالدائرة التي مركزها $I$ ونصف قطرها $r$ **تمسّ** الأضلاع الثلاثة. ∎`}
        </P>
      </Callout>
      <Callout kind="tip" title="لرسم الدائرة الماسّة لأضلاع مثلث من الداخل">
        <P>
          يكفي رسم **منصِّفَي زاويتين** فقط؛ نقطة تقاطعهما هي مركز الدائرة. ثم نرسم عموداً من المركز على أحد الأضلاع لنحصل على نصف القطر.
        </P>
      </Callout>
      <Callout kind="note" title="تذكير بالدرس الأول">
        <P>
          لرسم الدائرة **المارّة برؤوس** مثلث نرسم **محورَي** ضلعين، أما الدائرة **الماسّة لأضلاعه** فنرسم **منصِّفَي** زاويتين. الأولى مركزها $O$ وقد يكون خارج المثلث؛ والثانية مركزها $I$ وهو داخل المثلث
          **دائماً**.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function AngleTab() {
  const T3 = triFromAngles(50, 62, 8);
  const T: Tri = [T3.A, T3.B, T3.C];
  const I = incenter(...T);
  const [E, Rr, Tt] = T;
  const items: Item[] = [
    ...triItems(T, ["E", "R", "T"], { poss: [90, 225, 315] }),
    ...bisKit(T, { from: [1, 2], marks: false, point: true, ilabel: "C", ipos: 90 }),
    { t: "arc", at: Rr, from: Tt, to: I, r: 40, c: COL.bis, fill: true, l: "25°" },
    { t: "arc", at: Tt, from: Rr, to: I, r: 40, c: COL.bis, fill: true, l: "31°" },
  ];
  void E;
  return (
    <div className="space-y-5">
      <Callout kind="ex" title="مثال (من الكتاب)">
        <P>
          {r`في الشكل: النقطة $C$ هي مركز الدائرة المرسومة في المثلث $ERT$ (الماسّة لأضلاعه). $\widehat{CRT} = 25\deg$ و$\widehat{CTR} = 31\deg$. احسب $\widehat{RET}$ وعلّل.`}
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <div>
            <P>
          {r`**الحل:** $C$ هي مركز الدائرة الماسّة، فهي نقطة تلاقي منصِّفات المثلث. إذن $[RC)$ منصِّف $\widehat{R}$ و$[TC)$ منصِّف $\widehat{T}$:`}
        </P>
            <MB>{r`\widehat{R}=2\times 25\deg=50\deg,\qquad \widehat{T}=2\times 31\deg=62\deg`}</MB>
            <MB>{r`\widehat{RET}=180\deg-50\deg-62\deg=68\deg`}</MB>
          </div>
          <FigCard items={items} w={340} maxH={300} alt="مثلث ERT ومركز دائرته الماسة C ومنصفا الزاويتين R و T" />
        </div>
      </Callout>

      <H kind="bis" sub="نتيجة جميلة نستنتجها من المثال">إثراء: زاوية الملتقى</H>
      <Callout kind="enrich" title="قاعدة: زاوية BIC">
        <P>
          {r`في المثلث $IBC$ الزاويتان عند $B$ و$C$ هما نصفا $\widehat{B}$ و$\widehat{C}$. إذن:`}
        </P>
        <MB>{r`\widehat{BIC}=180\deg-\frac{\widehat{B}}{2}-\frac{\widehat{C}}{2}=180\deg-\frac{180\deg-\widehat{A}}{2}=90\deg+\frac{\widehat{A}}{2}`}</MB>
        <P>
          {r`تحقّق منها في المثال: $\widehat{E} = 68\deg$ ⟸ $\widehat{RCT} = 90\deg + 34\deg = 124\deg$. وفي مختبر المنصِّفات السابق ترى القيمتين متساويتين دائماً.`}
        </P>
      </Callout>
      <Callout kind="enrich" title="للمتميّزين: نصف قطر الدائرة الماسّة">
        <P>
          {r`يقسم $I$ المثلث إلى ثلاثة مثلثات ارتفاع كلٍّ منها $r$ وقواعدها $a$ و$b$ و$c$. إذن المساحة $\mathcal{S}=\frac{r\,a}{2}+\frac{r\,b}{2}+\frac{r\,c}{2}=r\times p$ حيث $p$ نصف المحيط. ومنه:`}
        </P>
        <MB>{r`r=\frac{\mathcal{S}}{p}`}</MB>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function ExTab() {
  const T3 = triFromAngles(84, 62, 8);
  const T: Tri = [T3.A, T3.B, T3.C];
  const I = incenter(...T);
  const [, Bb, Cc] = T;
  const items: Item[] = [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    ...bisKit(T, { from: [0, 1, 2], marks: false, point: true, ilabel: "J", ipos: 270 }),
    { t: "arc", at: Bb, from: Cc, to: I, r: 36, c: COL.bis, fill: true, l: "42°" },
    { t: "arc", at: Cc, from: Bb, to: I, r: 36, c: COL.bis, fill: true, l: "31°" },
  ];
  return (
    <div className="space-y-6">
      <Callout kind="ex" title="مثال: نحسب زوايا ستة مثلثات">
        <P>
          {r`$ABC$ مثلث فيه $\widehat{ABC} = 84\deg$ و$\widehat{ACB} = 62\deg$. $J$ نقطة تقاطع منصِّفي هاتين الزاويتين. احسب $\widehat{BAC}$ وزوايا المثلثات $JAB$ و$JBC$ و$JCA$.`}
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <div>
            <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
              <li>
                <Tx>{r`$\widehat{BAC} = 180\deg - 84\deg - 62\deg = 34\deg$.`}</Tx>
              </li>
              <li>
                <Tx>{r`$J$ على المنصِّفات الثلاثة، فـ $(AJ)$ ينصّف $\widehat{A}$ أيضاً: $\widehat{JAB} = \widehat{JAC} = 17\deg$.`}</Tx>
              </li>
              <li>
                <Tx>{r`$\widehat{JBA} = \widehat{JBC} = 42\deg$ و$\widehat{JCB} = \widehat{JCA} = 31\deg$.`}</Tx>
              </li>
            </ul>
          </div>
          <FigCard items={items} w={340} maxH={300} alt="مثلث ABC بزاويتين 84 و62 ومنصفاته الثلاثة تلتقي في J" />
        </div>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[420px] text-center">
            <thead>
              <tr className="bg-bis-soft text-bis-dark">
                <th className="p-2">المثلث</th>
                <th className="p-2">الزاوية الأولى</th>
                <th className="p-2">الثانية</th>
                <th className="p-2">الثالثة (بالجمع إلى 180)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["$JAB$", "$17\\deg$", "$42\\deg$", "$180\\deg - 59\\deg = 121\\deg$"],
                ["$JBC$", "$42\\deg$", "$31\\deg$", "$180\\deg - 73\\deg = 107\\deg$"],
                ["$JCA$", "$31\\deg$", "$17\\deg$", "$180\\deg - 48\\deg = 132\\deg$"],
              ].map((row) => (
                <tr key={row[0]} className="border-t border-line">
                  {row.map((c, i) => (
                    <td key={i} className="p-2">
                      <Tx>{c}</Tx>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">
          <Tx>{r`تحقّق: $121\deg + 107\deg + 132\deg = 360\deg$ — مجموع الزوايا حول النقطة $J$.`}</Tx>
        </p>
      </Callout>

      <Quiz
        kind="bis"
        items={[
          {
            q: "منصِّف الزاوية هو المستقيم الذي:",
            opts: ["يمرّ بمنتصف الضلع المقابل", "يقسم الزاوية إلى زاويتين متساويتين", "يعامد الضلع المقابل", "يمرّ بالرأس الآخر"],
            a: 1,
            why: "التنصيف يتعلّق **بالزاوية** فقط: تُقسَم إلى زاويتين متساويتين.",
          },
          {
            q: r`زاوية قياسها $80\deg$ نصّفناها. قياس كل من الزاويتين الناتجتين:`,
            opts: [r`$160\deg$`, r`$20\deg$`, r`$40\deg$`, r`$80\deg$`],
            a: 2,
            why: r`$\frac{80\deg}{2} = 40\deg$`,
          },
          {
            q: "نقطة على منصِّف زاوية تبعد بُعدين متساويين عن:",
            opts: ["رأس الزاوية ونقطة ما", "ضلعي الزاوية", "طرفي قطعة", "منتصفَي الضلعين"],
            a: 1,
            why: "خاصّة المنصِّف: بُعدا النقطة عن **ضلعي** الزاوية (بالعمودين) متساويان.",
          },
          {
            q: "أين يقع مركز الدائرة الماسّة لأضلاع مثلث من الداخل؟",
            opts: ["داخل المثلث دائماً", "خارج المثلث المنفرج", "على الوتر في القائم", "عند أحد الرؤوس"],
            a: 0,
            why: "المنصِّفات كلها داخل المثلث، فنقطة تلاقيها $I$ داخله دائماً (على خلاف $O$ و$H$).",
          },
          {
            q: r`في مثلث $\widehat{A} = 50\deg$ و$I$ مركز الدائرة الماسّة. قياس $\widehat{BIC}$:`,
            opts: [r`$115\deg$`, r`$130\deg$`, r`$65\deg$`, r`$140\deg$`],
            a: 0,
            why: r`$\widehat{BIC} = 90\deg + \frac{50\deg}{2} = 115\deg$.`,
          },
        ]}
      />
      <Reveal label="تحدٍّ: هل يمكن أن يكون منصِّف الزاوية خارج المثلث؟" kind="bis">
        <P>
          منصِّف زاوية المثلث (الداخلي) يقسم زاوية أصغر من $180\deg$ إلى نصفين أصغر من $90\deg$؛ فهو يدخل المثلث ويلاقي الضلع المقابل داخله. إذن **لا**: منصِّفات المثلث الثلاثة داخله دائماً، ولذلك $I$ داخله دائماً.
        </P>
      </Reveal>
    </div>
  );
}

export const bisectorSection: Section = {
  id: "bisector",
  title: "الدرس ٤ · المنصِّف",
  short: "المنصِّف",
  kind: "bis",
  icon: <span className="font-bold">∠</span>,
  tagline: "منصِّف زاوية مثلث — يشقّ الزاوية نصفين، ومركز الدائرة الماسّة I.",
  tabs: [
    { id: "def", title: "ما هو المنصِّف؟", render: amWrap(DefTab) },
    { id: "prop", title: "خاصّة البُعدين", render: amWrap(PropTab) },
    { id: "build", title: "الإنشاء بالفرجار", render: amWrap(BuildTab) },
    { id: "tri", title: "تلاقي المنصِّفات والدائرة الماسّة", render: amWrap(TriTab) },
    { id: "angles", title: "زوايا المنصِّفات (إثراء)", render: amWrap(AngleTab) },
    { id: "ex", title: "أمثلة وتدريب", render: amWrap(ExTab) },
  ],
};
