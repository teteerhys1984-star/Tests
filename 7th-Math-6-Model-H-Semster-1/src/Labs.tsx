import { useMemo, useState } from "react";
import { MathText, Text } from "./Tools";
import { Lightbulb, Sparkles, CheckCircle2, XCircle } from "lucide-react";

/* ---------- مكوّنات مساعدة ---------- */
type QZ = { q: string; o: string[]; a: number; why: string };
function Quiz({ items }: { items: QZ[] }) {
  const [pick, setPick] = useState<Record<number, number>>({});
  return (
    <div className="qz">
      <h4>
        <Sparkles size={18} /> تحدّي سريع
      </h4>
      {items.map((t, i) => (
        <div key={i} className="qzi">
          <p>
            {i + 1}. <Text s={t.q} />
          </p>
          <div className="qzo">
            {t.o.map((o, k) => (
              <button
                key={k}
                disabled={pick[i] !== undefined}
                className={pick[i] === undefined ? "" : k === t.a ? "ok" : pick[i] === k ? "no" : ""}
                onClick={() => setPick({ ...pick, [i]: k })}
              >
                <Text s={o} />
              </button>
            ))}
          </div>
          {pick[i] !== undefined && (
            <p className={"qzr " + (pick[i] === t.a ? "good" : "bad")}>
              {pick[i] === t.a ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <span>
                <Text s={t.why} />
              </span>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
function Ideas({ items }: { items: [string, string][] }) {
  return (
    <div className="ideas">
      {items.map(([h, p], i) => (
        <div key={i} className="idea">
          <b>
            <Lightbulb size={16} /> {h}
          </b>
          <p>
            <Text s={p} />
          </p>
        </div>
      ))}
    </div>
  );
}
function Slider({ label, v, set, min, max, step = 1 }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <label className="ctrl">
      <span>
        {label} = <bdi dir="ltr" className="num">{String(v).replace("-", "−")}</bdi>
      </span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} />
    </label>
  );
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n: number, d: number) => {
  const g = gcd(n, d) || 1;
  if (d < 0) (n = -n), (d = -d);
  return d / g === 1 ? `${n / g}` : `${n / g < 0 ? "-" : ""}@dfrac{${Math.abs(n / g)}}{${d / g}}`;
};

/* ---------- 1) الأعداد الصحيحة ---------- */
function Integers() {
  const [a, setA] = useState(-3),
    [b, setB] = useState(5),
    [op, setOp] = useState<"+" | "-">("-");
  const res = op === "+" ? a + b : a - b;
  const X = (n: number) => 290 + n * 24;
  const bb = b < 0 ? `(${b})` : `${b}`;
  const eq = `${a} ${op === "+" ? "+" : "−"} ${bb} = ${res}`;
  const move = op === "+" ? b : -b;
  const same = b < 0 ? (op === "+" ? `${a} − ${-b} = ${res}` : `${a} + ${-b} = ${res}`) : "";
  return (
    <>
      <Ideas
        items={[
          ["الأعداد الصحيحة على محور", "نقرأ العمليات من اليسار إلى اليمين: نبدأ من العدد الأول ثم نتحرّك. كل عدد أكبر ممّا على يساره."],
          ["طرح العدد السالب", "|a − (−b) = a + b|: الإشارتان المتتاليتان المختلفتان تتحولان إلى إشارة واحدة، فـ«طرح السالب» جمع."],
          ["القيمة المطلقة والبعد", "|−9| و|9| على بعد واحد من الصفر؛ لكن |−9 < 9|. الأعلى حرارةً هو الأقرب إلى الصفر بين السالبة."],
          ["الارتفاع والانخفاض", "تغيّر الحرارة = النهائية − البداية. من |−4°| إلى |3°| : |3 − (−4) = 7°|."],
        ]}
      />
      <div className="widget">
        <div className="wctrl">
          <Slider label="العدد الأول a" v={a} set={setA} min={-10} max={10} />
          <Slider label="العدد الثاني b" v={b} set={setB} min={-10} max={10} />
          <div className="seg">
            <button className={op === "+" ? "selected" : ""} onClick={() => setOp("+")}>
              جمع +
            </button>
            <button className={op === "-" ? "selected" : ""} onClick={() => setOp("-")}>
              طرح −
            </button>
          </div>
        </div>
        <svg viewBox="0 0 580 130" className="wsvg" direction="ltr">
          <line x1="20" y1="80" x2="560" y2="80" stroke="var(--ink)" strokeWidth="2" />
          {Array.from({ length: 23 }, (_, i) => i - 11).map((n) => (
            <g key={n}>
              <line x1={X(n)} y1="74" x2={X(n)} y2="86" stroke="var(--ink)" />
              <text x={X(n)} y="104" textAnchor="middle" fontSize="11" fill="var(--soft)">
                {n}
              </text>
            </g>
          ))}
          <path d={`M${X(a)},72 Q${(X(a) + X(res)) / 2},${20} ${X(res)},72`} fill="none" stroke="var(--blue)" strokeWidth="3" strokeDasharray={move === 0 ? "2 4" : undefined} />
          <circle cx={X(a)} cy="80" r="8" fill="var(--accent)" />
          <circle cx={X(res)} cy="80" r="9" fill="var(--blue)" />
          <text x={X(a)} y="58" textAnchor="middle" fontSize="13" fill="var(--ink)">
            a={a}
          </text>
          <text x={X(res)} y="124" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--blue-d)">
            {res}
          </text>
        </svg>
        <div className="steps">
          <div>
            <MathText s={eq} />
          </div>
          {same && (
            <div className="muted">
              تُكتب أيضاً: <MathText s={same} />
            </div>
          )}
          <div className="muted">
            نبدأ من <MathText s={String(a)} /> ثم نتحرّك {Math.abs(move)} {move >= 0 ? "نحو اليمين" : "نحو اليسار"}.
          </div>
        </div>
      </div>
      <Quiz
        items={[
          { q: "|−3 − (−5)| يساوي:", o: ["|2|", "|−8|", "|8|", "|−2|"], a: 0, why: "|−3 + 5 = 2| لأن طرح السالب جمع." },
          { q: "أيّهما أعلى حرارة: |−2°| أم |−9°|؟", o: ["|−2°|", "|−9°|"], a: 0, why: "|−9 < −2| لأن |−2| أقرب إلى الصفر." },
          { q: "ارتفعت الحرارة من |−6°| إلى |1°|؛ الارتفاع:", o: ["|5°|", "|7°|", "|−7°|"], a: 1, why: "|1 − (−6) = 7|." },
        ]}
      />
    </>
  );
}

/* ---------- 2) المستوي ---------- */
function Plane() {
  const [p, setP] = useState<[number, number]>([3, -2]);
  const S = 28,
    C = 210;
  const quad = p[0] === 0 || p[1] === 0 ? (p[0] === 0 && p[1] === 0 ? "المبدأ O" : p[1] === 0 ? "على محور الفواصل" : "على محور التراتيب") : p[0] > 0 ? (p[1] > 0 ? "الربع الأول (+،+)" : "الربع الرابع (+،−)") : p[1] > 0 ? "الربع الثاني (−،+)" : "الربع الثالث (−،−)";
  const pts: [string, [number, number]][] = [
    ["نظيرها بالنسبة لمحور الفواصل", [p[0], -p[1]]],
    ["نظيرها بالنسبة لمحور التراتيب", [-p[0], p[1]]],
    ["نظيرها بالنسبة للمبدأ O", [-p[0], -p[1]]],
  ];
  const [show, setShow] = useState(-1);
  return (
    <>
      <Ideas
        items={[
          ["معلّم متعامد", "محوران متعامدان: الأفقي (الفواصل |x|) والشاقولي (التراتيب |y|)، يتقاطعان في المبدأ |O(0,0)|. نكتب الفاصلة أولاً ثم الترتيب."],
          ["الأرباع الأربعة", "نعدّها بعكس عقارب الساعة: الأول (+،+)، الثاني (−،+)، الثالث (−،−)، الرابع (+،−)."],
          ["نقاط على المحاور", "إذا كان |y = 0| فالنقطة على محور الفواصل، وإذا كان |x = 0| فعلى محور التراتيب؛ ولا تنتمي أي منها إلى ربع."],
          ["التناظر في المستوي", "نظير |(x, y)| بالنسبة لمحور الفواصل هو |(x, −y)|، وللتراتيب |(−x, y)|، وللمبدأ |(−x, −y)|."],
        ]}
      />
      <div className="widget">
        <p className="muted">اضغط على أي نقطة في الشبكة لتعرف ربعها وإحداثياتها ونظائرها.</p>
        <svg viewBox="0 0 420 420" className="wsvg plane" direction="ltr">
          <rect width="420" height="420" fill="var(--bg)" rx="14" />
          {Array.from({ length: 15 }, (_, i) => i - 7).map((n) => (
            <g key={n}>
              <line x1={C + n * S} y1="0" x2={C + n * S} y2="420" stroke="var(--line)" />
              <line x1="0" y1={C + n * S} x2="420" y2={C + n * S} stroke="var(--line)" />
            </g>
          ))}
          {["I", "II", "III", "IV"].map((t, i) => (
            <text key={t} x={[330, 90, 90, 330][i]} y={[80, 80, 350, 350][i]} textAnchor="middle" fontSize="34" fill="var(--tint2)" fontWeight="800">
              {t}
            </text>
          ))}
          <line x1="0" y1={C} x2="420" y2={C} stroke="var(--ink)" strokeWidth="2" />
          <line x1={C} y1="0" x2={C} y2="420" stroke="var(--ink)" strokeWidth="2" />
          <text x="408" y={C - 8} fontSize="14" fill="var(--ink)">
            x
          </text>
          <text x={C + 8} y="14" fontSize="14" fill="var(--ink)">
            y
          </text>
          {Array.from({ length: 15 }, (_, i) => i - 7).map((x) =>
            Array.from({ length: 15 }, (_, j) => j - 7).map((y) => (
              <rect key={x + "," + y} x={C + x * S - 14} y={C - y * S - 14} width="28" height="28" fill="transparent" style={{ cursor: "pointer" }} onClick={() => (setP([x, y]), setShow(-1))} />
            )),
          )}
          {show >= 0 && <circle cx={C + pts[show][1][0] * S} cy={C - pts[show][1][1] * S} r="8" fill="var(--accent)" />}
          <circle cx={C + p[0] * S} cy={C - p[1] * S} r="9" fill="var(--blue)" stroke="#fff" strokeWidth="3" />
        </svg>
        <div className="steps">
          <div>
            <MathText s={`P(${p[0]}, ${p[1]})`} /> — {quad}
          </div>
          <div className="row">
            {pts.map(([t, q], i) => (
              <button key={i} className={show === i ? "selected" : ""} onClick={() => setShow(i)}>
                {t}: <MathText s={`(${q[0]}, ${q[1]})`} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <Quiz
        items={[
          { q: "النقطة |(−4, 3)| تقع في الربع:", o: ["الأول", "الثاني", "الثالث", "الرابع"], a: 1, why: "الفاصلة سالبة والترتيب موجب ⇒ الربع الثاني." },
          { q: "نظير |(5, −2)| بالنسبة لمحور الفواصل هو:", o: ["|(−5, −2)|", "|(5, 2)|", "|(−5, 2)|"], a: 1, why: "نغيّر إشارة الترتيب فقط: |(5, 2)|." },
          { q: "النقطة |(0, 6)| تقع:", o: ["على محور الفواصل", "على محور التراتيب", "في الربع الأول"], a: 1, why: "الفاصلة |0| ⇒ على محور التراتيب." },
        ]}
      />
    </>
  );
}

/* ---------- 3) التناظر ---------- */
type Shape = { name: string; poly: [number, number][]; axes: [[number, number], [number, number]][]; center: boolean; circle?: boolean };
const SHAPES: Shape[] = [
  { name: "مثلث متساوي الأضلاع", poly: [[210, 50], [120, 206], [300, 206]], axes: [[[210, 30], [210, 230]], [[100, 225], [255, 128]], [[320, 225], [165, 128]]], center: false },
  { name: "مثلث متساوي الساقين", poly: [[210, 50], [140, 210], [280, 210]], axes: [[[210, 30], [210, 230]]], center: false },
  { name: "مربع", poly: [[140, 70], [280, 70], [280, 210], [140, 210]], axes: [[[210, 50], [210, 230]], [[120, 140], [300, 140]], [[120, 50], [300, 230]], [[300, 50], [120, 230]]], center: true },
  { name: "مستطيل", poly: [[110, 90], [310, 90], [310, 190], [110, 190]], axes: [[[210, 70], [210, 210]], [[90, 140], [330, 140]]], center: true },
  { name: "معيّن", poly: [[210, 50], [300, 140], [210, 230], [120, 140]], axes: [[[210, 30], [210, 250]], [[100, 140], [320, 140]]], center: true },
  { name: "متوازي أضلاع", poly: [[150, 200], [300, 200], [270, 80], [120, 80]], axes: [], center: true },
  { name: "الدائرة", poly: [], circle: true, axes: [[[210, 30], [210, 250]], [[100, 140], [320, 140]], [[132, 62], [288, 218]], [[132, 218], [288, 62]], [[160, 40], [260, 240]]], center: true },
];
function Symmetry() {
  const [k, setK] = useState(0),
    [n, setN] = useState(1);
  const s = SHAPES[k];
  return (
    <>
      <Ideas
        items={[
          ["محور التناظر", "مستقيم إذا طوينا الشكل عليه انطبق نصفاه تماماً. النقاط المتناظرة تبعد البعد نفسه عن المحور وعلى عمود عليه."],
          ["مركز التناظر", "نقطة |O| إذا دُوّر الشكل حولها نصف دورة انطبق على نفسه؛ كل نقطة نظيرتها بالنسبة لـ |O| هي منتصف قطعة تصلهما."],
          ["حفظ الأطوال", "التناظر (المحوري والمركزي) يحفظ الأطوال والزوايا وتوازي المستقيمات؛ ولذلك تُستخدم النظيرة لإثبات تساوي الأضلاع."],
          ["قطران ومحاور", "المستطيل: محوراه يمرّان بمنتصفي الأضلاع. المعيّن: محوراه قطراه. المربع يجمع الاثنين فله أربعة."],
        ]}
      />
      <div className="widget">
        <div className="row chips">
          {SHAPES.map((t, i) => (
            <button key={i} className={k === i ? "selected" : ""} onClick={() => (setK(i), setN(1))}>
              {t.name}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 420 280" className="wsvg" direction="ltr">
          <rect width="420" height="280" rx="14" fill="var(--bg)" />
          {s.circle ? <circle cx="210" cy="140" r="90" fill="var(--tint2)" stroke="var(--blue)" strokeWidth="3" /> : <polygon points={s.poly.join(" ")} fill="var(--tint2)" stroke="var(--blue)" strokeWidth="3" strokeLinejoin="round" />}
          {s.axes.slice(0, n).map(([a, b], i) => (
            <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--blue-d)" strokeWidth="2.4" strokeDasharray="8 6" />
          ))}
          {s.center && <circle cx="210" cy="140" r="5" fill="var(--accent)" stroke="var(--ink)" />}
        </svg>
        <div className="steps">
          <div className="row">
            <button onClick={() => setN(Math.min(s.axes.length, n + 1))} disabled={n >= s.axes.length}>
              أظهر محوراً آخر
            </button>
            <button onClick={() => setN(s.axes.length)}>أظهر الكل</button>
            <button onClick={() => setN(0)}>أخفِ</button>
          </div>
          <div>
            عدد محاور التناظر: <b>{s.circle ? "لا نهائي" : s.axes.length}</b> {s.circle ? "(نعرض بعضها)" : `— المعروض ${Math.min(n, s.axes.length)}`}
          </div>
          <div>مركز تناظر: <b>{s.center ? "نعم (النقطة الذهبية)" : "لا"}</b></div>
        </div>
      </div>
      <Quiz
        items={[
          { q: "عدد محاور المستطيل (غير المربع):", o: ["|1|", "|2|", "|4|"], a: 1, why: "محوراه المستقيمان المارّان بمنتصفي كل ضلعين متقابلين." },
          { q: "شكل له مركز تناظر وليس له أيّ محور:", o: ["المعيّن", "متوازي أضلاع عام", "المربع"], a: 1, why: "متوازي الأضلاع العام: مركز تقاطع القطرين فقط." },
          { q: "في المربع المحاور هي:", o: ["قطراه فقط", "منصّفا الأضلاع فقط", "قطراه ومنصّفا الأضلاع"], a: 2, why: "|2 + 2 = 4| محاور." },
        ]}
      />
    </>
  );
}

/* ---------- 4) الجبر ---------- */
function Algebra() {
  const [a, setA] = useState(3),
    [x, setX] = useState(4),
    [b, setB] = useState(-5),
    [st, setSt] = useState(0);
  const [p, setP] = useState(3),
    [q, setQ] = useState(-2),
    [r, setR] = useState(-5),
    [s, setS] = useState(6);
  const c = a * x + b;
  const sg = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
  const rows = [
    `${a}x ${sg(b)} = ${c}`,
    `${a}x = ${c} ${b < 0 ? "+" : "-"} ${Math.abs(b)} = ${c - b}`,
    `x = ${c - b} ÷ ${a} = ${x}`,
  ];
  const cx = p + r,
    cc = q + s;
  const tilt = 0;
  return (
    <>
      <Ideas
        items={[
          ["الميزان", "المعادلة كميزان متوازن: ما نفعله بأحد الطرفين (جمع، طرح، ضرب، قسمة) نفعله بالطرف الآخر فيبقى التوازن."],
          ["الحدود المتشابهة", "نجمع معاملات |x| مع بعضها والثوابت مع بعضها: |3x + 2x = 5x| ولكن |3x + 2| لا تُختصر."],
          ["الإشارة أمام القوس", "|−(x + 4)| تعني ضرب القوس في |−1| فتتغير إشارة كل حدّ داخله: |−x − 4|."],
          ["العبارات الثابتة", "قد يختفي |x| بعد التبسيط، مثل |5 − 2(−3x + 4) − 6x = −3|، فالناتج عدد لا يعتمد على |x|."],
        ]}
      />
      <div className="widget">
        <h4>ميزان المعادلات: <Text s="|ax + b = c|" /></h4>
        <div className="wctrl">
          <Slider label="a" v={a} set={(v) => (setA(v), setSt(0))} min={2} max={6} />
          <Slider label="b" v={b} set={(v) => (setB(v), setSt(0))} min={-9} max={9} />
          <Slider label="الحل x" v={x} set={(v) => (setX(v), setSt(0))} min={-6} max={8} />
        </div>
        <svg viewBox="0 0 420 170" className="wsvg" direction="ltr">
          <g transform={`rotate(${tilt} 210 70)`}>
            <line x1="90" y1="70" x2="330" y2="70" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
            <rect x="70" y="40" width="110" height="30" rx="8" fill="var(--tint2)" stroke="var(--blue)" strokeWidth="2" />
            <rect x="240" y="40" width="110" height="30" rx="8" fill="var(--tint2)" stroke="var(--blue)" strokeWidth="2" />
            <text x="125" y="61" textAnchor="middle" fontSize="15" fill="var(--ink)">{`${a}x ${sg(b)}`}</text>
            <text x="295" y="61" textAnchor="middle" fontSize="15" fill="var(--ink)">{st === 0 ? c : st === 1 ? c - b : x}</text>
          </g>
          <polygon points="210,70 190,150 230,150" fill="var(--blue)" />
          <text x="210" y="22" textAnchor="middle" fontSize="20" fill="var(--blue-d)" fontWeight="800">=</text>
        </svg>
        <div className="steps">
          {rows.slice(0, st + 1).map((t, i) => (
            <div key={i}>
              <MathText s={t.replace("÷", "\\div ")} />
            </div>
          ))}
          <div className="row">
            <button onClick={() => setSt(Math.min(2, st + 1))} disabled={st >= 2}>
              {st === 0 ? `اطرح (${b}) من الطرفين` : `اقسم على ${a}`}
            </button>
            <button onClick={() => setSt(0)}>إعادة</button>
          </div>
        </div>
      </div>
      <div className="widget">
        <h4>تبسيط العبارات: جمع الحدود المتشابهة</h4>
        <div className="wctrl">
          <Slider label="معامل x الأول" v={p} set={setP} min={-6} max={6} />
          <Slider label="ثابت أول" v={q} set={setQ} min={-9} max={9} />
          <Slider label="معامل x الثاني" v={r} set={setR} min={-6} max={6} />
          <Slider label="ثابت ثانٍ" v={s} set={setS} min={-9} max={9} />
        </div>
        <div className="steps">
          <div>
            <MathText s={`${p}x ${sg(q)} ${r < 0 ? "-" : "+"} ${Math.abs(r)}x ${sg(s)}`} />
          </div>
          <div>
            <MathText s={`(${p}${r < 0 ? "-" : "+"}${Math.abs(r)})x + (${q}${s < 0 ? "-" : "+"}${Math.abs(s)}) = ${cx}x ${sg(cc)}`} />
          </div>
        </div>
      </div>
      <Quiz
        items={[
          { q: "حلّ |3x − 5 = 7| هو:", o: ["|x = 4|", "|x = 2|", "|x = 12|"], a: 0, why: "|3x = 12| ⇒ |x = 4|." },
          { q: "|2 − (x − 3)| يساوي:", o: ["|−x − 1|", "|5 − x|", "|−x + 1|"], a: 1, why: "|2 − x + 3 = 5 − x|." },
          { q: "ناتج |4x − 7 − 4x + 2|:", o: ["|8x − 5|", "|−5|", "|−9|"], a: 1, why: "حدّا |x| يتلاشيان ⇒ |−7 + 2 = −5|." },
        ]}
      />
    </>
  );
}

/* ---------- 5) الكسور والترميز العلمي ---------- */
function Fractions() {
  const [n1, setN1] = useState(2),
    [d1, setD1] = useState(3),
    [n2, setN2] = useState(-5),
    [d2, setD2] = useState(6),
    [op, setOp] = useState("+");
  const [m, setM] = useState(4.8),
    [e, setE] = useState(7);
  const L = (d1 * d2) / gcd(d1, d2);
  const a = n1 * (L / d1),
    b = n2 * (L / d2);
  let ans = "";
  let steps: string[] = [];
  if (op === "+" || op === "-") {
    const v = op === "+" ? a + b : a - b;
    ans = fr(v, L);
    steps = [
      `${fr(n1, d1)} ${op === "+" ? "+" : "-"} (${fr(n2, d2)})`,
      `@dfrac{${a}}{${L}} ${op === "+" ? "+" : "-"} (@dfrac{${b}}{${L}})`,
      `@dfrac{${a} ${op === "+" ? "+" : "-"} (${b})}{${L}} = ${ans}`,
    ];
  } else if (op === "×") {
    ans = fr(n1 * n2, d1 * d2);
    steps = [`${fr(n1, d1)} × (${fr(n2, d2)})`, `@dfrac{${n1} × (${n2})}{${d1} × ${d2}} = ${ans}`];
  } else {
    ans = n2 ? fr(n1 * d2, d1 * n2) : "غير معرّف";
    steps = [`${fr(n1, d1)} ÷ (${fr(n2, d2)})`, `${fr(n1, d1)} × @dfrac{${d2}}{${n2}}`, `= ${ans}`];
  }
  const num = Math.round(m * 10) * 10 ** (e - 1);
  const digits = String(num).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (
    <>
      <Ideas
        items={[
          ["توحيد المقامات", "لجمع أو طرح كسرين نحوّلهما إلى مقام مشترك (المضاعف المشترك الأصغر) ثم نجمع البسطين."],
          ["القسمة = ضرب بالمقلوب", "|a/b ÷ c/d = a/b × d/c|. والعدد الكسري نحوّله إلى كسر غير حقيقي قبل الضرب."],
          ["إشارة الكسر", "|−3/5 = 3/(−5) = −(3/5)|. ضرب عددين بإشارتين مختلفتين ⇒ سالب، ومتشابهتين ⇒ موجب."],
          ["الترميز العلمي", "نكتب العدد على الصورة |m × 10^n| حيث |1 ≤ m < 10| و|n| عدد صحيح موجب هو عدد المنازل التي تحرّكتها الفاصلة."],
        ]}
      />
      <div className="widget">
        <h4>آلة العمليات على الكسور</h4>
        <div className="wctrl">
          <Slider label="بسط 1" v={n1} set={setN1} min={-9} max={9} />
          <Slider label="مقام 1" v={d1} set={setD1} min={2} max={9} />
          <Slider label="بسط 2" v={n2} set={setN2} min={-9} max={9} />
          <Slider label="مقام 2" v={d2} set={setD2} min={2} max={9} />
          <div className="seg">
            {["+", "-", "×", "÷"].map((o) => (
              <button key={o} className={op === o ? "selected" : ""} onClick={() => setOp(o)}>
                {o === "-" ? "−" : o}
              </button>
            ))}
          </div>
        </div>
        <div className="steps">
          {steps.map((t, i) => (
            <div key={i}>
              <MathText s={t.replaceAll("×", "\\times ").replaceAll("÷", "\\div ")} />
            </div>
          ))}
          <div className="good">
            الناتج: <MathText s={ans} />
          </div>
        </div>
      </div>
      <div className="widget">
        <h4>مختبر الترميز العلمي</h4>
        <div className="wctrl">
          <Slider label="المعامل m" v={m} set={setM} min={1} max={9.9} step={0.1} />
          <Slider label="الأس n" v={e} set={setE} min={1} max={9} />
        </div>
        <div className="steps">
          <div>
            <MathText s={`${m.toFixed(1)} × 10^${e}`} /> = <MathText s={digits} />
          </div>
          <div className="muted">حرّكنا الفاصلة {e} منازل إلى اليمين ليتحوّل المعامل إلى العدد الكامل.</div>
        </div>
      </div>
      <Quiz
        items={[
          { q: "ناتج |2/3 − 5/6|:", o: ["|−1/6|", "|1/6|", "|−3/3|"], a: 0, why: "|4/6 − 5/6 = −1/6|." },
          { q: "|−4/9 ÷ 8/15| يساوي:", o: ["|−5/6|", "|5/6|", "|−32/135|"], a: 0, why: "|−4/9 × 15/8 = −60/72 = −5/6|." },
          { q: "الترميز العلمي لـ |250 000|:", o: ["|25 × 10^4|", "|2.5 × 10^5|", "|2.5 × 10^4|"], a: 1, why: "نحرّك الفاصلة 5 منازل: |2.5 × 10^5|." },
        ]}
      />
    </>
  );
}

/* ---------- 6) متوازي الأضلاع ---------- */
function Para() {
  const [a, setA] = useState(10),
    [b, setB] = useState(6),
    [t, setT] = useState(60);
  const rad = (t * Math.PI) / 180,
    h = b * Math.sin(rad),
    dx = b * Math.cos(rad);
  const area = a * h;
  const S = 22,
    ox = 70,
    oy = 230;
  const A = [ox, oy],
    B = [ox + a * S, oy],
    D = [ox + dx * S, oy - h * S],
    C = [ox + (a + dx) * S, oy - h * S];
  const Hx = D[0];
  const type = a === b && t === 90 ? "مربع" : t === 90 ? "مستطيل" : a === b ? "معيّن" : "متوازي أضلاع";
  const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
  return (
    <>
      <Ideas
        items={[
          ["خصائصه", "كل ضلعين متقابلين متوازيان ومتساويان، وكل زاويتين متقابلتين متساويتان، والمتجاورتان متكاملتان، وقطراه ينصّف كل منهما الآخر."],
          ["كيف نثبت أنه متوازي أضلاع؟", "(1) ضلعان متقابلان متوازيان ومتساويان، (2) كل ضلعين متقابلين متساويان، (3) قطراه ينصّفان بعضهما، (4) زوايا متحالفة متكاملة."],
          ["المساحة والارتفاع", "المساحة = القاعدة × الارتفاع المناظر. بما أن لكل ضلع ارتفاعاً: |a × h_a = b × h_b|، ومنه نحسب طولاً مجهولاً."],
          ["حالات خاصة", "زاوية قائمة ⇒ مستطيل. ضلعان متجاوران متساويان ⇒ معيّن. الاثنان معاً ⇒ مربع."],
        ]}
      />
      <div className="widget">
        <div className="wctrl">
          <Slider label="القاعدة AB" v={a} set={setA} min={4} max={13} />
          <Slider label="الضلع AD" v={b} set={setB} min={3} max={9} />
          <Slider label="الزاوية A (°)" v={t} set={setT} min={30} max={150} step={5} />
        </div>
        <svg viewBox="0 0 440 260" className="wsvg" direction="ltr">
          <rect width="440" height="260" rx="14" fill="var(--bg)" />
          <polygon points={`${A} ${B} ${C} ${D}`} fill="var(--tint2)" fillOpacity=".8" stroke="var(--blue)" strokeWidth="3" strokeLinejoin="round" />
          <line x1={Hx} y1={D[1]} x2={Hx} y2={oy} stroke="var(--accent)" strokeWidth="2.4" strokeDasharray="6 5" />
          {t !== 90 && <rect x={Hx} y={oy - 12} width="12" height="12" fill="none" stroke="var(--blue)" transform={dx < 0 ? `translate(-12 0)` : undefined} />}
          {[
            ["A", A, [-14, 14]],
            ["B", B, [14, 14]],
            ["C", C, [14, -10]],
            ["D", D, [-14, -10]],
          ].map(([n, p, o]) => (
            <text key={n as string} x={(p as number[])[0] + (o as number[])[0]} y={(p as number[])[1] + (o as number[])[1]} textAnchor="middle" className="figlab">
              {n as string}
            </text>
          ))}
          <text x={Hx + 8} y={(D[1] + oy) / 2} fontSize="13" fill="var(--blue-d)">
            h = {f1(h)}
          </text>
        </svg>
        <div className="steps">
          <div>
            النوع: <b>{type}</b>
          </div>
          <div>
            المساحة: <MathText s={`S = ${a} × ${f1(h)} = ${f1(area)}`} /> ، المحيط: <MathText s={`P = 2(${a} + ${b}) = ${2 * (a + b)}`} />
          </div>
          <div>
            الزوايا: <MathText s={`∠A = ∠C = ${t}°`} /> ، <MathText s={`∠B = ∠D = ${180 - t}°`} />
          </div>
          <div>
            الارتفاع الثاني (على <MathText s="AD" />): <MathText s={`${f1(area)} ÷ ${b} = ${f1(area / b)}`} />
          </div>
        </div>
      </div>
      <Quiz
        items={[
          { q: "متوازي أضلاع مساحته |40| وقاعدته |10|؛ ارتفاعه:", o: ["|4|", "|400|", "|30|"], a: 0, why: "|h = 40 ÷ 10 = 4|." },
          { q: "إذا كانت |∠A = 70°| فإن |∠B| تساوي:", o: ["|70°|", "|110°|", "|20°|"], a: 1, why: "متحالفتان: |180° − 70° = 110°|." },
          { q: "متوازي أضلاع قطراه متساويان هو:", o: ["معيّن", "مستطيل", "شبه منحرف"], a: 1, why: "تساوي القطرين يميّز المستطيل." },
        ]}
      />
    </>
  );
}

/* ---------- 7) الدائرة والقطران ---------- */
function Circle() {
  const [phi, setPhi] = useState(50);
  const C = [210, 140],
    R = 100;
  const pt = (d: number) => [C[0] + R * Math.cos((d * Math.PI) / 180), C[1] - R * Math.sin((d * Math.PI) / 180)];
  const M = pt(20),
    P = pt(20 + phi),
    N = pt(200),
    Q = pt(200 + phi);
  const type = phi === 90 ? "مربع" : "مستطيل";
  const pm = (pp: number[]) => pp.join(",");
  return (
    <>
      <Ideas
        items={[
          ["القطر والمركز", "القطر وتر يمر بالمركز طوله |2r|. كل القطور متساوية ومنتصفها المركز |O|."],
          ["القطران يصنعان مستطيلاً", "أي قطرين في دائرة ينصّف كل منهما الآخر (في |O|) ومتساويان ⇒ الرباعي الذي رؤوسه أطرافهما مستطيل دائماً."],
          ["متى يصير مربعاً؟", "إذا تعامد القطران (|90°|). ومتى يصير المستطيل «شبه معيّن»؟ لا يصير إلا بالتعامد."],
          ["المثلث المتساوي الساقين", "|OM = OP = r| فزاويتا القاعدة |(180° − φ)/2|. وإذا كانت |φ = 60°| فالمثلث متساوي الأضلاع."],
        ]}
      />
      <div className="widget">
        <div className="wctrl">
          <Slider label="الزاوية بين القطرين φ (°)" v={phi} set={setPhi} min={10} max={170} step={5} />
        </div>
        <svg viewBox="0 0 420 280" className="wsvg" direction="ltr">
          <rect width="420" height="280" rx="14" fill="var(--bg)" />
          <circle cx={C[0]} cy={C[1]} r={R} fill="var(--tint)" stroke="var(--blue)" strokeWidth="2.5" />
          <polygon points={`${pm(M)} ${pm(P)} ${pm(N)} ${pm(Q)}`} fill="var(--tint2)" fillOpacity=".8" stroke="var(--blue-d)" strokeWidth="3" strokeLinejoin="round" />
          <line x1={M[0]} y1={M[1]} x2={N[0]} y2={N[1]} stroke="var(--ink)" strokeWidth="2" strokeDasharray="6 5" />
          <line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke="var(--ink)" strokeWidth="2" strokeDasharray="6 5" />
          {([["M", M], ["P", P], ["N", N], ["Q", Q]] as [string, number[]][]).map(([n, p]) => (
            <g key={n}>
              <circle cx={p[0]} cy={p[1]} r="4.5" fill="#fff" stroke="var(--blue)" strokeWidth="2.4" />
              <text x={p[0] + (p[0] - C[0]) * 0.17} y={p[1] + (p[1] - C[1]) * 0.17} textAnchor="middle" dominantBaseline="middle" className="figlab">
                {n}
              </text>
            </g>
          ))}
          <text x={C[0] + 10} y={C[1] + 22} className="figlab" textAnchor="middle">
            O
          </text>
        </svg>
        <div className="steps">
          <div>
            الرباعي <MathText s="MPNQ" /> : <b>{type}</b>
          </div>
          <div>
            <MathText s={`∠MOP = ${phi}°`} /> ، <MathText s={`∠MOQ = ${180 - phi}°`} />
          </div>
          <div>
            زاويتا قاعدة المثلث <MathText s="OMP" /> : <MathText s={`(180° − ${phi}°)/2 = ${(180 - phi) / 2}°`} />
          </div>
          {phi === 60 && <div className="good">المثلث OMP متساوي الأضلاع!</div>}
        </div>
      </div>
      <Quiz
        items={[
          { q: "قطرا دائرة يصنعان زاوية |40°|؛ الرباعي:", o: ["معيّن", "مستطيل", "مربع"], a: 1, why: "القطران متساويان وينصّفان بعضهما ⇒ مستطيل." },
          { q: "في دائرة ∠MOP = 50° ؛ ∠OMP =", o: ["|65°|", "|50°|", "|130°|"], a: 0, why: "|(180° − 50°)/2 = 65°|." },
          { q: "لتحويل المستطيل المحاط بدائرة إلى مربع:", o: ["نجعل القطرين متعامدين", "نصغّر القطر", "لا يمكن"], a: 0, why: "تعامد القطرين يعطي مربعاً." },
        ]}
      />
    </>
  );
}

export const LABS: { id: string; title: string; sub: string; C: () => React.ReactElement }[] = [
  { id: "int", title: "الأعداد الصحيحة", sub: "محور الأعداد", C: Integers },
  { id: "plane", title: "المستوي والأرباع", sub: "المعلّم المتعامد", C: Plane },
  { id: "sym", title: "محاور التناظر", sub: "المحاور والمركز", C: Symmetry },
  { id: "alg", title: "الجبر والمعادلات", sub: "الميزان", C: Algebra },
  { id: "frac", title: "الكسور والترميز", sub: "عمليات وتبسيط", C: Fractions },
  { id: "para", title: "متوازي الأضلاع", sub: "مساحة وارتفاع", C: Para },
  { id: "circ", title: "الدائرة والقطران", sub: "مستطيل ومربع", C: Circle },
];

export default function Labs() {
  const [i, setI] = useState(0);
  const Cur = useMemo(() => LABS[i].C, [i]);
  return (
    <>
      <section className="box">
        <div className="between">
          <h2>
            <Sparkles size={22} /> مركز الإثراء التفاعلي
          </h2>
          <small>سبعة مختبرات بعدد أسئلة الاختبار — اشرح، جرّب، ثم تحدَّ نفسك</small>
        </div>
        <div className="numbers labtabs">
          {LABS.map((l, k) => (
            <button key={l.id} className={k === i ? "selected" : ""} onClick={() => setI(k)}>
              <span>{k + 1}</span>
              <em>{l.title}</em>
            </button>
          ))}
        </div>
      </section>
      <section className="box lab" key={LABS[i].id}>
        <h2>
          {i + 1}. {LABS[i].title} <small>— {LABS[i].sub}</small>
        </h2>
        <Cur />
      </section>
    </>
  );
}
