import type { ReactNode } from "react";
import { r, M } from "../components/KMath";
import { P, Li, H2, Card, Callout, Fig, Chip, type TabDef, KIND } from "../components/ui";
import { PROBLEMS } from "./problems";

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="relative mb-4 rounded-2xl border border-slate-200 bg-white p-4 pr-16 shadow-sm">
      <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#243049] font-bold text-white">{n}</span>
      <div className="mb-1 font-bold text-[#243049]">{title}</div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}
const Final = ({ children }: { children: string }) => (
  <div className="my-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4">
    <div className="mb-1 font-bold text-emerald-700">✅ الخلاصة</div>
    <P>{children}</P>
  </div>
);

function Shell({ id, children }: { id: number; children: ReactNode }) {
  const p = PROBLEMS[id - 1];
  const F = p.Fig;
  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-600 px-4 py-1 text-sm font-bold text-white">حلّ المسألة {p.id}</span>
          {p.kinds.map((k) => <Chip key={k} color={KIND[k].color}>{KIND[k].short}</Chip>)}
        </div>
        <H2 accent="#059669" sub={p.topic}>{p.title}</H2>
        <div className="mb-3 rounded-2xl bg-slate-50 p-3 text-[0.95rem]"><P>{p.intro}</P></div>
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div>{children}</div>
          <div className="lg:sticky lg:top-28">
            <Fig caption="الرسم التوضيحي للحلّ (مع العناصر المضافة).">
              <F sol />
            </Fig>
          </div>
        </div>
      </Card>
    </div>
  );
}

const S1 = () => (
  <Shell id={1}>
    <Step n={1} title="تسمية الخطوط من علاماتها">
      <ul className="list-disc space-y-1 pr-5">
        <Li>{r`**(أ)** يخرج من الرأس $A$ ويقسم الزاوية إلى زاويتين عليهما **قوسان متماثلان** ⇒ **منصّف** الزاوية $\widehat{A}$ .`}</Li>
        <Li>{r`**(ب)** لا يمرّ بأي رأس، وعليه **مربّع قائمة** وعلامتا تساوٍ على جزأَي $[CA]$ ⇒ عمودي في المنتصف ⇒ **محور** $[CA]$ .`}</Li>
        <Li>{r`**(ج)** يمرّ بالرأس $C$ ويقطع $(AB)$ بزاوية قائمة (مربّع) دون علامات تساوٍ ⇒ **ارتفاع** مرسوم من $C$ .`}</Li>
        <Li>{r`**(د)** يمرّ بالرأس $B$ وبمنتصف $[CA]$ (علامات التساوي) دون زاوية قائمة ⇒ **متوسط** مرسوم من $B$ .`}</Li>
      </ul>
    </Step>
    <Step n={2} title="من يمرّ بالرأس بالضرورة؟">
      <P>{r`بحكم **التعريف**: المنصّف والارتفاع والمتوسط يمرّ كلٌّ منها برأس (الأشكال أ، ج، د). أمّا **محور الضلع** فتعريفه «عمودي في المنتصف» ولا يذكر الرأس، فلا يشترط أن يمرّ به.`}</P>
    </Step>
    <Step n={3} title="إذا مرّ محور [CA] بالرأس B">
      <P>{r`$B$ تنتمي إلى محور $[CA]$ ⇒ $BC = BA$ (خاصة المحور) ⇒ المثلث $ABC$ **متساوي الساقين رأسه $B$** .`}</P>
      <P>{r`والمستقيم يمرّ بـ $B$ وبمنتصف $[CA]$ فهو **متوسط** من $B$ ، وعمودي على $(CA)$ فهو **ارتفاع** من $B$ ، وهو أيضًا **منصّف** الزاوية $\widehat{B}$ (المثلثان المتشكلان متطابقان). فهو محور تناظر المثلث.`}</P>
    </Step>
    <Final>{r`(أ) منصّف · (ب) محور · (ج) ارتفاع · (د) متوسط. والمحور وحده لا يمرّ بالرأس بالضرورة؛ إذا مرّ به فالمثلث متساوي الساقين.`}</Final>
  </Shell>
);

const S2 = () => (
  <Shell id={2}>
    <Step n={1} title="برهان الأسماء الأربعة">
      <P>{r`$AB = AC$ ⇒ $A$ متساوية البُعد عن $B$ و $C$ ⇒ $A$ على محور $[BC]$ (عكس الخاصة). والنقطة $M$ منتصف $[BC]$ فهي على المحور. $A\neq M$ إذن $(AM)$ هو **محور** $[BC]$ .`}</P>
      <P>{r`وبما أنّ المحور عمودي على $[BC]$ ويمرّ بمنتصفها فإنّ $(AM)$ هو **ارتفاع** (يمرّ بـ $A$ ⟂ $(BC)$ ) و **متوسط** ( $M$ منتصف $[BC]$ ).`}</P>
      <P>{r`وللمنصّف: المثلثان $ABM$ و $ACM$ : $AB = AC$ ، $MB = MC$ ، $AM$ مشترك ⇒ متطابقان (ثلاثة أضلاع) ⇒ $\widehat{BAM}=\widehat{MAC}$ ⇒ $(AM)$ **منصّف** $\widehat{A}$ ∎`}</P>
    </Step>
    <Step n={2} title="AM والمساحة">
      <P>{r`المثلث $AMB$ قائم في $M$ و $BM = \dfrac{BC}{2}=5$ . فيثاغورس:`}</P>
      <M block t={r`AM^2=AB^2-BM^2=13^2-5^2=169-25=144\ \Longrightarrow\ AM=12\ \text{cm}`} />
      <M block t={r`S=\dfrac{BC\times AM}{2}=\dfrac{10\times 12}{2}=60\ \text{cm}^2`} />
    </Step>
    <Step n={3} title="مركز الثقل">
      <P>{r`$G\in[AM]$ لأنّ $[AM]$ متوسط، وبخاصة الثلثين:`}</P>
      <M block t={r`AG=\dfrac{2}{3}\times 12=8\ \text{cm}\qquad GM=\dfrac{1}{3}\times 12=4\ \text{cm}`} />
    </Step>
    <Step n={4} title="الدائرة الداخلة">
      <P>{r`نصف المحيط $p=\dfrac{13+13+10}{2}=18$ ، إذن:`}</P>
      <M block t={r`r=\dfrac{S}{p}=\dfrac{60}{18}=\dfrac{10}{3}\ \text{cm}`} />
      <P>{r`$I$ على المنصّف $(AM)$ ، و $(AM)\perp(BC)$ فمسقط $I$ على $(BC)$ هو $M$ ، أي $IM = r = \dfrac{10}{3}$ . إذن:`}</P>
      <M block t={r`AI=AM-IM=12-\dfrac{10}{3}=\dfrac{26}{3}\approx 8.67\ \text{cm}`} />
    </Step>
    <Step n={5} title="الدائرة المحيطة">
      <P>{r`$O$ على محور $[BC]$ أي على $(AM)$ . نضع $R=OA=OB$ فيكون $OM = 12 - R$ . في المثلث القائم $OMB$ :`}</P>
      <M block t={r`R^2=(12-R)^2+5^2=144-24R+R^2+25\ \Longrightarrow\ 24R=169\ \Longrightarrow\ R=\dfrac{169}{24}\approx 7.04\ \text{cm}`} />
      <P>{r`وبما أنّ $R<12$ فإنّ $O$ تقع فعلًا على $[AM]$ (المثلث حاد الزوايا).`}</P>
    </Step>
    <Callout type="enrich" title="جائزة إضافية: المراكز الأربعة على الخط نفسه">
      <P>{r`المراكز كلها على $(AM)$ وترتيبها بدءًا من $A$ : $AO\approx7.04$ ثم $AG = 8$ ثم $AI\approx 8.67$ ثم $AH\approx 9.92$ ثم $AM = 12$ . (وقد وجدنا $AH = 3AG - 2AO = 24-\dfrac{169}{12}=\dfrac{119}{12}$ من علاقة أويلر $\overrightarrow{OH}=3\,\overrightarrow{OG}$ ).`}</P>
    </Callout>
    <Final>{r`$AM=12$ ، $S=60$ ، $AG=8$ ، $GM=4$ ، $r=\dfrac{10}{3}$ ، $AI=\dfrac{26}{3}$ ، $R=\dfrac{169}{24}$ .`}</Final>
  </Shell>
);

const S3 = () => (
  <Shell id={3}>
    <Step n={1} title="الوتر">
      <M block t={r`BC^2=AB^2+AC^2=36+64=100\ \Longrightarrow\ BC=10\ \text{cm}`} />
    </Step>
    <Step n={2} title="H و O">
      <P>{r`**مركز التعامد:** $(AB)\perp(AC)$ ، فالارتفاع من $B$ هو $(BA)$ والارتفاع من $C$ هو $(CA)$ ، وهما يتقاطعان في $A$ ⇒ **$H = A$** .`}</P>
      <P>{r`**مركز الدائرة المحيطة:** المستقيم المارّ بـ $M$ والموازي لـ $(AC)$ يمرّ بمنتصف $[AB]$ (مبرهنة المنتصفين) وهو عمودي على $(AB)$ (لأنّ $(AC)\perp(AB)$ )، فهو محور $[AB]$ . إذن $M$ على محور $[AB]$ فـ $MA = MB$ ، و $MB = MC$ . وبذلك $MA=MB=MC$ ⇒ **$O = M$** منتصف الوتر.`}</P>
    </Step>
    <Step n={3} title="AM و AG">
      <M block t={r`AM=MB=MC=\dfrac{BC}{2}=5\ \text{cm}\qquad AG=\dfrac{2}{3}\times 5=\dfrac{10}{3}\approx 3.33\ \text{cm}`} />
      <P>{r`ونصف قطر الدائرة المحيطة $R = 5\ \text{cm}$ .`}</P>
    </Step>
    <Step n={4} title="AD و BD و DM">
      <M block t={r`S=\dfrac{6\times 8}{2}=24=\dfrac{BC\times AD}{2}\ \Longrightarrow\ AD=\dfrac{48}{10}=4.8\ \text{cm}`} />
      <M block t={r`BD^2=AB^2-AD^2=36-23.04=12.96\ \Longrightarrow\ BD=3.6\ \text{cm}`} />
      <M block t={r`DM=BM-BD=5-3.6=1.4\ \text{cm}`} />
    </Step>
    <Step n={5} title="الدائرة الداخلة">
      <M block t={r`p=\dfrac{6+8+10}{2}=12\qquad r=\dfrac{S}{p}=\dfrac{24}{12}=2\ \text{cm}`} />
    </Step>
    <Final>{r`$BC=10$ ، $H=A$ ، $O=M$ ، $R=AM=5$ ، $AG=\dfrac{10}{3}$ ، $AD=4.8$ ، $BD=3.6$ ، $DM=1.4$ ، $r=2$ .`}</Final>
  </Shell>
);

const S4 = () => (
  <Shell id={4}>
    <Step n={1} title="الزاوية A">
      <M block t={r`\widehat{A}=180^\circ-50^\circ-70^\circ=60^\circ`} />
    </Step>
    <Step n={2} title="زوايا المثلث IBC">
      <M block t={r`\widehat{IBC}=\dfrac{50^\circ}{2}=25^\circ\qquad \widehat{ICB}=\dfrac{70^\circ}{2}=35^\circ`} />
      <M block t={r`\widehat{BIC}=180^\circ-25^\circ-35^\circ=120^\circ`} />
    </Step>
    <Step n={3} title="المثلثان IAB و ICA">
      <P>{r`$I$ نقطة تلاقي المنصّفات الثلاثة، فـ $(AI)$ منصّف $\widehat{A}$ : $\widehat{IAB}=\widehat{IAC}=30^\circ$ .`}</P>
      <M block t={r`IAB:\ 30^\circ,\ 25^\circ,\ \widehat{AIB}=180^\circ-30^\circ-25^\circ=125^\circ`} />
      <M block t={r`ICA:\ 30^\circ,\ 35^\circ,\ \widehat{AIC}=180^\circ-30^\circ-35^\circ=115^\circ`} />
      <P>{r`المجموع حول $I$ : $120^\circ+125^\circ+115^\circ=360^\circ$ ✓ (زاوية كاملة).`}</P>
    </Step>
    <Step n={4} title="الارتفاع والمنصّف">
      <P>{r`في المثلث القائم $ABD$ : $\widehat{BAD}=90^\circ-50^\circ=40^\circ$ . وفي $ADC$ : $\widehat{DAC}=90^\circ-70^\circ=20^\circ$ (والمجموع $60^\circ$ ✓).`}</P>
      <P>{r`المنصّف يصنع مع $(AB)$ زاوية $30^\circ$ ، والارتفاع $40^\circ$ ، فالزاوية بينهما:`}</P>
      <M block t={r`\widehat{EAD}=40^\circ-30^\circ=10^\circ=\dfrac{70^\circ-50^\circ}{2}=\dfrac{\widehat{C}-\widehat{B}}{2}`} />
    </Step>
    <Step n={5} title="البرهان العام">
      <P>{r`في المثلث $ABC$ : $\widehat{IBC}=\dfrac{\widehat{B}}{2}$ و $\widehat{ICB}=\dfrac{\widehat{C}}{2}$ ، وفي المثلث $IBC$ :`}</P>
      <M block t={r`\widehat{BIC}=180^\circ-\dfrac{\widehat{B}+\widehat{C}}{2}=180^\circ-\dfrac{180^\circ-\widehat{A}}{2}=90^\circ+\dfrac{\widehat{A}}{2}`} />
      <P>{r`وللتحقق: $90^\circ+30^\circ=120^\circ$ ✓ ∎`}</P>
    </Step>
    <Final>{r`$\widehat{A}=60^\circ$ ؛ $\widehat{BIC}=120^\circ$ ، $\widehat{AIB}=125^\circ$ ، $\widehat{AIC}=115^\circ$ ؛ $\widehat{BAD}=40^\circ$ ، $\widehat{DAC}=20^\circ$ ، والزاوية بين الارتفاع والمنصّف $10^\circ$ .`}</Final>
  </Shell>
);

const S5 = () => (
  <Shell id={5}>
    <Step n={1} title="محور [AB]">
      <P>{r`$[AB]$ تقع على محور الفواصل، ومنتصفها $(4,0)$ . المحور هو العمودي عليها في منتصفها: مستقيم **شاقولي** مارّ بـ $(4,0)$ ، أي مجموعة النقاط $(4,y)$ .`}</P>
    </Step>
    <Step n={2} title="شرط OA = OC">
      <M block t={r`OA^2=(4-0)^2+(y-0)^2=16+y^2`} />
      <M block t={r`OC^2=(4-2)^2+(y-6)^2=4+y^2-12y+36=y^2-12y+40`} />
      <M block t={r`OA=OC\ \Longleftrightarrow\ 16+y^2=y^2-12y+40\ \Longleftrightarrow\ 12y=24\ \Longleftrightarrow\ y=2`} />
      <P>{r`إذن $O(4,2)$ ، وهي على محوري $[AB]$ و $[AC]$ فهي مركز الدائرة المحيطة.`}</P>
    </Step>
    <Step n={3} title="نصف القطر والتحقّق">
      <M block t={r`R^2=OA^2=16+4=20\ \Longrightarrow\ R=\sqrt{20}=2\sqrt{5}\approx 4.47\ \text{km}`} />
      <M block t={r`OB^2=(8-4)^2+(0-2)^2=16+4=20\ \checkmark\qquad OC^2=(2-4)^2+(6-2)^2=4+16=20\ \checkmark`} />
    </Step>
    <Step n={4} title="النقطتان D و E">
      <M block t={r`OD^2=(8-4)^2+(4-2)^2=16+4=20=R^2\ \Longrightarrow\ D\ \text{on the circle}`} />
      <M block t={r`OE^2=(6-4)^2+(5-2)^2=4+9=13<20\ \Longrightarrow\ E\ \text{inside the circle}`} />
      <P>{r`إذن $D$ على الدائرة، و $E$ **داخلها** (وليست عليها).`}</P>
    </Step>
    <Step n={5} title="نوع المثلث">
      <M block t={r`AB^2=64\quad AC^2=2^2+6^2=40\quad BC^2=6^2+6^2=72`} />
      <P>{r`أكبر مربّع هو $72$ و $72<64+40=104$ ⇒ المثلث **حاد الزوايا** ⇒ مركز دائرته المحيطة **داخله**. والنقطة $O(4,2)$ داخل المثلث فعلًا ✓.`}</P>
    </Step>
    <Final>{r`البئر عند $O(4,2)$ ، وتبعد $2\sqrt5\approx4.47\ \text{km}$ عن كل قرية؛ $D$ على الدائرة و $E$ داخلها؛ المثلث حاد و $O$ داخله.`}</Final>
  </Shell>
);

const S6 = () => (
  <Shell id={6}>
    <Step n={1} title="المنتصفات">
      <M block t={r`M\left(\dfrac{8+2}{2},\dfrac{0+6}{2}\right)=(5,3)\quad N\left(\dfrac{2+0}{2},\dfrac{6+0}{2}\right)=(1,3)\quad L\left(\dfrac{0+8}{2},\dfrac{0+0}{2}\right)=(4,0)`} />
    </Step>
    <Step n={2} title="طول المتوسط AM">
      <M block t={r`AM=\sqrt{5^2+3^2}=\sqrt{34}\approx 5.83\ \text{units}`} />
    </Step>
    <Step n={3} title="النقطة G">
      <P>{r`ننتقل من $A$ بثلثَي الانتقال $\overrightarrow{AM}=(5,3)$ :`}</P>
      <M block t={r`G=\left(\dfrac{2}{3}\times 5\ ,\ \dfrac{2}{3}\times 3\right)=\left(\dfrac{10}{3}\ ,\ 2\right)`} />
    </Step>
    <Step n={4} title="G على المتوسط BN">
      <P>{r`$\overrightarrow{BN}=(1-8,\ 3-0)=(-7,3)$ ، فنأخذ ثلثَيه من $B$ :`}</P>
      <M block t={r`B+\dfrac{2}{3}\overrightarrow{BN}=\left(8-\dfrac{14}{3}\ ,\ 2\right)=\left(\dfrac{10}{3}\ ,\ 2\right)=G\ \checkmark`} />
      <P>{r`وبالمثل على $[CL]$ : $\left(2+\dfrac{2}{3}\times 2\ ,\ 6-\dfrac{2}{3}\times 6\right)=\left(\dfrac{10}{3},2\right)$ ✓. إذن المتوسطات الثلاثة تتلاقى في $G$ .`}</P>
    </Step>
    <Step n={5} title="المساحات">
      <M block t={r`S_{ABC}=\dfrac{AB\times\text{height}}{2}=\dfrac{8\times 6}{2}=24`} />
      <M block t={r`S_{GAB}=\dfrac{AB\times y_G}{2}=\dfrac{8\times 2}{2}=8=\dfrac{24}{3}=\dfrac{S}{3}`} />
      <P>{r`نلاحظ أنّ $S_{GAB}=\dfrac{S}{3}$ : وهذا متوافق مع كون المتوسطات تقسم المثلث إلى 6 مثلثات متساوية، و $GAB$ يضمّ منها اثنين.`}</P>
    </Step>
    <Final>{r`$M(5,3)$ ، $N(1,3)$ ، $L(4,0)$ ، $AM=\sqrt{34}$ ، $G\left(\dfrac{10}{3},2\right)$ ، $S=24$ و $S_{GAB}=8$ .`}</Final>
  </Shell>
);

const S7 = () => (
  <Shell id={7}>
    <Step n={1} title="الارتفاع من C">
      <P>{r`$[AB]$ أفقي، فالارتفاع المتعلق به **شاقولي** ويمرّ بـ $C(2,6)$ : إنه المستقيم $x=2$ (قدمه $(2,0)$ ).`}</P>
    </Step>
    <Step n={2} title="الارتفاع من A ونقطة H">
      <P>{r`للانتقال من $B$ إلى $C$ : $6$ وحدات يسارًا و $6$ صعودًا، فـ $(BC)$ يميل $45^\circ$ . العمودي عليه من $A$ يميل $45^\circ$ في الاتجاه الآخر: النقاط $(1,1),(2,2),(3,3)\ldots$ أي المستقيم $y=x$ .`}</P>
      <P>{r`تقاطعه مع $x=2$ : $H(2,2)$ .`}</P>
    </Step>
    <Step n={3} title="الارتفاع من B">
      <P>{r`اتجاه $(AC)$ هو $(2,6)\sim(1,3)$ . متجه عمودي عليه $(3,-1)$ لأنّ $1\times3+3\times(-1)=0$ . من $B(8,0)$ نسير بالمتجه $(-3,1)$ مرتين فنصل إلى $(8-6,\ 0+2)=(2,2)=H$ ✓.`}</P>
    </Step>
    <Step n={4} title="مستقيم أويلر">
      <P>{r`$O(4,2)$ ، $G\left(\dfrac{10}{3},2\right)$ ، $H(2,2)$ : الإحداثي الثاني واحد ($2$) فالنقاط الثلاث على المستقيم الأفقي $y=2$ ⇒ متراصفة.`}</P>
      <M block t={r`OG=4-\dfrac{10}{3}=\dfrac{2}{3}\qquad GH=\dfrac{10}{3}-2=\dfrac{4}{3}=2\times OG`} />
    </Step>
    <Callout type="enrich" title="ملاحظة">
      <P>{r`هذه هي خاصة **مستقيم أويلر**: في أي مثلث $O,G,H$ متراصفة و $GH=2\,OG$ . والمثلث هنا حاد الزوايا، فـ $H$ داخله كما نرى $(2,2)$ .`}</P>
    </Callout>
    <Final>{r`$H(2,2)$ ؛ الارتفاعات الثلاثة تمرّ بها؛ و $O,G,H$ على المستقيم $y=2$ مع $GH=2\,OG$ .`}</Final>
  </Shell>
);

const S8 = () => (
  <Shell id={8}>
    <Step n={1} title="G مركز ثقل ABC">
      <P>{r`قطرا متوازي الأضلاع متناصفان في $O$ ، فـ $O$ منتصف $[AC]$ ، إذن $[BO]$ (أي جزء من $(BD)$ ) **متوسط** في $ABC$ . و $M$ منتصف $[AB]$ فـ $[CM]$ متوسط ثانٍ. $G=(CM)\cap(BD)$ هي تقاطع متوسطين ⇒ **مركز ثقل** $ABC$ ∎`}</P>
    </Step>
    <Step n={2} title="BG = BD/3">
      <M block t={r`BG=\dfrac{2}{3}\,BO=\dfrac{2}{3}\times\dfrac{BD}{2}=\dfrac{BD}{3}`} />
    </Step>
    <Step n={3} title="المثلث ACD">
      <P>{r`$N$ منتصف $[CD]$ فـ $[AN]$ متوسط في $ACD$ . و $O$ منتصف $[AC]$ فـ $[DO]$ متوسط آخر، وهو جزء من $(BD)$ . إذن $G'=(AN)\cap(BD)$ مركز ثقل $ACD$ ، ومنه:`}</P>
      <M block t={r`DG'=\dfrac{2}{3}\,DO=\dfrac{2}{3}\times\dfrac{BD}{2}=\dfrac{BD}{3}`} />
    </Step>
    <Step n={4} title="التثليث">
      <P>{r`$BG=\dfrac{BD}{3}$ و $DG'=\dfrac{BD}{3}$ . النقطتان على $[BD]$ بهذا الترتيب $B,G,G',D$ (لأنّ $BG<BD-DG'$ ). فـ:`}</P>
      <M block t={r`GG'=BD-BG-G'D=BD-\dfrac{BD}{3}-\dfrac{BD}{3}=\dfrac{BD}{3}`} />
      <P>{r`إذن $BG=GG'=G'D$ : تقسمان $[BD]$ إلى ثلاثة أجزاء متساوية ∎`}</P>
    </Step>
    <Step n={5} title="التطبيق العددي">
      <M block t={r`BG=GG'=G'D=\dfrac{12}{3}=4\ \text{cm}`} />
      <M block t={r`OG=OB-BG=6-4=2\ \text{cm}`} />
      <P>{r`(وبطريقة ثانية: $OG=\dfrac{1}{3}\,OB=\dfrac{6}{3}=2$ لأنّ $G$ مركز ثقل $ABC$ و $OG$ ثلث المتوسط $[BO]$ .)`}</P>
    </Step>
    <Final>{r`$G$ و $G'$ مركزا ثقل $ABC$ و $ACD$ ، وهما يثلّثان القطر $[BD]$ : $BG=GG'=G'D=4\ \text{cm}$ و $OG=2\ \text{cm}$ .`}</Final>
  </Shell>
);

const S9 = () => (
  <Shell id={9}>
    <Step n={1} title="PB = PI">
      <P>{r`$(PQ)\parallel(BC)$ والقاطع $(BI)$ ⇒ $\widehat{PIB}=\widehat{IBC}$ (متبادلتان داخليًّا). و $(BI)$ منصّف $\widehat{B}$ ⇒ $\widehat{IBC}=\widehat{PBI}$ . إذن:`}</P>
      <M block t={r`\widehat{PIB}=\widehat{PBI}\ \Longrightarrow\ \text{triangle }PBI\ \text{isosceles at }P\ \Longrightarrow\ PB=PI`} />
    </Step>
    <Step n={2} title="QC = QI">
      <P>{r`بالطريقة نفسها: $\widehat{QIC}=\widehat{ICB}=\widehat{QCI}$ ⇒ $QC=QI$ .`}</P>
    </Step>
    <Step n={3} title="PQ = BP + CQ">
      <P>{r`$I$ تنتمي إلى $[PQ]$ ، إذن:`}</P>
      <M block t={r`PQ=PI+IQ=PB+QC`} />
    </Step>
    <Step n={4} title="التطبيق العددي">
      <M block t={r`PQ=3.6+4.8=8.4\ \text{cm}`} />
      <M block t={r`AP=9-3.6=5.4\qquad AQ=12-4.8=7.2`} />
      <M block t={r`\text{perimeter}(APQ)=5.4+7.2+8.4=21\ \text{cm}`} />
    </Step>
    <Step n={5} title="المحيط مستقلّ عن BC">
      <M block t={r`AP+PQ+QA=AP+(PB+QC)+QA=(AP+PB)+(AQ+QC)=AB+AC`} />
      <P>{r`لا يظهر $BC$ في النتيجة: المحيط $=AB+AC=9+12=21$ مهما كانت $BC$ ∎`}</P>
    </Step>
    <Callout type="enrich" title="تحدٍّ: كيف عرفنا أنّ BP = 3.6 ؟">
      <P>{r`المثلثان $APQ$ و $ABC$ متشابهان (لأنّ $(PQ)\parallel(BC)$ ) ونسبتهما نسبة محيطيهما: $k=\dfrac{21}{9+12+14}=\dfrac{3}{5}$ . إذن $PQ=\dfrac{3}{5}\times14=8.4$ و $BP=9\times\left(1-\dfrac{3}{5}\right)=3.6$ و $CQ=12\times\dfrac{2}{5}=4.8$ ✓.`}</P>
    </Callout>
    <Final>{r`$PQ=BP+CQ$ ؛ $PQ=8.4\ \text{cm}$ ؛ محيط $APQ$ = $AB+AC=21\ \text{cm}$ .`}</Final>
  </Shell>
);

const S10 = () => (
  <Shell id={10}>
    <Step n={1} title="خطّ بأربعة أسماء — ثلاث مرّات">
      <P>{r`$AB=AC$ ⇒ كما في المسألة 2: $(AM)$ محور $[BC]$ وارتفاع ومتوسط ومنصّف. وبما أنّ المثلث متساوي الأضلاع فالأمر نفسه عند $B$ و $C$ . فالخطوط الاثنا عشر ($3\times4$) لا تعطي إلا **ثلاثة خطوط مختلفة** هي محاور التناظر الثلاثة.`}</P>
    </Step>
    <Step n={2} title="AM والمساحة">
      <M block t={r`AM^2=AB^2-BM^2=36-9=27\ \Longrightarrow\ AM=3\sqrt{3}\approx 5.20\ \text{cm}`} />
      <M block t={r`S=\dfrac{BC\times AM}{2}=\dfrac{6\times3\sqrt3}{2}=9\sqrt{3}\approx15.59\ \text{cm}^2`} />
    </Step>
    <Step n={3} title="تطابق المراكز الأربعة">
      <P>{r`المحاور الثلاثة والارتفاعات والمتوسطات والمنصّفات هي الخطوط الثلاثة نفسها، فنقطة تلاقيها واحدة: $O=H=G=I$ .`}</P>
      <M block t={r`R=OA=AG=\dfrac{2}{3}AM=2\sqrt{3}\ \text{cm}`} />
      <M block t={r`r=GM=\dfrac{1}{3}AM=\sqrt{3}\ \text{cm}\ \ (\text{distance from the centre to }BC)`} />
      <P>{r`ومنه $R = 2r$ .`}</P>
    </Step>
    <Step n={4} title="التحقق بالقانونين">
      <M block t={r`p=\dfrac{6+6+6}{2}=9\qquad r=\dfrac{S}{p}=\dfrac{9\sqrt3}{9}=\sqrt3\ \checkmark`} />
      <M block t={r`R=\dfrac{abc}{4S}=\dfrac{6\times6\times6}{4\times9\sqrt3}=\dfrac{216}{36\sqrt3}=\dfrac{6}{\sqrt3}=2\sqrt3\ \checkmark`} />
    </Step>
    <Step n={5} title="المساحتان">
      <M block t={r`\pi R^2=\pi\times12=12\pi\qquad \pi r^2=3\pi\qquad \dfrac{12\pi}{3\pi}=4`} />
      <M block t={r`\text{ring}=12\pi-3\pi=9\pi\approx 28.27\ \text{cm}^2`} />
    </Step>
    <Final>{r`$AM=3\sqrt3$ ، $S=9\sqrt3$ ، $O=H=G=I$ ، $R=2\sqrt3$ ، $r=\sqrt3$ ، $R=2r$ ، ونسبة مساحتي القرصين $4$ ، ومساحة الحلقة $9\pi$ .`}</Final>
  </Shell>
);

const SOLS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];

export const solutionTabs: TabDef[] = SOLS.map((S, i) => ({
  id: "s" + (i + 1),
  label: `حلّ ${i + 1}`,
  icon: String(i + 1),
  node: <S />,
}));

export const teacherNotes: TabDef = {
  id: "notes",
  label: "ملاحظات تدريسية",
  icon: "📋",
  node: (
    <div className="space-y-4">
      <Card>
        <H2 accent="#059669" sub="مقترحات عملية للمعلم">خطة تنفيذ وتقويم</H2>
        <Callout type="tip" title="توزيع الحصص المقترح (4 حصص + حصة مراجعة)">
          <ul className="list-disc space-y-1 pr-5">
            <Li>الحصة 1: المحور — لعبة «متى يصير المستقيم محورًا؟» ثم تلاقي المحاور.</Li>
            <Li>الحصة 2: الارتفاع — «أقصر طريق» ثم المنظومة المتعامدة.</Li>
            <Li>الحصة 3: المتوسط — مختبر التعليق بالشاقول ثم خاصة الثلثين.</Li>
            <Li>الحصة 4: المنصّف — طيّ الورقة ثم الدائرة الداخلة.</Li>
            <Li>الحصة 5: تبويب «المقارنة الشاملة» + لعبة المحقّق + المسائل 1–3.</Li>
          </ul>
        </Callout>
        <Callout type="warn" title="أخطاء متوقّعة في المسائل">
          <ul className="list-disc space-y-1 pr-5">
            <Li>م1: الخلط بين المتوسط والارتفاع عند غياب العلامات — ذكّرهم بقراءة العلامات أولًا.</Li>
            <Li>م2: نسيان أنّ الدائرة المحيطة لا تتمركز عند $G$ إلا في المتساوي الأضلاع.</Li>
            <Li>م3: ظنّ أنّ $O$ منتصف الضلع القصير؛ المركز في القائم هو **منتصف الوتر**.</Li>
            <Li>م5: كتابة $(4-0)$ بدل $(4-2)$ عند حساب $OC^2$ — اطلب جدولًا للفروق.</Li>
            <Li>م6/م7: خلط «الثلثين من الرأس» مع «الثلثين من المنتصف».</Li>
            <Li>م9: تبرير تساوي الزاويتين دون ذكر «متبادلتان داخليًّا» — اشترط ذكر السبب.</Li>
          </ul>
        </Callout>
        <Callout type="enrich" title="توزيع علامات مقترح (100)">
          <P>{r`لكل مسألة 10 علامات: 6 للطريقة والتعليل، 2 للحسابات، 2 للرسم/الصياغة. المسائل 1–4 أساسية، 5–6 متوسطة، 7–10 للتميّز.`}</P>
        </Callout>
        <Callout type="note" title="الربط بين المسائل">
          <P>{r`المسائل 5 و 6 و 7 تدور على المثلث نفسه $A(0,0),B(8,0),C(2,6)$ : تكشف للطالب أنّ $O,G,H$ مراكز مختلفة لمثلث واحد وعلى مستقيم أويلر. والمسألتان 2 و 10 تُظهران اندماج الخطوط في المثلثات الخاصة.`}</P>
        </Callout>
      </Card>
    </div>
  ),
};
