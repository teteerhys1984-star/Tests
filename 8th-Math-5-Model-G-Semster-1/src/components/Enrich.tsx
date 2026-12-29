import { useMemo, useState, type ReactNode } from "react";
import { Atom, Compass, Divide, FunctionSquare, Move, Radical, Ruler, Triangle } from "lucide-react";
import { Tex, Rich } from "../lib/rich";
import { circum, dist, lerp, mid, type P } from "../lib/figure";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

function Slider({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show?: string }) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{show ?? value}</output>
    </label>
  );
}

function Lab({ id, icon, title, unit, children, rule, mistake }: { id: string; icon: ReactNode; title: string; unit: string; children: ReactNode; rule: string; mistake: string }) {
  return (
    <section className="paper" id={id}>
      <div className="lab-head">
        <span className="ico">{icon}</span>
        <h3>{title}</h3>
        <span className="u">{unit}</span>
      </div>
      {children}
      <div className="tip"><b>القاعدة الذهبية:</b> <Rich s={rule} /></div>
      <div className="tip" style={{ borderInlineStartColor: "var(--bad)" }}><b>خطأ شائع:</b> <Rich s={mistake} /></div>
    </section>
  );
}

/* ───────── 1) مختبر الكسور ───────── */
function FractionLab() {
  const [a, setA] = useState(3), [b, setB] = useState(4), [c, setC] = useState(5), [d, setD] = useState(6);
  const [op, setOp] = useState<"+" | "-" | "×" | "÷">("-");
  const L = lcm(b, d);
  const na = a * (L / b), nc = c * (L / d);
  let steps: string[] = [];
  let resN = 0, resD = 1;
  if (op === "+" || op === "-") {
    resN = op === "+" ? na + nc : na - nc; resD = L;
    steps = [
      String.raw`\frac{${a}}{${b}} ${op === "+" ? "+" : "-"} \frac{${c}}{${d}}`,
      String.raw`\mathrm{lcm}(${b},\,${d}) = ${L}`,
      String.raw`= \frac{${a}\times${L / b}}{${L}} ${op === "+" ? "+" : "-"} \frac{${c}\times${L / d}}{${L}} = \frac{${na}}{${L}} ${op === "+" ? "+" : "-"} \frac{${nc}}{${L}}`,
      String.raw`= \frac{${na}${op === "+" ? "+" : "-"}${nc}}{${L}} = \frac{${resN}}{${L}}`,
    ];
  } else if (op === "×") {
    resN = a * c; resD = b * d;
    steps = [String.raw`\frac{${a}}{${b}} \times \frac{${c}}{${d}}`, String.raw`= \frac{${a}\times${c}}{${b}\times${d}} = \frac{${resN}}{${resD}}`];
  } else {
    resN = a * d; resD = b * c;
    steps = [String.raw`\frac{${a}}{${b}} \div \frac{${c}}{${d}}`, String.raw`= \frac{${a}}{${b}} \times \frac{${d}}{${c}}`, String.raw`= \frac{${a}\times${d}}{${b}\times${c}} = \frac{${resN}}{${resD}}`];
  }
  const g = gcd(resN, resD) || 1;
  const fn = resN / g, fd = resD / g;
  const bar = (n: number, den: number, color: string, y: number, label: string) => (
    <g>
      {Array.from({ length: den }).map((_, i) => (
        <rect key={i} x={20 + (i * 300) / den} y={y} width={300 / den} height="26" fill={i < n ? color : "#fff"} stroke="#243f3f" strokeOpacity="0.5" />
      ))}
      <text x="332" y={y + 18} fontSize="14" fill="currentColor">{label}</text>
    </g>
  );
  const showBars = (op === "+" || op === "-") && resN >= 0 && resN <= L;
  return (
    <Lab id="lab-frac" icon={<Divide />} title="مختبر الكسور: توحيد المقامات خطوة بخطوة" unit="الجبر · الوحدة 1" rule="لا نجمع ولا نطرح الكسور إلا بمقام واحد. نضرب البسط والمقام بالعدد نفسه فلا تتغير قيمة الكسر، ونتقدّم دائماً من اليسار إلى اليمين." mistake="جمع البسطين والمقامين معاً: $\frac{1}{2}+\frac{1}{3}\neq\frac{2}{5}$.">
      <div className="lab-grid">
        <div className="lab-box">
          <div className="seg" role="group" aria-label="العملية">
            {(["+", "-", "×", "÷"] as const).map((o) => <button key={o} aria-pressed={op === o} onClick={() => setOp(o)}>{o === "-" ? "−" : o}</button>)}
          </div>
          <Slider label="بسط الأول" value={a} min={1} max={9} onChange={setA} />
          <Slider label="مقام الأول" value={b} min={2} max={9} onChange={setB} />
          <Slider label="بسط الثاني" value={c} min={1} max={9} onChange={setC} />
          <Slider label="مقام الثاني" value={d} min={2} max={9} onChange={setD} />
        </div>
        <div>
          {showBars ? (
            <svg viewBox="0 0 400 150" className="lab-svg" style={{ color: "var(--ink)" }}>
              {bar(na, L, "var(--primary)", 12, "A")}
              {bar(nc, L, "var(--accent2)", 52, "B")}
              {bar(resN, L, "var(--accent3)", 100, op === "+" ? "A+B" : "A−B")}
              <text x="20" y="144" fontSize="12" fill="currentColor">كل مستطيل مقسوم إلى {L} جزءاً متساوياً (المقام المشترك)</text>
            </svg>
          ) : (
            <div className="lab-box" style={{ minHeight: 120, display: "grid", placeItems: "center", textAlign: "center" }}>
              {op === "+" || op === "-" ? "الناتج سالب أو أكبر من 1 — راجع الخطوات في الأسفل." : "في الضرب والقسمة لا نحتاج لتوحيد المقامات."}
            </div>
          )}
        </div>
      </div>
      <div className="say">
        {steps.map((s, i) => <div key={i}><Tex t={s} display /></div>)}
        <Tex t={String.raw`= ${fn * fd < 0 ? "-" : ""}\frac{${Math.abs(fn)}}{${Math.abs(fd)}}`} display />
        {g > 1 && <span>قسمنا البسط والمقام على القاسم المشترك الأكبر {g} للاختزال.</span>}
      </div>
    </Lab>
  );
}

/* ───────── 2) قوى العدد 10 ───────── */
function decimalOf(m: number, n: number) {
  const digits = m.toFixed(1).replace(".", "");
  const pos = 1 + n;
  let s: string;
  if (pos <= 0) s = "0." + "0".repeat(-pos) + digits;
  else if (pos >= digits.length) s = digits + "0".repeat(pos - digits.length);
  else s = digits.slice(0, pos) + "." + digits.slice(pos);
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  return s;
}
function PowersLab() {
  const [n, setN] = useState(-3), [m, setM] = useState(4.5), [p, setP] = useState(5), [q, setQ] = useState(-2);
  return (
    <Lab id="lab-pow" icon={<Atom />} title="مختبر قوى 10 والصيغة المعيارية" unit="الجبر · الوحدة 2" rule="$10^{p}\times10^{q}=10^{p+q}$ و $\frac{10^{p}}{10^{q}}=10^{p-q}$. والصيغة المعيارية $a\times10^{n}$ حيث $1\le a<10$." mistake="كتابة $40\times10^{-2}$ على أنها صيغة معيارية؛ الصحيح $4\times10^{-1}$ لأن $4$ هو العدد بين 1 و 10.">
      <div className="lab-grid">
        <div className="lab-box">
          <b>① الفاصلة العشرية تتحرّك</b>
          <Slider label="العدد a" value={m} min={1} max={9.9} step={0.1} onChange={setM} show={m.toFixed(1)} />
          <Slider label="الأس n" value={n} min={-6} max={6} onChange={setN} />
          <div className="say" style={{ direction: "ltr", textAlign: "center", fontSize: 26, fontWeight: 700, letterSpacing: 1 }}>{decimalOf(m, n)}</div>
          <div className="say"><Tex t={`${m.toFixed(1)}\\times10^{${n}}`} /> {n === 0 ? "لا تتحرّك الفاصلة." : n > 0 ? `تتحرّك الفاصلة ${n} منازل نحو اليمين (العدد يكبر).` : `تتحرّك الفاصلة ${-n} منازل نحو اليسار (العدد يصغر).`}</div>
        </div>
        <div className="lab-box">
          <b>② قاعدتا الجداء والنسبة</b>
          <Slider label="الأس p" value={p} min={-6} max={6} onChange={setP} />
          <Slider label="الأس q" value={q} min={-6} max={6} onChange={setQ} />
          <div className="say">
            <Tex t={`10^{${p}}\\times10^{${q}}=10^{${p}+(${q})}=10^{${p + q}}`} display />
            <Tex t={`\\dfrac{10^{${p}}}{10^{${q}}}=10^{${p}-(${q})}=10^{${p - q}}`} display />
          </div>
        </div>
      </div>
    </Lab>
  );
}

/* ───────── 3) الجذور ───────── */
function primeFactors(n: number) {
  const f: number[] = [];
  let x = n;
  for (let p = 2; p * p <= x; p++) while (x % p === 0) { f.push(p); x /= p; }
  if (x > 1) f.push(x);
  return f;
}
function RadicalLab() {
  const [n, setN] = useState(72);
  const f = useMemo(() => primeFactors(n), [n]);
  const counts = f.reduce<Record<number, number>>((a, p) => ((a[p] = (a[p] ?? 0) + 1), a), {});
  let k = 1, rest = 1;
  Object.entries(counts).forEach(([ps, c]) => { const p = Number(ps); k *= p ** Math.floor(c / 2); rest *= p ** (c % 2); });
  const factored = Object.entries(counts).map(([p, c]) => `${p}^{${c}}`).join("\\times");
  const out = rest === 1 ? `${k}` : k === 1 ? `\\sqrt{${rest}}` : `${k}\\sqrt{${rest}}`;
  const chips: ReactNode[] = [];
  Object.entries(counts).forEach(([ps, c]) => {
    for (let i = 0; i < c; i++) chips.push(<span key={ps + i} className="tog" style={{ background: i < c - (c % 2) ? "var(--soft)" : "var(--accent2)", color: i < c - (c % 2) ? "var(--ink)" : "#fff" }}>{ps}</span>);
  });
  return (
    <Lab id="lab-rad" icon={<Radical />} title="مبسِّط الجذور: ابحث عن الأزواج" unit="الجبر · الجذور التربيعية" rule="$\sqrt{a\times b}=\sqrt{a}\times\sqrt{b}$. كل زوج من العوامل الأولية المتساوية يخرج من الجذر عاملاً واحداً." mistake="كتابة $\sqrt{18}=9\sqrt{2}$؛ الصحيح $\sqrt{9\times2}=3\sqrt{2}$ (نأخذ جذر 9 لا 9 نفسها).">
      <div className="lab-grid">
        <div className="lab-box">
          <Slider label="العدد n" value={n} min={2} max={300} onChange={setN} />
          <p style={{ margin: "8px 0 4px" }}>التحليل إلى عوامل أولية (الأزواج ملوّنة بالفاتح، والمتبقّي بلون مميّز):</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", direction: "ltr" }}>{chips}</div>
        </div>
        <div className="say" style={{ marginTop: 0 }}>
          <Tex t={`\\sqrt{${n}}=\\sqrt{${factored}}`} display />
          <Tex t={`=\\sqrt{${k}^{2}\\times${rest}}=${out}`} display />
          {rest === 1 ? <span>العدد مربّع كامل!</span> : k === 1 ? <span>لا يوجد زوج: الجذر مبسَّط أصلاً.</span> : <span>أخرجنا العامل {k} لأن {k}² يقسم {n}.</span>}
        </div>
      </div>
    </Lab>
  );
}

/* ───────── 4) الأقواس ───────── */
function poly(c2: number, c1: number, c0: number) {
  let s = "";
  const add = (c: number, t: string) => {
    if (c === 0) return;
    const abs = Math.abs(c);
    const body = t ? (abs === 1 ? t : `${abs}${t}`) : `${abs}`;
    s += s === "" ? (c < 0 ? "-" : "") + body : (c < 0 ? " - " : " + ") + body;
  };
  add(c2, "x^{2}"); add(c1, "x"); add(c0, "");
  return s || "0";
}
function BracketsLab() {
  const [s, setS] = useState(-1);
  const [t2, setT2] = useState(1), [t3, setT3] = useState(1), [x, setX] = useState(2);
  const sign = (v: number, body: string, first = false) => (v < 0 ? ` - ${body}` : first ? body : ` + ${body}`);
  const inner = `x^{2}${sign(t2, "3x")}${sign(t3, "5")}`;
  const before = `4x ${s < 0 ? "-" : "+"} \\left(${inner}\\right)`;
  const flipped = `4x ${s < 0 ? (t2 < 0 ? "- x^{2} + 3x" : "- x^{2} - 3x") : t2 < 0 ? "+ x^{2} - 3x" : "+ x^{2} + 3x"} ${s < 0 ? (t3 < 0 ? "+ 5" : "- 5") : t3 < 0 ? "- 5" : "+ 5"}`;
  const c2 = s, c1 = 4 + s * t2 * 3, c0 = s * t3 * 5;
  const vBefore = 4 * x + s * (x * x + t2 * 3 * x + t3 * 5);
  const vAfter = c2 * x * x + c1 * x + c0;
  return (
    <Lab id="lab-br" icon={<FunctionSquare />} title="مختبر الأقواس: كيف تتصرف الإشارة؟" unit="الجبر · الوحدة 3" rule="إشارة (+) أمام القوس لا تغيّر شيئاً، وإشارة (−) تقلب إشارة كل حدٍّ داخله: $-(a-b+c)=-a+b-c$." mistake="قلب إشارة الحد الأول فقط داخل القوس ونسيان البقية.">
      <div className="lab-grid">
        <div className="lab-box">
          <p style={{ margin: "0 0 6px" }}>العبارة: <Tex t="A=4x\;\square\;\left(x^{2}\;\pm\;3x\;\pm\;5\right)" /></p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span>الإشارة قبل القوس:</span>
            <div className="seg"><button aria-pressed={s > 0} onClick={() => setS(1)}>+</button><button aria-pressed={s < 0} onClick={() => setS(-1)}>−</button></div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
            <span>إشارة الحد الثاني:</span>
            <div className="seg"><button aria-pressed={t2 > 0} onClick={() => setT2(1)}>+3x</button><button aria-pressed={t2 < 0} onClick={() => setT2(-1)}>−3x</button></div>
            <span>الثالث:</span>
            <div className="seg"><button aria-pressed={t3 > 0} onClick={() => setT3(1)}>+5</button><button aria-pressed={t3 < 0} onClick={() => setT3(-1)}>−5</button></div>
          </div>
          <Slider label="قيمة x" value={x} min={-5} max={5} onChange={setX} />
        </div>
        <div className="say" style={{ marginTop: 0 }}>
          <Tex t={`A=${before}`} display />
          <Tex t={`A=${flipped}`} display />
          <Tex t={`A=${poly(c2, c1, c0)}`} display />
          <hr style={{ border: 0, borderTop: "1px dashed var(--border)" }} />
          <span>عند </span><Tex t={`x=${x}`} /><span>: قبل الحذف </span><b dir="ltr">{vBefore}</b><span> · بعد التبسيط </span><b dir="ltr">{vAfter}</b> {vBefore === vAfter ? "✔ متساويتان" : "✘"}
        </div>
      </div>
    </Lab>
  );
}

/* ───────── 5) الانسحاب ───────── */
function TranslationLab() {
  const [u, setU] = useState(4), [v, setV] = useState(2);
  const O = { x: 100, y: 200 }, K = 22;
  const px = (X: number, Y: number): P => [O.x + X * K, O.y - Y * K];
  const T: [string, number, number][] = [["A", 1, 1], ["B", 5, 1], ["C", 3, 4]];
  const img = T.map(([n, X, Y]) => [n + "'", X + u, Y + v] as [string, number, number]);
  const pts = (arr: [string, number, number][]) => arr.map(([, X, Y]) => px(X, Y).join(",")).join(" ");
  const A = px(1, 1), B = px(5, 1), A2 = px(1 + u, 1 + v), B2 = px(5 + u, 1 + v);
  return (
    <Lab id="lab-tr" icon={<Move />} title="مختبر الانسحاب: حرّك المثلث" unit="الهندسة · الوحدة 1" rule="الانسحاب ينقل كل نقطة بالمتجه نفسه: صورة القطعة $[AB]$ هي $[A'B']$ بحيث $ABB'A'$ متوازي أضلاع، والأطوال والزوايا لا تتغيّر." mistake="ظنّ أن الانسحاب يغيّر حجم الشكل أو اتجاهه؛ هو يحرّك الشكل فقط دون تدوير.">
      <div className="lab-grid">
        <div className="lab-box">
          <Slider label="الإزاحة أفقياً u" value={u} min={-4} max={6} onChange={setU} />
          <Slider label="الإزاحة رأسياً v" value={v} min={-3} max={3} onChange={setV} />
          <div className="say">
            {T.map(([n, X, Y]) => <div key={n}><Tex t={`${n}(${X},${Y})\\longrightarrow ${n}'(${X + u},${Y + v})`} /></div>)}
            <div>الطول <Tex t="AB=A'B'=4" /> ثابت دائماً.</div>
          </div>
        </div>
        <svg viewBox="0 0 400 280" className="lab-svg">
          {Array.from({ length: 19 }).map((_, i) => <line key={"v" + i} x1={O.x + (i - 4) * K} y1="0" x2={O.x + (i - 4) * K} y2="280" stroke="#e5e2da" />)}
          {Array.from({ length: 13 }).map((_, i) => <line key={"h" + i} x1="0" y1={O.y - (i - 4) * K} x2="400" y2={O.y - (i - 4) * K} stroke="#e5e2da" />)}
          <line x1="0" y1={O.y} x2="400" y2={O.y} stroke="#999" /><line x1={O.x} y1="0" x2={O.x} y2="280" stroke="#999" />
          <polygon points={`${A} ${B} ${B2} ${A2}`} fill="var(--accent2)" fillOpacity="0.2" stroke="var(--accent2)" strokeDasharray="5 4" />
          <polygon points={pts(T)} fill="var(--primary)" fillOpacity="0.25" stroke="var(--primary)" strokeWidth="2.4" />
          <polygon points={pts(img)} fill="var(--accent3)" fillOpacity="0.3" stroke="var(--accent3)" strokeWidth="2.4" />
          {[...T, ...img].map(([n, X, Y]) => { const p = px(X, Y); return <g key={n}><circle cx={p[0]} cy={p[1]} r="3.5" fill="var(--ink)" /><text x={p[0] + 6} y={p[1] - 6} fontSize="13" fontStyle="italic" fontFamily="KaTeX_Main, serif">{n.replace("'", "′")}</text></g>; })}
          <line x1={A[0]} y1={A[1]} x2={A2[0]} y2={A2[1]} stroke="var(--ink)" strokeWidth="2" strokeDasharray="2 3" />
        </svg>
      </div>
    </Lab>
  );
}

/* ───────── 6) المنتصفان وطاليس ───────── */
function ThalesLab() {
  const [ax, setAx] = useState(130), [ay, setAy] = useState(50), [t, setT] = useState(0.5);
  const A: P = [ax, ay], B: P = [40, 230], C: P = [340, 230];
  const M = lerp(A, B, t), N = lerp(A, C, t);
  const cm = (a: P, b: P) => (dist(a, b) / 20).toFixed(1);
  const lab = (p: P, s: string, dx: number, dy: number) => <text x={p[0] + dx} y={p[1] + dy} fontSize="16" fontStyle="italic" fontWeight="700" fontFamily="KaTeX_Main, serif">{s}</text>;
  return (
    <Lab id="lab-th" icon={<Triangle />} title="مختبر طاليس والمنتصفين" unit="الهندسة · الوحدة 2" rule="إذا كان $(MN)\parallel(BC)$ فإن $\frac{AM}{AB}=\frac{AN}{AC}=\frac{MN}{BC}$. وعندما $t=\frac{1}{2}$ تصبح $M$ و $N$ منتصفين فيكون $MN=\frac{BC}{2}$." mistake="كتابة $\frac{AM}{MB}=\frac{AN}{AC}$ (خلط بين الجزء والكل).">
      <div className="lab-grid">
        <div className="lab-box">
          <Slider label="رأس A أفقياً" value={ax} min={60} max={320} onChange={setAx} />
          <Slider label="رأس A رأسياً" value={ay} min={30} max={160} onChange={setAy} />
          <Slider label="النسبة t" value={t} min={0.1} max={0.9} step={0.05} onChange={setT} show={t.toFixed(2)} />
          <div className="say">
            <div><Tex t={`\\dfrac{AM}{AB}=\\dfrac{${cm(A, M)}}{${cm(A, B)}}=${(dist(A, M) / dist(A, B)).toFixed(2)}`} /></div>
            <div><Tex t={`\\dfrac{AN}{AC}=\\dfrac{${cm(A, N)}}{${cm(A, C)}}=${(dist(A, N) / dist(A, C)).toFixed(2)}`} /></div>
            <div><Tex t={`\\dfrac{MN}{BC}=\\dfrac{${cm(M, N)}}{${cm(B, C)}}=${(dist(M, N) / dist(B, C)).toFixed(2)}`} /></div>
            {Math.abs(t - 0.5) < 0.001 && <b style={{ color: "var(--ok)" }}>✔ M و N منتصفان: MN = BC ÷ 2</b>}
          </div>
        </div>
        <svg viewBox="0 0 380 260" className="lab-svg">
          <polygon points={`${A} ${B} ${C}`} fill="var(--soft)" stroke="var(--ink)" strokeWidth="2.2" />
          <polygon points={`${A} ${M} ${N}`} fill="var(--primary)" fillOpacity="0.28" />
          <line x1={M[0]} y1={M[1]} x2={N[0]} y2={N[1]} stroke="var(--accent2)" strokeWidth="3.4" />
          {[A, B, C, M, N].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="var(--ink)" />)}
          {lab(A, "A", -4, -10)}{lab(B, "B", -16, 8)}{lab(C, "C", 8, 8)}{lab(M, "M", -18, 0)}{lab(N, "N", 8, -4)}
        </svg>
      </div>
    </Lab>
  );
}

/* ───────── 7) المتوسطات والمحاور ───────── */
function CentroidLab() {
  const [ax, setAx] = useState(200), [ay, setAy] = useState(50);
  const [show, setShow] = useState<"med" | "perp">("med");
  const A: P = [ax, ay], B: P = [70, 230], C: P = [330, 230];
  const Ma = mid(B, C), Mb = mid(A, C), Mc = mid(A, B);
  const G: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const O = circum(A, B, C);
  const R = dist(O, A);
  const u = 20;
  const perp = (p: P, q: P): [P, P] => {
    const m = mid(p, q);
    const d: P = [q[0] - p[0], q[1] - p[1]];
    const l = Math.hypot(d[0], d[1]);
    const n: P = [-d[1] / l, d[0] / l];
    return [[m[0] - n[0] * 110, m[1] - n[1] * 110], [m[0] + n[0] * 110, m[1] + n[1] * 110]];
  };
  const t = (p: P, s: string, dx: number, dy: number) => <text x={p[0] + dx} y={p[1] + dy} fontSize="16" fontStyle="italic" fontWeight="700" fontFamily="KaTeX_Main, serif">{s}</text>;
  return (
    <Lab id="lab-med" icon={<Compass />} title="مختبر المتوسطات والمحاور" unit="الهندسة · الوحدة 3" rule="المتوسطات الثلاثة تتلاقى في مركز الثقل $G$ الذي يبعد عن كل رأس $\frac{2}{3}$ المتوسط. ومحاور الأضلاع الثلاثة تتلاقى في $O$ المتساوي البعد عن الرؤوس الثلاثة." mistake="الخلط بين المتوسط (يصل الرأس بمنتصف الضلع المقابل) ومحور الضلع (عمودي عليه من منتصفه): لا يتطابقان إلا في المثلث المتساوي الساقين.">
      <div className="lab-grid">
        <div className="lab-box">
          <div className="seg"><button aria-pressed={show === "med"} onClick={() => setShow("med")}>المتوسطات</button><button aria-pressed={show === "perp"} onClick={() => setShow("perp")}>المحاور</button></div>
          <Slider label="رأس A أفقياً" value={ax} min={140} max={260} onChange={setAx} />
          <Slider label="رأس A رأسياً" value={ay} min={30} max={90} onChange={setAy} />
          <div className="say">
            {show === "med" ? (
              <>
                <Tex t={`AG=${(dist(A, G) / u).toFixed(2)},\\quad GM=${(dist(G, Ma) / u).toFixed(2)}`} display />
                <Tex t={`\\dfrac{AG}{GM}=${(dist(A, G) / dist(G, Ma)).toFixed(2)}\\;\\Rightarrow\\;AG=2\\,GM`} display />
              </>
            ) : (
              <>
                <Tex t={`OA=${(dist(O, A) / u).toFixed(2)},\\; OB=${(dist(O, B) / u).toFixed(2)},\\; OC=${(dist(O, C) / u).toFixed(2)}`} display />
                <span>O تبعد البعد نفسه عن الرؤوس الثلاثة، فهي مركز الدائرة المارة بها.</span>
              </>
            )}
          </div>
        </div>
        <svg viewBox="0 0 400 270" className="lab-svg">
          <polygon points={`${A} ${B} ${C}`} fill="var(--soft)" stroke="var(--ink)" strokeWidth="2.2" />
          {show === "med" ? (
            <>
              {[[A, Ma], [B, Mb], [C, Mc]].map(([p, q], i) => <line key={i} x1={(p as P)[0]} y1={(p as P)[1]} x2={(q as P)[0]} y2={(q as P)[1]} stroke="var(--accent2)" strokeWidth="2.4" />)}
              {[Ma, Mb, Mc].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.4" fill="var(--ink)" />)}
              <circle cx={G[0]} cy={G[1]} r="6" fill="var(--primary)" stroke="#fff" strokeWidth="2" />
              {t(G, "G", 8, -8)}
            </>
          ) : (
            <>
              {[perp(A, B), perp(B, C), perp(A, C)].map(([p, q], i) => <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="var(--accent3)" strokeWidth="2" strokeDasharray="6 4" />)}
              {R < 240 && <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray="3 4" />}
              <circle cx={O[0]} cy={O[1]} r="6" fill="var(--primary)" stroke="#fff" strokeWidth="2" />
              {t(O, "O", 8, -8)}
            </>
          )}
          {[A, B, C].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="var(--ink)" />)}
          {t(A, "A", -4, -10)}{t(B, "B", -16, 8)}{t(C, "C", 8, 8)}
        </svg>
      </div>
    </Lab>
  );
}

/* ───────── 8) ترتيب العمليات من اليسار إلى اليمين ───────── */
function OrderLab() {
  const [a, setA] = useState(12), [b, setB] = useState(8), [c, setC] = useState(3), [d, setD] = useState(2);
  const [o1, setO1] = useState<"+" | "-">("-"), [o2, setO2] = useState<"×" | "÷">("÷");
  const r1 = o1 === "+" ? a + b : a - b;
  const lr = o2 === "×" ? r1 * c : r1 / c;
  const wrong = o1 === "+" ? a + (o2 === "×" ? b * c : b / c) : a - (o2 === "×" ? b * c : b / c);
  void d; void setD;
  return (
    <Lab id="lab-order" icon={<Ruler />} title="العمليات من اليسار إلى اليمين" unit="مهارة أساسية" rule="في العبارة الخالية من الأقواس نتقدّم من اليسار إلى اليمين، لكنّ الضرب والقسمة لهما الأولوية على الجمع والطرح. وما بين الأقواس يُحسب أولاً." mistake="حساب $a-b\times c$ من اليسار قبل الضرب. وفي الصيغة بالأقواس $(a-b)\times c$ يتغيّر الناتج!">
      <div className="lab-grid">
        <div className="lab-box">
          <Slider label="a" value={a} min={1} max={20} onChange={setA} />
          <Slider label="b" value={b} min={1} max={20} onChange={setB} />
          <Slider label="c" value={c} min={1} max={9} onChange={setC} />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div className="seg"><button aria-pressed={o1 === "+"} onClick={() => setO1("+")}>+</button><button aria-pressed={o1 === "-"} onClick={() => setO1("-")}>−</button></div>
            <div className="seg"><button aria-pressed={o2 === "×"} onClick={() => setO2("×")}>×</button><button aria-pressed={o2 === "÷"} onClick={() => setO2("÷")}>÷</button></div>
          </div>
        </div>
        <div className="say" style={{ marginTop: 0 }}>
          <b>① بالأقواس (نحسب القوس أولاً، ثم من اليسار إلى اليمين):</b>
          <Tex t={`(${a}${o1 === "+" ? "+" : "-"}${b})${o2 === "×" ? "\\times" : "\\div"}${c}=${r1}${o2 === "×" ? "\\times" : "\\div"}${c}=${Number.isInteger(lr) ? lr : lr.toFixed(2)}`} display />
          <b>② دون أقواس (الأولوية للضرب/القسمة):</b>
          <Tex t={`${a}${o1 === "+" ? "+" : "-"}${b}${o2 === "×" ? "\\times" : "\\div"}${c}=${a}${o1 === "+" ? "+" : "-"}${Number.isInteger(o2 === "×" ? b * c : b / c) ? (o2 === "×" ? b * c : b / c) : (b / c).toFixed(2)}=${Number.isInteger(wrong) ? wrong : wrong.toFixed(2)}`} display />
          {lr !== wrong && <span>لاحظ كيف تغيّر الناتج! الأقواس تفرض ترتيب الحساب.</span>}
        </div>
      </div>
    </Lab>
  );
}

const NAV: [string, string][] = [
  ["lab-order", "العمليات"], ["lab-frac", "الكسور"], ["lab-pow", "قوى 10"], ["lab-rad", "الجذور"], ["lab-br", "الأقواس"], ["lab-tr", "الانسحاب"], ["lab-th", "طاليس"], ["lab-med", "المتوسطات والمحاور"],
];

export function Enrich() {
  return (
    <main className="workspace">
      <div className="hero-en">
        <div className="floaties"><span>√</span><span>π</span><span>10ⁿ</span><span>½</span></div>
        <h2>مركز الإثراء التفاعلي</h2>
        <p>ثماني تجارب رياضية تفاعلية تتجاوز شرح الكتاب: حرّك المنزلقات، اكتشف القاعدة بنفسك، ثم اختبر فهمك في نماذج الاختبار الستة.</p>
      </div>
      <div className="paper no-print" style={{ padding: 14 }}>
        <div className="numbers">
          {NAV.map(([id, t]) => <a key={id} className="btn" href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }}>{t}</a>)}
        </div>
      </div>
      <OrderLab />
      <FractionLab />
      <PowersLab />
      <RadicalLab />
      <BracketsLab />
      <TranslationLab />
      <ThalesLab />
      <CentroidLab />
    </main>
  );
}
