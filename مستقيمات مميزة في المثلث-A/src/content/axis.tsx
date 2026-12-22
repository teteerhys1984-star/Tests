import { Ruler } from "lucide-react";
import { Fig, type Item } from "@/components/Scene";
import { Tx, MB, r, amWrap } from "@/components/Math";
import { Callout, FigCard, H, P, Quiz, Stepper, Reveal, type Step } from "@/components/ui";
import { EquiLab, LineTester, TriangleLab } from "@/components/labs";
import { Grid, Panel } from "@/content/shared";
import type { Section } from "@/content/types";
import { ACUTE, COL, OBTUSE, RIGHT, axisKit, triItems } from "@/lib/kits";
import type { P as Pt } from "@/lib/geo";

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
  const A: Pt = [0, 0];
  const B: Pt = [8, 0];
  const items: Item[] = [
    { t: "seg", a: A, b: B, c: COL.ink, w: 3.4 },
    { t: "seg", a: [4, -3.2], b: [4, 3.2], c: COL.axis, w: 2.8 },
    { t: "right", at: [4, 0], d1: B, d2: [4, 3.2], c: COL.axis },
    { t: "tick", a: A, b: [4, 0], n: 2, c: COL.axis },
    { t: "tick", a: [4, 0], b: B, n: 2, c: COL.axis },
    { t: "pt", p: A, l: "A", pos: "w" },
    { t: "pt", p: B, l: "B", pos: "e" },
    { t: "pt", p: [4, 0], l: "M", c: COL.axis, pos: "sw" },
    { t: "txt", p: [4, 3.2], s: "(d)", math: true, c: COL.axis, dx: 20, dy: 2, size: 19 },
  ];
  return (
    <div className="space-y-5">
      <P>
        تخيّل جسراً بين قريتين $A$ و$B$، ونريد أن نقف **في منتصف الطريق تماماً** بحيث نكون عادلين مع القريتين. أيّ مستقيم يحقق ذلك؟ هذا هو **المحور**.
      </P>
      <div className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
        <Callout kind="def" title="محور قطعة مستقيمة">
          <P>
            محور القطعة $[AB]$ هو **المستقيم العمودي عليها والمارّ بمنتصفها**.
          </P>
          <p className="text-sm text-muted">
            وفي المثلث $ABC$ نقول «محور الضلع $[BC]$» أو «محور $[BC]$»؛ فلكلّ مثلث ثلاثة محاور، واحد لكل ضلع.
          </p>
        </Callout>
        <FigCard items={items} w={400} maxH={260} alt="قطعة مستقيمة AB ومحورها العمودي d المار بالمنتصف M" caption={<Tx>المستقيم $(d)$ هو محور $[AB]$: زاوية قائمة + شرطتان متماثلتان على نصفَي القطعة.</Tx>} />
      </div>

      <Callout kind="warn" title="شرطان وليس شرطاً واحداً!">
        <P>
          لا يكفي أن يكون المستقيم عمودياً على $[AB]$ (فقد لا يمرّ بالمنتصف)، ولا أن يمرّ بالمنتصف (فقد لا يكون عمودياً). **يجب تحقّق الشرطين معاً**. جرّب بنفسك:
        </P>
      </Callout>
      <LineTester />

      <Callout kind="enrich" title="المحور هو «مرآة» القطعة">
        <P>
          إذا وضعنا مرآة على المحور $(d)$ فإنّ النقطة $A$ تنعكس تماماً على $B$. لذلك نقول إنّ $(d)$ هو **محور تناظر** القطعة $[AB]$، وصورة $A$ وفق التناظر المحوري
          الذي محوره $(d)$ هي $B$. هذه الفكرة ستفسّر لنا لماذا $MA = MB$ لكل نقطة $M$ من المحور.
        </P>
      </Callout>

      <Callout kind="note" title="لا يلزم أن يمرّ المحور بأيّ رأس!">
        <P>
          محور الضلع $[BC]$ في المثلث $ABC$ يمرّ بمنتصف $[BC]$ فقط، وقد لا يمرّ بالرأس $A$ إطلاقاً. (يمرّ به فقط إذا كان $AB = AC$، وسنفهم لماذا بعد قليل.)
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function EquiTab() {
  return (
    <div className="space-y-5">
      <Callout kind="prop" title="الخاصّة المميّزة للمحور: «العدالة»">
        <P>
          **(١)** كل نقطة $M$ من محور القطعة $[AB]$ تبعد عن طرفيها بُعدين متساويين: $MA = MB$.
        </P>
        <P>
          **(٢)** وبالعكس، كل نقطة $M$ تحقّق $MA = MB$ تقع على محور القطعة $[AB]$.
        </P>
        <MB>{r`M \in (d) \iff MA = MB`}</MB>
        <p className="text-center text-sm text-muted">
          <Tx>{r`حيث $(d)$ هو محور القطعة $[AB]$.`}</Tx>
        </p>
      </Callout>
      <P>
        اسحب النقطة $M$ في المنطقتين: المنطقة الزرقاء أقرب إلى $A$، والصفراء أقرب إلى $B$. ماذا يحدث عند عبور المحور؟
      </P>
      <EquiLab />

      <Callout kind="proof" title="لماذا؟ (برهان الاتجاهين)">
        <P>
          ليكن $I$ منتصف $[AB]$.
        </P>
        <P>
          **(١) نفترض $M$ على المحور** (و$M \neq I$): في المثلثين $MIA$ و$MIB$ لدينا $MI$ ضلع مشترك، و$IA = IB$، والزاويتان عند $I$ قائمتان. إذن المثلثان متطابقان (ضلعان
          والزاوية المحصورة)، ومنه $MA = MB$. وإن كانت $M = I$ فالمساواة واضحة.
        </P>
        <P>
          {r`**(٢) نفترض $MA = MB$**: في المثلثين $MIA$ و$MIB$ الأضلاع الثلاثة متساوية ($MA = MB$ و$IA = IB$ و$MI$ مشترك)، فهما متطابقان، وبالتالي $\widehat{MIA} = \widehat{MIB}$. ولأنّ مجموعهما $180\deg$ فكلٌّ منهما $90\deg$. إذن $(MI) \perp (AB)$ و$(MI)$ يمرّ بالمنتصف: هو المحور، و$M$ عليه. ∎`}
        </P>
      </Callout>

      <Callout kind="enrich" title="إثراء: خرائط «الأقرب إليّ»">
        <P>
          المحور يقسم المستوي إلى منطقتين: كل نقطة في إحداهما أقرب إلى $A$، وكل نقطة في الأخرى أقرب إلى $B$. بتكرار الفكرة مع عشرات النقاط تُرسَم «خرائط فورونوي» التي
          تستخدمها الشركات لتحديد **أقرب مشفى أو أقرب محطة** لكل حيّ في المدينة. أمر يبدأ بمحور واحد بسيط!
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function BuildTab() {
  const A: Pt = [0, 0];
  const B: Pt = [6, 0];
  const Pp: Pt = [3, Math.sqrt(7)];
  const Qq: Pt = [3, -Math.sqrt(7)];
  const base: Item[] = [
    frame(-1.5, -3.8, 7.5, 3.8),
    { t: "seg", a: A, b: B, c: COL.ink, w: 3.4 },
    { t: "pt", p: A, l: "A", pos: "w" },
    { t: "pt", p: B, l: "B", pos: "e" },
  ];
  const arc = (c: Pt, a0: number, a1: number): Item => ({ t: "carc", c, r: 4, a0, a1, stroke: COL.muted, w: 1.8 });
  const steps: Step[] = [
    {
      title: "نبدأ بالقطعة $[AB]$",
      text: r`معنا القطعة $[AB]$ ونريد محورها. سنستعمل **الفرجار والمسطرة فقط**. أولاً نفتح الفرجار فتحة $\rho$ **أكبر من نصف $AB$** (هنا $AB = 6\cm$ فنأخذ $\rho = 4\cm$).`,
      items: [],
    },
    {
      title: "قوسان من $A$",
      text: r`نضع رأس الفرجار في $A$ ونرسم قوساً **فوق** القطعة وقوساً **تحتها**.`,
      items: [arc(A, 27, 57), arc(A, -57, -27)],
    },
    {
      title: "قوسان من $B$ بالفتحة نفسها",
      text: r`ننقل رأس الفرجار إلى $B$ ونحافظ على **الفتحة نفسها** $\rho$، ثم نرسم قوسين يقطعان القوسين السابقين.`,
      items: [arc(B, 123, 153), arc(B, -153, -123)],
    },
    {
      title: "نقطتا التقاطع",
      text: r`نسمّي نقطتي التقاطع $P$ (فوق) و$Q$ (تحت). الآن عندنا نقطتان خاصّتان جداً!`,
      items: [
        { t: "pt", p: Pp, l: "P", c: COL.axis, pos: "n" },
        { t: "pt", p: Qq, l: "Q", c: COL.axis, pos: "s" },
      ],
    },
    {
      title: "نصل $P$ بـ $Q$",
      text: r`بالمسطرة نرسم المستقيم $(PQ)$. هذا هو **محور $[AB]$**: يقطع $[AB]$ في منتصفها $M$ ويعامدها.`,
      items: [
        { t: "line", a: Pp, b: Qq, c: COL.axis, w: 3 },
        { t: "pt", p: [3, 0], l: "M", c: COL.axis, pos: "sw" },
        { t: "right", at: [3, 0], d1: B, d2: Pp, c: COL.axis },
        { t: "tick", a: A, b: [3, 0], n: 2, c: COL.axis },
        { t: "tick", a: [3, 0], b: B, n: 2, c: COL.axis },
      ],
    },
    {
      title: "لماذا ينجح الإنشاء؟",
      text: r`لأنّ $PA = PB = \rho$ فالنقطة $P$ على المحور، ولأنّ $QA = QB = \rho$ فالنقطة $Q$ على المحور أيضاً (خاصّة العدالة). والمستقيم المارّ بنقطتين من المحور هو المحور نفسه. ✔`,
      items: [],
      hl: [
        { t: "seg", a: Pp, b: A, c: COL.axis, dash: "5 4", w: 1.8 },
        { t: "seg", a: Pp, b: B, c: COL.axis, dash: "5 4", w: 1.8 },
        { t: "seg", a: Qq, b: A, c: COL.axis, dash: "5 4", w: 1.8 },
        { t: "seg", a: Qq, b: B, c: COL.axis, dash: "5 4", w: 1.8 },
        { t: "tick", a: Pp, b: A, n: 1, c: COL.axis },
        { t: "tick", a: Pp, b: B, n: 1, c: COL.axis },
        { t: "tick", a: Qq, b: A, n: 1, c: COL.axis },
        { t: "tick", a: Qq, b: B, n: 1, c: COL.axis },
      ],
    },
  ];
  return (
    <div className="space-y-5">
      <P>
        تقدّم خطوة بخطوة، أو اضغط «تشغيل تلقائي» وشاهد الإنشاء يتكوّن أمامك:
      </P>
      <Stepper steps={steps} base={base} kind="axis" alt="خطوات إنشاء محور قطعة مستقيمة بالفرجار" />
      <Callout kind="tip" title="طريقة ثانية بالمسطرة والكوس">
        <P>
          نقيس $AB$ بالمسطرة ونعيّن المنتصف $M$ (نصف الطول)، ثم نضع ضلع القائمة في الكوس على $[AB]$ ونرسم من $M$ العمود على $[AB]$. تفيد هذه الطريقة عند الرسم السريع،
          أما الفرجار فيعطي دقّة أعلى ويُظهر **سبب** صحّة الإنشاء.
        </P>
      </Callout>
      <div className="flex items-center gap-3 rounded-2xl bg-axis-soft/70 p-4 text-axis-dark">
        <Ruler size={22} />
        <span>
          تدرّب: ارسم قطعة طولها <Tx>$7\cm$</Tx> وأنشئ محورها بالفرجار، ثم تحقّق بالمسطرة أنّ المنتصف على بُعد <Tx>$3.5\cm$</Tx> من كل طرف.
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function TriTab() {
  return (
    <div className="space-y-5">
      <P>
        لكل مثلث ثلاثة أضلاع، وبالتالي ثلاثة محاور. ماذا يحدث عندما نرسمها كلها؟ اسحب رؤوس المثلث وراقب:
      </P>
      <TriangleLab mode="axis" presets={["acute", "right", "obtuse", "isos", "equi"]} />
      <Callout kind="prop" title="خاصّة وتعريف">
        <P>
          المحاور الثلاثة لأضلاع مثلث **تتلاقى في نقطة واحدة $O$**، وهي مركز الدائرة التي تمرّ برؤوس المثلث (الدائرة المحيطة بالمثلث)، ونصف قطرها $R = OA = OB = OC$.
        </P>
      </Callout>
      <Callout kind="proof" title="لماذا تتلاقى؟ (بـ ثلاثة أسطر!)">
        <P>
          {r`نرمز بـ $(d_{AB})$ و$(d_{AC})$ إلى محورَي $[AB]$ و$[AC]$. هذان المحوران غير متوازيين، فيتقاطعان في نقطة $O$. وبحسب خاصّة العدالة:`}
        </P>
        <MB>{r`O \in (d_{AB}) \Rightarrow OA = OB \qquad\qquad O \in (d_{AC}) \Rightarrow OA = OC`}</MB>
        <P>
          إذن $OB = OC$، أي أنّ $O$ تبعد البُعد نفسه عن $B$ و$C$، فهي على محور $[BC]$. المحاور الثلاثة تمرّ بـ $O$. وبما أنّ $OA = OB = OC$ فالدائرة التي مركزها $O$ ونصف قطرها $OA$ تمرّ بالرؤوس
          الثلاثة. ∎
        </P>
      </Callout>
      <Callout kind="tip" title="لرسم الدائرة المارّة برؤوس مثلث">
        <P>يكفي رسم **محوري ضلعين** فقط؛ نقطة تقاطعهما هي مركز الدائرة، والمحور الثالث يمرّ بها «مجاناً».</P>
      </Callout>
      <Callout kind="note">
        <P>
          هل تعلم؟ من أيّ ثلاث نقاط **ليست على استقامة واحدة** تمرّ دائرة وحيدة فقط، ومركزها هو $O$. أما إذا كانت النقاط الثلاث على استقامة واحدة فالمحاور متوازية ولا
          تتلاقى ولا توجد دائرة.
        </P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function WhereTab() {
  const mk = (T: typeof ACUTE): Item[] => [...triItems(T), ...axisKit(T, { circle: true, marks: false })];
  const rect: Item[] = [
    { t: "poly", pts: [[0, 0], [6, 0], [6, 8], [0, 8]], fill: "rgba(107,92,201,0.06)", stroke: COL.axis, w: 1.8, dash: "6 5" },
    { t: "poly", pts: RIGHT, fill: COL.triFill, stroke: COL.tri, w: 2.8 },
    { t: "seg", a: [6, 0], b: [0, 8], c: COL.axis, w: 2.4 },
    { t: "seg", a: [0, 0], b: [6, 8], c: COL.axis, w: 2.4, dash: "6 4" },
    { t: "pt", p: [0, 0], l: "A", pos: 225 },
    { t: "pt", p: [6, 0], l: "B", pos: 315 },
    { t: "pt", p: [0, 8], l: "C", pos: 135 },
    { t: "pt", p: [6, 8], l: "D", pos: 45 },
    { t: "pt", p: [3, 4], l: "M", c: COL.axis, pos: "e" },
    { t: "tick", a: [0, 0], b: [3, 4], n: 1, c: COL.axis },
    { t: "tick", a: [6, 0], b: [3, 4], n: 1, c: COL.axis },
    { t: "tick", a: [0, 8], b: [3, 4], n: 1, c: COL.axis },
    { t: "tick", a: [6, 8], b: [3, 4], n: 1, c: COL.axis },
    { t: "right", at: [0, 0], d1: [6, 0], d2: [0, 8], c: COL.ink },
  ];
  return (
    <div className="space-y-5">
      <P>
        نقطة $O$ لا تقع دائماً في المكان نفسه! موضعها يتغيّر بحسب **نوع المثلث**. شاهد الحالات الثلاث (الدائرة المحيطة مرسومة بالخط المتقطّع):
      </P>
      <Grid cols={3}>
        <Panel title="مثلث حاد الزوايا" kind="axis">
          <Fig items={mk(ACUTE)} w={320} maxH={280} pad={30} alt="مثلث حاد الزوايا ومركز دائرته المحيطة داخله" />
          <p className="px-3 pb-3 text-center text-sm text-ink-2">
            <Tx>$O$</Tx> **داخل** المثلث
          </p>
        </Panel>
        <Panel title="مثلث قائم الزاوية" kind="axis">
          <Fig items={mk(RIGHT)} w={320} maxH={280} pad={30} alt="مثلث قائم الزاوية ومركز دائرته المحيطة في منتصف الوتر" />
          <p className="px-3 pb-3 text-center text-sm text-ink-2">
            <Tx>$O$</Tx> **منتصف الوتر**
          </p>
        </Panel>
        <Panel title="مثلث منفرج الزاوية" kind="axis">
          <Fig items={mk(OBTUSE)} w={320} maxH={280} pad={30} alt="مثلث منفرج الزاوية ومركز دائرته المحيطة خارجه" />
          <p className="px-3 pb-3 text-center text-sm text-ink-2">
            <Tx>$O$</Tx> **خارج** المثلث
          </p>
        </Panel>
      </Grid>

      <Callout kind="prop" title="خلاصة الموضع">
        <ul className="list-disc space-y-1 ps-6 leading-9">
          <li>مثلث حاد الزوايا ← $O$ في **الداخل**.</li>
          <li>مثلث قائم الزاوية ← $O$ هي **منتصف الوتر** (الضلع المقابل للزاوية القائمة).</li>
          <li>مثلث منفرج الزاوية ← $O$ في **الخارج**، في الجهة المقابلة للرأس المنفرج بالنسبة إلى أطول ضلع.</li>
        </ul>
      </Callout>

      <H kind="axis" sub="لماذا منتصف الوتر بالذات؟">إثراء: المثلث القائم نصف مستطيل</H>
      <div className="grid items-center gap-5 md:grid-cols-[1fr_1.2fr]">
        <FigCard items={rect} w={320} maxH={320} alt="مثلث قائم مكمّل إلى مستطيل قطراه متساويان ومتناصفان" />
        <div>
          <P>
            أكمل المثلث القائم $ABC$ (قائم في $A$) إلى المستطيل $ABDC$. قطرا المستطيل $[BC]$ و$[AD]$ **متساويان ومتناصفان** في $M$. إذن:
          </P>
          <MB>{r`MA = MB = MC = MD = \frac{BC}{2}`}</MB>
          <P>
            فالنقطة $M$ تبعد البُعد نفسه عن $A$ و$B$ و$C$، أي هي مركز الدائرة المحيطة، وهي منتصف الوتر. ونستنتج خاصّة جميلة:
            **في المثلث القائم، المتوسط المرسوم من رأس القائمة يساوي نصف الوتر**.
          </P>
        </div>
      </div>
      <Callout kind="tip" title="جرّبها في المختبر">
        <P>ارجع إلى التبويب السابق، واضغط «قائم في A»: سترى $O$ تقع تماماً على منتصف $[BC]$، ثم اسحب $A$ قليلاً لتخرج $O$ من الضلع إلى الداخل أو الخارج.</P>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function ExTab() {
  const V: [Pt, Pt, Pt] = [
    [0.3, 0.2],
    [7.2, 0.9],
    [3.4, 5.4],
  ];
  const villages: Item[] = [
    ...triItems(V, ["A", "B", "C"], { fill: "rgba(51,91,123,0.04)", dash: "6 5", w: 2 }),
    ...axisKit(V, { sides: [0, 1], center: true, olabel: "P" }),
  ];
  return (
    <div className="space-y-6">
      <Callout kind="ex" title="مثال ١: البئر العادل">
        <P>
          ثلاث قرى $A$ و$B$ و$C$ ليست على استقامة واحدة. نريد حفر بئر $P$ تبعد المسافة نفسها عن القرى الثلاث. أين نحفره؟
        </P>
        <div className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
          <div>
            <P>
              **الحل:** المطلوب $PA = PB = PC$.
            </P>
            <ul className="list-disc space-y-1 ps-6 leading-9 text-ink-2">
              <li>
                <Tx>$PA = PB$ ⟸ $P$ تقع على محور $[AB]$.</Tx>
              </li>
              <li>
                <Tx>$PB = PC$ ⟸ $P$ تقع على محور $[BC]$.</Tx>
              </li>
            </ul>
            <P>
              نرسم المحورين، وتقاطعهما هو موقع البئر $P$ (مركز الدائرة المارّة بالقرى الثلاث). وسيكون أيضاً على محور $[AC]$.
            </P>
          </div>
          <FigCard items={villages} w={320} maxH={290} alt="ثلاث قرى ومحورا ضلعين يتقاطعان في موقع البئر" />
        </div>
      </Callout>

      <Callout kind="ex" title="مثال ٢: متى يمرّ محور $[BC]$ بالرأس $A$؟">
        <P>
          في المثلث $ABC$ كان $AB = AC$. برهن أنّ محور $[BC]$ يمرّ بالرأس $A$.
        </P>
        <P>
          **الحل:** لأنّ $AB = AC$ فالنقطة $A$ تبعد البُعد نفسه عن $B$ و$C$، إذن هي على محور $[BC]$ (الاتجاه العكسي لخاصّة العدالة). ∎ ونستنتج أنّ المثلث المتساوي الساقين
          يملك محوراً «مميّزاً» يمرّ برأسه.
        </P>
      </Callout>

      <Callout kind="ex" title="مثال ٣: حساب بسيط">
        <P>
          في المثلث $ABC$ يقطع محور $[AB]$ الضلع $[BC]$ في $D$، وكان $AD = 5\cm$ و$DC = 4\cm$. احسب $BC$.
        </P>
        <P>
          **الحل:** $D$ على محور $[AB]$ إذن $DB = DA = 5\cm$. ولأنّ $D \in [BC]$:
        </P>
        <MB>{r`BC = BD + DC = 5 + 4 = 9\cm`}</MB>
      </Callout>

      <Quiz
        kind="axis"
        items={[
          {
            q: "أيّ العبارات تعرّف محور قطعة مستقيمة تعريفاً صحيحاً؟",
            opts: ["المستقيم العمودي عليها", "المستقيم المارّ بمنتصفها", "المستقيم العمودي عليها والمارّ بمنتصفها", "المستقيم المارّ بطرفها"],
            a: 2,
            why: "المحور يجمع الشرطين: **عمودي** + **يمرّ بالمنتصف**. كل شرط وحده لا يكفي.",
          },
          {
            q: r`النقطة $M$ على محور $[AB]$ و$MA = 7\cm$. إذن $MB$ يساوي:`,
            opts: [r`$3.5\cm$`, r`$7\cm$`, r`$14\cm$`, "لا يمكن تحديده"],
            a: 1,
            why: r`خاصّة العدالة: كل نقطة على المحور تبعد عن الطرفين بُعدين متساويين، فـ $MB = MA = 7\cm$.`,
          },
          {
            q: "مركز الدائرة المارّة برؤوس مثلث منفرج الزاوية يقع:",
            opts: ["داخل المثلث", "على أحد أضلاعه", "خارج المثلث", "عند أحد الرؤوس"],
            a: 2,
            why: "في المثلث المنفرج تقع $O$ خارجه (وفي القائم على منتصف الوتر، وفي الحاد داخله).",
          },
          {
            q: r`$ABC$ قائم في $A$ وطول وتره $BC = 10\cm$. نصف قطر دائرته المحيطة:`,
            opts: [r`$10\cm$`, r`$5\cm$`, r`$20\cm$`, r`$2.5\cm$`],
            a: 1,
            why: r`مركزها منتصف الوتر، ونصف القطر $R = \dfrac{BC}{2} = \dfrac{10}{2} = 5\cm$.`,
          },
        ]}
      />
      <Reveal label="تحدٍّ سريع" kind="axis">
        <P>
          {r`هل يمكن أن تقع $O$ على أحد **رؤوس** المثلث؟ فكّر: $OA = OB = OC = R > 0$ فلا يمكن أن تنطبق $O$ على رأس لأنّ بُعدها عن ذلك الرأس يساوي صفراً بينما $R$ موجب. إذن **لا**، أبداً.`}
        </P>
      </Reveal>
    </div>
  );
}

export const axisSection: Section = {
  id: "axis",
  title: "الدرس ١ · المحور",
  short: "المحور",
  kind: "axis",
  icon: <span className="font-bold">⟂</span>,
  tagline: "محور ضلع في المثلث — المستقيم العمودي المارّ بالمنتصف، ومركز الدائرة المحيطة.",
  tabs: [
    { id: "def", title: "ما هو المحور؟", render: amWrap(DefTab) },
    { id: "equi", title: "خاصّة العدالة", render: amWrap(EquiTab) },
    { id: "build", title: "الإنشاء بالفرجار", render: amWrap(BuildTab) },
    { id: "tri", title: "محاور المثلث ودائرته", render: amWrap(TriTab) },
    { id: "where", title: "أين تقع O؟", render: amWrap(WhereTab) },
    { id: "ex", title: "أمثلة وتدريب", render: amWrap(ExTab) },
  ],
};
