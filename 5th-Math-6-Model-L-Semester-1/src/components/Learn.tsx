import { useState, type ReactNode } from "react";
import { Lightbulb, Sparkles } from "lucide-react";
import type { ModelDef } from "../lib/types";
import { M, T } from "../lib/m";
import { normText } from "../lib/grade";
import { HundredGrid } from "../figs/Figs";

const num = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d.]/g, "");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/* ===== 1) مختبر المقارنة ===== */
const INT_NAMES = ["الآحاد", "العشرات", "المئات", "الآلاف", "عشرات الآلاف", "مئات الآلاف", "الملايين", "عشرات الملايين", "مئات الملايين"];
const FRAC_NAMES = ["الأعشار", "الأجزاء من مئة", "الأجزاء من ألف"];
function CompareLab() {
  const [a, setA] = useState("4905120");
  const [b, setB] = useState("4950120");
  const split = (s: string) => {
    const [i = "", f = ""] = num(s).split(".");
    return [i.replace(/^0+(?=\d)/, "") || "0", f.slice(0, 3)] as const;
  };
  const [ai, af] = split(a), [bi, bf] = split(b);
  const li = Math.max(ai.length, bi.length), lf = Math.max(af.length, bf.length);
  const pad = (i: string, f: string) => [
    ...Array.from({ length: li - i.length }, () => ""), ...i.split(""), ...(lf ? ["."] : []), ...f.padEnd(lf, "0").split(""),
  ];
  const A = pad(ai, af), B = pad(bi, bf);
  let msg = "";
  let diff = -1;
  if (ai.length !== bi.length) {
    msg = `عدد منازل الجزء الصحيح مختلف، فالعدد الذي له منازل أكثر هو الأكبر: ${ai.length > bi.length ? "العدد الأول" : "العدد الثاني"}.`;
  } else {
    diff = A.findIndex((x, k) => x !== B[k]);
    if (diff < 0) msg = "العددان متساويان.";
    else {
      const fromRight = A.length - 1 - diff;
      const pos = A[diff] === undefined ? "" : diff < li ? INT_NAMES[li - 1 - diff] : FRAC_NAMES[diff - li - 1];
      void fromRight;
      msg = `نقارن من اليسار: أول اختلاف في خانة ${pos}: ${A[diff]} و ${B[diff]}. إذن ${A[diff] > B[diff] ? "العدد الأول" : "العدد الثاني"} هو الأكبر.`;
    }
  }
  const cmp = (() => {
    const x = parseFloat(num(a) || "0"), y = parseFloat(num(b) || "0");
    return x > y ? ">" : x < y ? "<" : "=";
  })();
  return (
    <div className="lab">
      <h4><Sparkles size={18} /> مختبر المقارنة (طبيعية وعشرية)</h4>
      <div className="ctrl">
        <input className="num" inputMode="decimal" value={a} onChange={(e) => setA(num(e.target.value))} aria-label="العدد الأول" />
        <b>?</b>
        <input className="num" inputMode="decimal" value={b} onChange={(e) => setB(num(e.target.value))} aria-label="العدد الثاني" />
      </div>
      {[A, B].map((row, r) => (
        <div key={r} dir="ltr" style={{ margin: "4px 0" }}>
          {row.map((d, k) => (
            <span key={k} className={"chip" + (k === diff ? " hi" : "")}>{d === "" ? "" : <M s={d} />}</span>
          ))}
        </div>
      ))}
      <div className="out"><T s={msg} /> <T s={`$${num(a) || 0}\\ ${cmp}\\ ${num(b) || 0}$`} /></div>
    </div>
  );
}

/* ===== 2) مختبر الضرب ===== */
function MultLab() {
  const [a, setA] = useState("327");
  const [b, setB] = useState("18");
  const A = Math.min(+num(a) || 0, 99999), Bn = Math.min(+num(b) || 0, 999);
  const digs = String(Bn).split("").reverse();
  const rows = digs.map((d, k) => `${A * +d}${"0".repeat(k)}`);
  const tex = String.raw`\begin{array}{r}${A}\\ \times\ ${Bn}\\ \hline ${rows.join("\\\\")}\\ \hline ${A * Bn}\end{array}`;
  const parts = digs.map((d, k) => +d * 10 ** k).reverse().filter((x) => x > 0);
  return (
    <div className="lab">
      <h4><Sparkles size={18} /> مختبر الضرب العمودي والتوزيع</h4>
      <div className="ctrl">
        <input className="num" inputMode="numeric" value={a} onChange={(e) => setA(num(e.target.value).replace(".", ""))} aria-label="العامل الأول" />
        <b>×</b>
        <input className="num" inputMode="numeric" value={b} onChange={(e) => setB(num(e.target.value).replace(".", ""))} aria-label="العامل الثاني" />
      </div>
      <div style={{ textAlign: "center" }}><M s={tex} block /></div>
      <div className="out">
        <T s={`خاصية التوزيع: $${A}\\times ${Bn} = ${parts.length > 1 ? parts.map((p) => `${A}\\times ${p}`).join(" + ") : `${A} \\times ${Bn}`}$`} />
        <br />
        <T s={`$= ${parts.map((p) => A * p).join(" + ")} = ${A * Bn}$`} />
      </div>
    </div>
  );
}

/* ===== 3) مختبر المضاعف المشترك الأصغر ===== */
function LcmLab() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(8);
  const l = (a * b) / gcd(a, b);
  const mult = (n: number) => Array.from({ length: Math.min(12, Math.floor((l * 1.3) / n) + 1) }, (_, i) => n * (i + 1));
  const ma = mult(a), mb = mult(b);
  const cell = (n: number, other: number[]) => (
    <span key={n} className={"chip" + (n === l ? " hi" : other.includes(n) ? " mid" : "")}><M s={String(n)} /></span>
  );
  return (
    <div className="lab">
      <h4><Sparkles size={18} /> مختبر المضاعف المشترك الأصغر</h4>
      <div className="ctrl">
        <span><M s={String(a)} /></span>
        <input type="range" min={2} max={20} value={a} onChange={(e) => setA(+e.target.value)} aria-label="العدد الأول" />
      </div>
      <div className="ctrl">
        <span><M s={String(b)} /></span>
        <input type="range" min={2} max={20} value={b} onChange={(e) => setB(+e.target.value)} aria-label="العدد الثاني" />
      </div>
      <div dir="ltr">{ma.map((n) => cell(n, mb))}</div>
      <div dir="ltr">{mb.map((n) => cell(n, ma))}</div>
      <div className="out">
        <T s={`أصغر مضاعف مشترك للعددين $${a}$ و $${b}$ هو $${l}$ (باللون الداكن). المضاعفات المشتركة الأخرى هي مضاعفات لـ $${l}$.`} />
      </div>
    </div>
  );
}

/* ===== 4) مختبر الكسور ===== */
function FractionLab() {
  const [n, setN] = useState(11);
  const [d, setD] = useState(4);
  const units = Math.max(1, Math.ceil(n / d));
  const whole = Math.floor(n / d), rem = n % d;
  const w = 300 / d;
  const mixed = rem ? String.raw`${whole}\dfrac{${rem}}{${d}}` : String(whole);
  return (
    <div className="lab">
      <h4><Sparkles size={18} /> مختبر الكسور والأعداد الكسرية</h4>
      <div className="ctrl"><span>البسط <M s={String(n)} /></span><input type="range" min={1} max={30} value={n} onChange={(e) => setN(+e.target.value)} aria-label="البسط" /></div>
      <div className="ctrl"><span>المقام <M s={String(d)} /></span><input type="range" min={2} max={12} value={d} onChange={(e) => setD(+e.target.value)} aria-label="المقام" /></div>
      <svg viewBox={`0 0 316 ${units * 40 + 8}`} style={{ direction: "ltr", width: "100%", maxWidth: 360 }} role="img" aria-label="أشرطة الكسر">
        {Array.from({ length: units }, (_, u) =>
          Array.from({ length: d }, (_, k) => {
            const i = u * d + k;
            return <rect key={i} x={8 + k * w} y={6 + u * 40} width={w} height={32} rx={4} fill={i < n ? "var(--shade)" : "#fff"} stroke="var(--accent-deep)" strokeWidth={2} />;
          }),
        )}
      </svg>
      <div className="out">
        <T s={`الكسر $\\dfrac{${n}}{${d}}$ ${n < d ? "كسر حقيقي (أصغر من الواحد)" : "كسر غير حقيقي (أكبر من الواحد أو يساويه)"}.`} />
        {n >= d && (<><br /><T s={`$${n} \\div ${d} = ${whole}$ والباقي $${rem}$ ⟵ $\\dfrac{${n}}{${d}} = ${mixed}$`} /></>)}
        <br />
        <T s={`كسور مكافئة: $\\dfrac{${n}}{${d}} = \\dfrac{${n * 2}}{${d * 2}} = \\dfrac{${n * 3}}{${d * 3}}$`} />
        {n >= d && rem > 0 && (<><br /><T s={`العكس: $${mixed} = \\dfrac{${whole} \\times ${d} + ${rem}}{${d}} = \\dfrac{${n}}{${d}}$`} /></>)}
      </div>
    </div>
  );
}

/* ===== 5) مختبر الأعداد العشرية ===== */
function DecimalLab() {
  const [v, setV] = useState(375);
  const s = (v / 1000).toFixed(3);
  const [t, h, th] = [Math.floor(v / 100), Math.floor((v % 100) / 10), v % 10];
  return (
    <div className="lab">
      <h4><Sparkles size={18} /> مختبر الأعشار والمئات والآلاف</h4>
      <div className="ctrl">
        <input type="range" min={0} max={1000} value={v} onChange={(e) => setV(+e.target.value)} aria-label="العدد العشري" style={{ width: "min(280px,100%)" }} />
        <M s={s} />
      </div>
      <HundredGrid readonlyCount={Math.floor(v / 10)} />
      <table style={{ maxWidth: 420 }}>
        <tbody>
          <tr><th>الأعشار</th><th>أجزاء من مئة</th><th>أجزاء من ألف</th></tr>
          <tr><td><M s={String(t)} /></td><td><M s={String(h)} /></td><td><M s={String(th)} /></td></tr>
        </tbody>
      </table>
      <div className="out">
        <T s={`$${s} = \\dfrac{${v}}{1000}$ ، ويُقرأ: ${t} من عشرة و ${h} من مئة و ${th} من ألف.`} />
        <br />
        <T s={`قيمة الرقم الأخير: $${(th / 1000).toFixed(3)}$ ، ومربّعات الشبكة المظلّلة تمثّل $${(Math.floor(v / 10) / 100).toFixed(2)}$ (المئات فقط).`} />
      </div>
    </div>
  );
}

/* ===== 6) مختبر المستطيل والمربع ===== */
function RectLab({ square0 }: { square0?: boolean }) {
  const [sq, setSq] = useState(!!square0);
  const [w, setW] = useState(sq ? 6 : 8);
  const [h, setH] = useState(5);
  const H = sq ? w : h;
  const diag = Math.hypot(w, H);
  const s = 18, x0 = 30, y0 = 18;
  const pts = [[x0, y0], [x0 + w * s, y0], [x0 + w * s, y0 + H * s], [x0, y0 + H * s]];
  const checks: [string, boolean][] = [
    ["كل ضلعين متقابلين متساويان ومتوازيان", true],
    ["زواياه الأربع قائمة", true],
    ["القطران متساويان وينصّف كلٌّ منهما الآخر", true],
    ["الأضلاع الأربعة متساوية", w === H],
    ["القطران متعامدان", w === H],
  ];
  return (
    <div className="lab">
      <h4><Sparkles size={18} /> مختبر المستطيل والمربع</h4>
      <div className="ctrl">
        <span className="seg">
          <button className={!sq ? "active" : ""} onClick={() => setSq(false)}>مستطيل</button>
          <button className={sq ? "active" : ""} onClick={() => { setSq(true); }}>مربع</button>
        </span>
      </div>
      <div className="ctrl"><span>الطول <M s={String(w)} /></span><input type="range" min={3} max={12} value={w} onChange={(e) => setW(+e.target.value)} aria-label="الطول" /></div>
      {!sq && <div className="ctrl"><span>العرض <M s={String(h)} /></span><input type="range" min={3} max={9} value={h} onChange={(e) => setH(+e.target.value)} aria-label="العرض" /></div>}
      <svg viewBox={`0 0 ${w * s + 60} ${H * s + 40}`} style={{ direction: "ltr", width: "100%", maxWidth: 320 }} role="img" aria-label="مستطيل أو مربع مع قطريه">
        <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={2.6} />
        <line x1={pts[0][0]} y1={pts[0][1]} x2={pts[2][0]} y2={pts[2][1]} stroke="var(--accent2)" strokeWidth={2} />
        <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[3][0]} y2={pts[3][1]} stroke="var(--accent2)" strokeWidth={2} />
        <circle cx={x0 + (w * s) / 2} cy={y0 + (H * s) / 2} r={4} fill="var(--accent-deep)" />
      </svg>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {checks.map(([t, ok]) => (
          <li key={t} style={{ opacity: ok ? 1 : 0.45 }}>{ok ? "✅" : "⬜"} {t}</li>
        ))}
      </ul>
      <div className="out">
        <T s={`الأضلاع: $${w}\\cm$ و $${H}\\cm$ ، طول القطر $\\approx ${diag.toFixed(1)}\\cm$ ، ونصف القطر $\\approx ${(diag / 2).toFixed(1)}\\cm$ (هو بُعد نقطة التقاطع عن كل رأس).`} />
      </div>
    </div>
  );
}

/* ===== المحتوى ===== */
interface Tab { title: string; points: string[]; widget: ReactNode }
export const TABS: Record<string, Tab> = {
  compare: {
    title: "قارن الأعداد",
    points: [
      "**الخطوة 1:** قارن عدد المنازل؛ العدد الذي له منازل أكثر هو الأكبر (بشرط ألا يبدأ بأصفار).",
      "**الخطوة 2:** إذا تساوت المنازل فقارن من **اليسار إلى اليمين** خانةً خانة حتى أول اختلاف.",
      "**في العشري:** نقارن الجزء الصحيح أولاً ثم الأعشار فالمئات فالآلاف، ويمكن إضافة أصفار على يمين الكسر العشري دون تغيير قيمته: $0.5 = 0.50 = 0.500$.",
      "**فخّ شائع:** $0.7 > 0.07$ و $0.3 > 0.25$ رغم أنّ $25$ أكبر من $3$! عدد الأرقام لا يعني كِبَر العدد العشري.",
    ],
    widget: <CompareLab />,
  },
  mult: {
    title: "اضرب بذكاء",
    points: [
      "**الضرب العمودي:** نضرب العدد بآحاد العامل الثاني، ثم بعشراته (مع **إزاحة خانة** إلى اليسار)، ثم نجمع النواتج الجزئية.",
      "**خاصية التوزيع:** $a \\times (b + c) = a \\times b + a \\times c$ ، وكذلك على الطرح: $99 \\times 15 = (100 - 1) \\times 15$.",
      "**التبديل والتجميع:** يمكن تغيير ترتيب العوامل وتجميعها: $5 \\times 17 \\times 20 = 17 \\times (5 \\times 20) = 1\\,700$.",
      "**الضرب في $10$ و $100$ و $1000$:** نضيف إلى يمين العدد صفراً أو صفرين أو ثلاثة أصفار. وكل عدد مضروب في $0$ يعطي $0$.",
      "**قدّر قبل أن تحسب:** $327 \\times 18 \\approx 300 \\times 20 = 6\\,000$ ، فإن خرجت نتيجتك بعيدة عن ذلك فراجع خطوات الحمل.",
    ],
    widget: <MultLab />,
  },
  lcm: {
    title: "المضاعف المشترك الأصغر",
    points: [
      "**مضاعفات العدد** هي نواتج ضربه بـ $1, 2, 3, \\ldots$ ؛ وهي لا تنتهي أبداً.",
      "**المضاعف المشترك الأصغر (م.م.أ)** هو أصغر عدد (غير الصفر) يظهر في قائمتَي مضاعفات العددين معاً.",
      "**اختصار:** إن كان أحد العددين مضاعفاً للآخر فالـ م.م.أ هو العدد الأكبر: م.م.أ للعددين $5$ و $15$ هو $15$.",
      "**تطبيق حياتي:** إشارتا ضوء تومضان كل $6$ و $8$ ثوانٍ؛ سيومضان معاً بعد $24$ ثانية.",
    ],
    widget: <LcmLab />,
  },
  fraction: {
    title: "الكسور والأعداد الكسرية",
    points: [
      "**الكسر الحقيقي:** بسطه أصغر من مقامه. **غير الحقيقي:** بسطه أكبر من مقامه أو يساويه.",
      "**من كسر غير حقيقي إلى عدد كسري:** اقسم البسط على المقام؛ الناتج هو العدد الصحيح والباقي هو البسط الجديد والمقام لا يتغير.",
      "**من عدد كسري إلى كسر:** (العدد الصحيح × المقام + البسط) فوق المقام.",
      "**الكسور المتكافئة:** اضرب البسط والمقام بالعدد نفسه (أو اقسمهما عليه) فلا تتغير قيمة الكسر.",
      "**المقارنة:** وحّد المقامات ثم قارن البسوط. وإن اتفقت البسوط فالأكبر هو الكسر **الأصغر مقاماً**: $\\dfrac{3}{4} > \\dfrac{3}{7}$.",
    ],
    widget: <FractionLab />,
  },
  decimal: {
    title: "الأعداد العشرية",
    points: [
      "الفاصلة العشرية تفصل الجزء الصحيح عن الجزء الكسري. المنزلة الأولى بعدها **الأعشار** ثم **الأجزاء من مئة** ثم **الأجزاء من ألف**.",
      "**من العشري إلى الكسر:** عدد المنازل العشرية يحدّد المقام: منزلة واحدة $\\Rightarrow 10$ ، منزلتان $\\Rightarrow 100$ ، ثلاث $\\Rightarrow 1000$.",
      "**قيمة الرقم:** في $14.263$ الرقم $6$ قيمته $0.06$ والرقم $3$ قيمته $0.003$.",
      "**شبكة المئة:** كل مربع صغير يمثّل $0.01$ ، وكل صف كامل يمثّل $0.1$.",
    ],
    widget: <DecimalLab />,
  },
  rect: {
    title: "المستطيل والمربع",
    points: [
      "**المستطيل:** رباعي زواياه الأربع قائمة، وكل ضلعين متقابلين متوازيان ومتساويان في الطول.",
      "**قطرا المستطيل** متساويان في الطول ويتقاطعان في منتصف كلٍّ منهما، فنصف القطر يساوي بُعد نقطة التقاطع عن أي رأس.",
      "**المربع:** مستطيل أضلاعه الأربعة متساوية؛ فيرث كل خواص المستطيل، ويزيد عليها أنّ **قطريه متعامدان**.",
      "**تذكّر عند التعليل:** اذكر الخاصية بالاسم (مثلاً: «لأن قطري المستطيل متساويان») قبل أن تكتب القيمة.",
    ],
    widget: <RectLab />,
  },
  square: {
    title: "المربع وخواصه",
    points: [
      "في المربع: الأضلاع الأربعة متساوية والزوايا الأربع قائمة.",
      "قطرا المربع متساويان، متعامدان، وينصّف كلٌّ منهما الآخر؛ فمثلثات التقاطع الأربعة كلها قائمة ومتساوية الساقين.",
      "كل مربع هو مستطيل، لكن ليس كل مستطيل مربعاً.",
    ],
    widget: <RectLab square0 />,
  },
};

const PLAN: string[][] = [
  ["compare", "mult", "rect", "lcm", "fraction", "decimal"],
  ["compare", "rect", "fraction", "decimal"],
  ["decimal", "fraction", "compare"],
  ["mult", "compare"],
  ["mult", "lcm"],
  ["fraction", "compare", "decimal"],
  ["decimal", "compare", "mult"],
  ["rect"],
  ["square", "rect"],
];

function bold(s: string) {
  return s.split("**").map((p, i) => (i % 2 ? <b key={i}>{p}</b> : <T key={i} s={p} />));
}

function Challenge({ c }: { c: NonNullable<ModelDef["groups"][number]["challenge"]> }) {
  const [v, setV] = useState("");
  const [res, setRes] = useState<null | boolean>(null);
  return (
    <div className="challenge">
      <div className="q">🎯 تحدٍّ إثرائي: <T s={c.q} /></div>
      <div className="row wrap" style={{ marginTop: 8 }}>
        <input value={v} onChange={(e) => { setV(e.target.value); setRes(null); }} placeholder="جوابك" aria-label="جواب التحدي" />
        <button className="cbtn active" onClick={() => setRes(c.a.map(normText).includes(normText(v)))}>تحقّق</button>
      </div>
      {res !== null && (
        <div className={"cres " + (res ? "ok" : "no")}>
          {res ? "أحسنت! إجابة صحيحة 🎉" : "حاول مرة أخرى."} <span style={{ fontWeight: 500 }}><T s={c.tip} /></span>
        </div>
      )}
    </div>
  );
}

export default function Learn({ gi, model }: { gi: number; model: ModelDef }) {
  const keys = PLAN[gi] || PLAN[0];
  const [sel, setSel] = useState(0);
  const tab = TABS[keys[Math.min(sel, keys.length - 1)]];
  const ch = model.groups[gi].challenge;
  return (
    <section className="box learn screen" aria-label="ركن الإثراء التفاعلي" key={gi}>
      <div className="learn-head">
        <span className="ic"><Lightbulb /></span>
        <div>
          <h3>ركن الإثراء التفاعلي</h3>
          <small>شرح مبسّط وتجارب تفاعلية تساعدك على فهم أفكار هذا السؤال — بلا حلول جاهزة.</small>
        </div>
      </div>
      <div className="ltabs" role="tablist" aria-label="موضوعات الشرح">
        {keys.map((k, i) => (
          <button key={k} role="tab" aria-selected={sel === i} className={sel === i ? "active" : ""} onClick={() => setSel(i)}>
            {TABS[k].title}
          </button>
        ))}
      </div>
      <div className="lbody" key={tab.title}>
        <div className="text">
          <ul>{tab.points.map((p, i) => <li key={i}>{bold(p)}</li>)}</ul>
        </div>
        {tab.widget}
      </div>
      {ch && <Challenge c={ch} />}
    </section>
  );
}
