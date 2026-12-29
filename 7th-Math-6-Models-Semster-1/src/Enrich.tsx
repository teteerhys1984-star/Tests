import { useMemo, useRef, useState, type ReactNode } from "react";
import { K, T } from "./Math";

/* ------------ أدوات مشتركة ------------ */
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);
const frac = (n: number, d: number) => {
  if (d === 1) return `${n}`;
  return n < 0 ? `-\\dfrac{${-n}}{${d}}` : `\\dfrac{${n}}{${d}}`;
};
const simp = (n: number, d: number): [number, number] => {
  if (d < 0) (n = -n), (d = -d);
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};

function Slider({ label, v, set, min, max, step = 1 }: { label: ReactNode; v: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <label className="slider">
      <span>
        {label} <b className="pill"><K s={String(v)} /></b>
      </span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} />
    </label>
  );
}

function Quiz({ q, opts, ans, why }: { q: string; opts: string[]; ans: number; why: string }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="quiz">
      <div className="quiz-q"><T s={q} /></div>
      <div className="quiz-o">
        {opts.map((o, i) => (
          <button
            key={i}
            className={"qopt" + (pick === i ? (i === ans ? " ok" : " no") : pick !== null && i === ans ? " ok" : "")}
            onClick={() => setPick(i)}
          >
            <T s={o} />
          </button>
        ))}
      </div>
      {pick !== null && (
        <div className={"quiz-f " + (pick === ans ? "ok" : "no")}>
          {pick === ans ? "أحسنت! " : "ليس تمامًا — "}
          <T s={why} />
        </div>
      )}
    </div>
  );
}

function Callout({ kind, title, children }: { kind: "rule" | "mistake" | "idea"; title: string; children: ReactNode }) {
  return (
    <div className={"callout " + kind}>
      <b>{kind === "rule" ? "📘" : kind === "mistake" ? "⚠️" : "💡"} {title}</b>
      <div>{children}</div>
    </div>
  );
}

/* ------------ 1) الأعداد الصحيحة ------------ */
function Integers() {
  const [a, setA] = useState(3),
    [b, setB] = useState(-4),
    [op, setOp] = useState<"+" | "-">("-");
  const res = op === "+" ? a + b : a - b;
  const X = (n: number) => 20 + (n + 20) * 17;
  const eq = op === "+" ? `${a}+${par(b)}=${res}` : `${a}-${par(b)}=${a}+${par(-b)}=${res}`;
  return (
    <div className="topic">
      <h3>الأعداد الصحيحة على المستقيم العددي</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="قاعدتان ذهبيتان">
            <p>① <T s="طرح عدد = جمع معاكسه:" /> <K s="a-b=a+(-b)" /></p>
            <p>② <T s="معاكس المعاكس هو العدد نفسه:" /> <K s="-(-3)=3" /></p>
            <p><T s="الجمع يحرّكنا نحو اليمين إن كان العدد موجبًا ونحو اليسار إن كان سالبًا." /></p>
          </Callout>
          <Callout kind="mistake" title="خطأ شائع">
            <T s="كتابة $5-(-2)=3$ ✗ . الصحيح $5-(-2)=5+2=7$ ✓ ." />
          </Callout>
        </div>
        <div className="lab">
          <div className="seg2">
            <button className={op === "+" ? "on" : ""} onClick={() => setOp("+")}>جمع</button>
            <button className={op === "-" ? "on" : ""} onClick={() => setOp("-")}>طرح</button>
          </div>
          <Slider label="العدد الأول a" v={a} set={setA} min={-10} max={10} />
          <Slider label="العدد الثاني b" v={b} set={setB} min={-10} max={10} />
          <div className="eqline"><K s={eq} block /></div>
        </div>
      </div>
      <div className="svgwrap">
        <svg viewBox="0 0 720 110" direction="ltr" className="nl">
          <line x1={X(-20)} x2={X(20)} y1={60} y2={60} className="fg-axis" />
          {Array.from({ length: 41 }, (_, i) => i - 20).map((n) => (
            <g key={n}>
              <line x1={X(n)} x2={X(n)} y1={n % 5 ? 55 : 50} y2={n % 5 ? 65 : 70} className="fg-line fg-thin" />
              {n % 5 === 0 && <text x={X(n)} y={88} textAnchor="middle" className="fg-num">{n < 0 ? "−" + -n : n}</text>}
            </g>
          ))}
          <path d={`M${X(a)} 50 Q${(X(a) + X(res)) / 2} ${20 - Math.min(Math.abs(res - a), 20)} ${X(res)} 50`} className="fg-line fg-acc" fill="none" markerEnd="url(#ah)" />
          <defs>
            <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" className="fg-accfill" /></marker>
          </defs>
          <circle cx={X(a)} cy={60} r={6} className="fg-dot" />
          <circle cx={X(res)} cy={60} r={7} className="fg-dot2" />
        </svg>
      </div>
      <Quiz q="ناتج $-(-6)-4$ يساوي:" opts={["$-10$", "$2$", "$10$", "$-2$"]} ans={1} why="$-(-6)=6$ ثم $6-4=2$." />
    </div>
  );
}

/* ------------ 2) الكسور ------------ */
function Fractions() {
  const [a, setA] = useState(-4),
    [b, setB] = useState(9),
    [c, setC] = useState(7),
    [d, setD] = useState(18),
    [op, setOp] = useState("+");
  const steps = useMemo(() => {
    const s: string[] = [];
    let n = 0,
      m = 1;
    const A = frac(a, b),
      C = frac(c, d);
    if (op === "+" || op === "-") {
      const l = lcm(b, d),
        na = (a * l) / b,
        nc = (c * l) / d;
      s.push(`المقام المشترك: $${l}$`);
      s.push(`$${A}${op === "+" ? "+" : "-"}${c < 0 ? `\\left(${C}\\right)` : C}=${frac(na, l)}${op === "+" ? "+" : "-"}${nc < 0 ? `\\left(${frac(nc, l)}\\right)` : frac(nc, l)}$`);
      n = op === "+" ? na + nc : na - nc;
      m = l;
      s.push(`$=\\dfrac{${na}${op === "+" ? "+" : "-"}${par(nc)}}{${l}}=\\dfrac{${n}}{${l}}$`);
    } else if (op === "×") {
      n = a * c;
      m = b * d;
      s.push(`$${A}\\times${c < 0 ? `\\left(${C}\\right)` : C}=\\dfrac{${a}\\times${par(c)}}{${b}\\times${d}}=\\dfrac{${n}}{${m}}$`);
    } else {
      if (c === 0) return ["لا يمكن القسمة على الصفر"];
      s.push(`$${A}\\div${c < 0 ? `\\left(${C}\\right)` : C}=${A}\\times${frac(d * (c < 0 ? -1 : 1), Math.abs(c))}$`);
      n = a * d * (c < 0 ? -1 : 1);
      m = b * Math.abs(c);
      s.push(`$=\\dfrac{${n}}{${m}}$`);
    }
    const [sn, sm] = simp(n, m);
    s.push(`النتيجة: $${frac(sn, sm)}$` + (sm !== m ? ` (بعد الاختصار على $${gcd(n, m)}$)` : ""));
    return s;
  }, [a, b, c, d, op]);
  const bar = (n: number, m: number) => (
    <div className="fbar">
      <i style={{ width: Math.min(Math.abs(n / m), 1) * 100 + "%", background: n < 0 ? "var(--acc2)" : "var(--acc)" }} />
      {Array.from({ length: m - 1 }, (_, k) => <u key={k} style={{ left: ((k + 1) / m) * 100 + "%" }} />)}
    </div>
  );
  return (
    <div className="topic">
      <h3>حاسبة الكسور مع الخطوات</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="الترتيب الذهبي">
            <p>① <T s="وحّد المقامات عند الجمع والطرح فقط." /></p>
            <p>② <T s="الضرب: بسط × بسط ومقام × مقام." /></p>
            <p>③ <T s="القسمة: اضرب بمقلوب القاسم." /> <K s="\dfrac ab\div\dfrac cd=\dfrac ab\times\dfrac dc" /></p>
            <p>④ <T s="اختصر دائمًا في النهاية، ولا تنسَ إشارة الناتج." /></p>
          </Callout>
        </div>
        <div className="lab">
          <div className="fr-in" dir="ltr">
            <div className="fr"><input type="number" value={a} onChange={(e) => setA(+e.target.value | 0)} /><hr /><input type="number" min={1} value={b} onChange={(e) => setB(Math.max(1, +e.target.value | 0))} /></div>
            <select value={op} onChange={(e) => setOp(e.target.value)}>
              {["+", "-", "×", "÷"].map((o) => <option key={o}>{o}</option>)}
            </select>
            <div className="fr"><input type="number" value={c} onChange={(e) => setC(+e.target.value | 0)} /><hr /><input type="number" min={1} value={d} onChange={(e) => setD(Math.max(1, +e.target.value | 0))} /></div>
          </div>
          {Math.abs(a) <= b && Math.abs(c) <= d && b <= 24 && d <= 24 && (
            <div className="bars">{bar(a, b)}{bar(c, d)}</div>
          )}
        </div>
      </div>
      <div className="steps">
        {steps.map((s, i) => (
          <div key={i} className="step"><span>{i + 1}</span><div className="stp"><T s={s} /></div></div>
        ))}
      </div>
      <Quiz q="ناتج $-\dfrac{3}{8}\div\left(-\dfrac{12}{32}\right)$ يساوي:" opts={["$1$", "$-1$", "$\\dfrac{9}{32}$", "$-\\dfrac{9}{32}$"]} ans={0} why="$-\dfrac38\times\left(-\dfrac{32}{12}\right)=\dfrac{96}{96}=1$." />
    </div>
  );
}

/* ------------ 3) معلم المستوي ------------ */
function Plane() {
  const [p, setP] = useState<[number, number]>([-3, 2]);
  const [showSym, setShowSym] = useState(true);
  const S = 28,
    N = 7;
  const X = (x: number) => (x + N) * S + 20,
    Y = (y: number) => (N - y) * S + 20;
  const q = (x: number, y: number) =>
    x === 0 && y === 0 ? "المبدأ O" : y === 0 ? "على محور الفواصل" : x === 0 ? "على محور التراتيب" : x > 0 && y > 0 ? "الربع الأول" : x < 0 && y > 0 ? "الربع الثاني" : x < 0 && y < 0 ? "الربع الثالث" : "الربع الرابع";
  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = r.width / (N * 2 * S + 40);
    const x = Math.round(((e.clientX - r.left) / k - 20) / S - N),
      y = Math.round(N - ((e.clientY - r.top) / k - 20) / S);
    if (Math.abs(x) <= N && Math.abs(y) <= N) setP([x, y]);
  };
  const lab = (n: number) => (n < 0 ? "−" + -n : String(n));
  return (
    <div className="topic">
      <h3>معلّم المستوي والأرباع</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="كيف نقرأ الإحداثيات؟">
            <T s="نكتب النقطة $M(x,y)$: الفاصلة $x$ أولًا (أفقيًا) ثم الترتيب $y$ (شاقوليًا)." />
            <ul>
              <li><T s="الربع الأول: $(+,+)$ — الثاني: $(-,+)$" /></li>
              <li><T s="الثالث: $(-,-)$ — الرابع: $(+,-)$" /></li>
            </ul>
          </Callout>
          <Callout kind="idea" title="جرّب">
            <T s="اضغط على أي نقطة في الشبكة، ولاحظ أن نظيرها بالنسبة إلى المبدأ يحمل الإحداثيين بإشارتين معكوستين." />
          </Callout>
          <div className="infobox">
            <div><T s="النقطة المختارة:" /> <K s={`M(${p[0]},${p[1]})`} /></div>
            <div><b>{q(p[0], p[1])}</b></div>
            {showSym && <div><T s="نظيرها حول O:" /> <K s={`M'(${-p[0]},${-p[1]})`} /> — <b>{q(-p[0], -p[1])}</b></div>}
            <label className="chk"><input type="checkbox" checked={showSym} onChange={(e) => setShowSym(e.target.checked)} /> إظهار النظير</label>
          </div>
        </div>
        <svg viewBox={`0 0 ${N * 2 * S + 40} ${N * 2 * S + 40}`} className="plane" direction="ltr" onClick={click}>
          <rect x={X(0)} y={Y(N)} width={N * S} height={N * S} className="qd q1" />
          <rect x={X(-N)} y={Y(N)} width={N * S} height={N * S} className="qd q2" />
          <rect x={X(-N)} y={Y(0)} width={N * S} height={N * S} className="qd q3" />
          <rect x={X(0)} y={Y(0)} width={N * S} height={N * S} className="qd q4" />
          {Array.from({ length: 2 * N + 1 }, (_, i) => i - N).map((i) => (
            <g key={i}>
              <line x1={X(i)} x2={X(i)} y1={Y(N)} y2={Y(-N)} className={i ? "fg-grid" : "fg-axis"} />
              <line y1={Y(i)} y2={Y(i)} x1={X(-N)} x2={X(N)} className={i ? "fg-grid" : "fg-axis"} />
              {i !== 0 && i % 2 === 0 && <text x={X(i)} y={Y(0) + 13} textAnchor="middle" className="fg-num">{lab(i)}</text>}
              {i !== 0 && i % 2 === 0 && <text x={X(0) - 5} y={Y(i) + 4} textAnchor="end" className="fg-num">{lab(i)}</text>}
            </g>
          ))}
          {["I", "II", "III", "IV"].map((t, i) => (
            <text key={t} x={X(i === 0 || i === 3 ? 5.5 : -5.5)} y={Y(i < 2 ? 5.8 : -5.2)} textAnchor="middle" className="qtxt">{t}</text>
          ))}
          {showSym && <><line x1={X(p[0])} y1={Y(p[1])} x2={X(-p[0])} y2={Y(-p[1])} className="fg-line fg-dash" /><circle cx={X(-p[0])} cy={Y(-p[1])} r={7} className="fg-dot2" /></>}
          <circle cx={X(p[0])} cy={Y(p[1])} r={7} className="fg-dot" />
          <text x={X(p[0]) + 11} y={Y(p[1]) - 8} className="fg-pt">M</text>
        </svg>
      </div>
      <Quiz q="النقطة $(5,-3)$ تقع في الربع:" opts={["الأول", "الثاني", "الثالث", "الرابع"]} ans={3} why="الفاصلة موجبة والترتيب سالب." />
    </div>
  );
}

/* ------------ 4) الترميز العلمي ------------ */
function Sci() {
  const presets = [250000, 3600000, 48000, 8300000, 12000000, 900000];
  const [n, setN] = useState(250000);
  const [k, setK] = useState(0);
  const ds = String(n);
  const len = ds.length;
  const kk = Math.min(k, len - 1);
  const intp = ds.slice(0, len - kk),
    fr = ds.slice(len - kk).replace(/0+$/, "");
  const m = fr ? `${intp}.${fr}` : intp;
  const ok = len - kk === 1;
  return (
    <div className="topic">
      <h3>الترميز العلمي: حرّك الفاصلة</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="الصيغة">
            <K s="N=a\times10^{n}\qquad 1\le a<10" block />
            <T s="نحرّك الفاصلة نحو اليسار حتى يبقى رقم واحد غير صفري قبلها، وعدد المنازل المتحركة هو الأس $n$." />
          </Callout>
          <Callout kind="mistake" title="خطأ شائع">
            <T s="كتابة $250\,000=25\times10^{4}$ ✗ لأن $25$ ليست أصغر من $10$. الصحيح $2.5\times10^{5}$ ✓." />
          </Callout>
        </div>
        <div className="lab">
          <div className="chips">
            {presets.map((p) => (
              <button key={p} className={p === n ? "on" : ""} onClick={() => (setN(p), setK(0))}><K s={p.toLocaleString("en").replace(/,/g, "\\,")} /></button>
            ))}
          </div>
          <Slider label="عدد المنازل المتحركة" v={kk} set={setK} min={0} max={len - 1} />
          <div className="digits" dir="ltr">
            {ds.split("").map((c, i) => (
              <span key={i} className={i === len - kk - 1 ? "pt" : ""}>{c}{i === len - kk - 1 && kk > 0 && <em>.</em>}</span>
            ))}
          </div>
          <div className={"eqline " + (ok ? "good" : "")}>
            <K s={`${n}=${m}\\times10^{${kk}}`} block />
            <div className="hint">{ok ? "✓ المعامل بين 1 و 10 — هذا هو الترميز العلمي" : "المعامل ليس بين 1 و 10 بعد، تابع التحريك"}</div>
          </div>
        </div>
      </div>
      <Quiz q="الترميز العلمي للعدد $7\,020\,000$ هو:" opts={["$70.2\\times10^{5}$", "$7.02\\times10^{6}$", "$7.02\\times10^{7}$", "$0.702\\times10^{7}$"]} ans={1} why="نحرّك الفاصلة 6 منازل: $7.02\times10^{6}$." />
    </div>
  );
}

/* ------------ 5) المعادلات: الميزان ------------ */
function Balance() {
  const eqs = [
    { a: 2, b: -5, c: 9 },
    { a: 3, b: 4, c: -2 },
    { a: 5, b: -3, c: 12 },
    { a: 4, b: 6, c: 2 },
  ];
  const [ei, setEi] = useState(0);
  const { a, b, c } = eqs[ei];
  const sol = (c - b) / a;
  const [x, setX] = useState(0);
  const [st, setSt] = useState(0);
  const left = a * x + b,
    diff = Math.max(-1, Math.min(1, (left - c) / 12));
  const lines = [
    `${a}x${b >= 0 ? "+" : ""}${b}=${c}`,
    `${a}x=${c}${b >= 0 ? "-" : "+"}${Math.abs(b)}\\;\\Rightarrow\\;${a}x=${c - b}`,
    `x=\\dfrac{${c - b}}{${a}}=${frac(...simp(c - b, a))}`,
  ];
  return (
    <div className="topic">
      <h3>ميزان المعادلة</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="فكرة الميزان">
            <T s="المعادلة ميزان متوازن: ما نفعله بكفّة نفعله بالأخرى. للحلّ نعزل المجهول بعمليتين متعاكستين: نطرح الحد الثابت ثم نقسم على المعامل." />
          </Callout>
          <div className="chips">
            {eqs.map((e, i) => (
              <button key={i} className={i === ei ? "on" : ""} onClick={() => (setEi(i), setX(0), setSt(0))}>
                <K s={`${e.a}x${e.b >= 0 ? "+" : ""}${e.b}=${e.c}`} />
              </button>
            ))}
          </div>
          <div className="steps">
            {lines.slice(0, st + 1).map((l, i) => (
              <div key={i} className="step"><span>{i + 1}</span><K s={l} block /></div>
            ))}
            <button className="btn" disabled={st >= 2} onClick={() => setSt(st + 1)}>الخطوة التالية ←</button>
          </div>
        </div>
        <div className="lab">
          <Slider label="جرّب قيمة x" v={x} set={setX} min={-8} max={8} />
          <svg viewBox="0 0 320 190" direction="ltr" className="scale">
            <rect x={150} y={70} width={20} height={100} rx={4} className="fg-fill2" />
            <rect x={110} y={165} width={100} height={12} rx={6} className="fg-fill" />
            <g style={{ transform: `rotate(${diff * 14}deg)`, transformOrigin: "160px 70px", transition: "transform .4s" }}>
              <line x1={40} y1={70} x2={280} y2={70} className="fg-line fg-acc" strokeWidth={4} />
              <g style={{ transform: `rotate(${-diff * 14}deg)`, transformOrigin: "55px 70px", transition: "transform .4s" }}>
                <path d="M55 70 L25 130 H85 Z" className="fg-fill" />
                <rect x={20} y={130} width={70} height={10} rx={5} className="fg-fill2" />
                <text x={55} y={125} textAnchor="middle" className="fg-pt">{left}</text>
              </g>
              <g style={{ transform: `rotate(${-diff * 14}deg)`, transformOrigin: "265px 70px", transition: "transform .4s" }}>
                <path d="M265 70 L235 130 H295 Z" className="fg-fill" />
                <rect x={230} y={130} width={70} height={10} rx={5} className="fg-fill2" />
                <text x={265} y={125} textAnchor="middle" className="fg-pt">{c}</text>
              </g>
            </g>
            <circle cx={160} cy={70} r={8} className="fg-dot" />
          </svg>
          <div className={"eqline " + (left === c ? "good" : "")}>
            <K s={`${a}\\times${par(x)}${b >= 0 ? "+" : ""}${b}=${left}`} block />
            <div className="hint">{left === c ? `✓ الميزان متوازن: x = ${sol}` : left > c ? "الكفة اليسرى أثقل — جرّب قيمة أصغر" : "الكفة اليمنى أثقل — جرّب قيمة أكبر"}</div>
          </div>
        </div>
      </div>
      <Quiz q="حل المعادلة $\dfrac{3y-9}{3}=6$ هو:" opts={["$y=3$", "$y=9$", "$y=27$", "$y=5$"]} ans={1} why="$3y-9=18$ ثم $3y=27$ فـ $y=9$." />
    </div>
  );
}

/* ------------ 6) مختبر التناظر المركزي ------------ */
function SymLab() {
  const [A, setA] = useState<[number, number]>([-4, -2]);
  const [B, setB] = useState<[number, number]>([-3, 3]);
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef<"A" | "B" | null>(null);
  const S = 30,
    W = 360,
    H = 300,
    cx = W / 2,
    cy = H / 2;
  const to = (e: React.PointerEvent): [number, number] => {
    const r = ref.current!.getBoundingClientRect();
    const k = r.width / W;
    const x = ((e.clientX - r.left) / k - cx) / S,
      y = (cy - (e.clientY - r.top) / k) / S;
    return [Math.max(-5.5, Math.min(5.5, Math.round(x * 2) / 2)), Math.max(-4.5, Math.min(4.5, Math.round(y * 2) / 2))];
  };
  const C: [number, number] = [-A[0], -A[1]],
    D: [number, number] = [-B[0], -B[1]];
  const la = Math.hypot(...A),
    lb = Math.hypot(...B);
  const dot = A[0] * B[0] + A[1] * B[1];
  const rect = Math.abs(la - lb) < 0.01,
    rho = Math.abs(dot) < 0.01;
  const cross = Math.abs(A[0] * B[1] - A[1] * B[0]);
  const area = 2 * cross; // ½·d1·d2·sinθ = ½·(2|A|)(2|B|)sinθ = 2|A×B|
  const kind = rect && rho ? "مربع" : rect ? "مستطيل" : rho ? "معيّن" : "متوازي أضلاع";
  const P = (p: [number, number]) => `${cx + p[0] * S},${cy - p[1] * S}`;
  const handle = (k: "A" | "B") => (e: React.PointerEvent) => {
    drag.current = k;
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const p = to(e);
    if (p[0] === 0 && p[1] === 0) return;
    drag.current === "A" ? setA(p) : setB(p);
  };
  const pt = (n: string, p: [number, number], dx = 10, dy = -8) => <text x={cx + p[0] * S + dx} y={cy - p[1] * S + dy} className="fg-pt">{n}</text>;
  return (
    <div className="topic">
      <h3>مختبر التناظر المركزي ومتوازي الأضلاع</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="القاعدة">
            <T s="إذا كانت $C$ نظيرة $A$ و $D$ نظيرة $B$ بالنسبة إلى $O$ فإن $O$ منتصف $[AC]$ و $[BD]$ ، فالرباعي $ABCD$ متوازي أضلاع دائمًا." />
            <ul>
              <li><T s="قطران متساويان ⇐ مستطيل" /></li>
              <li><T s="قطران متعامدان ⇐ معيّن" /></li>
              <li><T s="الاثنان معًا ⇐ مربع" /></li>
            </ul>
          </Callout>
          <div className="infobox">
            <div><T s="نوع الرباعي $ABCD$ الآن:" /> <b className="big">{kind}</b></div>
            <div><K s={`OA=${la.toFixed(2)}\\qquad OB=${lb.toFixed(2)}`} /> {rect && <span className="tag">قطران متساويان</span>}</div>
            <div>{rho ? <span className="tag">القطران متعامدان</span> : <T s="الجداء السلمي ≠ 0 : القطران غير متعامدين" />}</div>
            <div><K s={`S=\\tfrac12\\,AC\\times BD\\times\\sin\\theta\\approx ${area.toFixed(1)}`} /></div>
          </div>
          <div className="chips">
            <button onClick={() => (setA([-4, 0]), setB([0, 3]))}>معيّن</button>
            <button onClick={() => (setA([-4, 2]), setB([-3, -3]))}>مستطيل</button>
            <button onClick={() => (setA([-3, 0]), setB([0, 3]))}>مربع</button>
            <button onClick={() => (setA([-4, -2]), setB([-3, 3]))}>عام</button>
          </div>
        </div>
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="symlab" direction="ltr" onPointerMove={move} onPointerUp={() => (drag.current = null)}>
          {Array.from({ length: 13 }, (_, i) => i - 6).map((i) => <line key={"v" + i} x1={cx + i * S} x2={cx + i * S} y1={0} y2={H} className="fg-grid" />)}
          {Array.from({ length: 11 }, (_, i) => i - 5).map((i) => <line key={"h" + i} y1={cy - i * S} y2={cy - i * S} x1={0} x2={W} className="fg-grid" />)}
          <polygon points={[A, B, C, D].map(P).join(" ")} className="fg-fill" />
          <line x1={cx + A[0] * S} y1={cy - A[1] * S} x2={cx + C[0] * S} y2={cy - C[1] * S} className="fg-line fg-dash" />
          <line x1={cx + B[0] * S} y1={cy - B[1] * S} x2={cx + D[0] * S} y2={cy - D[1] * S} className="fg-line fg-dash" />
          <polygon points={[A, B, C, D].map(P).join(" ")} className="fg-line" fill="none" />
          <circle cx={cx} cy={cy} r={4} className="fg-dot" />
          <text x={cx + 7} y={cy + 16} className="fg-pt">O</text>
          {pt("C", C)}
          {pt("D", D)}
          {pt("A", A)}
          {pt("B", B)}
          <circle cx={cx + A[0] * S} cy={cy - A[1] * S} r={11} className="handle" onPointerDown={handle("A")} />
          <circle cx={cx + B[0] * S} cy={cy - B[1] * S} r={11} className="handle" onPointerDown={handle("B")} />
        </svg>
      </div>
      <p className="muted">اسحب النقطتين A و B بإصبعك أو بالفأرة، وراقب كيف تتحرك C و D تلقائيًا.</p>
      <Quiz q="في متوازي أضلاع، إذا تعامد القطران فالرباعي:" opts={["مستطيل", "معيّن", "شبه منحرف", "لا شيء ممّا سبق"]} ans={1} why="متوازي أضلاع قطراه متعامدان هو معيّن." />
    </div>
  );
}

/* ------------ 7) المتوازيان والقاطع ------------ */
function Lines() {
  const [th, setTh] = useState(65);
  const [rel, setRel] = useState(0);
  const [pair, setPair] = useState(0);
  const rels = [
    { n: "متناظرتان", eq: true, pairs: [[1, 5], [4, 8]] },
    { n: "متبادلتان داخلًا", eq: true, pairs: [[3, 5], [4, 6]] },
    { n: "متداخلتان في جهة واحدة", eq: false, pairs: [[3, 6], [4, 5]] },
  ];
  const pr = rels[rel].pairs[pair];
  const y1 = 80,
    y2 = 200,
    x1 = 220;
  const rad = (d: number) => (d * Math.PI) / 180;
  const x2 = x1 - (y2 - y1) / Math.tan(rad(th));
  // قطاعات: 1 TR,2 TL,3 BL,4 BR
  const sect = (cx: number, cy: number, i: number, hl: boolean, label: string) => {
    const base = [0, th, 180, th + 180, 360];
    const a1 = base[i === 1 ? 0 : i === 2 ? 1 : i === 3 ? 2 : 3],
      a2 = base[i === 1 ? 1 : i === 2 ? 2 : i === 3 ? 3 : 4];
    const r = 34;
    const p = (a: number, rr = r): [number, number] => [cx + rr * Math.cos(rad(a)), cy - rr * Math.sin(rad(a))];
    const [s, e] = [p(a1), p(a2)];
    const m = p((a1 + a2) / 2, r + 16);
    return (
      <g key={cx + "-" + i}>
        <path d={`M${cx} ${cy} L${s[0]} ${s[1]} A${r} ${r} 0 0 0 ${e[0]} ${e[1]} Z`} className={hl ? "sect hl" : "sect"} />
        <text x={m[0]} y={m[1] + 4} textAnchor="middle" className="fg-num">{label}</text>
      </g>
    );
  };
  const val = (i: number) => (i % 4 === 1 || i % 4 === 3 ? th : 180 - th);
  const both = (cx: number, cy: number, off: number) => [1, 2, 3, 4].map((i) => sect(cx, cy, i, pr.includes(i + off), `${i + off}`));
  const ext2 = 200;
  const tx = (y: number) => x1 + (y1 - y) / Math.tan(rad(th));
  return (
    <div className="topic">
      <h3>مستقيمان متوازيان وقاطع</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="الأزواج الثلاثة">
            <ul>
              <li><T s="متناظرتان ⇐ متساويتان" /></li>
              <li><T s="متبادلتان داخلًا ⇐ متساويتان" /></li>
              <li><T s="متداخلتان في جهة واحدة ⇐ متكاملتان (مجموعهما $180^\circ$)" /></li>
            </ul>
            <T s="والعكس صحيح: إذا تحقق أحد الشروط فالمستقيمان متوازيان." />
          </Callout>
          <Slider label="زاوية القاطع" v={th} set={setTh} min={30} max={150} step={5} />
          <div className="chips">
            {rels.map((r, i) => <button key={i} className={i === rel ? "on" : ""} onClick={() => (setRel(i), setPair(0))}>{r.n}</button>)}
          </div>
          <div className="chips">
            {[0, 1].map((p) => <button key={p} className={p === pair ? "on" : ""} onClick={() => setPair(p)}>الزوج {p + 1}</button>)}
          </div>
          <div className="infobox">
            <div><T s={`الزاويتان ${pr[0]} و ${pr[1]} : ${rels[rel].n}`} /></div>
            <K s={rels[rel].eq ? `${val(pr[0])}^\\circ=${val(pr[1])}^\\circ` : `${val(pr[0])}^\\circ+${val(pr[1])}^\\circ=${val(pr[0]) + val(pr[1])}^\\circ`} block />
            <b>{rels[rel].eq ? "متساويتان" : "متكاملتان"}</b>
          </div>
        </div>
        <svg viewBox="0 0 440 280" className="lines" direction="ltr">
          <line x1={20} x2={420} y1={y1} y2={y1} className="fg-line" />
          <line x1={20} x2={420} y1={y2} y2={y2} className="fg-line" />
          <text x={410} y={y1 - 8} className="fg-num">d1</text>
          <text x={410} y={y2 - 8} className="fg-num">d2</text>
          <line x1={tx(-20)} y1={-20 + 0} x2={tx(ext2 + 60)} y2={ext2 + 60} className="fg-line fg-acc" />
          {both(x1, y1, 0)}
          {both(x2, y2, 4)}
          <circle cx={x1} cy={y1} r={3} className="fg-dot" />
          <circle cx={x2} cy={y2} r={3} className="fg-dot" />
        </svg>
      </div>
      <Quiz q="زاويتان متبادلتان داخلًا بين متوازيين، إحداهما $58^\circ$ ، فالأخرى:" opts={["$32^\\circ$", "$122^\\circ$", "$58^\\circ$", "$90^\\circ$"]} ans={2} why="المتبادلتان داخلًا متساويتان." />
    </div>
  );
}

/* ------------ 8) التناسب ------------ */
function Proportion() {
  const [k, setK] = useState(3);
  const [a, setA] = useState(3),
    [b, setB] = useState(5),
    [cc, setCc] = useState(12);
  const x = (b * cc) / a;
  const xs = [1, 2, 3, 4, 5, 6];
  const PW = 260,
    PH = 190;
  return (
    <div className="topic">
      <h3>التناسب ومعامل التناسب</h3>
      <div className="grid2">
        <div>
          <Callout kind="rule" title="أفكار الدرس">
            <ul>
              <li><T s="مقداران متناسبان إذا كانت النسبة $\dfrac{y}{x}$ ثابتة (معامل التناسب $k$)." /></li>
              <li><T s="التناسب $\dfrac ab=\dfrac cd$ يكافئ الضرب التقاطعي: $a\times d=b\times c$." /></li>
              <li><T s="نقاط مقدارين متناسبين تقع على مستقيم يمر بالمبدأ." /></li>
            </ul>
          </Callout>
          <div className="lab">
            <b>حلّال التناسب</b>
            <Slider label="a" v={a} set={setA} min={1} max={12} />
            <Slider label="b" v={b} set={setB} min={1} max={12} />
            <Slider label="c" v={cc} set={setCc} min={1} max={30} />
            <K s={`\\dfrac{${a}}{${b}}=\\dfrac{${cc}}{x}\\;\\Rightarrow\\;${a}x=${b}\\times${cc}\\;\\Rightarrow\\;x=\\dfrac{${b * cc}}{${a}}=${Number.isInteger(x) ? x : frac(...simp(b * cc, a))}`} block />
          </div>
        </div>
        <div className="lab">
          <Slider label="معامل التناسب k" v={k} set={setK} min={1} max={9} />
          <table className="ptable" dir="ltr">
            <tbody>
              <tr><th><K s="x" /></th>{xs.map((v) => <td key={v}><K s={String(v)} /></td>)}</tr>
              <tr><th><K s="y" /></th>{xs.map((v) => <td key={v}><K s={String(k * v)} /></td>)}</tr>
              <tr><th><K s="\dfrac yx" /></th>{xs.map((v) => <td key={v}><K s={String(k)} /></td>)}</tr>
            </tbody>
          </table>
          <svg viewBox={`0 0 ${PW} ${PH}`} className="plot" direction="ltr">
            <line x1={30} y1={PH - 20} x2={PW - 10} y2={PH - 20} className="fg-axis" />
            <line x1={30} y1={10} x2={30} y2={PH - 20} className="fg-axis" />
            <line x1={30} y1={PH - 20} x2={30 + 6 * 35} y2={PH - 20 - k * 6 * (160 / 54)} className="fg-line fg-acc fg-dash" />
            {xs.map((v) => <circle key={v} cx={30 + v * 35} cy={PH - 20 - k * v * (160 / 54)} r={4} className="fg-dot" />)}
            <text x={PW - 14} y={PH - 6} className="fg-num">x</text>
            <text x={12} y={16} className="fg-num">y</text>
          </svg>
        </div>
      </div>
      <Quiz q="إذا كان $\dfrac{3}{5}=\dfrac{x}{20}$ فإن $x$ تساوي:" opts={["$8$", "$12$", "$15$", "$100$"]} ans={1} why="$x=\dfrac{3\times20}{5}=12$." />
    </div>
  );
}

/* ------------ صفحة الإثراء ------------ */
const topics = [
  { id: "int", t: "الأعداد الصحيحة", e: "➕", c: Integers },
  { id: "fr", t: "الكسور", e: "🍰", c: Fractions },
  { id: "pl", t: "معلّم المستوي", e: "🧭", c: Plane },
  { id: "sc", t: "الترميز العلمي", e: "🔭", c: Sci },
  { id: "eq", t: "ميزان المعادلات", e: "⚖️", c: Balance },
  { id: "sy", t: "التناظر المركزي", e: "🔄", c: SymLab },
  { id: "ln", t: "المتوازيان والقاطع", e: "📐", c: Lines },
  { id: "pr", t: "التناسب", e: "📈", c: Proportion },
];

export default function Enrich() {
  const [t, setT] = useState("int");
  const Cur = topics.find((x) => x.id === t)!.c;
  return (
    <section className="enrich">
      <div className="box hero-e">
        <h2>🎓 ركن الإثراء التفاعلي</h2>
        <p>
          ما وراء الكتاب: جرّب، اسحب، حرّك المنزلقات وشاهد القاعدة تتشكّل أمامك. كل درس يضم قاعدة موجزة، وخطأً شائعًا يجب تجنّبه، ومختبرًا تفاعليًا، وسؤال تحدٍّ فوريًا.
        </p>
      </div>
      <div className="topic-tabs" role="tablist">
        {topics.map((x) => (
          <button key={x.id} role="tab" aria-selected={t === x.id} className={t === x.id ? "on" : ""} onClick={() => setT(x.id)}>
            <span>{x.e}</span>
            {x.t}
          </button>
        ))}
      </div>
      <div className="box">
        <Cur key={t} />
      </div>
    </section>
  );
}
