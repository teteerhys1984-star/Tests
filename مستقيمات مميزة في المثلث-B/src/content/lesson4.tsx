import { r, M } from "../components/KMath";
import { P, Li, H2, Card, Callout, Fig, Collapse, QuickCheck, type TabDef, KIND } from "../components/ui";
import { TriangleLab } from "../components/TriangleLab";
import { AngleBisectorLab } from "../components/labs";
import { CompassAngle, IncenterProof, BisectorRatioLab, DefFigure } from "../components/figs";

const C = KIND.bis.color;
const D = KIND.bis.dark;

export const lesson4: TabDef[] = [
  {
    id: "l4-intro",
    label: "تمهيد: طيّ الورقة",
    icon: "📄",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="الدرس الرابع — منصّف زاوية مثلث">اطوِ الورقة فتنطبق الضلعان</H2>
          <P>{r`ارسم زاوية على ورقة شفافة ثم اطوها بحيث ينطبق ضلعاها أحدهما على الآخر. **خط الطيّ** يقسم الزاوية إلى زاويتين متطابقتين: إنه **منصّف الزاوية**. ولنجرّب ذلك رقميًّا: دوّر نصف المستقيم حتى تتساوى الزاويتان.`}</P>
          <AngleBisectorLab focus="angles" />
        </Card>
      </div>
    ),
  },
  {
    id: "l4-def",
    label: "التعريف والرموز",
    icon: "📘",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>تعريف منصّف الزاوية</H2>
          <Callout type="def" title="تعريف" color={C}>
            <P>{r`**منصّف** الزاوية $\widehat{A}$ هو **المستقيم المارّ بالنقطة $A$ ويقسم هذه الزاوية إلى زاويتين متساويتين** في القياس.`}</P>
          </Callout>
          <div className="grid items-center gap-4 md:grid-cols-2">
            <Fig caption="(AD) منصّف الزاوية Â: القوسان المتماثلان يدلّان على تساوي الزاويتين.">
              <DefFigure kind="bis" />
            </Fig>
            <div className="space-y-2">
              <P>{r`في الشكل: $\widehat{BAD}=\widehat{DAC}$ ، وقياس كل منهما نصف $\widehat{BAC}$ .`}</P>
              <M block t={r`\widehat{BAD}=\widehat{DAC}=\dfrac{\widehat{BAC}}{2}`} />
              <P>{r`المنصّف هو أيضًا **محور تناظر** للزاوية: ينقل أحد ضلعيها إلى الآخر.`}</P>
            </div>
          </div>
        </Card>
        <Callout type="note" title="ملاحظات">
          <ul className="list-disc space-y-1 pr-6">
            <Li>{r`لكل مثلث **ثلاثة منصّفات** (واحد لكل زاوية)، وهي كلها داخل المثلث.`}</Li>
            <Li>{r`المنصّف **يمرّ بالرأس** دائمًا (بعكس محور الضلع)، لكنه **لا يمرّ بالضرورة بمنتصف** الضلع المقابل ولا هو عمودي عليه (بعكس المتوسط والارتفاع).`}</Li>
            <Li>{r`نرمز لزاويتين متساويتين بقوسين متماثلين.`}</Li>
          </ul>
        </Callout>
      </div>
    ),
  },
  {
    id: "l4-compass",
    label: "الرسم بالفرجار",
    icon: "🧭",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="بدقة تامّة ودون منقلة">رسم منصّف زاوية</H2>
          <CompassAngle />
        </Card>
        <Callout type="tip" title="السرّ">
          <P>{r`الرباعي $AEPF$ **طائرة ورقية** ( $AE = AF$ و $PE = PF$ ) ، والمستقيم $(AP)$ هو محور تناظرها: لذلك ينصّف الزاوية عند $A$ .`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l4-dist",
    label: "خاصة البُعد عن الضلعين",
    icon: "⭐",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>نقاط المنصّف متساوية البُعد عن ضلعَي الزاوية</H2>
          <Callout type="prop" title="خاصة وعكسها" color={C}>
            <P>{r`كل نقطة على منصّف زاوية تبعد المسافة نفسها عن ضلعيها. والعكس صحيح: كل نقطة داخل الزاوية تبعد المسافة نفسها عن ضلعيها تقع على منصّفها.`}</P>
          </Callout>
          <AngleBisectorLab focus="dist" />
        </Card>
        <Collapse title="لماذا؟ البرهان" color={C} icon="🧠">
          <P>{r`ليكن $P$ على منصّف $\widehat{A}$ ، وليكن $H$ و $K$ مسقطيه على الضلعين. المثلثان القائمان $AHP$ و $AKP$ فيهما: الوتر $AP$ مشترك، و $\widehat{HAP}=\widehat{KAP}$ (المنصّف). فهما متطابقان، إذن $PH = PK$ ∎`}</P>
        </Collapse>
        <Callout type="note" title="مقارنة جميلة مع الدرس الأول">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl p-3" style={{ background: KIND.perp.soft }}>
              <b style={{ color: KIND.perp.dark }}>محور قطعة</b>
              <div>مجموعة النقاط المتساوية البُعد عن <b>نقطتين</b> (طرفَي القطعة).</div>
            </div>
            <div className="rounded-2xl p-3" style={{ background: KIND.bis.soft }}>
              <b style={{ color: D }}>منصّف زاوية</b>
              <div>مجموعة النقاط المتساوية البُعد عن <b>مستقيمين</b> (ضلعَي الزاوية).</div>
            </div>
          </div>
        </Callout>
      </div>
    ),
  },
  {
    id: "l4-concur",
    label: "تلاقي المنصّفات I",
    icon: "🎯",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>المنصّفات الثلاثة تلتقي في نقطة واحدة</H2>
          <Callout type="prop" title="خاصة وتعريف" color={C}>
            <P>{r`المنصّفات الثلاثة لزوايا المثلث **تلتقي في نقطة واحدة** $I$ . النقطة $I$ هي **مركز الدائرة الماسّة لأضلاع المثلث داخلًا** (الدائرة الداخلة).`}</P>
          </Callout>
          <P>{r`**للتحديد يكفي منصّفا زاويتين**: نقطة تقاطعهما هي مركز الدائرة الداخلة.`}</P>
        </Card>
        <Card>
          <H2 accent={C}>🔬 مختبر المنصّفات والدائرة الداخلة</H2>
          <TriangleLab kinds={["bis"]} circles presets={["acute", "obtuse", "right", "isosceles", "equilateral"]} readouts={["type", "I"]} accent={D} />
        </Card>
        <Callout type="warn" title="لا تخلط بين الدائرتين">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl p-3" style={{ background: KIND.perp.soft }}>
              <b style={{ color: KIND.perp.dark }}>الدائرة المحيطة</b>
              <P>{r`مركزها $O$ = تلاقي **المحاور** ، وتمرّ بـ**الرؤوس**، وقد يقع مركزها خارج المثلث.`}</P>
            </div>
            <div className="rounded-2xl p-3" style={{ background: KIND.bis.soft }}>
              <b style={{ color: D }}>الدائرة الداخلة</b>
              <P>{r`مركزها $I$ = تلاقي **المنصّفات** ، وتمسّ **الأضلاع**، ومركزها داخل المثلث دائمًا.`}</P>
            </div>
          </div>
        </Callout>
      </div>
    ),
  },
  {
    id: "l4-proof",
    label: "لماذا تتلاقى؟",
    icon: "🧠",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="نفكّر بالبُعد عن الأضلاع بدل الزوايا.">برهان تلاقي المنصّفات</H2>
          <IncenterProof />
        </Card>
      </div>
    ),
  },
  {
    id: "l4-ex",
    label: "أمثلة وتدريب",
    icon: "✏️",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>مثال محلول: زوايا حول مركز الدائرة الداخلة</H2>
          <Callout type="ex" title="المسألة">
            <P>{r`$ABC$ مثلث فيه $\widehat{B}=40^\circ$ و $\widehat{C}=70^\circ$ ، و $I$ تقاطع منصّفي $\widehat{B}$ و $\widehat{C}$ . احسب $\widehat{A}$ و $\widehat{BIC}$ .`}</P>
          </Callout>
          <P>{r`**الخطوة 1:** مجموع زوايا المثلث $180^\circ$ :`}</P>
          <M block t={r`\widehat{A}=180^\circ-40^\circ-70^\circ=70^\circ`} />
          <P>{r`**الخطوة 2:** $(BI)$ و $(CI)$ منصّفان فـ :`}</P>
          <M block t={r`\widehat{IBC}=\dfrac{40^\circ}{2}=20^\circ\qquad \widehat{ICB}=\dfrac{70^\circ}{2}=35^\circ`} />
          <P>{r`**الخطوة 3:** في المثلث $IBC$ :`}</P>
          <M block t={r`\widehat{BIC}=180^\circ-20^\circ-35^\circ=125^\circ`} />
          <Callout type="tip" title="اختصار ذكي">
            <P>{r`دائمًا: $\widehat{BIC}=90^\circ+\dfrac{\widehat{A}}{2}=90^\circ+35^\circ=125^\circ$ ✓`}</P>
          </Callout>
        </Card>
        <Card>
          <H2 accent={C}>مثال: رسم المثلث ومنصّفاته</H2>
          <P>{r`مثلث $ABC$ فيه $BC = 7\ \text{cm}$ و $\widehat{B}=36^\circ$ و $\widehat{C}=64^\circ$ . نرسم $[BC]$ ثم نرسم الزاويتين $36^\circ$ في $B$ و $64^\circ$ في $C$ فيتقاطع ضلعاهما في $A$ ، حيث $\widehat{A}=180^\circ-36^\circ-64^\circ=80^\circ$ . ثم نرسم منصّفات الزوايا الثلاث بالفرجار: تلتقي في $I$ .`}</P>
        </Card>
        <QuickCheck
          accent={C}
          qs={[
            { q: r`$\widehat{A}=80^\circ$ ، و $(AD)$ منصّف $\widehat{A}$ . قياس $\widehat{BAD}$ يساوي:`, opts: [r`$80^\circ$`, r`$40^\circ$`, r`$20^\circ$`, r`$160^\circ$`], ans: 1, why: r`$\widehat{BAD}=\dfrac{80^\circ}{2}=40^\circ$ .` },
            { q: r`في المثلث $ABC$ : $\widehat{B}=50^\circ$ و $\widehat{C}=60^\circ$ ، فإنّ $\widehat{BIC}$ يساوي:`, opts: [r`$110^\circ$`, r`$115^\circ$`, r`$125^\circ$`, r`$130^\circ$`], ans: 2, why: r`$\widehat{A}=70^\circ$ ، إذن $\widehat{BIC}=90^\circ+35^\circ=125^\circ$ (أو $180^\circ-25^\circ-30^\circ$ ).` },
            { q: r`مركز الدائرة الداخلة لمثلث منفرج الزاوية:`, opts: ["خارجه", "داخله دائمًا", "على أحد الأضلاع", "يعتمد على القياس"], ans: 1, why: "المنصّفات الثلاثة داخل المثلث مهما كان نوعه، فنقطة تلاقيها داخله دائمًا." },
          ]}
        />
      </div>
    ),
  },
  {
    id: "l4-enrich",
    label: "إثراء",
    icon: "🚀",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#7b6bd6" sub="أبعد من الكتاب">نظرية المنصّف الداخلي</H2>
          <P>{r`المنصّف لا يقسم الضلع المقابل إلى نصفين، لكنه يقسمه **بنسبة** الضلعين المجاورين للزاوية: إذا كان $D$ موقع المنصّف من $A$ على $[BC]$ فإنّ:`}</P>
          <M block t={r`\dfrac{BD}{DC}=\dfrac{AB}{AC}`} />
          <BisectorRatioLab />
        </Card>
        <Card>
          <H2 accent="#7b6bd6">نصف قطر الدائرة الداخلة</H2>
          <P>{r`إذا كانت مساحة المثلث $S$ ونصف محيطه $p$ فإنّ نصف قطر الدائرة الداخلة:`}</P>
          <M block t={r`r=\dfrac{S}{p}\qquad\text{,}\qquad p=\dfrac{a+b+c}{2}`} />
          <P>{r`مثال: المثلث $13,\ 13,\ 10$ : $S = 60$ و $p = 18$ فـ $r = \dfrac{60}{18}=\dfrac{10}{3}$ . أمّا نصف قطر الدائرة المحيطة فهو $R=\dfrac{169}{24}$ ، ودائمًا $R \geq 2r$ (متراجحة أويلر).`}</P>
          <Callout type="enrich" title="جملة تُحفظ">
            <P>{r`**منصّف الزاوية** يحرس **الزوايا** و**البُعد عن الأضلاع**، و**المحور** يحرس **الأضلاع** و**البُعد عن الرؤوس**!`}</P>
          </Callout>
        </Card>
      </div>
    ),
  },
];
