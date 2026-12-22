import type { ReactNode } from "react";
import { Lock, PenLine } from "lucide-react";
import { Tx, r } from "@/components/Math";
import { Callout, FigCard, K, Reveal } from "@/components/ui";
import { p1Fig, p2Fig, p3Fig, p4Fig, p5Fig, p6Fig, p7Fig, p7KiteFig, p8Fig, p9Fig, p10Fig } from "@/content/pfigs";
import type { Section } from "@/content/types";
import type { Item } from "@/components/Scene";
import type { Kind } from "@/lib/kits";

type Level = "تأسيسي" | "متوسط" | "متقدّم" | "تحدٍّ";

export type Prob = {
  n: number;
  title: string;
  level: Level;
  kinds: Kind[];
  intro: string;
  parts: string[];
  figs: { items: Item[]; alt: string; caption?: string; w?: number; maxH?: number }[];
  hint: string;
};

const LV: Record<Level, string> = {
  تأسيسي: "bg-med-soft text-med-dark",
  متوسط: "bg-bis-soft text-bis-dark",
  متقدّم: "bg-alt-soft text-alt-dark",
  تحدٍّ: "bg-axis-soft text-axis-dark",
};

export const PROBLEMS: Prob[] = [
  {
    n: 1,
    title: "من يكون هذا المستقيم؟",
    level: "تأسيسي",
    kinds: ["axis", "alt", "med", "bis"],
    intro: r`في المثلث $ABC$ رُسمت أربعة مستقيمات: $(AH)$ و$(AM)$ و$(AD)$ و$(\Delta)$، حيث $H$ و$M$ و$D$ نقاط من $[BC]$، والمستقيم $(\Delta)$ لا يمرّ بالرأس $A$. اعتمد في أجوبتك على **العلامات** المرسومة على الشكل (مربّع القائمة، الشرطتان، القوسان).`,
    parts: [
      r`سمِّ كلاً من المستقيمات الأربعة (محور / ارتفاع / متوسط / منصِّف) وعلِّل اختيارك بعلامة الشكل.`,
      r`أيّ هذه المستقيمات يمرّ بالرأس $A$؟ وأيّها لا يمرّ به؟`,
      r`ما الوضع النسبي للمستقيمين $(AH)$ و$(\Delta)$؟ علِّل.`,
      r`رتِّب النقاط $H$ و$D$ و$M$ على $[BC]$ من $B$ إلى $C$ كما تراها في الشكل.`,
      r`ماذا يجب أن يتحقّق في المثلث $ABC$ كي تنطبق هذه المستقيمات الأربعة على مستقيم واحد؟ برهن.`,
    ],
    figs: [{ items: p1Fig(), alt: "مثلث ABC وأربعة مستقيمات مرسومة فيه بعلامات مختلفة", caption: "الشكل مرسوم بخطوط حيادية؛ اقرأ العلامات لا الألوان.", maxH: 340 }],
    hint: r`اسأل نفسك أولاً: هل يمرّ المستقيم بالرأس؟ ثم ابحث عن العلامة: مربّع؟ شرطتان؟ قوسان؟ وللسؤال $3$ تذكّر ما تعرفه عن مستقيمين عموديين على مستقيم ثالث.`,
  },
  {
    n: 2,
    title: "المتساوي الساقين: أربعة في واحد",
    level: "متوسط",
    kinds: ["axis", "alt", "med", "bis"],
    intro: r`$ABC$ مثلث فيه $AB = AC = 13\cm$ و$BC = 10\cm$، و$M$ منتصف $[BC]$. $[BK]$ هو الارتفاع المرسوم من $B$ على $(AC)$.`,
    parts: [
      r`برهن أنّ $(AM)$ هو في آنٍ واحد: محور $[BC]$، والارتفاع المرسوم من $A$، والمتوسط المرسوم من $A$، ومنصِّف $\widehat{BAC}$.`,
      r`احسب $AM$ مستعملاً مبرهنة فيثاغورس.`,
      r`احسب مساحة المثلث $ABC$.`,
      r`احسب $BK$ بطريقة المساحة.`,
      r`هل ينطبق الارتفاع $[BK]$ على المتوسط المرسوم من $B$؟ علِّل (قارن $AK$ بنصف $AC$).`,
    ],
    figs: [{ items: p2Fig(), alt: "مثلث متساوي الساقين ABC فيه AB = AC = 13 و BC = 10 والارتفاع BK", maxH: 360 }],
    hint: r`ثبّت أنّ $A$ و$M$ كلتاهما على محور $[BC]$. ثم استعمل المساحة مرتين: بالقاعدة $BC$ وبالقاعدة $AC$.`,
  },
  {
    n: 3,
    title: "المثلث القائم: كل المراكز دفعة واحدة",
    level: "متوسط",
    kinds: ["axis", "alt", "med", "bis"],
    intro: r`$ABC$ مثلث قائم في $A$، فيه $AB = 6\cm$ و$AC = 8\cm$. $M$ منتصف $[BC]$.`,
    parts: [
      r`احسب $BC$.`,
      r`أثبت أنّ $M$ هي مركز الدائرة المارّة برؤوس المثلث، واحسب نصف قطرها $R$. (أكمل المثلث إلى مستطيل.)`,
      r`أين تقع نقطة تلاقي ارتفاعات المثلث $ABC$؟ علِّل.`,
      r`احسب طول الارتفاع $[AH']$ المرسوم من $A$ على $[BC]$.`,
      r`$G$ مركز ثقل المثلث. احسب $AG$ و$GM$.`,
      r`احسب نصف قطر الدائرة الماسّة $r$ باستعمال المساحات.`,
    ],
    figs: [{ items: p3Fig(), alt: "مثلث قائم في A فيه AB = 6 و AC = 8 و M منتصف الوتر", maxH: 340 }],
    hint: r`المثلث القائم هو نصف مستطيل، ويمكن حساب مساحته بطريقتين مختلفتين.`,
  },
  {
    n: 4,
    title: "المحور: عدالة الأطراف",
    level: "متوسط",
    kinds: ["axis"],
    intro: r`**الجزء الأول:** $ABC$ مثلث فيه $AB = 7\cm$ و$BC = 8\cm$ و$CA = 9\cm$. يقطع محورُ $[BC]$ الضلعَ $[AC]$ في $D$.`,
    parts: [
      r`برهن أنّ $DB = DC$.`,
      r`احسب محيط المثلث $ABD$.`,
      r`نفرض في هذا البند فقط (بمعزل عن الأطوال السابقة) أنّ $\widehat{ACB} = 40\deg$. احسب $\widehat{DBC}$ ثم $\widehat{ADB}$.`,
      r`**الجزء الثاني:** $X$ و$Y$ نقطتان على جانبَي القطعة $[EF]$ بحيث $XE = XF = YE = YF = 5\cm$ و$EF = 6\cm$. أثبت أنّ $(XY)$ هو محور $[EF]$، ثم احسب $XY$ ومساحة الرباعي $EXFY$.`,
    ],
    figs: [
      { items: p7Fig(), alt: "مثلث ABC فيه AB = 7 و BC = 8 و CA = 9 ومحور BC يقطع AC في D", caption: "الجزء الأول", maxH: 340 },
      { items: p7KiteFig(false), alt: "الرباعي EXFY أضلاعه الأربعة متساوية", caption: "الجزء الثاني", maxH: 300, w: 380 },
    ],
    hint: r`«$D$ على محور $[BC]$» تعني أنّ $DB$ و$DC$ ... ماذا؟ وفي الجزء الثاني: كل من $X$ و$Y$ تبعد البُعد نفسه عن $E$ وعن $F$.`,
  },
  {
    n: 5,
    title: "الارتفاعات والنظام المتعامد",
    level: "متقدّم",
    kinds: ["alt"],
    intro: r`$ABC$ مثلث حاد الزوايا فيه $\widehat{ABC} = 55\deg$ و$\widehat{ACB} = 60\deg$. $[AL]$ و$[CK]$ ارتفاعان فيه ($L \in (BC)$ و$K \in (AB)$)، يتقاطعان في $H$.`,
    parts: [
      r`احسب $\widehat{BAC}$.`,
      r`بيّن أنّ $B$ هي نقطة تلاقي ارتفاعات المثلث $AHC$، واستنتج أنّ $(BH) \perp (AC)$.`,
      r`احسب $\widehat{HAC}$ ثم $\widehat{HCA}$ ثم $\widehat{AHC}$.`,
      r`تحقّق من $\widehat{AHC}$ بطريقة ثانية: احسب $\widehat{KHL}$ في الرباعي $BKHL$.`,
      r`ما نقطة تلاقي ارتفاعات كلّ من المثلثين $AHB$ و$BHC$؟`,
    ],
    figs: [{ items: p6Fig(), alt: "مثلث حاد فيه ارتفاعان AL و CK يتقاطعان في H", maxH: 340 }],
    hint: r`في المثلث القائم مجموع الزاويتين الحادّتين $90\deg$. وتذكّر «المثال ٢» من درس الارتفاع.`,
  },
  {
    n: 6,
    title: "المتوسطات ومركز الثقل: أرقام ونِسَب",
    level: "تأسيسي",
    kinds: ["med"],
    intro: r`$ABC$ مثلث، $A'$ و$B'$ و$C'$ منتصفات $[BC]$ و$[CA]$ و$[AB]$ على الترتيب، و$G$ نقطة تلاقي متوسطاته.`,
    parts: [
      r`إذا كان $AA' = 15\cm$ فاحسب $AG$ و$GA'$.`,
      r`إذا كان $BG = 8\cm$ فاحسب $BB'$ و$GB'$.`,
      r`إذا كان $GC' = 3.5\cm$ فاحسب $CG$ و$CC'$.`,
      r`نقطة $G'$ من $[AA']$ تحقّق $AG' = 9\cm$ مع $AA' = 15\cm$. هل $G'$ هي مركز ثقل $ABC$؟ علِّل.`,
      r`إذا كان $AB' = 6.5\cm$ فاحسب $AC$. وهل يمكن حساب $AB$ من المعطيات؟ لماذا؟`,
    ],
    figs: [{ items: p4Fig(), alt: "مثلث ABC ومتوسطاته الثلاثة تلتقي في G", maxH: 340 }],
    hint: r`تذكّر: $AG = \dfrac{2}{3}AA'$ أي أنّ $G$ على بُعد ثلثين من الرأس وثلث من منتصف الضلع.`,
  },
  {
    n: 7,
    title: "المنصِّفات وزوايا الملتقى",
    level: "متوسط",
    kinds: ["bis"],
    intro: r`$ABC$ مثلث فيه $\widehat{ABC} = 70\deg$ و$\widehat{ACB} = 50\deg$. $J$ نقطة تقاطع منصِّفَي الزاويتين $\widehat{B}$ و$\widehat{C}$.`,
    parts: [
      r`احسب $\widehat{BAC}$.`,
      r`احسب $\widehat{JBC}$ و$\widehat{JCB}$ ثم $\widehat{BJC}$.`,
      r`لماذا $(AJ)$ هو منصِّف $\widehat{BAC}$؟ استنتج $\widehat{JAB}$.`,
      r`احسب زوايا المثلثين $JAB$ و$JCA$، وتحقّق أنّ $\widehat{AJB} + \widehat{BJC} + \widehat{CJA} = 360\deg$.`,
      r`**(تحدٍّ)** برهن أنّه في أيّ مثلث: $\widehat{BJC} = 90\deg + \dfrac{\widehat{A}}{2}$.`,
    ],
    figs: [{ items: p5Fig(), alt: "مثلث ABC فيه زاويتان 70 و50 ومنصفا الزاويتين يلتقيان في J", maxH: 340 }],
    hint: r`المنصِّفات الثلاثة تتلاقى في نقطة واحدة. وفي المثلث $JBC$ نعرف زاويتين فنعرف الثالثة.`,
  },
  {
    n: 8,
    title: "المتوسطات والمساحات: ستة متساوية",
    level: "متقدّم",
    kinds: ["med"],
    intro: r`$ABC$ مثلث مساحته $36\cmsq$. $A'$ و$B'$ و$C'$ منتصفات أضلاعه و$G$ مركز ثقله. المتوسطات الثلاثة تقسم المثلث إلى ستة مثلثات صغيرة.`,
    parts: [
      r`برهن أنّ المتوسط $[AA']$ يقسم المثلث $ABC$ إلى مثلثين متساويين في المساحة. ما مساحة كلّ منهما؟`,
      r`لماذا تتساوى مساحتا $GBA'$ و$GA'C$؟ وكذلك $GCB'$ و$GB'A$؟ وكذلك $GAC'$ و$GC'B$؟`,
      r`استنتج أنّ المثلثات الستة متساوية في المساحة، واحسب مساحة كلّ منها.`,
      r`احسب مساحة المثلث $GBC$ وقارنها بمساحة $ABC$.`,
      r`احسب مساحة الرباعي $AC'GB'$.`,
    ],
    figs: [{ items: p8Fig(), alt: "مثلث مقسّم بمتوسطاته إلى ستة مثلثات ملونة", maxH: 340 }],
    hint: r`المتوسط في أيّ مثلث يقسمه إلى مثلثين متساويي المساحة (قاعدتان متساويتان وارتفاع مشترك).`,
  },
  {
    n: 9,
    title: "مراكز الثقل في متوازي الأضلاع",
    level: "متقدّم",
    kinds: ["med"],
    intro: r`$ABCD$ متوازي أضلاع مركزه $O$. $E$ مركز ثقل المثلث $ABD$، و$F$ مركز ثقل المثلث $CBD$.`,
    parts: [
      r`أثبت أنّ $[AO]$ متوسط في المثلث $ABD$، وأنّ $E \in [AO]$ و$OE = \dfrac{1}{3}AO$.`,
      r`أثبت بالمثل أنّ $F \in [CO]$ و$OF = \dfrac{1}{3}CO$.`,
      r`استنتج أنّ $AE = EF = FC$ (أي أنّ $E$ و$F$ يقسمان $[AC]$ إلى ثلاثة أجزاء متساوية).`,
      r`أثبت أنّ الرباعي $BEDF$ متوازي أضلاع.`,
      r`إذا كان $ABCD$ معيّناً قطراه $AC = 9\cm$ و$BD = 12\cm$، فاحسب $AE$ و$EF$ ثم مساحة $BEDF$.`,
    ],
    figs: [{ items: p10Fig(false), alt: "متوازي أضلاع ABCD ونقطتان E و F مركزا ثقل المثلثين ABD و CBD", maxH: 330 }],
    hint: r`قطرا متوازي الأضلاع يتناصفان، فـ $O$ منتصف $[BD]$. ومركز الثقل على ثلثَي المتوسط من الرأس.`,
  },
  {
    n: 10,
    title: "تحدّي المثلث 13 – 14 – 15",
    level: "تحدٍّ",
    kinds: ["alt", "bis", "axis"],
    intro: r`$ABC$ مثلث فيه $AB = 13$ و$BC = 14$ و$CA = 15$ (بالسنتيمتر). $[AH]$ هو الارتفاع المرسوم من $A$ على $[BC]$.`,
    parts: [
      r`ضع $BH = x$ واكتب $AH^2$ بطريقتين (في المثلثين القائمين $ABH$ و$ACH$) لتحسب $x$ ثم $AH$.`,
      r`احسب مساحة $ABC$، ثم الارتفاعين المرسومين من $B$ ومن $C$.`,
      r`$I$ مركز الدائرة الماسّة ونصف قطرها $r$. قسّم المثلث إلى ثلاثة مثلثات رأسها $I$ واحسب $r$.`,
      r`$O$ مركز الدائرة المحيطة و$M$ منتصف $[BC]$. ضع $OM = y$ وارسم من $O$ العمود $[OP]$ على $(AH)$، ثم احسب $y$ ونصف قطر الدائرة المحيطة $R$.`,
    ],
    figs: [{ items: p9Fig(), alt: "مثلث أضلاعه 13 و14 و15 وارتفاعه AH", maxH: 340 }],
    hint: r`$AH^2 = 13^2 - x^2 = 15^2 - (14 - x)^2$. وفي البند $4$ لاحظ أنّ $MHPO$ مستطيل.`,
  },
];

const SHORT = ["من يكون؟", "متساوي الساقين", "المثلث القائم", "المحور", "الارتفاعات", "نِسَب الثقل", "المنصِّفات", "المساحات", "متوازي أضلاع", "تحدّي 13-14-15"];

export function goTo(section: string, tab: number) {
  window.dispatchEvent(new CustomEvent("geo-goto", { detail: { section, tab } }));
}

function ProblemView({ p }: { p: Prob }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-dark text-2xl font-extrabold text-white shadow-lg">
          <Tx>{`$${p.n}$`}</Tx>
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-extrabold text-ink md:text-2xl">{p.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
            <span className={`rounded-full px-3 py-0.5 font-semibold ${LV[p.level]}`}>{p.level}</span>
            {p.kinds.map((k) => (
              <span key={k} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${K[k].soft} ${K[k].dark}`}>
                <span className={`h-2 w-2 rounded-full ${K[k].bg}`} />
                {K[k].name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-3xl border border-line bg-white p-5 shadow-soft md:p-6">
          <p className="text-[1.03rem] leading-10 text-ink">
            <Tx>{p.intro}</Tx>
          </p>
          <ol className="mt-3 space-y-3">
            {p.parts.map((t, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-dark">
                  <Tx>{`$${i + 1}$`}</Tx>
                </span>
                <span className="leading-10 text-ink-2">
                  <Tx>{t}</Tx>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-4">
          {p.figs.map((f, i) => (
            <FigCard key={i} items={f.items} alt={f.alt} w={f.w ?? 440} maxH={f.maxH ?? 340} caption={f.caption} />
          ))}
        </div>
      </div>

      <Reveal label="أحتاج تلميحة صغيرة" kind="bis">
        <p className="leading-9 text-ink-2">
          <Tx>{p.hint}</Tx>
        </p>
      </Reveal>

      <Callout kind="note" title="الحلّ؟">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-ink-2">
            <PenLine size={18} /> حاول أولاً على ورقتك. الحلّ التفصيلي لهذه المسألة موجود في <b>منطقة المعلّم</b> (محميّة بكلمة سرّ).
          </span>
          <button
            type="button"
            onClick={() => goTo("teacher", p.n - 1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ink px-4 py-2 font-semibold text-white shadow-md transition hover:brightness-125 active:scale-95"
          >
            <Lock size={16} /> منطقة المعلّم
          </button>
        </div>
      </Callout>
    </div>
  );
}

export const problemsSection: Section = {
  id: "problems",
  title: "المسائل العشر",
  short: "المسائل",
  kind: "brand",
  icon: <PenLine size={18} />,
  tagline: "عشر مسائل شاملة تجمع المحور والارتفاع والمتوسط والمنصِّف. الحلول في منطقة المعلّم.",
  tabs: PROBLEMS.map((p) => ({
    id: `p${p.n}`,
    title: `مسألة $${p.n}$ · ${SHORT[p.n - 1]}`,
    render: (): ReactNode => <ProblemView p={p} />,
  })),
};

