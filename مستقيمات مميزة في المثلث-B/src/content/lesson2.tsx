import { r, M } from "../components/KMath";
import { P, Li, H2, Card, Callout, Fig, QuickCheck, type TabDef, KIND } from "../components/ui";
import { TriangleLab } from "../components/TriangleLab";
import { Canvas, Poly } from "../components/svg";
import { TriBase, AltLine } from "../components/TriangleLab";
import { ShortestDistanceLab, OrthocentricSystem } from "../components/labs";
import { AltProof, ReflectionFig, DefFigure } from "../components/figs";
import { PRESETS } from "../components/TriangleLab";
import { derive } from "../lib/geo";

const C = KIND.alt.color;
const D = KIND.alt.dark;

function AltTrio() {
  const items: [string, string][] = [
    ["acute", "حاد الزوايا: الارتفاعات الثلاثة داخل المثلث"],
    ["right", "قائم في A: ارتفاعان هما ضلعا القائمة، والثالث داخلي"],
    ["obtuse", "منفرج في A: ارتفاعا B و C خارج المثلث"],
  ];
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {items.map(([k, cap]) => {
        const t = PRESETS[k].t;
        const g = derive(t);
        return (
          <Fig key={k} caption={cap}>
            <Canvas w={300} h={240} box={[0, -1.5, 12, 7.9]} center={g.G} label={cap}>
              <Poly pts={[t.A, t.B, t.C]} fill="#e5ecfa" fillOp={0.7} stroke="#33415c" w={2.4} />
              <TriBase t={t} labels fill="none" stroke="none" />
              {[0, 1, 2].map((i) => <AltLine key={i} t={t} i={i} />)}
            </Canvas>
          </Fig>
        );
      })}
    </div>
  );
}

export const lesson2: TabDef[] = [
  {
    id: "l2-intro",
    label: "تمهيد: أقصر طريق",
    icon: "🏊",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="الدرس الثاني — ارتفاع مثلث">سبّاح يريد الوصول إلى الشاطئ بأسرع ما يمكن</H2>
          <P>{r`يقف سبّاح في النقطة $A$ ، والشاطئ مستقيم $(BC)$ . أيّ نقطة $P$ من الشاطئ يقصدها لتكون المسافة $AP$ **أقصر ما يمكن**؟ حرّك النقطة $P$ وانظر.`}</P>
          <ShortestDistanceLab />
        </Card>
        <Callout type="tip" title="ماذا اكتشفنا؟">
          <P>{r`أقصر مسافة من نقطة إلى مستقيم هي القطعة **العمودية** على المستقيم. هذه القطعة هي ما نسمّيه في المثلث **الارتفاع**: بُعد الرأس عن الضلع المقابل.`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l2-def",
    label: "التعريف والرموز",
    icon: "📘",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>تعريف ارتفاع المثلث</H2>
          <Callout type="def" title="تعريف" color={C}>
            <P>{r`**ارتفاع** مثلث هو **المستقيم المارّ بأحد رؤوسه والعمودي على الضلع المقابل** لهذا الرأس.`}</P>
          </Callout>
          <div className="grid items-center gap-4 md:grid-cols-2">
            <Fig caption="(d) ارتفاع المثلث من الرأس A، و P موقع الارتفاع (مسقط A على (BC)).">
              <DefFigure kind="alt" />
            </Fig>
            <div className="space-y-2">
              <P>{r`في الشكل: $(d)$ مارّ بـ $A$ وعمودي على $(BC)$ في $P$ .`}</P>
              <P>{r`نسمّي $P$ **موقع الارتفاع** أو **مسقط** $A$ على $(BC)$ . ونقول أحيانًا إنّ القطعة $[AP]$ هي «الارتفاع» المرسوم من $A$ ، وطولها $AP$ هو بُعد $A$ عن الضلع.`}</P>
            </div>
          </div>
        </Card>
        <Callout type="note" title="مفتاح الفهم">
          <ul className="list-disc space-y-1 pr-6">
            <Li>{r`للمثلث **ثلاثة ارتفاعات** (واحد من كل رأس).`}</Li>
            <Li>{r`الارتفاع **لا يمرّ بالضرورة بمنتصف** الضلع المقابل (هنا الفرق عن المتوسط والمحور).`}</Li>
            <Li>{r`قد يقع الارتفاع **خارج** المثلث إذا كانت زاوية القاعدة منفرجة، فنمدّ الضلع بخط متقطّع.`}</Li>
          </ul>
        </Callout>
        <Callout type="enrich" title="لماذا نحتاج الارتفاع؟ — المساحة!">
          <P>{r`مساحة المثلث تساوي نصف جداء طول ضلع في الارتفاع المتعلّق به:`}</P>
          <M block t={r`S=\dfrac{BC\times AP}{2}`} />
        </Callout>
      </div>
    ),
  },
  {
    id: "l2-types",
    label: "ارتفاعات المثلث",
    icon: "📐",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>أين تقع الارتفاعات الثلاثة؟</H2>
          <AltTrio />
        </Card>
        <Callout type="tip" title="كيف نرسم الارتفاع عندما يقع خارج المثلث؟">
          <P>{r`نمدّ حامل الضلع المقابل (نصف المستقيم) ثم نضع **مثلثًا قائمًا (مثلث الرسم)** بحيث يستند ضلع القائمة إلى هذا الحامل ويمرّ الضلع الآخر بالرأس. في المثلث المنفرج في $A$ لرسم الارتفاع من $B$ نمدّد $[CA)$ .`}</P>
        </Callout>
        <QuickCheck
          accent={C}
          qs={[
            { q: r`في مثلث قائم في $A$ ، الارتفاع المرسوم من $B$ هو:`, opts: [r`$(BC)$`, r`$(AB)$`, r`$(BA)$ نفسه لأنّه ضلع القائمة ⟂ $(AC)$`, r`لا يوجد`], ans: 2, why: r`المستقيم $(BA)$ مارّ بـ $B$ وعمودي على $(AC)$ (الضلع المقابل لـ $B$)، فهو الارتفاع.` },
            { q: r`متى يقع ارتفاع المثلث خارجه؟`, opts: ["في المثلث الحاد", "عند وجود زاوية منفرجة في قاعدة الارتفاع", "في المثلث القائم فقط", "لا يقع أبدًا"], ans: 1, why: r`في المثلث المنفرج في $A$ ، الارتفاعان المرسومان من $B$ و $C$ يقعان خارج المثلث.` },
          ]}
        />
      </div>
    ),
  },
  {
    id: "l2-concur",
    label: "تلاقي الارتفاعات H",
    icon: "🎯",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>الارتفاعات الثلاثة تلتقي في نقطة واحدة</H2>
          <Callout type="prop" title="خاصة وتعريف" color={C}>
            <P>{r`الارتفاعات الثلاثة في المثلث **تلتقي في نقطة واحدة** $H$ ، تُسمّى **مركز تعامد المثلث**.`}</P>
          </Callout>
          <P>{r`**لتحديد $H$ يكفي رسم ارتفاعين**: نقطة تقاطعهما هي $H$ .`}</P>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-separate border-spacing-y-2 text-center">
              <thead><tr className="text-sm text-slate-500"><th>المثلث</th><th>موقع H</th></tr></thead>
              <tbody>
                <tr style={{ background: KIND.alt.soft }}><td className="rounded-r-xl p-3 font-bold">حاد الزوايا</td><td className="rounded-l-xl p-3">داخل المثلث</td></tr>
                <tr style={{ background: "#f6efe8" }}><td className="rounded-r-xl p-3 font-bold">منفرج في A</td><td className="rounded-l-xl p-3">خارج المثلث (فوق A)</td></tr>
                <tr style={{ background: KIND.alt.soft }}><td className="rounded-r-xl p-3 font-bold">قائم في A</td><td className="rounded-l-xl p-3">تنطبق على الرأس A</td></tr>
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <H2 accent={C}>🔬 مختبر الارتفاعات</H2>
          <TriangleLab kinds={["alt"]} circles={false} presets={["acute", "obtuse", "right", "isosceles"]} readouts={["type", "H"]} accent={D} />
        </Card>
      </div>
    ),
  },
  {
    id: "l2-proof",
    label: "لماذا تتلاقى؟",
    icon: "🧠",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="نستعين بدرس المحاور! الارتفاعات ستتحوّل إلى محاور في مثلث أكبر.">البرهان بالأشكال المتحركة</H2>
          <AltProof />
        </Card>
        <Callout type="tip" title="جمال البرهان">
          <P>{r`المثلث الجديد $MNP$ يُسمّى **المثلث المُكمِّل** لـ $ABC$ ، ومنتصفات أضلاعه هي رؤوس $ABC$ . وهكذا تحوّلت مسألة الارتفاعات إلى مسألة المحاور التي أثبتناها في الدرس الأول.`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l2-ex",
    label: "أمثلة: رسم H",
    icon: "✏️",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>مثال 1: مثلث منفرج</H2>
          <Callout type="ex" title="المسألة">
            <P>{r`ارسم مثلثًا $ABC$ زاويته $\widehat{A}$ منفرجة، وعيّن نقطة تلاقي ارتفاعاته $H$ .`}</P>
          </Callout>
          <ol className="list-decimal space-y-1 pr-6 text-[1.02rem] leading-9">
            <Li>{r`نرسم الارتفاع من $A$ عموديًّا على $(BC)$ .`}</Li>
            <Li>{r`لرسم الارتفاع من $B$ نمدّد نصف المستقيم $[CA)$ ثم نرسم من $B$ عمودًا عليه.`}</Li>
            <Li>{r`يتقاطع الارتفاعان في $H$ ، وهي خارج المثلث (لاحظ ذلك!).`}</Li>
          </ol>
        </Card>
        <Card>
          <H2 accent={C}>مثال 2: المثلثات المتبادلة</H2>
          <Callout type="ex" title="المسألة">
            <P>{r`$[AL]$ و $[CK]$ ارتفاعان في المثلث $ABC$ ، و $H$ هي نقطة تلاقي ارتفاعاته. أين تقع نقطة تلاقي ارتفاعات المثلث $AHC$ ؟`}</P>
          </Callout>
          <P>{r`في المثلث $AHC$ : $(CH)=(CK)\perp(AB)$ إذن $[AB]$ هو الارتفاع من $A$ . و $(AH)=(AL)\perp(CB)$ إذن $[CB]$ هو الارتفاع من $C$ . يتقاطع هذان الارتفاعان في $B$ ، فنقطة تلاقي ارتفاعات $AHC$ هي **$B$** .`}</P>
          <H2 accent={C} sub="اختر أحد المثلثات الأربعة وانظر أين يقع مركز تعامده!">🔬 المنظومة المتعامدة: أربع نقاط، كلٌّ منها مركز تعامد الثلاث الأخرى</H2>
          <OrthocentricSystem />
        </Card>
        <QuickCheck
          accent={C}
          qs={[
            { q: r`$H$ مركز تعامد المثلث $ABC$ . مركز تعامد المثلث $BHC$ هو:`, opts: [r`$A$`, r`$B$`, r`$C$`, r`$H$`], ans: 0, why: r`في المثلث $BHC$ : $(CH)\perp(AB)$ و $(BH)\perp(AC)$ ، فالارتفاع من $B$ هو $(BA)$ والارتفاع من $C$ هو $(CA)$ ، وهما يتقاطعان في $A$ .` },
            { q: r`كم ارتفاعًا يلزم رسمه لتحديد $H$ ؟`, opts: ["ارتفاع واحد", "ارتفاعان", "ثلاثة ارتفاعات", "لا يمكن تحديدها"], ans: 1, why: "ارتفاعان يتقاطعان في نقطة وحيدة هي H، والارتفاع الثالث يمرّ بها حتمًا (ويمكن رسمه للتحقق)." },
          ]}
        />
      </div>
    ),
  },
  {
    id: "l2-enrich",
    label: "إثراء",
    icon: "🚀",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#7b6bd6" sub="أبعد من الكتاب">أسرار الارتفاعات</H2>
          <Callout type="enrich" title="1) أطول ضلع ⇔ أقصر ارتفاع">
            <P>{r`لأنّ $S=\dfrac{a\times h_a}{2}=\dfrac{b\times h_b}{2}=\dfrac{c\times h_c}{2}$ فإنّ الجداءات $a\,h_a$ و $b\,h_b$ و $c\,h_c$ متساوية جميعًا ($=2S$). فإذا كان الضلع أطول كان الارتفاع المتعلّق به أقصر.`}</P>
            <P>{r`مثال: مثلث أضلاعه $13,\ 13,\ 10$ مساحته $60$ ؛ الارتفاع على $10$ هو $12$ ، أمّا على $13$ فهو $\dfrac{120}{13}\approx 9.23$ .`}</P>
          </Callout>
          <Callout type="enrich" title="2) صور H تقع على الدائرة المحيطة">
            <P>{r`إذا عكسنا $H$ بالنسبة إلى كل ضلع من أضلاع المثلث فإنّ الصور الثلاث $H_1, H_2, H_3$ تقع على **الدائرة المحيطة** بالمثلث!`}</P>
            <Fig caption="النقاط H₁ و H₂ و H₃ (صور H بالنسبة إلى الأضلاع الثلاثة) تقع على الدائرة المحيطة (المحاور).">
              <ReflectionFig />
            </Fig>
          </Callout>
        </Card>
      </div>
    ),
  },
];
