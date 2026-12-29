import { useState } from "react";
import { Fig } from "../Fig";
import type { FigSpec, P } from "../Fig";
import { M } from "../../lib/tx";
import { Callout, Lab, Quiz, Range, Steps, useDrag } from "./ui";

const W = 420, H = 300;
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cm = (px: number) => (px / 30).toFixed(1);
const ang = (v: P, a: P, b: P) => {
  const u1: P = [a[0] - v[0], a[1] - v[1]], u2: P = [b[0] - v[0], b[1] - v[1]];
  const c = (u1[0] * u2[0] + u1[1] * u2[1]) / (Math.hypot(...u1) * Math.hypot(...u2));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
};

function Dot({ p, name, c = "var(--fig1)", dx, dy, drag }: { p: P; name: string; c?: string; dx?: number; dy?: number; drag?: React.PointerEventHandler }) {
  return (
    <g>
      <circle cx={p[0]} cy={p[1]} r={5} fill="#fff" stroke={c} strokeWidth={2.4} />
      <text x={p[0] + (dx ?? 0)} y={p[1] + (dy ?? -12) + 6} textAnchor="middle" className="fig-l">{name}</text>
      {drag && <circle cx={p[0]} cy={p[1]} r={20} fill="var(--accent2)" opacity={0.0001} style={{ cursor: "grab" }} onPointerDown={drag} />}
      {drag && <circle cx={p[0]} cy={p[1]} r={11} fill="none" stroke="var(--accent2)" strokeWidth={1.6} strokeDasharray="3 3" pointerEvents="none" />}
    </g>
  );
}
const Line = ({ a, b, c = "var(--fig1)", w = 2.6, dash }: { a: P; b: P; c?: string; w?: number; dash?: string }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
);
const Grid = () => (
  <>
    <defs>
      <pattern id="gp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="var(--dot)" strokeWidth=".9" /></pattern>
    </defs>
    <rect width={W} height={H} fill="#fff" /><rect width={W} height={H} fill="url(#gp)" />
  </>
);

/* ================= 1) الانسحاب ================= */
function TranslationLab() {
  const A0: P = [3, 3], B0: P = [8, 4], C0: P = [5, 8];
  const [v, setV] = useState<[number, number]>([5, 2]);
  const toPx = (g: P): P => [g[0] * 20 + 20, H - g[1] * 20 - 20];
  const sh = (g: P): P => [g[0] + v[0], g[1] + v[1]];
  const A = toPx(A0), B = toPx(B0), C = toPx(C0), A2 = toPx(sh(A0)), B2 = toPx(sh(B0)), C2 = toPx(sh(C0));
  const d = useDrag(W, H, (_id, x, y) => setV([Math.round((x - 20) / 20 - A0[0]), Math.round((H - y - 20) / 20 - A0[1])]));
  const tri = (p: P[]) => p.map((q) => q.join(",")).join(" ");
  return (
    <Lab title="مختبر الانسحاب: اسحب النقطة ′A (أو استعمل المنزلقين)">
      <div className="ctrl">
        <Range label="الأفقي" v={v[0]} set={(n) => setV([n, v[1]])} min={-3} max={12} />
        <Range label="الشاقولي" v={v[1]} set={(n) => setV([v[0], n])} min={-2} max={9} />
      </div>
      <div className="svgbox">
        <svg ref={d.ref} viewBox={`0 0 ${W} ${H}`} {...d.svgProps} direction="ltr" style={{ direction: "ltr" }}>
          <Grid />
          <polygon points={tri([A, B, B2, A2])} fill="var(--fig3)" opacity=".18" />
          <polygon points={tri([A, B, C])} fill="var(--fig1)" opacity=".16" stroke="var(--fig1)" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points={tri([A2, B2, C2])} fill="var(--fig2)" opacity=".16" stroke="var(--fig2)" strokeWidth="2.6" strokeLinejoin="round" />
          {[[A, A2], [B, B2], [C, C2]].map(([p, q], i) => <Line key={i} a={p} b={q} c="var(--accent2)" w={1.8} dash="6 5" />)}
          <Dot p={A} name="A" dx={-12} /><Dot p={B} name="B" dx={12} /><Dot p={C} name="C" dy={-14} />
          <Dot p={A2} name="A′" c="var(--fig2)" dx={-14} drag={d.grab("A2")} /><Dot p={B2} name="B′" c="var(--fig2)" dx={14} /><Dot p={C2} name="C′" c="var(--fig2)" dy={-14} />
        </svg>
      </div>
      <div className="res">
        <M t={`AB=${dist(A0, B0).toFixed(2)}\\ \\ ,\\ A'B'=${dist(A0, B0).toFixed(2)}\\ \\ ,\\ \\widehat{A}=${ang(A0, B0, C0).toFixed(1)}^{\\circ}=\\widehat{A'}`} />
        <div style={{ fontSize: 15 }}>
          الشعاع المنقول: <M t={`(${v[0]},${v[1]})`} /> — المثلث الجديد <b>مطابق</b> للأصلي (الأطوال والزوايا محفوظة)، والرباعي <M t="ABB'A'" /> متوازي أضلاع (المظلل) لأن <M t="AA'" /> و<M t="BB'" /> متوازيان ومتساويان.
        </div>
      </div>
    </Lab>
  );
}
export function LessonTranslation() {
  return (
    <>
      <p>الانسحاب «زحلقة» الشكل كله بنفس المسافة وبنفس الاتجاه دون تدوير أو قلب. يُحدَّد بنقطة وصورتها: «الانسحاب الذي ينقل $A$ إلى $B$».</p>
      <Steps items={[
        "كل نقطة $M$ تنتقل إلى $M'$ بحيث يكون $AB M' M$ متوازي أضلاع (عندما $M\\notin(AB)$).",
        "صورة مستقيم هي مستقيم يوازيه، وصورة قطعة هي قطعة تساويها طولاً وتوازيها.",
        "صورة زاوية هي زاوية مساوية لها، وصورة مثلث هي مثلث <b>مطابق</b> له.",
        "منتصف القطعة ينتقل إلى منتصف صورتها.",
      ].map((s) => s.replace(/<\/?b>/g, "**"))} />
      <TranslationLab />
      <Callout icon="🔍" s="**إثراء:** تركيب انسحابين هو انسحاب أيضاً (نجمع الإزاحتين). والانسحاب الذي ينقل $A$ إلى $A$ نفسها هو «الانسحاب الصفري» ويترك كل شيء في مكانه." />
      <Quiz q="إذا كانت $S'$ صورة $S$ وفق الانسحاب الذي ينقل $C$ إلى $D$ و$S\notin(CD)$، فالرباعي متوازي الأضلاع هو:" opts={["$CDSS'$", "$CSDS'$", "$CDS'S$", "$CS'DS$"]} ans={2} why="نسير على الرؤوس بالترتيب: $C\to D\to S'\to S$؛ فيكون $CD$ و$S'S$ متقابلين ومتساويين ومتوازيين." />
    </>
  );
}

/* ================= 2) التطابق ================= */
type Sel = { sAB: boolean; sBC: boolean; sCA: boolean; aA: boolean; aB: boolean; aC: boolean };
function verdictOf(s: Sel): { ok: boolean; txt: string } {
  const sides = [s.sAB, s.sBC, s.sCA].filter(Boolean).length;
  const angs = [s.aA, s.aB, s.aC].filter(Boolean).length;
  if (sides + angs < 3) return { ok: false, txt: "اختر ثلاثة عناصر على الأقل — معلومات غير كافية للجزم بالتطابق." };
  if (sides === 3) return { ok: true, txt: "حالة الأضلاع الثلاثة (ض ض ض) ✔ — المثلثان متطابقان." };
  if (angs === 3 && sides === 0) return { ok: false, txt: "ثلاث زوايا فقط لا تكفي ✘ — قد يكون المثلثان متشابهين بأحجام مختلفة." };
  // SAS: two sides + angle at their common vertex
  if (s.sAB && s.sCA && s.aA) return { ok: true, txt: "ضلعان وزاوية محصورة بينهما (ض ز ض) ✔ — متطابقان." };
  if (s.sAB && s.sBC && s.aB) return { ok: true, txt: "ضلعان وزاوية محصورة بينهما (ض ز ض) ✔ — متطابقان." };
  if (s.sBC && s.sCA && s.aC) return { ok: true, txt: "ضلعان وزاوية محصورة بينهما (ض ز ض) ✔ — متطابقان." };
  // ASA
  if (s.aA && s.aB && s.sAB) return { ok: true, txt: "زاويتان والضلع الواصل بينهما (ز ض ز) ✔ — متطابقان." };
  if (s.aB && s.aC && s.sBC) return { ok: true, txt: "زاويتان والضلع الواصل بينهما (ز ض ز) ✔ — متطابقان." };
  if (s.aC && s.aA && s.sCA) return { ok: true, txt: "زاويتان والضلع الواصل بينهما (ز ض ز) ✔ — متطابقان." };
  if (angs >= 2 && sides >= 1) return { ok: true, txt: "زاويتان وضلع ✔ — الزاوية الثالثة تُستنتج (مجموع الزوايا 180°) فنعود إلى ز ض ز." };
  if (sides === 2 && angs === 1) return { ok: false, txt: "ضلعان وزاوية <b>غير محصورة</b> بينهما (ض ض ز) ✘ — لا تكفي: يوجد مثلثان مختلفان بهذه المعطيات." };
  return { ok: false, txt: "هذه العناصر لا تكفي للجزم بتطابق المثلثين." };
}
function CongruenceLab() {
  const [s, setS] = useState<Sel>({ sAB: true, sBC: false, sCA: true, aA: true, aB: false, aC: false });
  const spec: FigSpec = {
    h: 280,
    pts: { A: [60, 235], B: [350, 235], C: [215, 45] },
    poly: [{ p: ["A", "B", "C"], tone: 3 }],
    segs: [
      { a: "A", b: "B", tick: s.sAB ? 1 : 0, k: s.sAB ? "acc" : "main", side: 1 },
      { a: "B", b: "C", tick: s.sBC ? 2 : 0, k: s.sBC ? "acc" : "main" },
      { a: "C", b: "A", tick: s.sCA ? 3 : 0, k: s.sCA ? "acc" : "main" },
    ],
    arcs: [
      ...(s.aA ? [{ at: "A", a: "B", b: "C", n: 1, r: 34 }] : []),
      ...(s.aB ? [{ at: "B", a: "C", b: "A", n: 2, r: 34 }] : []),
      ...(s.aC ? [{ at: "C", a: "A", b: "B", n: 3, r: 30 }] : []),
    ],
  };
  const v = verdictOf(s);
  const tg = (k: keyof Sel, label: string) => (
    <button key={k} className="btn sm" aria-pressed={s[k]} onClick={() => setS({ ...s, [k]: !s[k] })}>{label}</button>
  );
  return (
    <Lab title="كاشف حالات التطابق: افترض أن عناصر مختارة في المثلثين متساوية">
      <div className="ctrl"><b>أضلاع:</b>{tg("sAB", "AB = A′B′")}{tg("sBC", "BC = B′C′")}{tg("sCA", "CA = C′A′")}</div>
      <div className="ctrl"><b>زوايا:</b>{tg("aA", "∠A = ∠A′")}{tg("aB", "∠B = ∠B′")}{tg("aC", "∠C = ∠C′")}</div>
      <div style={{ maxWidth: 440 }}><Fig spec={spec} /></div>
      <div className="callout" style={{ background: v.ok ? "#dff3e8" : "#fdeceb" }}>
        <span className="ci">{v.ok ? "✅" : "🚫"}</span><div dangerouslySetInnerHTML={{ __html: v.txt }} />
      </div>
    </Lab>
  );
}
export function LessonCongruence() {
  return (
    <>
      <p>مثلثان متطابقان إذا انطبق أحدهما على الآخر تماماً: كل ضلع يساوي نظيره وكل زاوية تساوي نظيرتها. لكن لا نحتاج إثبات الستة، تكفي <b>ثلاثة عناصر مناسبة</b>:</p>
      <Steps items={[
        "**ض ض ض:** ثلاثة أضلاع متساوية.",
        "**ض ز ض:** ضلعان وزاوية محصورة بينهما.",
        "**ز ض ز:** ضلع وزاويتان مجاورتان له.",
      ]} />
      <CongruenceLab />
      <Callout icon="🧠" s="**خطوات كتابة البرهان:** ① اكتب المثلثين بترتيب الرؤوس المتناظرة. ② اذكر كل تساوٍ مع سببه (معطى / مشترك / متقابلتان بالرأس / منتصف…). ③ سمِّ الحالة. ④ اكتب النتيجة: $ABC\cong DEF$ ومنها كل الأضلاع والزوايا المتناظرة متساوية." />
      <Callout warn icon="⚠️" s="الضلع المشترك يُكتب في المثلثين: «$AC=CA$ (ضلع مشترك)». والزاويتان المتقابلتان بالرأس متساويتان دائماً؛ والمتبادلتان داخلياً بين مستقيمين متوازيين متساويتان." />
      <Quiz q="في المثلثين $ABC$ و$DEF$: $AB=DE$ و$BC=EF$ و$\widehat{A}=\widehat{D}$. هل يتطابقان بالضرورة؟" opts={["نعم (ض ض ض)", "نعم (ض ز ض)", "لا، الزاوية غير محصورة بين الضلعين", "نعم (ز ض ز)"]} ans={2} why="الزاوية $A$ محصورة بين $AB$ و$AC$ وليست بين $AB$ و$BC$؛ فلا تتحقق حالة ض ز ض." />
    </>
  );
}

/* ================= 3) المنتصفان وطالس ================= */
function ThalesLab() {
  const B: P = [50, 255], C: P = [380, 255];
  const [A, setA] = useState<P>([260, 50]);
  const [t, setT] = useState(0.5);
  const d = useDrag(W, H, (_i, x, y) => setA([x, Math.min(y, 230)]));
  const Mp = lerp(A, B, t), N = lerp(A, C, t);
  const bc = dist(B, C);
  return (
    <Lab title="مختبر مبرهنة طالس: حرّك الرأس A وحرّك النقطة M على [AB]">
      <div className="ctrl"><Range label="موضع M (نسبة AM/AB)" v={t} set={setT} min={0.1} max={0.9} step={0.05} /><button className="btn sm" onClick={() => setT(0.5)}>اجعل M منتصف [AB]</button></div>
      <div className="svgbox">
        <svg ref={d.ref} viewBox={`0 0 ${W} ${H}`} {...d.svgProps} direction="ltr" style={{ direction: "ltr" }}>
          <Grid />
          <polygon points={[A, B, C].join(" ")} fill="var(--fig1)" opacity=".1" />
          <polygon points={[Mp, B, C, N].join(" ")} fill="var(--fig3)" opacity=".22" />
          <Line a={A} b={B} /><Line a={B} b={C} /><Line a={C} b={A} /><Line a={Mp} b={N} c="var(--fig2)" w={3.4} />
          <Dot p={B} name="B" dx={-12} dy={16} /><Dot p={C} name="C" dx={12} dy={16} /><Dot p={Mp} name="M" c="var(--fig2)" dx={-14} dy={-4} /><Dot p={N} name="N" c="var(--fig2)" dx={14} dy={-4} />
          <Dot p={A} name="A" dy={-14} drag={d.grab("A")} />
        </svg>
      </div>
      <div className="res">
        <M d t={`\\dfrac{AM}{AB}=${t.toFixed(2)}\\quad\\dfrac{AN}{AC}=${(dist(A, N) / dist(A, C)).toFixed(2)}\\quad\\dfrac{MN}{BC}=${(dist(Mp, N) / bc).toFixed(2)}`} />
        <div style={{ fontSize: 15 }}>إذا كان <M t="BC=10" /> cm فإن <M t={`MN=${((dist(Mp, N) / bc) * 10).toFixed(2)}`} /> cm. {Math.abs(t - 0.5) < 0.001 && <b>⭐ M و N منتصفان ⇒ MN = BC ÷ 2 = 5 cm و (MN) ∥ (BC).</b>}</div>
      </div>
    </Lab>
  );
}
export function LessonThales() {
  return (
    <>
      <p>مبرهنة طالس تربط التوازي بالنسب: إذا قطع مستقيم يوازي أحد أضلاع مثلث الضلعين الآخرين فإنه يقسمهما بالنسبة نفسها.</p>
      <Steps items={[
        "إذا كان $M\\in[AB]$ و$N\\in[AC]$ و$(MN)\\parallel(BC)$ فإن $\\dfrac{AM}{AB}=\\dfrac{AN}{AC}=\\dfrac{MN}{BC}$.",
        "**حالة خاصة (مستقيم المنتصفين):** $M,N$ منتصفا $[AB],[AC]$ ⇒ $(MN)\\parallel(BC)$ و$MN=\\dfrac{BC}{2}$.",
        "**العكس:** مستقيم يمر بمنتصف ضلع ويوازي ضلعاً ثانياً يمر بمنتصف الضلع الثالث.",
      ]} />
      <ThalesLab />
      <Callout icon="🧠" s="**نصيحة للحل:** اكتب النسب الثلاث، ثم اختر منها النسبة التي تحوي مجهولاً واحداً فقط وحلّ «الضرب التبادلي». لا تنسَ: $NC=AC-AN$ لا تساوي $AN$." />
      <Callout icon="🔍" s="**إثراء:** وصل منتصفات أضلاع مثلث يقسمه إلى أربعة مثلثات متطابقة، ومحيط المثلث الأوسط نصف محيط الأصلي، ومساحته ربع مساحته." />
      <Quiz q="في $ABC$: $M\in[AB]$ و$N\in[AC]$ و$(MN)\parallel(BC)$، $AM=3$ و$AB=5$ و$BC=10$. إذن $MN$ يساوي:" opts={["$5$", "$6$", "$\\dfrac{50}{3}$", "$7$"]} ans={1} why="$\dfrac{3}{5}=\dfrac{MN}{10}\Rightarrow MN=\dfrac{3\times10}{5}=6$." />
    </>
  );
}

/* ================= 4) المتوسطات ومركز الثقل ================= */
function MedianLab() {
  const [pts, setPts] = useState<Record<string, P>>({ A: [150, 45], B: [55, 250], C: [370, 250] });
  const [s, setS] = useState(0.55);
  const [showD, setShowD] = useState(true);
  const d = useDrag(W, H, (id, x, y) => setPts((p) => ({ ...p, [id]: [x, y] })));
  const { A, B, C } = pts;
  const Mc = lerp(B, C, 0.5), Mb = lerp(A, C, 0.5), Ma = lerp(A, B, 0.5);
  const G: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const u: P = [C[0] - B[0], C[1] - B[1]];
  const n: P = [-u[1] / Math.hypot(...u), u[0] / Math.hypot(...u)];
  const K: P = [Mc[0] + n[0] * 120 * (s - 0.5) * 2, Mc[1] + n[1] * 120 * (s - 0.5) * 2];
  return (
    <Lab title="مختبر المتوسطات: اسحب رؤوس المثلث وراقب النسبة 2 : 1">
      <div className="ctrl">
        <button className="btn sm" aria-pressed={showD} onClick={() => setShowD(!showD)}>إظهار محور [BC]</button>
        {showD && <Range label="موضع النقطة K على المحور" v={s} set={setS} min={0.05} max={0.95} step={0.05} />}
      </div>
      <div className="svgbox">
        <svg ref={d.ref} viewBox={`0 0 ${W} ${H}`} {...d.svgProps} direction="ltr" style={{ direction: "ltr" }}>
          <Grid />
          <polygon points={[A, B, C].join(" ")} fill="var(--fig1)" opacity=".1" />
          <Line a={A} b={B} /><Line a={B} b={C} /><Line a={C} b={A} />
          {[[A, Mc], [B, Mb], [C, Ma]].map(([p, q], i) => <Line key={i} a={p} b={q} c="var(--fig2)" w={2.2} dash="7 5" />)}
          {showD && (
            <>
              <Line a={[Mc[0] - n[0] * 150, Mc[1] - n[1] * 150]} b={[Mc[0] + n[0] * 150, Mc[1] + n[1] * 150]} c="var(--accent2)" w={2} dash="3 6" />
              <Line a={K} b={B} c="var(--fig3)" w={2} /><Line a={K} b={C} c="var(--fig3)" w={2} />
              <Dot p={K} name="K" c="var(--accent2)" dx={14} dy={-8} />
            </>
          )}
          <Dot p={Mc} name="M" dy={18} /><Dot p={G} name="G" c="var(--fig2)" dx={16} dy={-6} />
          <Dot p={B} name="B" dx={-12} dy={16} drag={d.grab("B")} /><Dot p={C} name="C" dx={12} dy={16} drag={d.grab("C")} /><Dot p={A} name="A" dy={-14} drag={d.grab("A")} />
        </svg>
      </div>
      <div className="res">
        <M t={`AG=${cm(dist(A, G))}\\ \\text{cm},\\quad GM=${cm(dist(G, Mc))}\\ \\text{cm},\\quad \\dfrac{AG}{GM}=${(dist(A, G) / dist(G, Mc)).toFixed(2)}`} />
        {showD && <div><M t={`KB=${cm(dist(K, B))}\\ \\text{cm},\\quad KC=${cm(dist(K, C))}\\ \\text{cm}`} /> ← متساويان دائماً (K على محور [BC]).</div>}
      </div>
    </Lab>
  );
}
export function LessonMedians() {
  return (
    <>
      <p><b>المتوسط</b> قطعة تصل رأساً بمنتصف الضلع المقابل. للمثلث ثلاثة متوسطات تتلاقى في نقطة واحدة هي <b>مركز الثقل</b> $G$ — نقطة توازن المثلث لو صُنع من صفيحة متجانسة!</p>
      <Steps items={[
        "$AG=\\dfrac{2}{3}AM$ و$GM=\\dfrac{1}{3}AM$، أي $AG=2\\,GM$.",
        "**محور قطعة** هو المستقيم العمودي عليها من منتصفها.",
        "كل نقطة $K$ من محور $[BC]$ تحقّق $KB=KC$، وكل نقطة تحقّق $KB=KC$ تقع على المحور.",
        "في المثلث متساوي الساقين ($AB=AC$): المتوسط من $A$ هو نفسه محور $[BC]$ وارتفاعه ومنصّف زاويته.",
      ]} />
      <MedianLab />
      <Callout icon="🧠" s="**لإثبات أن G مركز ثقل:** أثبت أولاً أنها على متوسط، ثم أثبت أن $AG=2\times GM$ (أو أن $AG=\dfrac{2}{3}AM$). النقطة الوحيدة على المتوسط بهذه الخاصية هي مركز الثقل." />
      <Quiz q="مركز ثقل مثلث يبعد عن منتصف الضلع مسافة تساوي ……… طول المتوسط المار بذلك المنتصف:" opts={["نصف", "ثلث", "ثلثي", "ربع"]} ans={1} why="$GM=\dfrac{1}{3}AM$ بينما $AG=\dfrac{2}{3}AM$." />
    </>
  );
}
