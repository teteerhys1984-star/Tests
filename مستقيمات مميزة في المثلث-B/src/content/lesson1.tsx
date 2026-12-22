import { r, M } from "../components/KMath";
import { P, Li, H2, Card, Callout, Fig, Collapse, QuickCheck, type TabDef, KIND } from "../components/ui";
import { TriangleLab, KindFigure } from "../components/TriangleLab";
import { LinePlayground, BisectorPointLab } from "../components/labs";
import { CompassPerp, DefFigure } from "../components/figs";
import { STD } from "../lib/std";

const C = KIND.perp.color;

export const lesson1: TabDef[] = [
  {
    id: "l1-intro",
    label: "تمهيد: أين نحفر البئر؟",
    icon: "🏡",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="الدرس الأول — محور ضلع في المثلث">قصة تبدأ بحفرة بئر</H2>
          <P>{r`يسكن أخوان في بيتين يقعان عند النقطتين $B$ و $C$ ، ويريدان حفر **بئر مشتركة** تبعد المسافة نفسها عن البيتين حتى لا يشعر أحدهما بالظلم. أين يضعان البئر؟`}</P>
          <P>{r`الجواب الهندسي: على **مستقيم خاص** يمرّ من منتصف القطعة $[BC]$ ويكون عموديًّا عليها. هذا المستقيم هو **محور القطعة $[BC]$** . ولكن لكي نصل إليه، يجب أن نتحقّق من شرطين معًا، وهذا ما ستكتشفه بنفسك في اللعبة التالية.`}</P>
        </Card>
        <Card>
          <H2 accent={C}>🎮 جرّب بنفسك: متى يصير المستقيم محورًا؟</H2>
          <P>{r`حرّك المنزلقَين لتجعل المستقيم $(d)$ يحقق الشرطين: **عمودي** على $[BC]$ و **يمرّ بمنتصفها**.`}</P>
          <LinePlayground />
        </Card>
        <Callout type="tip" title="الفكرة المحورية">
          <P>{r`لا يكفي أن يكون المستقيم عموديًّا فقط، ولا أن يمرّ بالمنتصف فقط. **المحور = عمودي + في المنتصف** . أحد الشرطين وحده يعطيك خطًّا آخر!`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l1-def",
    label: "التعريف والرموز",
    icon: "📘",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>تعريف محور ضلع في مثلث</H2>
          <Callout type="def" title="تعريف" color={C}>
            <P>{r`**محور** قطعة مستقيمة (أو ضلع في مثلث) هو **المستقيم العمودي عليها في منتصفها**.`}</P>
          </Callout>
          <div className="grid items-center gap-4 md:grid-cols-2">
            <Fig caption="المستقيم (d) هو محور الضلع [BC]: علامة المربّع = تعامد، وعلامتا الخطّين المتساويتين = المنتصف.">
              <DefFigure kind="perp" />
            </Fig>
            <div className="space-y-2">
              <P>{r`في الشكل: $(d)\perp(BC)$ ، و $I$ منتصف $[BC]$ أي $IB = IC$ .`}</P>
              <P>{r`**كيف نقرأ العلامات؟**`}</P>
              <ul className="list-disc space-y-1 pr-6 text-[#2c3752]">
                <li>مربّع صغير عند التقاطع ⇒ المستقيمان متعامدان.</li>
                <li>خطّان صغيران متماثلان على الجزأين ⇒ الجزءان متساويان (المنتصف).</li>
              </ul>
              <M block t={r`(d)\perp(BC)\quad\text{,}\quad IB=IC`} />
            </div>
          </div>
        </Card>
        <Card>
          <H2 accent={C} sub="كما في الكتاب (ص 53): ثلاثة مستقيمات تبدو متشابهة، ولكن أحدها فقط هو المحور!">قارن: أيّ المستقيمات الثلاثة هو المحور؟</H2>
          <div className="grid gap-3 md:grid-cols-3">
            <Fig caption="① عمودي على [BC] لكنه لا يمرّ بالمنتصف ← ارتفاع"><KindFigure t={STD} kind="alt" i={0} w={300} h={210} /></Fig>
            <Fig caption="② عمودي + يمرّ بالمنتصف ← محور [BC]"><KindFigure t={STD} kind="perp" i={0} w={300} h={210} /></Fig>
            <Fig caption="③ يمرّ بالمنتصف لكنه مائل ← متوسط"><KindFigure t={STD} kind="med" i={0} w={300} h={210} /></Fig>
          </div>
        </Card>
        <Callout type="warn" title="أخطاء شائعة">
          <ul className="list-disc space-y-1 pr-6">
            <Li>{r`المحور **مستقيم** كامل (لا نهاية له)، وليس قطعة. لذلك نكتبه $(d)$ لا $[d]$ .`}</Li>
            <li>المحور **لا يمرّ بالضرورة** برأس المثلث. يحدث ذلك فقط في المثلث المتساوي الساقين (محور القاعدة يمرّ برأسه).</li>
            <li>في المثلث ثلاثة أضلاع ⇒ ثلاثة محاور، لكل ضلع محوره.</li>
          </ul>
        </Callout>
      </div>
    ),
  },
  {
    id: "l1-prop",
    label: "خاصة نقاط المحور",
    icon: "⭐",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>الخاصة: كل نقطة على المحور متساوية البُعد عن الطرفين</H2>
          <Callout type="prop" title="خاصة وعكسها" color={C}>
            <P>{r`**الخاصة:** إذا كانت النقطة $M$ تنتمي إلى محور $[BC]$ فإنّ $MB = MC$ .`}</P>
            <P>{r`**العكس:** إذا كانت النقطة $M$ تحقق $MB = MC$ فإنّها تنتمي إلى محور $[BC]$ .`}</P>
          </Callout>
          <P>{r`إذن محور القطعة هو **مجموعة جميع النقاط** التي تبعد عن طرفيها المسافة نفسها. وهذا يفسّر لنا لماذا يكون بئر الأخوين على المحور تمامًا!`}</P>
        </Card>
        <Card>
          <H2 accent={C}>🔬 مختبر: حرّك النقطة M</H2>
          <P>{r`حرّك $M$ على المحور ولاحظ أنّ $MB$ و $MC$ تتغيران معًا وتبقيان **متساويتين**. ثم أبعدها عن المحور وانظر ماذا يحدث.`}</P>
          <BisectorPointLab />
        </Card>
        <Collapse title="لماذا؟ البرهان خطوةً خطوة" color={C} icon="🧠">
          <div className="space-y-2">
            <P>{r`ليكن $I$ منتصف $[BC]$ ولتكن $M$ على المحور $(d)$ .`}</P>
            <P>{r`في المثلثين القائمين $MIB$ و $MIC$ : الضلع $MI$ مشترك، و $IB = IC$ (لأنّ $I$ المنتصف)، والزاويتان عند $I$ قائمتان. فالمثلثان **متطابقان** (ضلعان وزاوية محصورة).`}</P>
            <P>{r`إذن الأضلاع المتناظرة متساوية: $MB = MC$ ∎`}</P>
            <P>{r`**للعكس:** إذا كان $MB = MC$ فالمثلث $MBC$ متساوي الساقين رأسه $M$ ، والمتوسط الصادر من رأس مثلث متساوي الساقين هو أيضًا ارتفاع، فالمستقيم $(MI)$ عمودي على $(BC)$ في منتصفها، أي هو محورها.`}</P>
          </div>
        </Collapse>
      </div>
    ),
  },
  {
    id: "l1-compass",
    label: "الرسم بالفرجار",
    icon: "🧭",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="لا نحتاج مسطرة مدرّجة ولا منقلة: فرجار ومسطرة عادية فقط.">كيف نرسم محور قطعة بدقة؟</H2>
          <CompassPerp />
        </Card>
        <Callout type="tip" title="لماذا تنجح الطريقة؟">
          <P>{r`النقطتان $P$ و $Q$ تبعدان عن $B$ وعن $C$ المسافة نفسها (نصف قطر القوس)، فكل منهما **على المحور** بحسب العكس السابق. ومستقيم يمرّ بنقطتين مختلفتين محدّد تمامًا، فهو المحور. (الرباعي $PBQC$ معيّن: قطراه متعامدان ومتناصفان.)`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l1-concur",
    label: "تلاقي المحاور",
    icon: "🎯",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>المحاور الثلاثة تلتقي في نقطة واحدة O</H2>
          <Callout type="prop" title="خاصة" color={C}>
            <P>{r`محاور أضلاع مثلث **تتلاقى في نقطة واحدة** $O$ . هذه النقطة **متساوية البُعد عن الرؤوس الثلاثة**: $OA = OB = OC$ ، فهي مركز الدائرة المارة برؤوس المثلث (الدائرة المحيطة).`}</P>
          </Callout>
          <P>{r`**للتحديد يكفي محوران:** نقطة تقاطع محوري ضلعين هي مركز الدائرة المحيطة (والمحور الثالث سيمرّ بها حتمًا).`}</P>
        </Card>
        <Card>
          <H2 accent={C}>🔬 مختبر المحاور والدائرة المحيطة</H2>
          <P>{r`اسحب الرؤوس، فعّل «الدوائر»، وتأكّد أنّ المحاور الثلاثة لا تفترق أبدًا.`}</P>
          <TriangleLab kinds={["perp"]} circles readouts={["type", "O"]} presets={["acute", "obtuse", "right", "isosceles"]} accent={C} />
        </Card>
        <Collapse title="لماذا تتلاقى المحاور؟ (برهان قصير)" color={C} icon="🧠">
          <P>{r`ليكن $O$ تقاطع محوري $[AB]$ و $[AC]$ .`}</P>
          <P>{r`$O$ على محور $[AB]$ ⇒ $OA = OB$ .  و $O$ على محور $[AC]$ ⇒ $OA = OC$ .`}</P>
          <P>{r`إذن $OB = OC$ ، فبحسب **العكس** تقع $O$ على محور $[BC]$ أيضًا. أي إنّ المحاور الثلاثة تمرّ بـ $O$ ∎`}</P>
          <M block t={r`OA=OB\quad\text{,}\quad OA=OC\ \Longrightarrow\ OB=OC`} />
        </Collapse>
        <Callout type="note" title="دائرة واحدة فقط">
          <P>{r`من ثلاث نقاط **غير مستقيمة** تمرّ دائرة **وحيدة**. أما إذا كانت النقاط الثلاث على استقامة واحدة فالمحاور متوازية ولا تتلاقى، ولا توجد دائرة تمرّ بها.`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l1-where",
    label: "أين تقع O؟",
    icon: "📍",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C} sub="كما في الصفحة 55: ثلاث حالات للمثلث">موقع مركز الدائرة المحيطة يتبع نوع المثلث</H2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-separate border-spacing-y-2 text-center">
              <thead>
                <tr className="text-sm text-slate-500">
                  <th className="p-2">نوع المثلث</th>
                  <th className="p-2">موقع O</th>
                  <th className="p-2">السبب</th>
                </tr>
              </thead>
              <tbody className="text-[0.98rem]">
                <tr style={{ background: KIND.perp.soft }}><td className="rounded-r-xl p-3 font-bold">حاد الزوايا</td><td className="p-3">داخل المثلث</td><td className="rounded-l-xl p-3">المحاور تتقاطع داخليًّا</td></tr>
                <tr style={{ background: "#f4efe3" }}><td className="rounded-r-xl p-3 font-bold">منفرج الزاوية</td><td className="p-3">خارج المثلث</td><td className="rounded-l-xl p-3">تقع في جهة الضلع الأكبر المقابل للمنفرجة</td></tr>
                <tr style={{ background: KIND.perp.soft }}><td className="rounded-r-xl p-3 font-bold">قائم الزاوية</td><td className="p-3">منتصف الوتر</td><td className="rounded-l-xl p-3">الدائرة المحيطة قطرها الوتر</td></tr>
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <H2 accent={C}>🔬 جرّب الحالات الثلاث</H2>
          <TriangleLab kinds={["perp"]} circles initial={["perp"]} readouts={["type", "O"]} presets={["acute", "obtuse", "right"]} accent={C} />
        </Card>
        <Callout type="enrich" title="لماذا منتصف الوتر في المثلث القائم؟">
          <P>{r`في مثلث قائم في $A$ ، محور $[AB]$ عمودي على $(AB)$ وبالتالي يوازي $(AC)$ لأنّ $(AC)\perp(AB)$ ، ويمرّ بمنتصف $[AB]$ فهو يقطع $[BC]$ في منتصفها (مبرهنة المستقيم المار بمنتصف ضلع الموازي لضلع ثانٍ). فتقع $O$ في منتصف $[BC]$ ، ونحصل على المتوسط المميز: $AM = \dfrac{BC}{2}$ .`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "l1-ex",
    label: "أمثلة وتدريب",
    icon: "✏️",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent={C}>مثال محلول 1</H2>
          <Callout type="ex" title="المسألة">
            <P>{r`$ABC$ و $ABD$ مثلثان متساويا الساقين رأسهما $A$ . ما مركز الدائرة التي تمرّ بالنقاط $B$ و $C$ و $D$ ؟`}</P>
          </Callout>
          <P>{r`**الحل:** لأنّ $AB = AC$ و $AB = AD$ فإنّ $AB = AC = AD$ ، أي إنّ $A$ **متساوية البُعد** عن $B$ و $C$ و $D$ . وبذلك تقع $A$ على محور كل من $[BC]$ و $[CD]$ و $[BD]$ ، فهي مركز الدائرة المارّة بالنقاط الثلاث ونصف قطرها $AB$ .`}</P>
          <div className="mt-2 rounded-2xl bg-slate-50 p-3 text-center">
            <M block t={r`AB=AC=AD`} />
          </div>
        </Card>
        <Card>
          <H2 accent={C}>مثال محلول 2: الدوائر الثلاث</H2>
          <Callout type="ex" title="المسألة">
            <P>{r`ارسم مثلثًا أطوال أضلاعه $5$ و $7.5$ و $8$ ثم ارسم محاوره الثلاثة. ماذا تلاحظ؟`}</P>
          </Callout>
          <P>{r`نرسم أولًا المثلث بالفرجار. نرسم محور كل ضلع بالطريقة التي تعلّمناها. نلاحظ أنّ **المحاور الثلاثة تتلاقى في نقطة واحدة** $O$ ، وأنّ $OA = OB = OC$ فنرسم الدائرة التي مركزها $O$ فتمرّ بالرؤوس الثلاثة. وبما أنّ $8^2 = 64 < 5^2 + 7.5^2 = 81.25$ فالمثلث حاد الزوايا و $O$ داخله.`}</P>
        </Card>
        <QuickCheck
          accent={C}
          qs={[
            { q: r`النقطة $M$ تحقق $MB = MC$ . إذن $M$ تنتمي إلى:`, opts: [r`ارتفاع المثلث $MBC$`, r`محور القطعة $[BC]$`, r`منصّف الزاوية $\widehat{B}$`, r`لا شيء ممّا سبق`], ans: 1, why: r`هذا هو **عكس** الخاصة: كل نقطة متساوية البُعد عن طرفي قطعة تقع على محورها.` },
            { q: r`مثلث منفرج في $A$ . أين يقع مركز دائرته المحيطة؟`, opts: ["داخل المثلث", "خارج المثلث", "على الضلع الأكبر", "منتصف أحد الضلعين القصيرين"], ans: 1, why: r`في المثلث المنفرج تتلاقى المحاور **خارج** المثلث (في جهة الضلع المقابل للزاوية المنفرجة).` },
            { q: r`مثلث قائم في $A$ وطول وتره $BC = 10\ \text{cm}$ . نصف قطر دائرته المحيطة:`, opts: [r`$10\ \text{cm}$`, r`$5\ \text{cm}$`, r`$20\ \text{cm}$`, r`$2.5\ \text{cm}$`], ans: 1, why: r`المركز منتصف الوتر والدائرة تمرّ بـ $B$ و $C$ فنصف القطر $=\dfrac{10}{2} = 5\ \text{cm}$ .` },
            { q: r`محور ضلع في مثلث يمرّ بالرأس المقابل لهذا الضلع. ماذا نستنتج؟`, opts: ["المثلث قائم", "المثلث متساوي الساقين رأسه ذلك الرأس", "المثلث منفرج", "لا نستنتج شيئًا"], ans: 1, why: r`الرأس $A$ على محور $[BC]$ ⇒ $AB = AC$ ⇒ المثلث متساوي الساقين في $A$ .` },
          ]}
        />
      </div>
    ),
  },
  {
    id: "l1-enrich",
    label: "إثراء",
    icon: "🚀",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#7b6bd6" sub="أبعد من الكتاب">من المحاور إلى خرائط الواقع</H2>
          <Callout type="enrich" title="1) أبراج الاتصال والمدن الثلاث">
            <P>{r`لتحديد موقع برج يخدم ثلاث قرى بالتساوي نبحث عن النقطة المتساوية البُعد عنها: إنها **مركز الدائرة المحيطة** بمثلث القرى. ويعرف المهندسون تقسيم الخريطة إلى مناطق «الأقرب إلى كل نقطة» باسم **مخطط فورونوي**، وحدوده الفاصلة هي أجزاء من محاور القطع بين المواقع!`}</P>
          </Callout>
          <Callout type="enrich" title="2) حين تقترب النقاط من الاستقامة">
            <P>{r`جرّب في المختبر أدناه الشكل الجاهز «شبه مستقيم»: كلما اقتربت القرى الثلاث من استقامة واحدة، **ابتعد المركز $O$ بلا حدّ** وكبرت الدائرة. وعند الاستقامة التامة يصير المحوران متوازيين ولا يلتقيان.`}</P>
          </Callout>
          <TriangleLab kinds={["perp"]} circles presets={["acute", "flat", "equilateral"]} readouts={["type", "O"]} accent="#7b6bd6" />
          <Callout type="enrich" title="3) قانون نصف القطر">
            <P>{r`إذا كانت أطوال أضلاع المثلث $a$ و $b$ و $c$ ومساحته $S$ فإنّ نصف قطر دائرته المحيطة:`}</P>
            <M block t={r`R=\dfrac{a\times b\times c}{4\times S}`} />
            <P>{r`مثال: المثلث $6,\ 8,\ 10$ مساحته $24$ فـ $R = \dfrac{6\times 8\times 10}{4\times 24} = \dfrac{480}{96} = 5$ ✓ وهو نصف الوتر كما توقّعنا.`}</P>
          </Callout>
        </Card>
      </div>
    ),
  },
];
