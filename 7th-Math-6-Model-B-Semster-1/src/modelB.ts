import { ext, foot, par, polar, sym, type Fig, type P } from "./fig";
import { r, mcq, blank, item, sub, type Model } from "./types";
import imgB from "./assets/b.jpg";

/* =====================================================================
   النموذج B — Lavender Dream
   ===================================================================== */
const bA: P = [0, 0],
  bC: P = [8, 0],
  bB: P = [5.5, Math.sqrt(18.75)],
  bM: P = [4, 0];
const bEx2: Fig = {
  scale: 30,
  pts: { A: bA, B: bB, C: bC, M: bM },
  seg: [["A", "B"], ["B", "C"], ["A", "C"]],
  tick: [["A", "M"], ["M", "C"]],
  len: [["A", "B", "7 cm"], ["B", "C", "5 cm"], ["A", "C", "8 cm", 32]],
  lab: { M: [0, 16] },
};
const bEx2s = ext(bEx2, {
  pts: { D: sym(bB, bM) },
  seg: [["C", "D"], ["D", "A"], ["B", "D", "d"]],
  poly: [{ p: ["A", "B", "C", "D"] }],
  tick: [["B", "M", 2], ["M", "D", 2]],
});

const b1A: P = [0, 0],
  b1B: P = [10, 0],
  b1D = polar(b1A, 12, 30),
  b1C = par(b1A, b1B, b1D);
const bP1: Fig = {
  scale: 21,
  pts: { A: b1A, B: b1B, C: b1C, D: b1D, H: foot(b1D, b1A, b1B), K: foot(b1B, b1A, b1D) },
  seg: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["B", "H", "d"], ["D", "H", "d"], ["B", "K", "d"]],
  rt: [["H", "D", "B"], ["K", "B", "D"]],
  arc: [["B", "A", "C", "150°", 20], ["C", "B", "D", "30°", 20]],
  len: [["A", "B", "10 cm", 22], ["A", "D", "12 cm", 16], ["D", "H", "6 cm", 14]],
  lab: { H: [16, 17], B: [-14, 17] },
};
const bP1s = ext(bP1, { poly: [{ p: ["A", "B", "C", "D"] }] });

const b2A: P = [0, 0],
  b2B: P = [8, 0],
  b2C = polar(b2A, 12.02, 35),
  b2D = par(b2A, b2B, b2C) as P;
// D = C - B + A  (متوازي أضلاع ABCD)
const b2Dp: P = [b2C[0] - b2B[0] + b2A[0], b2C[1] - b2B[1] + b2A[1]];
void b2D;
const bP2: Fig = {
  scale: 24,
  pts: { A: b2A, B: b2B, C: b2C, D: b2Dp },
  seg: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C", "a"]],
  arc: [["A", "B", "C", "35°", 34], ["A", "C", "D", "40°", 40]],
};
const bP2s = ext(bP2, {
  arc: [["C", "A", "D", "35°", 28], ["C", "A", "B", "40°", 38]],
  poly: [{ p: ["A", "B", "C", "D"] }],
});

export const modelB: Model = {
  id: "B",
  palette: "Lavender Dream",
  tag: "أحلام الزوايا والمستقيمات",
  blurb: "نموذج تتهادى فيه الأعداد مع متوازي الأضلاع وزواياه بين المستقيمات المتوازية.",
  img: imgB,
  tip: "في المسألة الأولى تأكد أن الطالب يذكر اسم العلاقة (متداخلتان في جهة واحدة) قبل الاستنتاج، فالتعليل ينال نصف الدرجة.",
  mcq: [
    mcq(r`ناتج $\dfrac{1}{2}-(-3)-\dfrac{3}{2}$ يساوي:`, ["$5$", "$2$", "$-4$", "$-2$"], 1, r`$\dfrac12+3-\dfrac32=3-1=2$.`),
    mcq(r`النقطة $N(-6,1)$ تقع في الربع:`, ["الأول", "الثاني", "الثالث", "الرابع"], 1, "الفاصلة سالبة والترتيب موجب: الربع الثاني."),
    mcq(r`غواصات على الأعماق (بالمتر): $-45$ ، $-12$ ، $-30$ ، $-8$ ؛ أقربها إلى سطح البحر هي التي عمقها:`, ["$-45$", "$-12$", "$-30$", "$-8$"], 3, r`الأقرب إلى سطح البحر هو الأكبر عددًا: $-8$.`),
    mcq("عدد محاور تناظر المثلث متساوي الأضلاع هو:", ["$1$", "$2$", "$3$", "$6$"], 2, "محور على كل ارتفاع من ارتفاعاته الثلاثة."),
    mcq(r`$ABCD$ معين فيه $\widehat{A}=90^{\circ}$ فهو:`, ["شبه منحرف", "مستطيل طوله يزيد على عرضه", "مربع", "معين غير مربع"], 2, "المعين الذي إحدى زواياه قائمة مربع."),
    mcq(r`إذا كانت $\widehat{A}$ و $\widehat{B}$ متتامتين و $\widehat{A}=28^{\circ}$ فإن $\widehat{B}$ تساوي:`, [r`$152^{\circ}$`, r`$28^{\circ}$`, r`$72^{\circ}$`, r`$62^{\circ}$`], 3, r`$90^{\circ}-28^{\circ}=62^{\circ}$.`),
    mcq(r`العدد $4$ هو حل للمعادلة:`, [r`$x+4=4$`, r`$2x-1=9$`, r`$3x-5=7$`, r`$x-4=4$`], 2, r`$3\times4-5=12-5=7$ ✓.`),
  ],
  blanks: [
    blank(r`مثلث متساوي الساقين طول كل من ساقيه $x$ وطول قاعدته يزيد على طول الساق بمقدار 2 ، فالعبارة الجبرية المعبّرة عن محيطه هي ............`, r`$3x+2$`, r`$x+x+(x+2)=3x+2$.`),
    blank(r`أكمل التناسب: $\dfrac{3}{5}=\dfrac{\ldots\ldots}{20}$`, r`$12$`, r`$20\div5=4$ ثم $3\times4=12$ (معامل التناسب 4).`),
    blank(r`الترميز العلمي للعدد $48\,000$ هو ............`, r`$4.8\times10^{4}$`, r`نحرّك الفاصلة 4 منازل إلى اليسار.`),
    blank(r`اكتب عددًا عاديًا يحقق: $-4<\ldots\ldots<-3$`, r`$-\dfrac72$ (أو $-3.5$)`, r`مثلًا $-3.5$ أو $-\dfrac{7}{2}$.`),
  ],
  ex1: [
    item(r`$\dfrac{7}{3}x+2y-5-x-5y+8$`, 25, [r`نجمع المتشابهة: $\left(\dfrac73x-x\right)+(2y-5y)+(-5+8)$`, r`$\dfrac73x-\dfrac33x=\dfrac43x$`, r`$2y-5y=-3y$ و $-5+8=3$`], r`$\dfrac43x-3y+3$`),
    item(r`$4(x-3)-2(5-x)$`, 25, [r`نوزّع: $4x-12-10+2x$ (انتبه: $-2\times(-x)=+2x$)`, r`$(4x+2x)+(-12-10)$`], r`$6x-22$`),
    item(r`حلّ المعادلة: $\dfrac{2y+8}{4}=3$`, 30, [r`نضرب الطرفين في 4: $2y+8=12$`, r`نطرح 8: $2y=4$`, r`نقسم على 2: $y=2$`, r`تحقّق: $\dfrac{4+8}{4}=3$ ✓`], r`$y=2$`),
  ],
  ex2: {
    intro: r`$ABC$ مثلث فيه $AB=7$ cm و $BC=5$ cm و $AC=8$ cm ، و $M$ منتصف $[AC]$.`,
    fig: bEx2,
    figSol: bEx2s,
    cap: "المثلث ABC",
    parts: [
      sub(r`ارسم المثلث $ABC$ في ورقتك مبيّنًا خطوات الرسم.`, 15, [r`نرسم $[AC]$ بطول 8 cm.`, r`من $A$ نرسم قوسًا نصف قطره 7 cm ومن $C$ قوسًا نصف قطره 5 cm فيتقاطعان في $B$.`, r`نصل $B$ بكل من $A$ و $C$.`], "الشكل المطلوب"),
      sub(r`عيّن $M$ ثم ارسم $D$ نظيرة $B$ بالنسبة إلى $M$.`, 15, [r`$AM=MC=4$ cm فنعيّن $M$ بالمسطرة.`, r`نمدّ $[BM]$ بعد $M$ ونأخذ $MD=MB$ بالفرجار.`], r`$D$ نظيرة $B$`),
      sub(r`ما نوع الرباعي $ABCD$؟ أثبت ذلك.`, 30, [r`$D$ نظيرة $B$ بالنسبة إلى $M$، إذن $M$ منتصف $[BD]$.`, r`و $M$ منتصف $[AC]$ أيضًا. قطرا $ABCD$ هما $[AC]$ و $[BD]$ وينصّف كل منهما الآخر.`, r`فالرباعي $ABCD$ متوازي أضلاع.`], "متوازي أضلاع"),
      sub(r`إذا كان $\widehat{ABC}=70^{\circ}$ فاحسب $\widehat{ADC}$ و $\widehat{BAD}$.`, 20, [r`في متوازي الأضلاع كل زاويتين متقابلتين متساويتان: $\widehat{ADC}=\widehat{ABC}=70^{\circ}$.`, r`وكل زاويتين متتاليتين متكاملتان: $\widehat{BAD}=180^{\circ}-70^{\circ}=110^{\circ}$.`], r`$\widehat{ADC}=70^{\circ}$ ، $\widehat{BAD}=110^{\circ}$`),
    ],
  },
  ex3: [
    item(r`$\dfrac{[\,2-(-7)\,]+(-5+1)}{(4-6)(1-3)}$`, 25, [r`البسط: $9+(-4)=5$`, r`المقام: $(-2)\times(-2)=4$`], r`$\dfrac54$`),
    item(r`$\dfrac{7}{8}-\left(3-\dfrac{3}{4}\right)-\dfrac{1}{2}$`, 25, [r`$3-\dfrac34=\dfrac{12}{4}-\dfrac34=\dfrac94=\dfrac{18}{8}$`, r`$\dfrac78-\dfrac{18}8-\dfrac48=\dfrac{7-18-4}{8}$`, r`$=-\dfrac{15}{8}$`], r`$-\dfrac{15}{8}$`),
    item(r`$-\dfrac{4}{15}\div\left(-\dfrac{8}{5}\right)$`, 25, [r`$-\dfrac4{15}\times\left(-\dfrac58\right)$`, r`$=+\dfrac{4\times5}{15\times8}=\dfrac{20}{120}=\dfrac16$`], r`$\dfrac16$`),
  ],
  p1: {
    intro: r`في الشكل المجاور رباعي $ABCD$ فيه: $(AD)\parallel(BC)$ ، $AB=10$ cm ، $AD=12$ cm ، $[DH]\perp(AB)$ حيث $DH=6$ cm ، $[BK]\perp(AD)$ ، $\widehat{ABC}=150^{\circ}$ و $\widehat{BCD}=30^{\circ}$.`,
    fig: bP1,
    figSol: bP1s,
    cap: "متوازي أضلاع مائل",
    parts: [
      sub(r`أثبت أن $(AB)\parallel(DC)$.`, 25, [r`الزاويتان $\widehat{ABC}$ و $\widehat{BCD}$ متداخلتان في جهة واحدة بين $(AB)$ و $(DC)$ والقاطع $(BC)$.`, r`مجموعهما $150^{\circ}+30^{\circ}=180^{\circ}$ أي متكاملتان، فالمستقيمان متوازيان.`], r`$(AB)\parallel(DC)$`),
      sub(r`ما نوع الرباعي $ABCD$؟ احسب مساحته.`, 25, [r`$(AD)\parallel(BC)$ (معطى) و $(AB)\parallel(DC)$ (من 1) فهو متوازي أضلاع.`, r`$S=AB\times DH=10\times6=60$ cm²`], r`متوازي أضلاع ، $S=60\ \text{cm}^2$`),
      sub(r`احسب $BK$ ثم محيط $ABCD$.`, 25, [r`نحسب المساحة بالقاعدة $AD$ وارتفاعها $BK$: $S=AD\times BK$`, r`$BK=\dfrac{60}{12}=5$ cm`, r`$BC=AD=12$ و $DC=AB=10$ ، المحيط $=2(10+12)=44$ cm`], r`$BK=5$ cm ، المحيط $=44$ cm`),
      sub(r`احسب $\widehat{DAB}$ و $\widehat{ADC}$.`, 25, [r`الزاويتان المتقابلتان في متوازي الأضلاع متساويتان: $\widehat{DAB}=\widehat{BCD}=30^{\circ}$.`, r`$\widehat{ADC}=\widehat{ABC}=150^{\circ}$.`], r`$\widehat{DAB}=30^{\circ}$ ، $\widehat{ADC}=150^{\circ}$`),
    ],
  },
  p2: {
    intro: r`$ABCD$ متوازي أضلاع رُسم فيه القطر $[AC]$ ، وفيه $\widehat{CAB}=35^{\circ}$ و $\widehat{DAC}=40^{\circ}$.`,
    fig: bP2,
    figSol: bP2s,
    cap: "متوازي أضلاع وقطره",
    parts: [
      sub(r`احسب $\widehat{DAB}$.`, 25, [r`الشعاع $[AC]$ داخل الزاوية $\widehat{DAB}$ فهي مجموع جزأيها:`, r`$\widehat{DAB}=35^{\circ}+40^{\circ}=75^{\circ}$`], r`$75^{\circ}$`),
      sub(r`احسب $\widehat{ACD}$ مع التعليل.`, 25, [r`$(AB)\parallel(DC)$ والقاطع $(AC)$ ، فالزاويتان $\widehat{CAB}$ و $\widehat{ACD}$ متبادلتان داخلًا فهما متساويتان.`, r`$\widehat{ACD}=35^{\circ}$`], r`$35^{\circ}$`),
      sub(r`احسب $\widehat{ACB}$ مع التعليل.`, 25, [r`$(AD)\parallel(BC)$ والقاطع $(AC)$ ، فالزاويتان $\widehat{DAC}$ و $\widehat{ACB}$ متبادلتان داخلًا فهما متساويتان.`, r`$\widehat{ACB}=40^{\circ}$`], r`$40^{\circ}$`),
      sub(r`احسب $\widehat{ABC}$ و $\widehat{BCD}$.`, 25, [r`في المثلث $ABC$: $\widehat{ABC}=180^{\circ}-35^{\circ}-40^{\circ}=105^{\circ}$.`, r`$\widehat{BCD}=\widehat{ACB}+\widehat{ACD}=40^{\circ}+35^{\circ}=75^{\circ}$ (وهي تساوي $\widehat{DAB}$ المقابلة لها ✓).`], r`$\widehat{ABC}=105^{\circ}$ ، $\widehat{BCD}=75^{\circ}$`),
    ],
  },
};
