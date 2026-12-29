import { useState } from "react";
import { Tex } from "../lib/tex";
import type { Wid } from "../data/types";
import { Sparkles } from "lucide-react";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

function Num({ label, v, set, min = 1, max = 999999 }: { label: string; v: number; set: (n: number) => void; min?: number; max?: number }) {
  return (
    <label className="numfield">
      <span>{label}</span>
      <input className="mini" type="number" dir="ltr" value={v} min={min} max={max} onChange={(e) => set(clamp(Math.floor(+e.target.value || min), min, max))} />
    </label>
  );
}
function Slider({ label, v, set, min, max, step = 1 }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <label className="numfield wide">
      <span>{label}: <b><Tex s={String(v)} /></b></span>
      <input type="range" dir="ltr" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} />
    </label>
  );
}
const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="widget">
    <div className="wtitle"><Sparkles size={18} /> {title}</div>
    {children}
  </div>
);

/* ───── م.م.أ تفاعلي ───── */
function Lcm({ a0 = 4, b0 = 6 }: { a0?: number; b0?: number }) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [n, setN] = useState(6);
  const l = (a * b) / gcd(a, b);
  const ma = seq(Math.max(n, Math.ceil(l / a))).map((i) => (i + 1) * a);
  const mb = seq(Math.max(n, Math.ceil(l / b))).map((i) => (i + 1) * b);
  const sa = new Set(ma), common = mb.filter((x) => sa.has(x));
  return (
    <Card title="مختبر المضاعفات المشتركة">
      <div className="row wrap"><Num label="العدد الأول" v={a} set={setA} max={30} /><Num label="العدد الثاني" v={b} set={setB} max={30} /><Slider label="عدد المضاعفات المعروضة" v={n} set={setN} min={3} max={12} /></div>
      <div className="chips"><b>مضاعفات <Tex s={String(a)} />:</b>{ma.map((x) => <span key={x} className={"chip " + (x === l ? "gold" : common.includes(x) ? "hit" : "")}><Tex s={String(x)} /></span>)}</div>
      <div className="chips"><b>مضاعفات <Tex s={String(b)} />:</b>{mb.map((x) => <span key={x} className={"chip " + (x === l ? "gold" : common.includes(x) ? "hit" : "")}><Tex s={String(x)} /></span>)}</div>
      <p className="result">أول عدد مشترك هو <b><Tex s={String(l)} /></b> ← إذن <Tex s={`\\mathrm{LCM}(${a},${b}) = ${l}`} />. وكلّ مضاعفات الرقم <Tex s={String(l)} /> هي مضاعفات مشتركة أيضاً.</p>
      <p className="hint">فكرة ذهبية: إذا كان أحد العددين مضاعفاً للآخر فالمضاعف المشترك الأصغر هو العدد الأكبر. جرّب <Tex s="3" /> و <Tex s="12" />.</p>
    </Card>
  );
}

/* ───── الكسور: أشرطة + مكافئ + مركّب ───── */
function Frac({ n0 = 7, d0 = 4 }: { n0?: number; d0?: number }) {
  const [n, setN] = useState(n0);
  const [d, setD] = useState(d0);
  const [k, setK] = useState(2);
  const whole = Math.floor(n / d), rem = n % d;
  const bars = Math.max(1, Math.ceil(n / d));
  return (
    <Card title="مختبر الكسور: عادي ⇄ مركّب ⇄ مكافئ">
      <div className="row wrap"><Slider label="البسط" v={n} set={setN} min={1} max={30} /><Slider label="المقام" v={d} set={setD} min={2} max={12} /><Slider label="معامل التكافؤ k" v={k} set={setK} min={1} max={6} /></div>
      <div className="fracbars">
        {seq(bars).map((bi) => (
          <div key={bi} className="fbar">{seq(d).map((i) => <i key={i} className={bi * d + i < n ? "on" : ""} />)}</div>
        ))}
      </div>
      <p className="result"><Tex s={`\\dfrac{${n}}{${d}} = ${rem ? `${whole ? whole : ""}\\dfrac{${rem}}{${d}}` : whole}`} /> {n < d ? " (كسر أصغر من الواحد)" : rem ? " (كسر أكبر من الواحد)" : " (عدد صحيح)"}</p>
      <p className="steps">القسمة: <Tex s={`${n} \\div ${d} = ${whole}`} /> والباقي <Tex s={String(rem)} />، فالعدد الصحيح <Tex s={String(whole)} /> والكسر <Tex s={`\\dfrac{${rem}}{${d}}`} />.</p>
      <p className="result">كسر مكافئ: <Tex s={`\\dfrac{${n}\\times ${k}}{${d}\\times ${k}} = \\dfrac{${n * k}}{${d * k}}`} />. نضرب البسط والمقام بالعدد نفسه فلا تتغيّر القيمة.</p>
    </Card>
  );
}

/* ───── الأعداد العشرية: شبكة مئوية + جدول المنازل ───── */
function Dec({ v0 = 0.37 }: { v0?: number }) {
  const [t, setT] = useState(Math.round(v0 * 1000));
  const cells = Math.floor(t / 10);
  const s = (t / 1000).toFixed(3);
  const frac = `\\dfrac{${t}}{1000}`;
  const digs = s.replace(".", "").slice(-3).split("");
  return (
    <Card title="مختبر الأجزاء العشرية">
      <Slider label="الجزء من ألف" v={t} set={setT} min={0} max={1000} step={1} />
      <div className="row wrap" style={{ alignItems: "flex-start" }}>
        <svg viewBox="0 0 220 220" className="fig" style={{ maxWidth: 220, direction: "ltr" }}>
          {seq(100).map((i) => <rect key={i} x={5 + (i % 10) * 21} y={5 + Math.floor(i / 10) * 21} width={21} height={21} rx={2} style={{ fill: i < cells ? "var(--acc)" : i === cells && t % 10 ? "var(--soft2)" : "var(--soft)", stroke: "var(--p)", strokeWidth: 1 }} />)}
          {t % 10 > 0 && <rect x={5 + (cells % 10) * 21} y={5 + Math.floor(cells / 10) * 21} width={(21 * (t % 10)) / 10} height={21} style={{ fill: "var(--acc)", opacity: 0.75 }} />}
        </svg>
        <div style={{ flex: 1, minWidth: 220 }}>
          <p className="result"><Tex s={`${s} = ${frac}`} /></p>
          <table className="dtable"><thead><tr><th>الآحاد</th><th>أعشار</th><th>أجزاء من مئة</th><th>أجزاء من ألف</th></tr></thead>
            <tbody><tr><td><Tex s={s.split(".")[0]} /></td>{digs.map((d, i) => <td key={i}><Tex s={d} /></td>)}</tr></tbody></table>
          <p className="steps">كل مربّع صغير = <Tex s="0.01" />، والعمود الكامل = <Tex s="0.1" />. المربّع المجزّأ يمثل أجزاء من ألف.</p>
        </div>
      </div>
    </Card>
  );
}

/* ───── الضرب: نموذج المساحة ───── */
function Mul({ a0 = 23, b0 = 14 }: { a0?: number; b0?: number }) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const parts = (x: number) => String(x).split("").map((d, i, arr) => +d * 10 ** (arr.length - 1 - i)).filter((v) => v > 0);
  const pa = parts(a), pb = parts(b);
  const prods = pb.flatMap((y) => pa.map((x) => x * y));
  return (
    <Card title="نموذج المساحة للضرب">
      <div className="row wrap"><Num label="العدد الأول" v={a} set={setA} max={9999} /><Num label="العدد الثاني" v={b} set={setB} max={999} /></div>
      <table className="dtable areatbl" dir="ltr"><thead><tr><th>×</th>{pa.map((x) => <th key={x}><Tex s={String(x)} /></th>)}</tr></thead>
        <tbody>{pb.map((y) => <tr key={y}><th><Tex s={String(y)} /></th>{pa.map((x) => <td key={x}><Tex s={String(x * y)} /></td>)}</tr>)}</tbody></table>
      <p className="result"><Tex s={`${a}\\times ${b} = ${prods.join(" + ")} = ${a * b}`} /></p>
      <p className="hint">قدّر قبل أن تحسب: <Tex s={`${a}\\approx ${Math.round(a / 10 ** (String(a).length - 1)) * 10 ** (String(a).length - 1)}`} /> و <Tex s={`${b}\\approx ${Math.round(b / 10 ** (String(b).length - 1)) * 10 ** (String(b).length - 1)}`} /> — الناتج يجب أن يكون قريباً من <Tex s={String(Math.round(a / 10 ** (String(a).length - 1)) * 10 ** (String(a).length - 1) * Math.round(b / 10 ** (String(b).length - 1)) * 10 ** (String(b).length - 1))} />.</p>
    </Card>
  );
}

/* ───── المقارنة منزلةً منزلة ───── */
function Cmp({ a0 = 4780000, b0 = 4708000 }: { a0?: number; b0?: number }) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const sa = String(a), sb = String(b);
  const L = Math.max(sa.length, sb.length);
  const pa = sa.padStart(L, " "), pb = sb.padStart(L, " ");
  let diff = -1;
  for (let i = 0; i < L; i++) if (pa[i] !== pb[i]) { diff = i; break; }
  const sign = a > b ? ">" : a < b ? "<" : "=";
  const names = ["آحاد", "عشرات", "مئات", "آلاف", "عشرات الآلاف", "مئات الآلاف", "ملايين", "عشرات الملايين"];
  return (
    <Card title="مقارنة الأعداد منزلةً منزلة">
      <div className="row wrap"><Num label="العدد الأول" v={a} set={setA} min={0} max={999999999} /><Num label="العدد الثاني" v={b} set={setB} min={0} max={999999999} /></div>
      <div className="digits" dir="ltr">
        {[pa, pb].map((p, r) => (
          <div key={r} className="drow">{p.split("").map((c, i) => <span key={i} className={"dg " + (i === diff ? "diff" : i < diff || diff < 0 ? "same" : "")}>{c.trim() ? <Tex s={c} /> : ""}</span>)}</div>
        ))}
      </div>
      <p className="result"><Tex s={`${a} ${sign} ${b}`} />{diff >= 0 ? <> — أول اختلاف عند منزلة <b>{names[L - 1 - diff]}</b>: <Tex s={pa[diff].trim() || "0"} /> و <Tex s={pb[diff].trim() || "0"} />.</> : " — العددان متساويان."}</p>
      <p className="hint">اقرأ دائماً من اليسار: الأكثر منازل هو الأكبر، وعند تساوي المنازل نقارن أول منزلة مختلفة.</p>
    </Card>
  );
}

/* ───── المستطيل والمربع ───── */
function Rect({ w0 = 8, h0 = 5 }: { w0?: number; h0?: number }) {
  const [w, setW] = useState(w0);
  const [h, setH] = useState(h0);
  const sc = 20;
  const sq = w === h;
  return (
    <Card title={sq ? "مختبر المربع" : "مختبر المستطيل"}>
      <div className="row wrap"><Slider label="الطول (cm)" v={w} set={setW} min={1} max={14} /><Slider label="العرض (cm)" v={h} set={setH} min={1} max={14} /></div>
      <svg viewBox="0 0 340 300" className="fig" style={{ direction: "ltr", maxWidth: 340 }}>
        <rect x={30} y={20} width={w * sc} height={h * sc} style={{ fill: "var(--soft)", stroke: "var(--pd)", strokeWidth: 3 }} />
        <path d={`M30 20L${30 + w * sc} ${20 + h * sc}M${30 + w * sc} 20L30 ${20 + h * sc}`} style={{ stroke: "var(--acc)", strokeWidth: 2, strokeDasharray: "6 5" }} />
        <circle cx={30 + (w * sc) / 2} cy={20 + (h * sc) / 2} r={4} style={{ fill: "var(--pd)" }} />
      </svg>
      <p className="result"><Tex s={`P = 2\\times(${w}+${h}) = ${2 * (w + h)}\\ \\text{cm}`} /> {sq && <> — وفي المربع: <Tex s={`P = 4\\times ${w} = ${4 * w}\\ \\text{cm}`} /></>}</p>
      <p className="hint">{sq ? "المربع حالة خاصة من المستطيل: أضلاعه الأربعة متساوية، وقطراه متساويان ومتعامدان ويتقاطعان في منتصفيهما." : "في المستطيل: كل ضلعين متقابلين متساويان ومتوازيان، وكل زواياه قائمة، وقطراه متساويان ويتقاطعان في منتصفيهما. اجعل الطول = العرض لتحصل على مربع!"}</p>
    </Card>
  );
}

/* ───── جدول المنازل ───── */
function Place({ n0 = 3712450 }: { n0?: number }) {
  const [n, setN] = useState(n0);
  const s = String(n);
  const names = ["آحاد", "عشرات", "مئات", "آلاف", "عشرات الآلاف", "مئات الآلاف", "ملايين", "عشرات الملايين", "مئات الملايين"];
  const [sel, setSel] = useState(-1);
  return (
    <Card title="جدول المنازل التفاعلي">
      <Num label="العدد" v={n} set={setN} min={0} max={999999999} />
      <div className="placebox" dir="ltr">
        {s.split("").map((c, i) => {
          const p = s.length - 1 - i;
          return (
            <button type="button" key={i} className={"pcell " + (sel === i ? "on" : "")} onClick={() => setSel(i)}>
              <small>{names[p]}</small><b><Tex s={c} /></b>
            </button>
          );
        })}
      </div>
      <p className="result">{sel >= 0 ? <>قيمة الرقم <Tex s={s[sel]} /> هنا: <Tex s={`${s[sel]}\\times 1${"0".repeat(s.length - 1 - sel)} = ${Number(s[sel]) * 10 ** (s.length - 1 - sel)}`} /></> : "اضغط على أي رقم لمعرفة قيمته المنزلية."}</p>
    </Card>
  );
}

export function Widget({ w }: { w: Wid }) {
  switch (w.k) {
    case "lcm": return <Lcm a0={w.a} b0={w.b} />;
    case "frac": return <Frac n0={w.n} d0={w.d} />;
    case "dec": return <Dec v0={w.v} />;
    case "mul": return <Mul a0={w.a} b0={w.b} />;
    case "cmp": return <Cmp a0={w.a} b0={w.b} />;
    case "rect": return <Rect w0={w.w} h0={w.h} />;
    case "place": return <Place n0={w.n} />;
    default: return null;
  }
}
export const ALL_WIDGETS: { t: string; w: Wid }[] = [
  { t: "المنازل والقيمة المنزلية", w: { k: "place", n: 5206300 } },
  { t: "المقارنة والترتيب", w: { k: "cmp", a: 6030500, b: 6035000 } },
  { t: "الضرب", w: { k: "mul", a: 125, b: 36 } },
  { t: "المضاعف المشترك الأصغر", w: { k: "lcm", a: 6, b: 8 } },
  { t: "الكسور", w: { k: "frac", n: 11, d: 4 } },
  { t: "الأجزاء العشرية", w: { k: "dec", v: 0.456 } },
  { t: "المستطيل والمربع", w: { k: "rect", w: 9, h: 4 } },
];
