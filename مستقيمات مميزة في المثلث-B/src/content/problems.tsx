import type { ReactNode } from "react";
import { r } from "../components/KMath";
import { P, H2, Card, Collapse, Fig, Chip, type TabDef, KIND, type Kind } from "../components/ui";
import { PF1, PF2, PF3, PF4, PF5, PF6, PF7, PF8, PF9, PF10 } from "../components/problemFigs";

export type Problem = {
  id: number;
  title: string;
  topic: string;
  kinds: Kind[];
  level: 1 | 2 | 3;
  intro: string;
  parts: string[];
  hint: string;
  Fig: (p: { sol?: boolean }) => ReactNode;
  caption: string;
};

export const PROBLEMS: Problem[] = [
  {
    id: 1,
    title: "من أنا؟ تمييز الخطوط",
    topic: "مفاهيم",
    kinds: ["perp", "alt", "med", "bis"],
    level: 1,
    intro: r`في كل شكل من الأشكال الأربعة (أ، ب، ج، د) رُسم داخل المثلث $ABC$ خطّ واحد باللون البرتقالي، وقد وُضعت عليه العلامات المعتادة.`,
    parts: [
      r`سمِّ الخط المرسوم في كل شكل (محور ضلع، ارتفاع، متوسط، منصّف) معلِّلًا إجابتك بالعلامات.`,
      r`أيّ هذه الخطوط الأربعة يمرّ **بالضرورة** برأس من رؤوس المثلث؟ وأيّها لا يشترط ذلك؟`,
      r`في الشكل (ب) افترض أنّ المستقيم يمرّ أيضًا بالرأس $B$ . ماذا تستنتج بالنسبة إلى المثلث $ABC$ ؟ وماذا يصبح هذا المستقيم بالنسبة إلى الزاوية $\widehat{B}$ ؟`,
    ],
    hint: r`ابحث عن: مربّع الزاوية القائمة؟ علامات تساوي القطعتين؟ أقواس تساوي زاويتين؟ وهل يخرج الخط من رأس؟`,
    Fig: PF1,
    caption: "الأشكال الأربعة (الخط المدروس باللون البرتقالي).",
  },
  {
    id: 2,
    title: "المثلث المتساوي الساقين: خط بأربعة أسماء",
    topic: "حسابات + برهان",
    kinds: ["perp", "alt", "med", "bis"],
    level: 2,
    intro: r`$ABC$ مثلث فيه $AB = AC = 13\ \text{cm}$ و $BC = 10\ \text{cm}$ ، و $M$ منتصف $[BC]$ .`,
    parts: [
      r`برهن أنّ $(AM)$ هو في آنٍ واحد: متوسط، وارتفاع، ومنصّف للزاوية $\widehat{A}$ ، ومحور للضلع $[BC]$ .`,
      r`احسب $AM$ ثم مساحة المثلث $ABC$ .`,
      r`احسب $AG$ و $GM$ حيث $G$ مركز ثقل المثلث.`,
      r`احسب نصف قطر الدائرة الداخلة $r$ ، ثم المسافة $AI$ حيث $I$ مركزها.`,
      r`احسب نصف قطر الدائرة المحيطة $R$ (تلميح: $O\in(AM)$ ، واستعمل فيثاغورس في المثلث $OMB$ ).`,
    ],
    hint: r`للجزء 5: ضع $OM = 12 - R$ ثم طبّق فيثاغورس في المثلث القائم $OMB$ .`,
    Fig: PF2,
    caption: "المثلث المتساوي الساقين ABC.",
  },
  {
    id: 3,
    title: "المثلث القائم 6 – 8 – 10",
    topic: "المراكز في المثلث القائم",
    kinds: ["perp", "alt", "med", "bis"],
    level: 2,
    intro: r`$ABC$ مثلث قائم في $A$ فيه $AB = 6\ \text{cm}$ و $AC = 8\ \text{cm}$ . $M$ منتصف $[BC]$ و $D$ موقع الارتفاع المرسوم من $A$ على $(BC)$ .`,
    parts: [
      r`احسب الطول $BC$ .`,
      r`عيّن مركز تعامد المثلث $H$ ، ثم مركز الدائرة المحيطة $O$ ، معلِّلًا إجابتك.`,
      r`احسب $AM$ ثم $AG$ حيث $G$ مركز الثقل.`,
      r`احسب $AD$ ثم $BD$ ثم $DM$ .`,
      r`احسب نصف قطر الدائرة الداخلة $r$ .`,
    ],
    hint: r`مساحة المثلث تُحسب بطريقتين: $\dfrac{AB\times AC}{2}$ و $\dfrac{BC\times AD}{2}$ .`,
    Fig: PF3,
    caption: "المثلث القائم ABC (الزاوية القائمة عند A).",
  },
  {
    id: 4,
    title: "زوايا المنصّفات",
    topic: "حساب الزوايا",
    kinds: ["bis", "alt"],
    level: 2,
    intro: r`$ABC$ مثلث فيه $\widehat{B}=50^\circ$ و $\widehat{C}=70^\circ$ . $I$ نقطة تقاطع منصّفي الزاويتين $\widehat{B}$ و $\widehat{C}$ ، و $(AI)$ يقطع $[BC]$ في $E$ ، و $[AD]$ ارتفاع المثلث ( $D\in[BC]$ ).`,
    parts: [
      r`احسب قياس الزاوية $\widehat{A}$ .`,
      r`احسب $\widehat{IBC}$ و $\widehat{ICB}$ ثم $\widehat{BIC}$ .`,
      r`احسب زوايا كل من المثلثين $IAB$ و $ICA$ . ماذا تلاحظ بالنسبة إلى مجموع الزوايا حول $I$ ؟`,
      r`احسب $\widehat{BAD}$ و $\widehat{DAC}$ ، ثم الزاوية بين الارتفاع $(AD)$ والمنصّف $(AI)$ .`,
      r`برهن أنّه في أي مثلث $ABC$ : $\widehat{BIC} = 90^\circ + \dfrac{\widehat{A}}{2}$ .`,
    ],
    hint: r`المنصّف يقسم الزاوية إلى نصفين، ومجموع زوايا المثلث $180^\circ$ ، وفي المثلث القائم الزاويتان الحادتان متتامتان.`,
    Fig: PF4,
    caption: "المثلث ABC ومنصّفا B و C والارتفاع AD.",
  },
  {
    id: 5,
    title: "أين نحفر البئر؟ (إحداثيات + محاور)",
    topic: "محور ضلع / الدائرة المحيطة",
    kinds: ["perp"],
    level: 2,
    intro: r`في معلم متجانس (الوحدة $1\ \text{km}$ ) تقع ثلاث قرى عند $A(0,0)$ و $B(8,0)$ و $C(2,6)$ . نريد حفر بئر $O$ تبعد المسافة نفسها عن القرى الثلاث.`,
    parts: [
      r`بيّن أنّ محور $[AB]$ هو المستقيم العمودي المارّ بالنقطة $(4,0)$ ، أي مجموعة النقاط التي فاصلتها $4$ .`,
      r`لتكن $O(4,y)$ على هذا المحور. اكتب $OA^2$ و $OC^2$ بدلالة $y$ (استعمل فيثاغورس) ثم أوجد $y$ .`,
      r`احسب نصف قطر الدائرة التي مركزها $O$ وتمرّ بـ $A$ ، وتحقق أنها تمرّ بـ $B$ و $C$ .`,
      r`هل النقطتان $D(8,4)$ و $E(6,5)$ على هذه الدائرة؟ علّل.`,
      r`هل المثلث $ABC$ حاد الزوايا؟ تحقق من أنّ موقع $O$ منسجم مع ذلك.`,
    ],
    hint: r`المسافة بين $(x_1,y_1)$ و $(x_2,y_2)$ : $\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$ . ولمعرفة نوع المثلث قارن مربّع أكبر ضلع بمجموع مربّعَي الضلعين الآخرين.`,
    Fig: PF5,
    caption: "القرى الثلاث في المعلم (النقطتان D و E للجزء 4).",
  },
  {
    id: 6,
    title: "المتوسطات ومركز الثقل بالإحداثيات",
    topic: "المتوسط / مركز الثقل",
    kinds: ["med"],
    level: 2,
    intro: r`نعود إلى المثلث $ABC$ ذي الرؤوس $A(0,0)$ و $B(8,0)$ و $C(2,6)$ . لتكن $M$ و $N$ و $L$ منتصفات $[BC]$ و $[CA]$ و $[AB]$ .`,
    parts: [
      r`أوجد إحداثيات $M$ و $N$ و $L$ .`,
      r`احسب طول المتوسط $[AM]$ .`,
      r`عيّن النقطة $G$ بحيث $AG = \dfrac{2}{3}AM$ . ما إحداثياتها؟`,
      r`تحقق أنّ $G$ تقع أيضًا على المتوسط $[BN]$ بحيث $BG = \dfrac{2}{3}BN$ .`,
      r`احسب مساحة المثلث $ABC$ ثم مساحة $GAB$ . ماذا تلاحظ؟`,
    ],
    hint: r`الانتقال من $A$ إلى $G$ هو ثلثا الانتقال من $A$ إلى $M$ : اضرب كل فرق إحداثيات بـ $\dfrac{2}{3}$ .`,
    Fig: PF6,
    caption: "المثلث ABC في المعلم.",
  },
  {
    id: 7,
    title: "الارتفاعات ومستقيم أويلر",
    topic: "الارتفاع / مركز التعامد",
    kinds: ["alt", "perp", "med"],
    level: 3,
    intro: r`لا يزال المثلث $A(0,0)$ ، $B(8,0)$ ، $C(2,6)$ . وقد وجدنا سابقًا أنّ $O(4,2)$ مركز الدائرة المحيطة و $G\left(\dfrac{10}{3},2\right)$ مركز الثقل.`,
    parts: [
      r`ما معادلة الارتفاع المرسوم من $C$ ؟ (فاصلة نقاطه ثابتة).`,
      r`ارسم الارتفاع المرسوم من $A$ ( $(BC)$ يميل $45^\circ$ ) وأوجد نقطة تقاطعه مع الارتفاع السابق: إنها $H$ .`,
      r`تحقق من أنّ الارتفاع المرسوم من $B$ يمرّ بالنقطة $H$ أيضًا.`,
      r`بيّن أنّ $O$ و $G$ و $H$ على استقامة واحدة، وأنّ $GH = 2\times OG$ .`,
    ],
    hint: r`الضلع $[AB]$ أفقي، فالارتفاع المتعلق به **شاقولي**. وللتعامد: متجهان $(a,b)$ و $(c,d)$ متعامدان إذا كان $ac+bd=0$ .`,
    Fig: PF7,
    caption: "المثلث ABC في المعلم.",
  },
  {
    id: 8,
    title: "تثليث القطر في متوازي الأضلاع",
    topic: "برهان بالمتوسطات",
    kinds: ["med"],
    level: 3,
    intro: r`$ABCD$ متوازي أضلاع مركزه $O$ . $M$ منتصف $[AB]$ و $N$ منتصف $[CD]$ . $G$ نقطة تقاطع $(CM)$ و $(BD)$ ، و $G'$ نقطة تقاطع $(AN)$ و $(BD)$ .`,
    parts: [
      r`برهن أنّ $G$ هي مركز ثقل المثلث $ABC$ .`,
      r`استنتج أنّ $BG = \dfrac{1}{3}BD$ .`,
      r`برهن بالمثل أنّ $G'$ مركز ثقل المثلث $ACD$ وأنّ $DG' = \dfrac{1}{3}BD$ .`,
      r`استنتج أنّ النقطتين $G$ و $G'$ تقسمان $[BD]$ إلى ثلاثة أجزاء متساوية.`,
      r`إذا كان $BD = 12\ \text{cm}$ فاحسب $BG$ و $GG'$ و $OG$ .`,
    ],
    hint: r`في متوازي الأضلاع القطران متناصفان: $O$ منتصف $[AC]$ وهو أيضًا منتصف $[BD]$ .`,
    Fig: PF8,
    caption: "متوازي الأضلاع ABCD.",
  },
  {
    id: 9,
    title: "المنصّفان والموازي: PQ = BP + CQ",
    topic: "برهان بالمنصّفات",
    kinds: ["bis"],
    level: 3,
    intro: r`$ABC$ مثلث فيه $AB = 9\ \text{cm}$ و $AC = 12\ \text{cm}$ و $BC = 14\ \text{cm}$ . $I$ مركز دائرته الداخلة. المستقيم المارّ بـ $I$ والموازي لـ $(BC)$ يقطع $[AB]$ في $P$ و $[AC]$ في $Q$ .`,
    parts: [
      r`برهن أنّ المثلث $PBI$ متساوي الساقين رأسه $P$ ، أي $PB = PI$ .`,
      r`برهن بالمثل أنّ $QC = QI$ .`,
      r`استنتج أنّ $PQ = BP + CQ$ .`,
      r`إذا كان $BP = 3.6\ \text{cm}$ و $CQ = 4.8\ \text{cm}$ فاحسب $PQ$ ثم محيط المثلث $APQ$ .`,
      r`برهن أنّ محيط $APQ$ يساوي $AB + AC$ مهما كان طول $BC$ .`,
    ],
    hint: r`الزاويتان $\widehat{PIB}$ و $\widehat{IBC}$ متبادلتان داخليًّا بين مستقيمين متوازيين.`,
    Fig: PF9,
    caption: "المثلث ABC، المنصّفان (BI) و (CI) والمستقيم (PQ).",
  },
  {
    id: 10,
    title: "المتحدّي: المثلث المتساوي الأضلاع",
    topic: "جمع الدروس الأربعة",
    kinds: ["perp", "alt", "med", "bis"],
    level: 3,
    intro: r`$ABC$ مثلث متساوي الأضلاع طول ضلعه $6\ \text{cm}$ ، و $M$ منتصف $[BC]$ .`,
    parts: [
      r`برهن أنّ $(AM)$ هو متوسط وارتفاع ومنصّف ومحور في آنٍ واحد. كم خطًّا مختلفًا نحصل عليه من الاثني عشر خطًّا الممكنة؟`,
      r`احسب $AM$ ومساحة المثلث.`,
      r`برهن أنّ $O$ و $H$ و $G$ و $I$ نقطة واحدة، واحسب نصفَي قطرَي الدائرتين المحيطة $R$ والداخلة $r$ بدلالة $AM$ .`,
      r`تحقق من النتيجة باستعمال $r = \dfrac{S}{p}$ و $R = \dfrac{abc}{4S}$ . ماذا تلاحظ بين $R$ و $r$ ؟`,
      r`قارن مساحتي القرصين المحيط والداخل، ثم احسب مساحة الحلقة بينهما.`,
    ],
    hint: r`ما دامت المراكز الأربعة منطبقة فإنّ $AG = R$ و $GM = r$ حيث $G$ مركز الثقل.`,
    Fig: PF10,
    caption: "المثلث المتساوي الأضلاع ABC.",
  },
];

const stars = (n: number) => "★".repeat(n) + "☆".repeat(3 - n);
const LV = ["", "أساسي", "متوسط", "متقدّم"];

export function ProblemView({ p }: { p: Problem }) {
  const F = p.Fig;
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#243049] px-4 py-1 text-sm font-bold text-white">المسألة {p.id}</span>
        <span className="text-amber-500" title={LV[p.level]}>{stars(p.level)}</span>
        <span className="text-sm text-slate-500">{LV[p.level]}</span>
        <span className="mr-auto flex flex-wrap gap-1">
          {p.kinds.map((k) => <Chip key={k} color={KIND[k].color}>{KIND[k].short}</Chip>)}
        </span>
      </div>
      <H2 accent="#243049" sub={p.topic}>{p.title}</H2>
      <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="mb-3 rounded-2xl bg-slate-50 p-4">
            <P>{p.intro}</P>
          </div>
          <ol className="space-y-2">
            {p.parts.map((t, i) => (
              <li key={i} className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#243049] text-sm font-bold text-white">{i + 1}</span>
                <P>{t}</P>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:sticky lg:top-28">
          <Fig caption={p.caption}>
            <F />
          </Fig>
        </div>
      </div>
      <Collapse title="تلميح (بدون حلّ)" color="#d89212" icon="💡">
        <P>{p.hint}</P>
      </Collapse>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#243049]/5 p-3 text-sm text-slate-600">
        <span className="text-xl">🔒</span>
        حاول الحلّ في دفترك أولًا. الحلّ التفصيلي مع الرسم متوفّر لدى المعلم في «منطقة المعلم».
      </div>
    </Card>
  );
}

export const problemTabs: TabDef[] = PROBLEMS.map((p) => ({
  id: "p" + p.id,
  label: `مسألة ${p.id}`,
  icon: String(p.id),
  node: <ProblemView p={p} />,
}));
