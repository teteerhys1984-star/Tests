import { useState } from "react";
import { M, Tx } from "../../lib/tx";
import { Callout, Lab, Num, Quiz, Range, Steps, gcd, lcm } from "./ui";

/* ---------- helpers ---------- */
const sg = (n: number) => (n < 0 ? "-" : "");
/** latex of reduced/unreduced fraction n/d (d>0) */
const F = (n: number, d: number) => (d === 1 ? `${n}` : `${sg(n)}\\dfrac{${Math.abs(n)}}{${d}}`);
const Fp = (n: number, d: number) => (n < 0 ? `\\left(${F(n, d)}\\right)` : F(n, d));
const norm = (n: number, d: number): [number, number] => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};

/* ================= 1) الكسور ================= */
function FractionsLab() {
  const [a, setA] = useState(3), [b, setB] = useState(4), [c, setC] = useState(-5), [d, setD] = useState(6);
  const [op, setOp] = useState<"+" | "-" | "×" | "÷">("+");
  const B = Math.max(1, b), D = Math.max(1, d);
  const sym = op === "×" ? "\\times" : op === "÷" ? "\\div" : op;
  const head = `${F(a, B)} ${sym} ${Fp(c, D)}`;
  let steps: string[] = [];
  let res: [number, number] = [0, 1];
  let bars: null | { L: number; x: number; y: number; r: number } = null;
  if (op === "+" || op === "-") {
    const L = lcm(B, D), x = (a * L) / B, y = (c * L) / D;
    const n = op === "+" ? x + y : x - y;
    res = norm(n, L);
    steps = [
      `المقام المشترك الأصغر لـ $${B}$ و$${D}$ هو $${L}$.`,
      `نحوّل: $${F(a, B)}=${F(x, L)}$ و$${F(c, D)}=${F(y, L)}$.`,
      `ننفّذ العملية على البسطين: $${F(x, L)} ${op === "+" ? "+" : "-"} ${Fp(y, L)}=${F(n, L)}$.`,
      gcd(n, L) > 1 && n !== 0 ? `نختزل بالقاسم المشترك $${gcd(n, L)}$: $${F(n, L)}=${F(res[0], res[1])}$.` : `الناتج النهائي: $${F(res[0], res[1])}$ (مختزل).`,
    ];
    if (a >= 0 && c >= 0 && x <= L && y <= L) bars = { L, x, y, r: n };
  } else if (op === "×") {
    const n = a * c, dd = B * D;
    res = norm(n, dd);
    steps = [
      `نضرب البسطين معاً والمقامين معاً: $\\dfrac{${a}\\times${c < 0 ? `(${c})` : c}}{${B}\\times${D}}=${F(n, dd)}$.`,
      `إشارة الناتج: ${n < 0 ? "سالبة لأن أحد العاملين فقط سالب" : n === 0 ? "الناتج صفر" : "موجبة (عاملان بالإشارة نفسها)"}.`,
      `نختزل: $${F(n, dd)}=${F(res[0], res[1])}$.`,
    ];
  } else {
    if (c === 0) steps = ["⚠ لا يمكن القسمة على الصفر. غيّر البسط الثاني."];
    else {
      const n = a * D, dd = B * c;
      res = norm(n, dd);
      steps = [
        `القسمة = ضرب بمقلوب القاسم: $${F(a, B)}\\div${Fp(c, D)}=${F(a, B)}\\times${c < 0 ? `\\left(-\\dfrac{${D}}{${-c}}\\right)` : `\\dfrac{${D}}{${c}}`}$.`,
        `نضرب البسطين والمقامين: $\\dfrac{${a}\\times${D}}{${B}\\times${c < 0 ? `(${c})` : c}}=${F(...norm(n, dd))}$ (بعد ضبط الإشارة).`,
        `الناتج المختزل: $${F(res[0], res[1])}$.`,
      ];
    }
  }
  return (
    <Lab title="مختبر الكسور: اختر كسرين وعملية وراقب الخطوات">
      <div className="ctrl">
        <Num label={<M t="\dfrac{a}{b}" />} v={a} set={setA} min={-12} max={12} />
        <Num label="/" v={b} set={setB} min={1} max={12} />
        <select value={op} onChange={(e) => setOp(e.target.value as typeof op)} aria-label="العملية">
          <option value="+">+</option><option value="-">−</option><option value="×">×</option><option value="÷">÷</option>
        </select>
        <Num label={<M t="\dfrac{c}{d}" />} v={c} set={setC} min={-12} max={12} />
        <Num label="/" v={d} set={setD} min={1} max={12} />
      </div>
      <div className="res"><M t={`${head}=${F(res[0], res[1])}`} d /></div>
      <Steps items={steps} />
      {bars && (
        <div>
          <small>تمثيل بصري بتقسيم الشريط إلى {bars.L} جزءاً متساوياً:</small>
          {[bars.x, bars.y, bars.r].map((k, i) => (
            <div className="bar" key={i} title={["الكسر الأول", "الكسر الثاني", "الناتج"][i]}>
              {Array.from({ length: bars!.L }, (_, j) => (
                <i key={j} className={j < Math.min(k, bars!.L) ? (i === 2 ? "on2" : "on") : ""}>{j === 0 ? ["①", "②", "="][i] : ""}</i>
              ))}
            </div>
          ))}
        </div>
      )}
    </Lab>
  );
}

export function LessonFractions() {
  return (
    <>
      <p>الكسر العادي يمثّل «جزءاً من كل». للتعامل معه نتذكّر ثلاث قواعد ذهبية:</p>
      <Steps items={[
        "**الجمع والطرح:** لا نجمع إلا أجزاء متساوية، لذلك نوحّد المقامات أولاً (المقام المشترك الأصغر)، ثم نجمع/نطرح البسوط ونُبقي المقام.",
        "**الضرب:** بسط × بسط، ومقام × مقام — ويمكن الاختزال بالتبادل قبل الضرب لتسهيل الحساب.",
        "**القسمة:** نضرب بمقلوب القاسم. ومقلوب $-\\dfrac{3}{5}$ هو $-\\dfrac{5}{3}$ (الإشارة تبقى).",
      ]} />
      <Callout icon="➡️" s="نُجري العمليات من **اليسار إلى اليمين**: في $\dfrac{1}{2}-\dfrac{1}{3}+\dfrac{1}{6}$ نطرح أولاً ثم نجمع." />
      <FractionsLab />
      <Callout warn icon="⚠️" s="خطأ شائع: جمع البسطين والمقامين $\dfrac{1}{2}+\dfrac{1}{3}\neq\dfrac{2}{5}$. الصحيح: $\dfrac{3}{6}+\dfrac{2}{6}=\dfrac{5}{6}$." />
      <Callout icon="🔍" s="**إثراء:** قاعدة الإشارات في الضرب والقسمة: عدد العوامل السالبة زوجي ⇒ ناتج موجب، فردي ⇒ سالب. وللتحقق من الاختزال: إذا كان $\gcd(a,b)=1$ فالكسر مختزل." />
      <Quiz q="ناتج $\dfrac{-2}{3}\div\dfrac{4}{9}$ يساوي:" opts={["$-\\dfrac{3}{2}$", "$-\\dfrac{8}{27}$", "$\\dfrac{3}{2}$", "$-\\dfrac{2}{3}$"]} ans={0} why="$\dfrac{-2}{3}\times\dfrac{9}{4}=\dfrac{-18}{12}=-\dfrac{3}{2}$." />
    </>
  );
}

/* ================= 2) القوى والصيغة المعيارية ================= */
function shiftDecimal(m: string, e: number): string {
  const [ip, fp = ""] = m.split(".");
  const digits = ip + fp;
  const idx = ip.length + e;
  if (idx <= 0) return "0." + "0".repeat(-idx) + digits;
  if (idx >= digits.length) return digits + "0".repeat(idx - digits.length);
  return digits.slice(0, idx) + "." + digits.slice(idx);
}
const P10 = (n: number) => `10^{${n}}`;

function PowersLab() {
  const [m, setM] = useState("3.7");
  const [e, setE] = useState(4);
  const [txt, setTxt] = useState("0.00035");
  const [p, setP] = useState(-3), [q, setQ] = useState(8), [r, setR] = useState(2);
  const v = parseFloat(txt);
  let sci: null | { mant: string; exp: number } = null;
  if (isFinite(v) && v !== 0) {
    const [mant, ex] = Math.abs(v).toExponential(8).split("e");
    sci = { mant: (v < 0 ? "-" : "") + parseFloat(mant).toString(), exp: parseInt(ex, 10) };
  }
  return (
    <>
      <Lab title="① محرّك الفاصلة: m × 10ⁿ">
        <div className="ctrl">
          <label>المعامل
            <select value={m} onChange={(x) => setM(x.target.value)}>
              {["1", "2.5", "3.7", "4.06", "9.2"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <Range label="الأس n" v={e} set={setE} min={-7} max={7} />
        </div>
        <div className="res">
          <M t={`${m}\\times${P10(e)}=`} /> <span dir="ltr" style={{ fontFamily: "KaTeX_Main,serif", fontWeight: 700, letterSpacing: 1 }}>{shiftDecimal(m, e)}</span>
        </div>
        <p style={{ fontSize: 15 }}>
          <Tx s={e > 0 ? `الأس موجب (${e}) ⇒ نزيح الفاصلة ${e} منازل إلى اليمين فيكبر العدد.` : e < 0 ? `الأس سالب (${e}) ⇒ نزيح الفاصلة ${-e} منازل إلى اليسار فيصغر العدد.` : "الأس صفر ⇒ $10^0=1$ فالعدد لا يتغيّر."} />
        </p>
      </Lab>
      <Lab title="② حوّل أي عدد إلى الصيغة المعيارية">
        <div className="ctrl">
          <label>العدد <input type="text" dir="ltr" value={txt} onChange={(x) => setTxt(x.target.value)} style={{ width: 150, border: "1.4px solid var(--border)", borderRadius: 10, padding: "4px 8px", textAlign: "center" }} /></label>
          {["24000", "0.00035", "6700000", "0.0081"].map((x) => <button key={x} className="btn sm" onClick={() => setTxt(x)}>{x}</button>)}
        </div>
        {sci ? (
          <>
            <div className="res"><M t={`${txt}=${sci.mant}\\times${P10(sci.exp)}`} /></div>
            <p style={{ fontSize: 15 }}>
              الصيغة المعيارية: <M t="a\times10^{n}" /> حيث <M t="1\le a<10" />. {sci.exp >= 0 ? `أزحنا الفاصلة ${sci.exp} منازل لليسار لنحصل على معامل بين 1 و10، فكان الأس ${sci.exp}.` : `أزحنا الفاصلة ${-sci.exp} منازل لليمين لنحصل على معامل بين 1 و10، فكان الأس سالباً ${sci.exp}.`}
            </p>
          </>
        ) : <p>أدخل عدداً غير صفري.</p>}
      </Lab>
      <Lab title="③ قوانين الأسس: عبارة كاملة">
        <div className="ctrl">
          <Num label={<M t="10^{p}" />} v={p} set={setP} min={-9} max={9} />
          <Num label={<M t="10^{q}" />} v={q} set={setQ} min={-9} max={9} />
          <Num label={<M t="10^{r}" />} v={r} set={setR} min={-9} max={9} />
        </div>
        <div className="res">
          <M d t={`\\dfrac{${P10(p)}\\times${P10(q)}}{${P10(r)}}=\\dfrac{${P10(p + q)}}{${P10(r)}}=${P10(p + q - r)}`} />
        </div>
        <Steps items={[
          `الضرب لنفس الأساس: نجمع الأسس $${p}+${q < 0 ? `(${q})` : q}=${p + q}$.`,
          `القسمة: نطرح الأسس $${p + q}-${r < 0 ? `(${r})` : r}=${p + q - r}$.`,
        ]} />
      </Lab>
    </>
  );
}

export function LessonPowers() {
  return (
    <>
      <p>الأس يختصر الضرب المتكرر. قوى العدد 10 تجعل الأعداد الضخمة والمتناهية الصغر سهلة القراءة (مسافات الفلك، أحجام الجراثيم…).</p>
      <Steps items={[
        "$10^{a}\\times10^{b}=10^{a+b}$ — نجمع الأسس عند الضرب.",
        "$10^{a}\\div10^{b}=10^{a-b}$ — نطرح الأسس عند القسمة.",
        "$10^{-n}=\\dfrac{1}{10^{n}}$ و$10^{0}=1$.",
        "الصيغة المعيارية: $a\\times10^{n}$ مع $1\\le a<10$.",
      ]} />
      <PowersLab />
      <Callout warn icon="⚠️" s="$20\times10^{-3}$ **ليست** بالصيغة المعيارية لأن 20 أكبر من 10؛ نكتبها $2\times10^{-2}$ (كل إزاحة للفاصلة منزلة تعدّل الأس بمقدار 1)." />
      <Callout icon="🔍" s="**إثراء:** لضرب عددين معيارييّن: اضرب المعاملين على حدة والقوى على حدة، ثم أعد ضبط الصيغة. مثال: $5\times10^{3}\times4\times10^{-6}=20\times10^{-3}=2\times10^{-2}$." />
      <Quiz q="$7\times10^{-4}\times5\times10^{6}$ بالصيغة المعيارية =" opts={["$35\\times10^{2}$", "$3.5\\times10^{3}$", "$3.5\\times10^{-2}$", "$12\\times10^{2}$"]} ans={1} why="$35\times10^{2}=3.5\times10\times10^{2}=3.5\times10^{3}$." />
    </>
  );
}

/* ================= 3) الجذور التربيعية ================= */
function simplifyRoot(n: number): [number, number] {
  let s = 1;
  for (let k = Math.floor(Math.sqrt(n)); k >= 2; k--) if (n % (k * k) === 0) { s = k; break; }
  return [s, n / (s * s)];
}
const rootTex = (s: number, t: number) => (t === 1 ? `${s}` : s === 1 ? `\\sqrt{${t}}` : `${s}\\sqrt{${t}}`);

function RootsLab() {
  const [n, setN] = useState(72), [k, setK] = useState(50);
  const [s, t] = simplifyRoot(n);
  const [s2, t2] = simplifyRoot(k);
  const squares = Array.from({ length: 14 }, (_, i) => (i + 2) ** 2).filter((x) => x <= Math.max(n, 4));
  return (
    <Lab title="مبسّط الجذور: ابحث عن أكبر مربع كامل يقسم العدد">
      <div className="ctrl"><Range label="n" v={n} set={setN} min={2} max={300} /></div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "6px 0" }}>
        {squares.map((x) => (
          <span key={x} className="tag" dir="ltr" style={{ background: x === s * s ? "var(--accent)" : n % x === 0 ? "#dff3e8" : "#f2f2f2", opacity: n % x === 0 ? 1 : 0.55 }}>{x}</span>
        ))}
      </div>
      <small>الأخضر: مربعات تقسم العدد — الملوّن: الأكبر.</small>
      <div className="res">
        {s === 1 ? <M t={`\\sqrt{${n}}`} /> : <M t={`\\sqrt{${n}}=\\sqrt{${s * s}\\times${t}}=\\sqrt{${s * s}}\\times\\sqrt{${t}}=${rootTex(s, t)}`} />}
        {s === 1 && t !== 1 && <span> — لا يوجد مربع كامل يقسم العدد، فالجذر مبسّط أصلاً.</span>}
      </div>
      <div className="ctrl" style={{ marginTop: 12 }}>
        <b>جمع جذرين:</b>
        <Num label={<M t="\sqrt{\ }" />} v={n} set={setN} min={2} max={300} />
        <span>+</span>
        <Num label={<M t="\sqrt{\ }" />} v={k} set={setK} min={2} max={300} />
      </div>
      <div className="res">
        <M t={`\\sqrt{${n}}+\\sqrt{${k}}=${rootTex(s, t)}+${rootTex(s2, t2)}`} />
        {t === t2 ? <M t={`=${s + s2}\\sqrt{${t}}`} /> : <span> — الجذران غير متشابهين ({t} ≠ {t2}) فلا نختزل المجموع.</span>}
      </div>
    </Lab>
  );
}
export function LessonRoots() {
  return (
    <>
      <p>الجذر التربيعي <M t="\sqrt{a}" /> هو العدد الموجب الذي مربعه $a$. لتبسيط جذر كبير نُخرج منه أكبر <b>مربع كامل</b> (4، 9، 16، 25، 36، 49، …).</p>
      <Steps items={[
        "حلّل العدد إلى جداء مربع كامل × عدد آخر: $\\sqrt{50}=\\sqrt{25\\times2}$.",
        "استعمل $\\sqrt{a\\times b}=\\sqrt{a}\\times\\sqrt{b}$: $=\\sqrt{25}\\times\\sqrt{2}=5\\sqrt{2}$.",
        "لا نجمع إلا الجذور المتشابهة: $3\\sqrt{2}+5\\sqrt{2}=8\\sqrt{2}$ (كما نجمع $3x+5x$).",
      ]} />
      <RootsLab />
      <Callout warn icon="⚠️" s="$\sqrt{a+b}\neq\sqrt{a}+\sqrt{b}$ ؛ مثلاً $\sqrt{9+16}=5$ بينما $\sqrt{9}+\sqrt{16}=7$." />
      <Quiz q="$\sqrt{12}+\sqrt{27}$ يساوي:" opts={["$5\\sqrt{3}$", "$\\sqrt{39}$", "$13\\sqrt{3}$", "$5\\sqrt{6}$"]} ans={0} why="$\sqrt{12}=2\sqrt{3}$ و$\sqrt{27}=3\sqrt{3}$ إذن المجموع $5\sqrt{3}$." />
    </>
  );
}

/* ================= 4) الحساب بالرموز ================= */
type T = [number, string]; // coef, var part
const VP = ["x^{2}", "x", ""];
function fmtTerms(ts: T[]): string {
  const live = ts.filter(([c]) => c !== 0);
  if (!live.length) return "0";
  return live
    .map(([c, v], i) => {
      const a = Math.abs(c);
      const body = v === "" ? `${a}` : a === 1 ? v : `${a}${v}`;
      return (i === 0 ? (c < 0 ? "-" : "") : c < 0 ? " - " : " + ") + body;
    })
    .join("");
}
const poly = (c2: number, c1: number, c0: number): T[] => [[c2, VP[0]], [c1, VP[1]], [c0, VP[2]]];

function SymbolicLab() {
  const [k, setK] = useState(6);
  const [s1, setS1] = useState<1 | -1>(-1);
  const [a, setA] = useState(2), [b, setB] = useState(1), [c, setC] = useState(-3);
  const [s2, setS2] = useState<1 | -1>(1);
  const [d, setD] = useState(1), [e, setE] = useState(-4);
  const [x, setX] = useState(2);
  const br1 = poly(a, b, c), br2: T[] = [[0, "x^{2}"], [d, "x"], [e, ""]];
  const original = `${k}x ${s1 < 0 ? "-" : "+"} \\left(${fmtTerms(br1)}\\right) ${s2 < 0 ? "-" : "+"} \\left(${fmtTerms(br2)}\\right)`;
  const flip = (ts: T[], s: number): T[] => ts.map(([co, v]) => [co * s, v]);
  const expanded = fmtTerms([[k, "x"], ...flip(br1, s1), ...flip(br2, s2)]);
  const c2 = s1 * a, c1 = k + s1 * b + s2 * d, c0 = s1 * c + s2 * e;
  const simp = fmtTerms(poly(c2, c1, c0));
  const val = (xx: number) => k * xx + s1 * (a * xx * xx + b * xx + c) + s2 * (d * xx + e);
  const sval = c2 * x * x + c1 * x + c0;
  return (
    <Lab title="مصنع العبارات: حذف الأقواس ثم الاختزال">
      <div className="ctrl">
        <Num label="k" v={k} set={setK} min={-9} max={9} />
        <select value={s1} onChange={(ev) => setS1(+ev.target.value as 1 | -1)} aria-label="إشارة القوس الأول"><option value={1}>+</option><option value={-1}>−</option></select>
        <Num label={<M t="x^2" />} v={a} set={setA} min={-9} max={9} />
        <Num label="x" v={b} set={setB} min={-9} max={9} />
        <Num label="ثابت" v={c} set={setC} min={-9} max={9} />
      </div>
      <div className="ctrl">
        <select value={s2} onChange={(ev) => setS2(+ev.target.value as 1 | -1)} aria-label="إشارة القوس الثاني"><option value={1}>+</option><option value={-1}>−</option></select>
        <Num label="x" v={d} set={setD} min={-9} max={9} />
        <Num label="ثابت" v={e} set={setE} min={-9} max={9} />
        <Range label="قيمة x" v={x} set={setX} min={-5} max={5} />
      </div>
      <div className="res"><M d t={`B=${original}`} /></div>
      <Steps items={[
        `أمام القوس ${s1 < 0 ? "إشارة (−) فنغيّر إشارة كل حدٍّ داخله" : "إشارة (+) فتبقى الحدود كما هي"}؛ والقوس الثاني ${s2 < 0 ? "مسبوق بـ (−) فنعكس إشاراته" : "مسبوق بـ (+) فيُحذف كما هو"}: $B=${expanded}$.`,
        `نجمع الحدود المتشابهة (نفس القوة لـ x): $B=${simp}$.`,
        `تحقق عند $x=${x}$: العبارة الأصلية $=${val(x)}$ والمختزلة $=${sval}$ ${val(x) === sval ? "✔ متساويتان" : "✘"}.`,
      ]} />
    </Lab>
  );
}
export function LessonSymbolic() {
  return (
    <>
      <p>الحساب بالرموز يعني التعامل مع الحروف كأنها أعداد. أهم مفهوم هو <b>النظير</b>: نظير عدد/عبارة هو ما يجمع معها فيعطي صفراً.</p>
      <Steps items={[
        "نظير المجموع: $-(a+b)=-a-b$.",
        "نظير الفرق: $-(a-b)=-a+b=b-a$.",
        "حذف قوس مسبوق بـ (+): تبقى الحدود كما هي. مسبوق بـ (−): نغيّر إشارة <b>كل</b> حدّ.",
        "الاختزال: نجمع الحدود المتشابهة فقط ($x^2$ مع $x^2$، و$x$ مع $x$، والثوابت مع الثوابت).",
      ].map((s) => s.replace(/<\/?b>/g, "**"))} />
      <SymbolicLab />
      <Callout warn icon="⚠️" s="أشهر خطأ: $-(x^2+1-x)=-x^2+1-x$ ❌ — الصحيح $-x^2-1+x$ ✔ (نعكس **كل** الحدود لا الأول فقط)." />
      <Callout icon="🔍" s="**إثراء — القيمة العددية:** عند التعويض بعدد سالب ضعه بين قوسين: $5x^2$ عند $x=-2$ تعني $5\times(-2)^2=20$، أما $-x^2$ عند $x=-2$ فتعني $-(-2)^2=-4$." />
      <Quiz q="نظير العبارة $2x-3$ هو:" opts={["$-2x-3$", "$-2x+3$", "$2x+3$", "$3-2x$ و$-2x+3$ كلاهما"]} ans={3} why="$-(2x-3)=-2x+3=3-2x$ — الصيغتان متساويتان." />
    </>
  );
}

export { Tx };
