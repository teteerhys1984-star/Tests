import { mid, at } from "../components/Fig";
import type { P } from "../components/Fig";
import { r, halves, thalesFig } from "./types";
import type { ExamData } from "./types";

// ---------- التمرين الخامس: مثلثان متداخلان (ض ز ض بزاوية مشتركة) ----------
const A5: P = [200, 40], B5: P = [70, 250], C5: P = [330, 250];
const D5 = at(A5, B5, 0.55), E5 = at(A5, C5, 0.55);
const ex5Fig = {
  h: 290,
  pts: { A: A5, B: B5, C: C5, D: D5, E: E5 } as Record<string, P>,
  poly: [{ p: ["A", "B", "C"], tone: 3 as const }],
  segs: [
    { a: "A", b: "D", tick: 1 },
    { a: "A", b: "E", tick: 1 },
    { a: "D", b: "B", tick: 2 },
    { a: "E", b: "C", tick: 2 },
    { a: "B", b: "C" },
    { a: "B", b: "E", k: "acc" as const },
    { a: "C", b: "D", k: "acc" as const },
  ],
  lab: { D: [-20, 0] as P, E: [20, 0] as P },
};

// ---------- المسألة الأولى: مثلث متساوي الساقين مُدار ----------
const A1: P = [385, 150], B1: P = [110, 40], C1: P = [110, 260];
const D1 = mid(A1, B1), E1 = mid(A1, C1), F1 = mid(B1, C1);
const pb1Fig = {
  h: 300,
  pts: { A: A1, B: B1, C: C1, D: D1, E: E1, F: F1 } as Record<string, P>,
  poly: [{ p: ["A", "B", "C"] }, { p: ["D", "B", "C", "E"], tone: 2 as const, op: 0.16 }],
  segs: [
    ...halves("A", "D", "B", 1),
    ...halves("A", "E", "C", 1),
    ...halves("B", "F", "C", 3),
    { a: "D", b: "E", k: "acc" as const },
  ],
  texts: [{ x: 52, y: 156, t: "20 cm" }],
  lab: { F: [18, 0] as P },
};

// ---------- المسألة الثالثة: متساوي الساقين، المتوسط هو المحور ----------
const pb3Fig = {
  h: 300,
  pts: { A: [200, 40], B: [70, 250], C: [330, 250], M: [200, 250], G: [200, 180], N: [200, 218] } as Record<string, P>,
  poly: [{ p: ["A", "B", "C"] }],
  segs: [
    { a: "A", b: "B", tick: 1 },
    { a: "C", b: "A", tick: 1 },
    ...halves("B", "M", "C", 2),
    { a: "A", b: "G", k: "acc" as const, text: "6", side: 1 as const },
    { a: "G", b: "M", k: "acc" as const, text: "3", side: 1 as const, off: 17 },
    { a: "N", b: "B", k: "thin" as const },
    { a: "N", b: "C", k: "thin" as const },
  ],
  rights: [["M", "C", "A"]] as [string, string, string][],
  lab: { M: [0, 22] as P, G: [19, -4] as P, N: [19, 8] as P },
};

export const examE: ExamData = {
  id: "E",
  mcq: [
    {
      q: r`ناتج $\dfrac{4}{5}+\left(-\dfrac{3}{4}\right)$ يساوي:`,
      o: [r`$\dfrac{1}{9}$`, r`$\dfrac{7}{20}$`, r`$\dfrac{1}{20}$`, r`$-\dfrac{1}{20}$`],
      a: 2,
      why: r`$\dfrac{16}{20}-\dfrac{15}{20}=\dfrac{1}{20}$.`,
    },
    {
      q: r`ناتج $\dfrac{10^{-2}}{10^{5}}$ يساوي:`,
      o: [r`$10^{-7}$`, r`$10^{7}$`, r`$10^{3}$`, r`$10^{-3}$`],
      a: 0,
      why: r`$-2-5=-7$.`,
    },
    {
      q: r`إذا كانت $I$ منتصف $[EF]$ وكانت $E'$ و$F'$ و$I'$ صور $E$ و$F$ و$I$ وفق انسحاب، فإن $I'$ هي:`,
      o: [r`منتصف $[E'F']$`, r`النقطة $E'$`, r`منتصف $[EF']$`, r`لا يمكن تحديدها`],
      a: 0,
      why: r`الانسحاب يحافظ على المنتصفات.`,
    },
    {
      q: r`العدد $\sqrt{200}$ يساوي:`,
      o: [r`$20\sqrt{10}$`, r`$10\sqrt{2}$`, r`$2\sqrt{10}$`, r`$100$`],
      a: 1,
      why: r`$\sqrt{200}=\sqrt{100\times2}=10\sqrt{2}$.`,
    },
    {
      q: r`نظير العبارة $(2a+b)$ هو:`,
      o: [r`$2a-b$`, r`$-2a+b$`, r`$-2a-b$`, r`$2a+b$`],
      a: 2,
      why: r`$-(2a+b)=-2a-b$.`,
    },
    {
      q: r`في المثلث $ABC$: $M\in[AB]$ و$N\in[AC]$ و$(MN)\parallel(BC)$. النسبة المساوية لـ $\dfrac{AM}{AB}$ هي:`,
      o: [r`$\dfrac{AN}{AC}$`, r`$\dfrac{AN}{NC}$`, r`$\dfrac{MN}{AB}$`, r`$\dfrac{BC}{MN}$`],
      a: 0,
      why: r`مبرهنة طالس: $\dfrac{AM}{AB}=\dfrac{AN}{AC}=\dfrac{MN}{BC}$.`,
    },
  ],
  fill: [
    {
      q: r`$\left(-\dfrac{7}{8}\right)\times\dfrac{12}{21}=$ ……………`,
      a: r`$-\dfrac{1}{2}$`,
      why: r`$-\dfrac{7\times12}{8\times21}=-\dfrac{84}{168}=-\dfrac{1}{2}$.`,
    },
    {
      q: r`$\left(-\dfrac{2}{3}\right)^{4}=$ ……………`,
      a: r`$\dfrac{16}{81}$`,
      why: r`الأس زوجي فالناتج موجب: $\dfrac{16}{81}$.`,
    },
    {
      q: r`إذا نقل انسحاب $A$ إلى $B$ فإن صورة كل نقطة من $(AB)$ تنتمي إلى المستقيم ………………`,
      a: r`$(AB)$`,
      why: r`$(AB)$ حامل شعاع الانسحاب فيُحفظ كمجموعة.`,
    },
    {
      q: r`مركز ثقل المثلث هو نقطة تلاقي ……………… الثلاثة.`,
      a: r`متوسطاته (مستقيماته المتوسطة)`,
      why: r`تتلاقى المتوسطات الثلاثة في نقطة واحدة تسمّى مركز الثقل.`,
    },
  ],
  ex: [
    {
      parts: [
        {
          q: r`$\dfrac{2}{3}-\dfrac{7}{10}$`,
          sol: [r`المقام المشترك 30: $\dfrac{20}{30}-\dfrac{21}{30}=-\dfrac{1}{30}$`],
        },
        {
          q: r`$\dfrac{-5}{12}\div\left(-\dfrac{15}{8}\right)$`,
          sol: [r`$\dfrac{-5}{12}\times\left(-\dfrac{8}{15}\right)=+\dfrac{5\times8}{12\times15}$`, r`نختزل: $=\dfrac{1\times2}{3\times3}=\dfrac{2}{9}$`],
        },
      ],
    },
    {
      parts: [
        {
          q: r`اكتب الناتج بصيغة قوة واحدة للعدد 10: $\dfrac{10^{-5}\times10^{2}}{10^{-8}}$`,
          sol: [r`$10^{-5}\times10^{2}=10^{-3}$`, r`$\dfrac{10^{-3}}{10^{-8}}=10^{-3+8}=10^{5}$`],
        },
        {
          q: r`اكتب الناتج بالصيغة المعيارية: $9\times10^{-3}\times4\times10^{-2}$`,
          sol: [r`$(9\times4)\times10^{-3-2}=36\times10^{-5}$`, r`$36=3.6\times10$ إذن $3.6\times10^{-4}$`],
        },
      ],
    },
    {
      parts: [
        {
          q: r`احسب قيمة العبارة $H=5x^{2}+2x-3$ عندما $x=-2$.`,
          sol: [r`$H=5\times4+2\times(-2)-3=20-4-3=13$`],
        },
        {
          q: r`بسّط كلاً من $\sqrt{28}$ و$\sqrt{63}$، ثم احسب $\sqrt{28}+\sqrt{63}$.`,
          sol: [r`$\sqrt{28}=\sqrt{4\times7}=2\sqrt{7}$ و$\sqrt{63}=\sqrt{9\times7}=3\sqrt{7}$`, r`المجموع: $5\sqrt{7}$`],
        },
      ],
    },
    {
      intro: r`لتكن العبارة $K=4x-(x^{2}+3x-2)+(2-x^{2})$. والمطلوب:`,
      parts: [
        {
          q: r`اكتب $K$ دون أقواس ثم اختزلها.`,
          sol: [r`$K=4x-x^{2}-3x+2+2-x^{2}$`, r`$K=(-x^{2}-x^{2})+(4x-3x)+(2+2)=-2x^{2}+x+4$`],
        },
        {
          q: r`احسب قيمة $K$ عندما $x=-1$.`,
          sol: [r`$K=-2\times1+(-1)+4=-2-1+4=1$`, r`تحقق: $-4-(1-3-2)+(2-1)=-4+4+1=1$ ✓`],
        },
      ],
    },
    {
      intro: r`في الشكل المجاور: $ABC$ مثلث فيه $AB=AC$، و$D\in[AB]$ و$E\in[AC]$ بحيث $AD=AE$. والمطلوب:`,
      fig: ex5Fig,
      parts: [
        {
          q: r`لماذا $\widehat{BAE}=\widehat{CAD}$؟`,
          sol: [r`لأن $E\in[AC]$ و$D\in[AB]$ فكل من الزاويتين هي نفسها الزاوية $\widehat{BAC}$ (زاوية مشتركة).`],
        },
        {
          q: r`أثبت أنّ المثلثين $ABE$ و$ACD$ متطابقان، واذكر حالة التطابق.`,
          sol: [r`$AB=AC$ (معطى)، $AE=AD$ (معطى)، $\widehat{BAE}=\widehat{CAD}$ (زاوية مشتركة).`, r`حالة **ضلعين وزاوية محصورة** (ض ز ض).`, r`إذن $ABE\cong ACD$ ومنه $BE=CD$.`],
        },
      ],
    },
  ],
  pb: [
    {
      intro: r`في الشكل المجاور $ABC$ مثلث فيه $AB=AC$ و$BC=20$ cm، $D$ منتصف $[AB]$ و$E$ منتصف $[AC]$. والمطلوب:`,
      fig: pb1Fig,
      parts: [
        {
          q: r`أثبت أنّ $(DE)\parallel(BC)$، ثم احسب $DE$.`,
          sol: [r`$D$ و$E$ منتصفا $[AB]$ و$[AC]$ فالمستقيم $(DE)$ يوازي $(BC)$.`, r`$DE=\dfrac{BC}{2}=10$ cm.`],
        },
        {
          q: r`ما طبيعة الرباعي $DBCE$؟ علّل.`,
          sol: [r`$(DE)\parallel(BC)$ لكن $DE=10\ne BC=20$، فهو **شبه منحرف**.`, r`وبما أنّ $DB=\dfrac{AB}{2}=\dfrac{AC}{2}=EC$ فساقاه متساويتان: شبه منحرف **متساوي الساقين**.`],
        },
        {
          q: r`المستقيم المار بالنقطة $E$ موازياً $(AB)$ يقطع $[BC]$ في نقطة $F$. ما هي $F$؟ علّل.`,
          sol: [r`$E$ منتصف $[AC]$ والمستقيم يوازي $(AB)$ فيمرّ بمنتصف $[BC]$.`, r`إذن $F$ منتصف $[BC]$ ، أي $BF=FC=10$ cm.`],
        },
      ],
    },
    {
      intro: r`في الشكل المجاور $ABC$ مثلث، $M\in[AB]$ و$N\in[AC]$ و$(MN)\parallel(BC)$، وفيه $AB=12$ cm و$AM=4$ cm و$AC=9$ cm و$BC=15$ cm. والمطلوب:`,
      fig: thalesFig({
        n: ["A", "B", "C", "M", "N"], A: [350, 255], B: [60, 255], C: [210, 40], t: 1 / 3,
        tAM: "4", tBC: "15", s: [-1, 1, -1],
      }),
      parts: [
        {
          q: r`اكتب النسب الثلاث المتساوية.`,
          sol: [r`$\dfrac{AM}{AB}=\dfrac{AN}{AC}=\dfrac{MN}{BC}$ أي $\dfrac{4}{12}=\dfrac{AN}{9}=\dfrac{MN}{15}$`, r`وتختزل النسبة المعلومة إلى $\dfrac{1}{3}$.`],
        },
        { q: r`احسب $AN$.`, sol: [r`$AN=\dfrac{4\times9}{12}=3$ cm`] },
        { q: r`احسب $MN$.`, sol: [r`$MN=\dfrac{4\times15}{12}=5$ cm`] },
        { q: r`احسب $NC$.`, sol: [r`$NC=AC-AN=9-3=6$ cm`] },
      ],
    },
    {
      intro: r`في الشكل المجاور $ABC$ مثلث فيه $AB=AC$، $M$ منتصف $[BC]$، $G\in[AM]$ بحيث $AG=6$ cm و$GM=3$ cm، و$N$ نقطة من $(AM)$. والمطلوب:`,
      fig: pb3Fig,
      parts: [
        { q: r`ماذا تسمّى القطعة $[AM]$ بالنسبة إلى المثلث $ABC$؟`, sol: [r`**متوسط** في المثلث $ABC$.`] },
        {
          q: r`أثبت أنّ $G$ مركز ثقل المثلث $ABC$.`,
          sol: [r`$AG=6=2\times3=2\,GM$ و$G\in[AM]$ (متوسط).`, r`إذن $G$ تقسم المتوسط بنسبة $2:1$ من جهة الرأس، فهي مركز الثقل.`],
        },
        {
          q: r`أثبت أنّ $(AM)$ محور القطعة $[BC]$، ثم قارن بين $NB$ و$NC$.`,
          sol: [r`$AB=AC$ فالنقطة $A$ متساوية البعد عن $B$ و$C$، فهي على محور $[BC]$.`, r`$M$ منتصف $[BC]$ فهي أيضاً على المحور.`, r`مستقيم يمرّ بنقطتين مختلفتين من المحور هو المحور نفسه، إذن $(AM)$ محور $[BC]$ ($(AM)\perp(BC)$).`, r`$N\in(AM)$ إذن $NB=NC$.`],
        },
      ],
    },
  ],
};
