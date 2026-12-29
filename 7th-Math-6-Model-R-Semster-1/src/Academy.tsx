import { useState, type ReactNode } from "react";
import { AlertTriangle, Lightbulb, Sparkles, Target } from "lucide-react";
import { Text, Tex } from "./MathText";
import { Arc, Dot, Frame, Right } from "./Figures";

type V = [number, number];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a) || 1);
const fr = (n: number, d: number) => {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d);
  [n, d] = [n / g, d / g];
  return d === 1 ? `${n}` : `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`;
};
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);

function Slider({ label, v, set, min, max, step = 1 }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <label className="slider">
      <span>
        {label}: <bdi className="num" dir="ltr">{v}</bdi>
      </span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} />
    </label>
  );
}

/* ───── المختبرات ───── */
function LineLab() {
  const [a, setA] = useState(-3);
  const [b, setB] = useState(5);
  const [op, setOp] = useState<1 | -1>(1);
  const res = a + op * b;
  const x = (n: number) => 310 + n * 14.5;
  return (
    <>
      <div className="row" dir="ltr">
        <button className={op === 1 ? "selected" : ""} onClick={() => setOp(1)}>a + b</button>
        <button className={op === -1 ? "selected" : ""} onClick={() => setOp(-1)}>a − b</button>
      </div>
      <Slider label="العدد الأول a" v={a} set={setA} min={-10} max={10} />
      <Slider label="العدد الثاني b" v={b} set={setB} min={-10} max={10} />
      <Frame w={620} h={130} className="paper wide">
        <path d="M10 85 H610" stroke="var(--ink)" strokeWidth="2" />
        {Array.from({ length: 41 }, (_, i) => i - 20).map((n) => (
          <g key={n}>
            <path d={`M${x(n)} ${n % 5 ? 81 : 77} v${n % 5 ? 8 : 16}`} stroke="var(--ink)" />
            {n % 5 === 0 && <text x={x(n)} y={112} textAnchor="middle" className="fig-num">{n}</text>}
          </g>
        ))}
        <path d={`M${x(a)} 85 Q${(x(a) + x(res)) / 2} -5 ${x(res)} 85`} fill="none" stroke="var(--blue)" strokeWidth="3" strokeDasharray="7 5" />
        <Dot p={[x(a), 85]} label="a" />
        <Dot p={[x(res), 85]} label="=" hi />
      </Frame>
      <Tex block s={`${a} ${op === 1 ? "+" : "-"} ${par(b)} = ${op === -1 ? `${a} + ${par(-b)} = ` : ""}${res}`} />
      <p className="say">
        <Text s={op * b === 0 ? "لا حركة: إضافة الصفر لا تغيّر العدد." : `نبدأ من |${a}| ونتحرك |${Math.abs(b)}| وحدة نحو ${op * b > 0 ? "اليمين" : "اليسار"}.`} />
      </p>
    </>
  );
}

function FracLab() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [c, setC] = useState(-5);
  const [d, setD] = useState(6);
  const [op, setOp] = useState("+");
  const l = (b * d) / gcd(b, d);
  let steps: string[];
  if (op === "+" || op === "-")
    steps = [
      `\\text{LCD}=${l}`,
      `\\frac{${a}}{${b}}${op}\\frac{${c}}{${d}}=\\frac{${a * (l / b)}}{${l}}${op}\\frac{${c * (l / d)}}{${l}}`,
      `=\\frac{${a * (l / b) + (op === "+" ? 1 : -1) * c * (l / d)}}{${l}}=${fr(a * (l / b) + (op === "+" ? 1 : -1) * c * (l / d), l)}`,
    ];
  else if (op === "×") steps = [`\\frac{${a}}{${b}}\\times\\frac{${c}}{${d}}=\\frac{${a}\\times${par(c)}}{${b}\\times${d}}`, `=\\frac{${a * c}}{${b * d}}=${fr(a * c, b * d)}`];
  else
    steps = c === 0 ? ["\\text{Division by }0\\text{ is undefined}"] : [`\\frac{${a}}{${b}}\\div\\frac{${c}}{${d}}=\\frac{${a}}{${b}}\\times\\frac{${d}}{${c}}`, `=\\frac{${a * d}}{${b * c}}=${fr(a * d, b * c)}`];
  return (
    <>
      <div className="row" dir="ltr">
        {["+", "-", "×", "÷"].map((o) => (
          <button key={o} className={op === o ? "selected" : ""} onClick={() => setOp(o)}>{o}</button>
        ))}
      </div>
      <div className="two">
        <Slider label="البسط الأول" v={a} set={setA} min={-9} max={9} />
        <Slider label="المقام الأول" v={b} set={setB} min={1} max={12} />
        <Slider label="البسط الثاني" v={c} set={setC} min={-9} max={9} />
        <Slider label="المقام الثاني" v={d} set={setD} min={1} max={12} />
      </div>
      {steps.map((s, i) => <Tex block key={i} s={s} />)}
    </>
  );
}

function PlaneLab() {
  const [p, setP] = useState<V>([3, 2]);
  const [mirror, setMirror] = useState(true);
  const X = (n: number) => 180 + n * 27;
  const Y = (n: number) => 180 - n * 27;
  const [x, y] = p;
  const q = x === 0 && y === 0 ? "المبدأ" : y === 0 ? "على محور الفواصل" : x === 0 ? "على محور التراتيب" : "في الربع " + (x > 0 ? (y > 0 ? "الأول" : "الرابع") : y > 0 ? "الثاني" : "الثالث");
  return (
    <>
      <p>انقر أي موضع في المعلم لتحريك النقطة:</p>
      <Frame w={360} h={360} className="paper clickable" onClick={(px, py) => {
        const nx = Math.round((px - 180) / 27), ny = Math.round((180 - py) / 27);
        if (Math.abs(nx) <= 6 && Math.abs(ny) <= 6) setP([nx, ny]);
      }}>
        {Array.from({ length: 13 }, (_, i) => i - 6).map((i) => (
          <path key={i} d={`M${X(i)} 12 V348 M12 ${Y(i)} H348`} className="grid-line" />
        ))}
        <path d="M12 180 H348 M180 12 V348" stroke="var(--ink)" strokeWidth="2" />
        {["I", "II", "III", "IV"].map((s, i) => (
          <text key={s} x={[300, 60, 60, 300][i]} y={[50, 50, 320, 320][i]} textAnchor="middle" className="fig-quad">{s}</text>
        ))}
        {mirror && <path d={`M${X(x)} ${Y(y)} L${X(-x)} ${Y(-y)}`} stroke="var(--accent)" strokeDasharray="6 5" strokeWidth="2" />}
        {mirror && <Dot p={[X(-x), Y(-y)]} label="M′" hi />}
        <Dot p={[X(x), Y(y)]} label="M" />
      </Frame>
      <Tex block s={`M(${x},${y})${mirror ? `\\qquad M'(${-x},${-y})` : ""}`} />
      <p className="say">النقطة <Tex s="M" /> {q}.</p>
      <button onClick={() => setMirror(!mirror)}>{mirror ? "إخفاء" : "إظهار"} النظيرة بالنسبة إلى المبدأ</button>
    </>
  );
}

function TilesLab() {
  const [k, setK] = useState(3);
  const [a, setA] = useState(2);
  const [b, setB] = useState(-1);
  return (
    <>
      <Slider label="العامل k" v={k} set={setK} min={-5} max={5} />
      <Slider label="معامل x" v={a} set={setA} min={-5} max={5} />
      <Slider label="الحد الثابت" v={b} set={setB} min={-6} max={6} />
      <Tex block s={`${k}\\,(${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}) = ${k * a}x ${k * b < 0 ? "-" : "+"} ${Math.abs(k * b)}`} />
      <div className="tiles" dir="ltr">
        {Array.from({ length: Math.abs(k) }, (_, r) => (
          <div key={r}>
            {Array.from({ length: Math.abs(a) }, (_, i) => <span key={"x" + i} className={"tile x " + (k * a < 0 ? "neg" : "")}>{k * a < 0 ? "−x" : "x"}</span>)}
            {Array.from({ length: Math.abs(b) }, (_, i) => <span key={i} className={"tile " + (k * b < 0 ? "neg" : "")}>{k * b < 0 ? "−1" : "1"}</span>)}
          </div>
        ))}
      </div>
      <p className="say">كل صف هو نسخة واحدة من القوس، وإشارة العامل السالب تقلب لون (إشارة) كل البلاطات.</p>
    </>
  );
}

function BalanceLab() {
  const [step, setStep] = useState(0);
  const [x, setX] = useState(2);
  const [seed, setSeed] = useState(0);
  const [a, b, sol] = [[3, 4, 5], [2, -6, 7], [5, 10, -4], [4, -3, 3]][seed];
  const c = a * sol + b;
  const L = a * x + b;
  const tilt = Math.max(-9, Math.min(9, (c - L) * 1.2));
  const sign = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
  return (
    <>
      <Tex block s={`${a}x ${sign(b)} = ${c}`} />
      <Slider label="جرّب قيمة x حتى يتوازن الميزان" v={x} set={setX} min={-8} max={10} />
      <Frame w={420} h={190} className="paper">
        <g transform={`rotate(${tilt} 210 55)`}>
          <path d="M70 55 H350" stroke="var(--blue)" strokeWidth="7" strokeLinecap="round" />
          {[[70, L], [350, c]].map(([px, val]) => (
            <g key={px}>
              <path d={`M${px} 55 L${px - 42} 105 H${px + 42} Z`} fill="var(--tint)" stroke="var(--accent)" strokeWidth="2" />
              <text x={px} y={125} textAnchor="middle" className="fig-len">{val}</text>
            </g>
          ))}
        </g>
        <path d="M210 55 L180 175 H240 Z" fill="var(--blue)" opacity=".85" />
      </Frame>
      <p className="say">{L === c ? "توازن! هذه هي قيمة x التي تحقق المعادلة 🎉" : L < c ? "الطرف الأيسر أخف: زد x" : "الطرف الأيسر أثقل: أنقص x"}</p>
      <div className="row">
        <button className="primary" onClick={() => setStep((step + 1) % 3)}>{step === 2 ? "إخفاء الخطوات" : "الخطوة التالية بالحل الجبري"}</button>
        <button onClick={() => { setSeed((seed + 1) % 4); setStep(0); }}>معادلة أخرى</button>
      </div>
      {step > 0 && <Tex block s={`${a}x = ${c} ${sign(-b)} = ${c - b}`} />}
      {step > 1 && <Tex block s={`x = \\frac{${c - b}}{${a}} = ${sol}`} />}
    </>
  );
}

function SymmLab() {
  const [t, setT] = useState(0);
  const [shape, setShape] = useState(0);
  const shapes = [
    { n: "متوازي أضلاع", p: "135,90 325,90 285,210 95,210", c: true, a: 0 },
    { n: "مثلث متساوي الأضلاع", p: "210,61 297,211 123,211", c: false, a: 3 },
    { n: "مستطيل", p: "110,95 310,95 310,205 110,205", c: true, a: 2 },
    { n: "معين", p: "210,60 280,150 210,240 140,150", c: true, a: 2 },
    { n: "مربع", p: "135,75 285,75 285,225 135,225", c: true, a: 4 },
    { n: "شبه منحرف متساوي الساقين", p: "160,95 260,95 320,205 100,205", c: false, a: 1 },
  ];
  const s = shapes[shape];
  return (
    <>
      <div className="row">
        {shapes.map((x, i) => <button key={i} className={i === shape ? "selected" : ""} onClick={() => { setShape(i); setT(0); }}>{x.n}</button>)}
      </div>
      <Slider label="دوّر الشكل حول O (بالدرجات)" v={t} set={setT} min={0} max={180} step={5} />
      <Frame w={420} h={300} className="paper">
        <polygon points={s.p} fill="none" stroke="var(--ink)" strokeDasharray="6 5" strokeWidth="2" />
        <polygon points={s.p} transform={`rotate(${t} 210 ${shape === 1 ? 161 : 150})`} fill="var(--accent)" fillOpacity=".35" stroke="var(--blue)" strokeWidth="3" />
        <Dot p={[210, shape === 1 ? 161 : 150]} label="O" hi />
      </Frame>
      <p className="say">
        {t === 180 ? (s.c ? "انطبق الشكل على نفسه بعد نصف دورة: له مركز تناظر ✅" : "لم ينطبق بعد نصف دورة: ليس له مركز تناظر ❌") : "صِل إلى 180° لتختبر وجود مركز تناظر."}{" "}
        عدد محاور التناظر: <bdi className="num">{s.a}</bdi>.
      </p>
    </>
  );
}

function AreaLab() {
  const [b, setB] = useState(10);
  const [s, setS] = useState(7);
  const [ang, setAng] = useState(60);
  const rad = (ang * Math.PI) / 180, k = 15;
  const h1 = s * Math.sin(rad), h2 = b * Math.sin(rad);
  const S: V = [80, 190], R: V = [80 + b * k, 190];
  const P: V = [80 + s * k * Math.cos(rad), 190 - h1 * k];
  const Q: V = [P[0] + b * k, P[1]];
  return (
    <>
      <Slider label="طول القاعدة" v={b} set={setB} min={6} max={14} />
      <Slider label="طول الضلع المائل" v={s} set={setS} min={4} max={10} />
      <Slider label="قياس الزاوية" v={ang} set={setAng} min={35} max={145} step={5} />
      <Frame w={460} h={220} className="paper">
        <path d={`M${S} L${R} L${Q} L${P} Z`} fill="var(--tint)" stroke="var(--blue)" strokeWidth="3" />
        <path d={`M${P} V190`} stroke="var(--fig-hi)" strokeDasharray="6 4" strokeWidth="2" />
        <Right o={[P[0], 190]} a={P} b={[P[0] + 20, 190]} />
        <Arc o={S} a={R} b={P} label={ang + "°"} />
      </Frame>
      <Tex block s={`A = b\\times h_1 = ${b}\\times ${h1.toFixed(2)} \\approx ${(b * h1).toFixed(2)}`} />
      <Tex block s={`A = a\\times h_2 = ${s}\\times ${h2.toFixed(2)} \\approx ${(s * h2).toFixed(2)}`} />
      <p className="say">المساحة واحدة مهما اخترنا القاعدة. والمحيط <bdi className="num">{2 * (b + s)}</bdi> لا يتغير بتغيير الزاوية، بينما المساحة تتغير!</p>
    </>
  );
}

function AnglesLab() {
  const [a, setA] = useState(65);
  const [kind, setKind] = useState(0);
  const rad = (a * Math.PI) / 180;
  const cot = Math.cos(rad) / Math.sin(rad);
  const E: V = [210 + 60 * cot, 80], F: V = [210 - 60 * cot, 200];
  const d: V = [Math.cos(rad) * 60, -Math.sin(rad) * 60];
  const eU: V = [E[0] + d[0], E[1] + d[1]], eD: V = [E[0] - d[0], E[1] - d[1]];
  const fU: V = [F[0] + d[0], F[1] + d[1]];
  const R = (p: V): V => [p[0] + 70, p[1]], L = (p: V): V => [p[0] - 70, p[1]];
  const kinds = [
    { n: "متماثلتان", arcs: [[E, R(E), eU], [F, R(F), fU]], t: `${a}^\\circ = ${a}^\\circ` },
    { n: "متبادلتان داخلياً", arcs: [[E, L(E), eD], [F, R(F), fU]], t: `${a}^\\circ = ${a}^\\circ` },
    { n: "داخليتان من جهة واحدة", arcs: [[E, R(E), eD], [F, R(F), fU]], t: `${180 - a}^\\circ + ${a}^\\circ = 180^\\circ` },
    { n: "متقابلتان بالرأس", arcs: [[E, R(E), eU], [E, L(E), eD]], t: `${a}^\\circ = ${a}^\\circ` },
  ] as { n: string; arcs: V[][]; t: string }[];
  return (
    <>
      <div className="row">{kinds.map((k, i) => <button key={i} className={i === kind ? "selected" : ""} onClick={() => setKind(i)}>{k.n}</button>)}</div>
      <Slider label="زاوية القاطع" v={a} set={setA} min={35} max={145} step={5} />
      <Frame w={420} h={280} className="paper">
        <path d="M30 80 H390 M30 200 H390" stroke="var(--blue)" strokeWidth="3" />
        <path d={`M${E[0] + d[0] * 1.2} ${E[1] + d[1] * 1.2} L${F[0] - d[0] * 1.2} ${F[1] - d[1] * 1.2}`} stroke="var(--ink)" strokeWidth="2.5" />
        {kinds[kind].arcs.map(([o, p, q], i) => <Arc key={i} o={o} a={p} b={q} />)}
      </Frame>
      <Tex block s={kinds[kind].t} />
    </>
  );
}

function DiagLab() {
  const [p, setP] = useState(200);
  const [q, setQ] = useState(140);
  const [a, setA] = useState(60);
  const r = (a * Math.PI) / 180;
  const A: V = [210 - p / 2, 130], C: V = [210 + p / 2, 130];
  const B: V = [210 + (q / 2) * Math.cos(r), 130 - (q / 2) * Math.sin(r)];
  const D: V = [420 - B[0], 260 - B[1]];
  const eq = p === q, perp = a === 90;
  const type = eq && perp ? "مربع" : eq ? "مستطيل" : perp ? "معين" : "متوازي أضلاع";
  return (
    <>
      <p>القطران متناصفان دائماً. غيّر طوليهما والزاوية بينهما:</p>
      <Slider label="طول القطر AC" v={p} set={setP} min={100} max={240} step={20} />
      <Slider label="طول القطر BD" v={q} set={setQ} min={100} max={240} step={20} />
      <Slider label="الزاوية بين القطرين" v={a} set={setA} min={30} max={150} step={10} />
      <Frame w={420} h={260} className="paper">
        <path d={`M${A} L${B} L${C} L${D} Z`} fill="var(--tint)" stroke="var(--blue)" strokeWidth="3" />
        <path d={`M${A} L${C} M${B} L${D}`} stroke="var(--accent)" strokeWidth="2" />
        {perp && <Right o={[210, 130]} a={C} b={B} />}
        <Dot p={A} label="A" dx={-13} dy={0} /><Dot p={B} label="B" /><Dot p={C} label="C" dx={13} dy={0} /><Dot p={D} label="D" dy={16} />
      </Frame>
      <p className="say big">الشكل الآن: {type}</p>
    </>
  );
}

function SciLab() {
  const [m, setM] = useState(25);
  const [n, setN] = useState(4);
  const value = BigInt(m) * BigInt(10) ** BigInt(n);
  const e = n + String(m).length - 1;
  const c = String(m).replace(/^(\d)(\d*?)0*$/, (_, a, b) => (b ? `${a}.${b}` : a));
  return (
    <>
      <Slider label="الأرقام" v={m} set={setM} min={1} max={999} />
      <Slider label="عدد الأصفار" v={n} set={setN} min={0} max={10} />
      <Tex block s={`${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,")} = ${c}\\times 10^{${e}}`} />
      <p className="say">المعامل <bdi className="num">{c}</bdi> يحقق <Tex s="1\le a<10" />، والأس هو عدد المنازل التي قفزتها الفاصلة.</p>
    </>
  );
}

function RatioLab() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(5);
  const [k, setK] = useState(4);
  return (
    <>
      <Slider label="كؤوس العصير المركّز" v={a} set={setA} min={1} max={8} />
      <Slider label="كؤوس الماء" v={b} set={setB} min={1} max={8} />
      <Slider label="عامل التكبير" v={k} set={setK} min={1} max={6} />
      <table className="ratio" dir="ltr">
        <tbody>
          <tr><th><Tex s="a" /></th>{Array.from({ length: k }, (_, i) => <td key={i}><Tex s={String(a * (i + 1))} /></td>)}</tr>
          <tr><th><Tex s="b" /></th>{Array.from({ length: k }, (_, i) => <td key={i}><Tex s={String(b * (i + 1))} /></td>)}</tr>
        </tbody>
      </table>
      <Tex block s={`\\frac{${a}}{${b}}=\\frac{${a * k}}{${b * k}}\\iff ${a}\\times${b * k}=${b}\\times${a * k}=${a * b * k}`} />
    </>
  );
}

type Topic = { id: string; unit: number; title: string; idea: string; points: string[]; trap: string; rich: string; q: string; a: string; lab: () => ReactNode };
const r = String.raw;
export const topics: Topic[] = [
  { id: "line", unit: 1, title: "الأعداد الصحيحة ومستقيم الأعداد", lab: () => <LineLab />,
    idea: "العدد السالب ليس «أقل من لا شيء» فحسب، بل هو اتجاه. الجمع حركة على المستقيم، والطرح هو جمع المعاكس.",
    points: [r`قاعدة الطرح: |a-b=a+(-b)|`, "إشارتان متماثلتان: نجمع البعدين ونحتفظ بالإشارة. مختلفتان: نطرحهما ونأخذ إشارة الأبعد عن الصفر.", r`في المقارنة: العدد الأبعد نحو اليسار هو الأصغر، لذلك |-8<-2|.`],
    trap: r`|-5-3| لا تساوي |+8|. اقرأها: |(-5)+(-3)=-8|.`,
    rich: "استعمل الرياضيون الصينيون قبل نحو ألفي عام عيداناً حمراء للأرباح وسوداء للديون. لاحظ أنها عكس ألوان دفاتر المحاسبة اليوم!",
    q: r`ما ناتج |1-2+3-4+\dots+99-100|؟`, a: r`نجمعها أزواجاً: كل زوج يساوي |-1| وعدد الأزواج |50|، فالناتج |-50|.` },
  { id: "frac", unit: 1, title: "العمليات على الأعداد العادية", lab: () => <FracLab />,
    idea: "الأعداد العادية هي كل ما يُكتب كسراً بسطه صحيح ومقامه غير معدوم. الجمع يحتاج مقاماً موحداً لأننا لا نجمع إلا قطعاً من الحجم نفسه.",
    points: [r`الجمع: |\frac{a}{b}+\frac{c}{b}=\frac{a+c}{b}|`, r`الضرب: بسط في بسط ومقام في مقام. القسمة: ضرب في المقلوب.`, "نحسب الأقواس أولاً، ثم الضرب والقسمة من اليسار إلى اليمين، ثم الجمع والطرح من اليسار إلى اليمين."],
    trap: r`|\frac12+\frac13\ne\frac25|، بل |\frac56|.`,
    rich: "كتب المصريون القدماء معظم الكسور مجموعاً لكسور بسطها واحد، مثل |\\frac34=\\frac12+\\frac14|.",
    q: r`عبّر عن |\frac{5}{6}| بمجموع كسرين مختلفين بسط كل منهما |1|.`, a: r`|\frac56=\frac12+\frac13|` },
  { id: "plane", unit: 1, title: "المعلم المستوي", lab: () => <PlaneLab />,
    idea: "محوران متعامدان يعطيان لكل نقطة عنواناً من عددين: الفاصلة (أفقياً) ثم الترتيب (شاقولياً).",
    points: [r`الأرباع: |I(+,+)|، |II(-,+)|، |III(-,-)|، |IV(+,-)|`, "النقطة على أحد المحورين لا تنتمي إلى أي ربع.", r`نظيرة |(x,y)| بالنسبة إلى المبدأ هي |(-x,-y)|.`],
    trap: r`|(2,3)| ليست |(3,2)|: الترتيب مهم.`,
    rich: "يُنسب هذا النظام إلى ديكارت، وتقول حكاية مشهورة إنه فكر فيه وهو يراقب ذبابة على سقف غرفته.",
    q: r`ما منتصف القطعة الواصلة بين |(-3,4)| ونظيرتها بالنسبة إلى المبدأ؟`, a: r`المبدأ |(0,0)| دائماً.` },
  { id: "sci", unit: 1, title: "الترميز العلمي", lab: () => <SciLab />,
    idea: r`نكتب العدد الكبير على الشكل |a\times10^n| حيث |1\le a<10|.`,
    points: ["نضع الفاصلة بعد أول رقم غير صفري.", "الأس هو عدد المنازل التي انتقلتها الفاصلة.", r`للمقارنة: الأس الأكبر أولاً، وعند تساوي الأسس نقارن |a|.`],
    trap: r`|25\times10^4| صحيح القيمة لكنه ليس ترميزاً علمياً.`,
    rich: "في جسم الإنسان البالغ عشرات آلاف المليارات من الخلايا؛ الترميز العلمي يجعل مثل هذه الأعداد مقروءة.",
    q: r`أيهما أكبر: |9.9\times10^7| أم |1.1\times10^8|؟`, a: r`|1.1\times10^8| لأن أسّه أكبر.` },
  { id: "tiles", unit: 2, title: "العبارات الجبرية والتوزيع", lab: () => <TilesLab />,
    idea: "الحرف صندوق لعدد لا نعرفه بعد. نجمع فقط الصناديق المتشابهة.",
    points: [r`التوزيع: |k(ax+b)=kax+kb|`, "الحدود المتشابهة لها الحرف نفسه بالأس نفسه.", "السالب أمام القوس يغيّر إشارات جميع حدوده."],
    trap: r`|-(3x-7)=-3x+7| وليس |-3x-7|.`,
    rich: "كلمة «الجبر» عربية، وردت في عنوان كتاب الخوارزمي «المختصر في حساب الجبر والمقابلة».",
    q: "فكّر في عدد، ضاعفه، أضف 10، خذ نصف الناتج، ثم اطرح العدد الأصلي. لماذا تحصل دائماً على 5؟", a: r`|\frac{2n+10}{2}-n=n+5-n=5|` },
  { id: "balance", unit: 2, title: "المعادلة ميزان", lab: () => <BalanceLab />,
    idea: "المعادلة تساوٍ: ما نفعله بطرف نفعله بالآخر حتى يبقى المجهول وحده.",
    points: ["نتخلص من المضاف بالطرح ومن المطروح بالجمع.", "نتخلص من المعامل بالقسمة ومن المقام بالضرب.", "نتحقق دائماً بالتعويض في المعادلة الأصلية."],
    trap: "عند الضرب بالمقام اضرب الطرف كله، لا حداً واحداً منه.",
    rich: "لمعرفة هل عدد ما حلّ لمعادلة لا تحتاج إلى حلها: عوّض فقط! هذه أسرع طريقة في أسئلة الاختيار من متعدد.",
    q: "ثلاثة أعداد متتالية مجموعها 72. ما هي؟", a: r`|3x+3=72| ومنه |x=23|: الأعداد |23,24,25|.` },
  { id: "area", unit: 3, title: "مساحة متوازي الأضلاع", lab: () => <AreaLab />,
    idea: "نقصّ مثلثاً من طرف ونلصقه بالطرف الآخر فيصير مستطيلاً له القاعدة والارتفاع نفسهما.",
    points: [r`المساحة |A=b\times h| والمحيط |P=2(a+b)|`, "لكل قاعدة ارتفاع خاص بها عمودي عليها.", r`لذلك |b\times h_1=a\times h_2| ومنها نحسب المجهول.`],
    trap: "الضلع المائل ليس ارتفاعاً.",
    rich: "ثبّت المحيط وغيّر الزاوية: متى تكون المساحة أعظم ما يمكن؟",
    q: "متى تبلغ المساحة أكبر قيمة لضلعين معلومين؟", a: r`عندما تكون الزاوية |90^\circ| (مستطيل).` },
  { id: "angles", unit: 3, title: "مستقيمان متوازيان وقاطع", lab: () => <AnglesLab />,
    idea: "القاطع يصنع مع المتوازيين نسختين متطابقتين من التقاطع نفسه.",
    points: ["المتماثلتان متساويتان، والمتبادلتان داخلياً متساويتان.", r`الداخليتان من جهة واحدة مجموعهما |180^\circ|.`, "العكس صحيح: تحقق إحدى هذه العلاقات يثبت التوازي."],
    trap: "لا تقل «متبادلتان إذن متساويتان» قبل التأكد من توازي المستقيمين.",
    rich: "قدّر إراتوستينس محيط الأرض قبل أكثر من ألفي سنة مستعيناً بزاوية ظل وخاصية الزوايا المتبادلة.",
    q: r`لماذا مجموع زوايا المثلث |180^\circ|؟`, a: "ارسم من أحد الرؤوس موازياً للضلع المقابل، فتنتقل الزاويتان الأخريان بالتبادل الداخلي لتشكلا مع الثالثة زاوية مستقيمة." },
  { id: "diag", unit: 3, title: "أسرار القطرين", lab: () => <DiagLab />,
    idea: "نوع متوازي الأضلاع يُقرأ من قطريه.",
    points: ["متناصفان ⇒ متوازي أضلاع.", "متناصفان ومتساويان ⇒ مستطيل. متناصفان ومتعامدان ⇒ معين.", "متناصفان ومتساويان ومتعامدان ⇒ مربع."],
    trap: "تساوي القطرين وحده لا يكفي ليكون الشكل مستطيلاً، لا بد من تناصفهما.",
    rich: "يتأكد البنّاؤون من استقامة زوايا الغرفة بقياس قطريها: إذا تساويا (والأضلاع المتقابلة متساوية) فالأرضية مستطيلة.",
    q: "رباعي قطراه متساويان ومتعامدان، هل هو مربع حتماً؟", a: "لا، يجب أن يتناصفا أيضاً." },
  { id: "symm", unit: 4, title: "التناظر المركزي والمحوري", lab: () => <SymmLab />,
    idea: "التناظر المركزي نصف دورة حول نقطة، والتناظر المحوري طيّ حول مستقيم.",
    points: [r`|A'| نظيرة |A| بالنسبة إلى |O| تعني أن |O| منتصف |[AA']|.`, "التناظر المركزي يحافظ على الأطوال والزوايا والتوازي والمساحات.", "نظيرتا رأسين مع الرأسين الأصليين تعطي رباعياً قطراه متناصفان."],
    trap: "متوازي الأضلاع العام له مركز تناظر وليس له أي محور تناظر.",
    rich: "تأمل أوراق اللعب: كثير منها يبدو نفسه بعد قلبه رأساً على عقب، وهذا تناظر مركزي مقصود.",
    q: "أي الأحرف اللاتينية الآتية لها مركز تناظر: N, A, S, Z, E؟", a: r`|N,\;S,\;Z|` },
  { id: "ratio", unit: 5, title: "التناسب (الوحدة 5 • الدرس 1)", lab: () => <RatioLab />,
    idea: "مقداران متناسبان إذا كان أحدهما يساوي الآخر مضروباً بعدد ثابت.",
    points: [r`التناسب: |\frac{a}{b}=\frac{c}{d}|`, r`الجداء التصالبي: |a\times d=b\times c|`, "في جدول التناسب نضرب العمود كله بالعدد نفسه."],
    trap: "إضافة العدد نفسه إلى الحدّين لا تحافظ على التناسب.",
    rich: "تظهر النسب في وصفات الطبخ والخرائط وخلط الألوان: المحافظة على النسبة تحافظ على الطعم واللون.",
    q: r`إذا كان |4| دفاتر بـ |6000| ليرة، فكم ثمن |10| دفاتر؟`, a: r`|\frac{6000\times10}{4}=15000| ليرة.` },
];

export function Academy({ only }: { only?: string[] }) {
  const list = only ? topics.filter((t) => only.includes(t.id)) : topics;
  const [id, setId] = useState(list[0].id);
  const [show, setShow] = useState(false);
  const t = list.find((x) => x.id === id) ?? list[0];
  return (
    <div className="academy">
      <div className="row lab-tabs" role="tablist">
        {list.map((x) => (
          <button role="tab" aria-selected={x.id === t.id} key={x.id} className={x.id === t.id ? "selected" : ""} onClick={() => { setId(x.id); setShow(false); }}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="lab-grid" key={t.id}>
        <div className="question">
          <span className="badge">الوحدة <bdi className="num">{t.unit}</bdi></span>
          <h3>{t.title}</h3>
          <p><Text s={t.idea} /></p>
          <h4><Target size={18} /> الأفكار الأساسية</h4>
          <ol>{t.points.map((p, i) => <li key={i}><Text s={p} /></li>)}</ol>
          <div className="trap"><h4><AlertTriangle size={18} /> فخ شائع</h4><p><Text s={t.trap} /></p></div>
          <div className="rich"><h4><Sparkles size={18} /> إثراء</h4><p><Text s={t.rich} /></p></div>
          <div className="challenge">
            <h4><Lightbulb size={18} /> تحدّي المتفوقين</h4>
            <p><Text s={t.q} /></p>
            <button onClick={() => setShow(!show)}>{show ? "إخفاء" : "اكشف الفكرة"}</button>
            {show && <p><Text s={t.a} /></p>}
          </div>
        </div>
        <div className="fields lab-play">
          <strong>المختبر التفاعلي</strong>
          {t.lab()}
        </div>
      </div>
    </div>
  );
}
