import { r, M } from "../components/KMath";
import { P, Li, H2, Card, Callout, Fig, Collapse, QuickCheck, type TabDef, KIND } from "../components/ui";
import { TriangleLab } from "../components/TriangleLab";
import { PlumbLab, SixTriangles } from "../components/labs";
import { CentroidProof, DefFigure } from "../components/figs";
import { Canvas, Poly, Seg, Pt, Ticks } from "../components/svg";
import { pt, add, mid, sub, derive } from "../lib/geo";

const C = KIND.med.color;
const D = KIND.med.dark;

/** parallelogram ABCD example (p.61) */
function ParaFig() {
  const A = pt(0, 0);
  const B = pt(6, 0);
  const Dd = pt(2, 3.6);
  const Cc = add(B, sub(Dd, A));
  const O = mid(A, Cc);
  const Mm = mid(A, B);
  const g = derive({ A: B, B: Cc, C: A }); // triangle ABC with G as centroid
  return (
    <Canvas w={440} h={290} box={[-1, -1, 9.6, 4.8]} center={O} label="متوازي أضلاع ومتوسطان">
      <Poly pts={[A, B, Cc, Dd]} fill="#e5ecfa" fillOp={0.7} stroke="#33415c" w={2.4} />
      <Seg a={Dd} b={B} c="#64748b" w={1.8} dash="6 4" />
      <Seg a={A} b={Cc} c="#64748b" w={1.8} dash="6 4" />
      <Seg a={Cc} b={Mm} c={C} w={2.6} />
      <Seg a={B} b={O} c={C} w={2.6} />
      <Ticks a={A} b={Mm} n={2} c={D} />
      <Ticks a={Mm} b={B} n={2} c={D} />
      <Ticks a={A} b={O} n={1} c={D} />
      <Ticks a={O} b={Cc} n={1} c={D} />
      <Pt p={A} l="A" dir="sw" />
      <Pt p={B} l="B" dir="se" />
      <Pt p={Cc} l="C" dir="ne" />
      <Pt p={Dd} l="D" dir="nw" />
      <Pt p={O} l="O" dir="nw" off={15} c={D} r={3.5} />
      <Pt p={Mm} l="M" dir="s" off={15} c={D} r={3.5} />
      <Pt p={g.G} l="G" dir="e" off={15} c={C} r={6} />
    </Canvas>
  );
}

export const lesson3: TabDef[] = [
  {
    id: "l3-intro",
    label: "تمهيد: نقطة التوازن",
    icon: "⚖️",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="الدرس الثالث — المتوسط في المثلث">قصّ مثلثًا من الكرتون وعلّقه!</H2>
          <P>{r`خذ صفيحة مثلثية متجانسة وعلّقها من نقطة قرب أحد رؤوسها بخيط شاقول (خيط ينتهي بثقل). سيمرّ الخيط بنقطة معيّنة من الصفيحة. علّقها من رأس آخر، ثم من الثالث. ماذا ستلاحظ؟ جرّب الآن:`}</P>
          <PlumbLab />
        </Card>
        <Callout type="tip" title="سؤال يفتح الباب">
          <P>{r`الخطوط الثلاثة المتقطّعة تلتقي دائمًا في النقطة $G$ نفسها. ما هذه الخطوط؟ إنها **المتوسطات**، والنقطة $G$ تُسمّى في الفيزياء **مركز ثقل** المثلث. هيا نكتشف الهندسة وراء ذلك.`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l3-def",
    label: "التعريف والرموز",
    icon: "📘",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>تعريف المتوسط</H2>
          <Callout type="def" title="تعريف" color={C}>
            <P>{r`**متوسط** مثلث هو **المستقيم المارّ بأحد رؤوسه ومنتصف الضلع المقابل** لهذا الرأس.`}</P>
          </Callout>
          <div className="grid items-center gap-4 md:grid-cols-2">
            <Fig caption="[AM] هو المتوسط المرسوم من A: M منتصف [BC] (علامتا التساوي).">
              <DefFigure kind="med" names={["A", "B", "C"]} />
            </Fig>
            <div className="space-y-2">
              <P>{r`في الشكل: $M$ منتصف $[BC]$ أي $MB = MC$ . نقول إنّ $[AM]$ هو المتوسط المرسوم من $A$ في المثلث $ABC$ .`}</P>
              <M block t={r`MB=MC`} />
            </div>
          </div>
        </Card>
        <Callout type="warn" title="انتبه!">
          <ul className="list-disc space-y-1 pr-6">
            <Li>{r`«المتوسط» هنا **لا علاقة له بالمتوسط الحسابي** للأعداد؛ تشابهت الكلمتان فقط.`}</Li>
            <Li>{r`المتوسط **ليس عموديًّا** على الضلع إلا في مثلث متساوي الساقين (من رأسه).`}</Li>
            <Li>{r`المتوسط يقع دائمًا **داخل المثلث**، أيًّا كان نوع المثلث. للمثلث ثلاثة متوسطات.`}</Li>
          </ul>
        </Callout>
      </div>
    ),
  },
  {
    id: "l3-concur",
    label: "تلاقي المتوسطات G",
    icon: "🎯",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>المتوسطات الثلاثة تلتقي في نقطة واحدة</H2>
          <Callout type="prop" title="خاصة وتعريف" color={C}>
            <P>{r`المتوسطات الثلاثة في المثلث **تلتقي في نقطة واحدة** $G$ . تُسمّى هذه النقطة **مركز ثقل** المثلث.`}</P>
          </Callout>
          <P>{r`**كيف نرسم مركز الثقل؟** يكفي رسم متوسطين، فنقطة تقاطعهما هي $G$ .`}</P>
        </Card>
        <Card>
          <H2 accent={C}>🔬 مختبر المتوسطات</H2>
          <P>{r`اسحب الرؤوس ولاحظ: $G$ **داخل المثلث دائمًا**. وانظر إلى النسبة $AG:GA'$ في الأسفل — هل تتغيّر؟`}</P>
          <TriangleLab kinds={["med"]} circles={false} presets={["acute", "obtuse", "right", "isosceles", "equilateral"]} readouts={["type", "G"]} accent={D} />
        </Card>
      </div>
    ),
  },
  {
    id: "l3-two-thirds",
    label: "خاصة الثلثين",
    icon: "⅔",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>خاصة الثلثين</H2>
          <Callout type="prop" title="خاصة" color={C}>
            <P>{r`مركز الثقل $G$ يقع في **نهاية الثلث الثاني** من كل متوسط بدءًا من الرأس. إذا كانت $A'$ و $B'$ و $C'$ منتصفات الأضلاع $[BC]$ و $[CA]$ و $[AB]$ فإنّ:`}</P>
            <M block t={r`AG=\dfrac{2}{3}\,AA'\qquad BG=\dfrac{2}{3}\,BB'\qquad CG=\dfrac{2}{3}\,CC'`} />
          </Callout>
          <P>{r`**بلغة أخرى:** المسافة من الرأس إلى $G$ تساوي **ضعف** المسافة من $G$ إلى منتصف الضلع:`}</P>
          <M block t={r`AG=2\times GA'\qquad\text{,}\qquad GA'=\dfrac{1}{3}\,AA'`} />
          <div className="my-4 grid gap-3 sm:grid-cols-3">
            {[
              ["الرأس → G", "ثلثان", "#d89212"],
              ["G → المنتصف", "ثلث", "#e9c46a"],
              ["الرأس → المنتصف", "كامل المتوسط", "#8f5f00"],
            ].map(([a, b, col]) => (
              <div key={a} className="rounded-2xl p-3 text-center text-white" style={{ background: col }}>
                <div className="text-sm opacity-90">{a}</div>
                <div className="text-xl font-bold">{b}</div>
              </div>
            ))}
          </div>
          <div dir="ltr" className="my-4 flex h-12 overflow-hidden rounded-2xl text-center font-bold text-white shadow">
            <div className="flex flex-[2] items-center justify-center" style={{ background: "#d89212" }}>A ←— AG = ⅔ —→ G</div>
            <div className="flex flex-[1] items-center justify-center" style={{ background: "#e9c46a", color: "#6b4a00" }}>GA′ = ⅓</div>
          </div>
        </Card>
        <Card>
          <H2 accent={C}>مثال من الكتاب</H2>
          <Callout type="ex" title="المسألة">
            <P>{r`$M$ منتصف $[BC]$ و $G\in[AM]$ مع $AG = 2.4\ \text{cm}$ و $GM = 1.2\ \text{cm}$ . اشرح لماذا $G$ هي مركز ثقل $ABC$ .`}</P>
          </Callout>
          <P>{r`$M$ منتصف $[BC]$ ⇒ $[AM]$ متوسط. ثم:`}</P>
          <M block t={r`AG=2.4=2\times 1.2=2\,GM\quad\Longrightarrow\quad AG=\dfrac{2}{3}\,AM`} />
          <P>{r`فالنقطة $G$ تقع في نهاية الثلثين من المتوسط $[AM]$ بدءًا من $A$ ، إذن هي مركز الثقل ∎`}</P>
        </Card>
      </div>
    ),
  },
  {
    id: "l3-proof",
    label: "لماذا تتلاقى؟",
    icon: "🧠",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="برهان جميل بالتناظر المركزي ومبرهنة المستقيم المار بمنتصفين.">برهان تلاقي المتوسطات وخاصة الثلثين</H2>
          <CentroidProof />
        </Card>
        <Collapse title="تذكير: مبرهنة المستقيم المارّ بمنتصفي ضلعين" color={C} icon="📎">
          <P>{r`في مثلث، المستقيم المارّ بمنتصفي ضلعين **يوازي الضلع الثالث** ، وطول القطعة بين المنتصفين **يساوي نصف** طول الضلع الثالث.`}</P>
        </Collapse>
      </div>
    ),
  },
  {
    id: "l3-ex",
    label: "أمثلة وتدريب",
    icon: "✏️",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>مثال: متوازي الأضلاع</H2>
          <Callout type="ex" title="المسألة">
            <P>{r`$ABCD$ متوازي أضلاع مركزه $O$ ، و $M$ منتصف $[AB]$ ، و $G$ نقطة تقاطع $(CM)$ و $(BD)$ . اشرح لماذا $G$ هي مركز ثقل $ABC$ .`}</P>
          </Callout>
          <div className="grid items-center gap-4 md:grid-cols-2">
            <Fig caption="G = (CM) ∩ (BD)"><ParaFig /></Fig>
            <div className="space-y-2">
              <P>{r`في المثلث $ABC$ : $M$ منتصف $[AB]$ ⇒ $[CM]$ متوسط.`}</P>
              <P>{r`$O$ منتصف $[AC]$ (قطرا متوازي الأضلاع متناصفان) ⇒ $[BO]$ متوسط آخر.`}</P>
              <P>{r`$G$ هي نقطة تقاطع المتوسطين $[CM]$ و $[BO]$ ، فهي مركز ثقل المثلث $ABC$ ∎`}</P>
            </div>
          </div>
        </Card>
        <QuickCheck
          accent={C}
          qs={[
            { q: r`في مثلث، المتوسط $[AA']$ طوله $9\ \text{cm}$ . ما طول $AG$ ؟`, opts: [r`$3\ \text{cm}$`, r`$4.5\ \text{cm}$`, r`$6\ \text{cm}$`, r`$7\ \text{cm}$`], ans: 2, why: r`$AG = \dfrac{2}{3}\times 9 = 6\ \text{cm}$ و $GA' = 3\ \text{cm}$ .` },
            { q: r`$GB' = 2\ \text{cm}$ حيث $B'$ منتصف $[AC]$ . ما طول المتوسط $[BB']$ ؟`, opts: [r`$4\ \text{cm}$`, r`$6\ \text{cm}$`, r`$8\ \text{cm}$`, r`$3\ \text{cm}$`], ans: 1, why: r`$GB'$ هو **ثلث** المتوسط، فالمتوسط $= 3\times 2 = 6\ \text{cm}$ (ويكون $BG = 4\ \text{cm}$ ).` },
            { q: r`أين يقع مركز الثقل في مثلث منفرج؟`, opts: ["خارج المثلث", "داخل المثلث", "على أحد رؤوسه", "على ضلع"], ans: 1, why: "المتوسطات تقع كلها داخل المثلث، فتقاطعها داخله دائمًا مهما كان نوع المثلث." },
            { q: r`في المثلث $ABC$ ، $I$ منتصف $[AC]$ و $G$ مركز ثقله. إذا كان $BG = 8$ فإنّ $GI$ يساوي:`, opts: ["16", "8", "4", "2"], ans: 2, why: r`$BG = 2\,GI$ ⇒ $GI = \dfrac{8}{2} = 4$ .` },
          ]}
        />
      </div>
    ),
  },
  {
    id: "l3-enrich",
    label: "إثراء",
    icon: "🚀",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#7b6bd6" sub="أبعد من الكتاب">ستة مثلثات متساوية!</H2>
          <P>{r`تقسم المتوسطات الثلاثة المثلث إلى **ستة مثلثات صغيرة متساوية في المساحة** ، كل منها $\dfrac{S}{6}$ ، رغم اختلاف أشكالها. فكّكها بنفسك:`}</P>
          <SixTriangles />
          <Callout type="enrich" title="لماذا متساوية؟">
            <P>{r`المتوسط يقسم المثلث إلى مثلثين متساويي المساحة (قاعدتاهما متساويتان وارتفاعهما واحد). ثم يقسم $G$ كل نصف إلى ثلاثة أجزاء متساوية بالمنطق نفسه (لأنّ $GA' = \dfrac{1}{3}AA'$ ).`}</P>
          </Callout>
        </Card>
        <Card>
          <H2 accent="#7b6bd6">إحداثيات مركز الثقل</H2>
          <P>{r`إذا كانت إحداثيات الرؤوس $A(x_1, y_1)$ و $B(x_2, y_2)$ و $C(x_3, y_3)$ فإنّ مركز الثقل هو **المتوسط الحسابي** للإحداثيات:`}</P>
          <M block t={r`G\left(\dfrac{x_1+x_2+x_3}{3}\ ,\ \dfrac{y_1+y_2+y_3}{3}\right)`} />
          <P>{r`مثال: $A(0,0)$ ، $B(8,0)$ ، $C(2,6)$ ⇒ $G\left(\dfrac{10}{3}, 2\right)$ . (هنا تلتقي الكلمتان فعلًا: متوسط هندسي ومتوسط حسابي!)`}</P>
        </Card>
        <Card>
          <H2 accent="#7b6bd6">طول المتوسط بدلالة الأضلاع</H2>
          <M block t={r`m_a^2=\dfrac{2b^2+2c^2-a^2}{4}`} />
          <P>{r`للمثلث $13,\ 13,\ 10$ : المتوسط على الضلع $10$ طوله $\sqrt{\dfrac{2\times169+2\times169-100}{4}}=\sqrt{144}=12$ ✓.`}</P>
        </Card>
      </div>
    ),
  },
];
