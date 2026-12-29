import { useEffect, useState } from "react";
import { M, T } from "./Math";

const r = String.raw;
const num = (n: number | string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

function Range({ label, value, set, min, max }: { label: string; value: number; set: (n: number) => void; min: number; max: number }) {
  return (
    <label className="slider">
      <span>
        {label}: <b dir="ltr">{value}</b>
      </span>
      <input type="range" dir="ltr" min={min} max={max} value={value} onChange={(e) => set(+e.target.value)} />
    </label>
  );
}

function Explain({ steps, fact, quiz }: { steps: string[]; fact: string; quiz: { q: string; options: string[]; correct: number; why: string } }) {
  const [shown, setShown] = useState(1);
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="explain">
      <h3>📖 الشرح خطوة بخطوة</h3>
      <ol>
        {steps.slice(0, shown).map((s, i) => (
          <li key={i}>
            <T s={s} />
          </li>
        ))}
      </ol>
      {shown < steps.length && (
        <button className="active" onClick={() => setShown(shown + 1)}>
          الخطوة التالية ({shown}/{steps.length})
        </button>
      )}
      <div className="fact">
        <b>✨ إثراء: هل تعلم؟</b>
        <p>
          <T s={fact} />
        </p>
      </div>
      <div className="quiz">
        <b>
          🎯 تحدَّ نفسك: <T s={quiz.q} />
        </b>
        <div className="row wrap">
          {quiz.options.map((o, i) => (
            <button key={i} className={pick === i ? (i === quiz.correct ? "good" : "bad") : ""} onClick={() => setPick(i)}>
              <T s={o} />
            </button>
          ))}
        </div>
        {pick !== null && (
          <p>
            {pick === quiz.correct ? "✅ أحسنت! " : "❌ حاول مرة أخرى. "}
            {pick === quiz.correct && <T s={quiz.why} />}
          </p>
        )}
      </div>
    </div>
  );
}

function Compare() {
  const [a, setA] = useState("4098750");
  const [b, setB] = useState("4089975");
  const L = Math.max(a.length, b.length, 7);
  const pa = a.padStart(L, " ");
  const pb = b.padStart(L, " ");
  const diff = range(L).find((i) => pa[i] !== pb[i]);
  const sign = Number(a) > Number(b) ? ">" : Number(a) < Number(b) ? "<" : "=";
  const names = ["آحاد", "عشرات", "مئات", "ألوف", "عشرات الألوف", "مئات الألوف", "ملايين", "عشرات الملايين"];
  return (
    <>
      <div className="row wrap">
        {[
          [a, setA, "العدد الأول"],
          [b, setB, "العدد الثاني"],
        ].map(([v, s, l]) => (
          <label key={l as string}>
            {l as string}
            <input dir="ltr" inputMode="numeric" value={v as string} onChange={(e) => (s as (x: string) => void)(e.target.value.replace(/\D/g, "").slice(0, 8))} />
          </label>
        ))}
      </div>
      <div className="scroll" dir="ltr">
        <table className="places" dir="ltr">
          <tbody>
            <tr>
              {range(L).map((i) => (
                <th key={i} dir="rtl">
                  {names[L - 1 - i]}
                </th>
              ))}
            </tr>
            {[pa, pb].map((p, k) => (
              <tr key={k}>
                {range(L).map((i) => (
                  <td key={i} className={i === diff ? "hl" : ""}>
                    {p[i]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="big" dir="ltr">
        <M s={`${num(a || 0)} ${sign} ${num(b || 0)}`} />
      </p>
    </>
  );
}

function Area() {
  const [a, setA] = useState(34);
  const [b, setB] = useState(26);
  const [at, ao, bt, bo] = [a - (a % 10), a % 10, b - (b % 10), b % 10];
  const cell = (x: number, y: number, c: string) => (
    <div style={{ background: c }}>
      <M s={`${x}\\times${y}`} />
      <b>
        <M s={num(x * y)} />
      </b>
    </div>
  );
  return (
    <>
      <Range label="العامل الأول" value={a} set={setA} min={11} max={99} />
      <Range label="العامل الثاني" value={b} set={setB} min={11} max={99} />
      <div className="area" dir="ltr" style={{ gridTemplateColumns: `${Math.max(at, 25)}fr ${Math.max(ao * 3, 25)}fr` }}>
        {cell(at, bt, "#ffd9ea")}
        {cell(ao, bt, "#dff2ff")}
        {cell(at, bo, "#fff0c9")}
        {cell(ao, bo, "#e2f6e6")}
      </div>
      <p className="big" dir="ltr">
        <M s={`${a}\\times${b}=${num(at * bt)}+${num(ao * bt)}+${num(at * bo)}+${num(ao * bo)}=${num(a * b)}`} />
      </p>
    </>
  );
}

function Frogs() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(6);
  const [t, setT] = useState(0);
  const l = (a * b) / gcd(a, b);
  const playing = t < l;
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setT((x) => x + 1), Math.max(40, 2200 / l));
    return () => clearTimeout(id);
  }, [t, playing, l]);
  const lane = (s: number, icon: string) => (
    <div className="pond" dir="ltr">
      {range(l + 1).map((i) => (
        <i key={i} className={i % s === 0 && i <= t ? "on" : ""}>
          {i === Math.floor(t / s) * s ? icon : ""}
          {i % s === 0 && <small>{i}</small>}
        </i>
      ))}
    </div>
  );
  return (
    <>
      <Range label="قفزة الضفدع الأول" value={a} set={(n) => (setA(n), setT(0))} min={2} max={10} />
      <Range label="قفزة الضفدع الثاني" value={b} set={(n) => (setB(n), setT(0))} min={2} max={10} />
      <div className="scroll" dir="ltr">
        <div style={{ minWidth: l * 17 }}>
          {lane(a, "🐸")}
          {lane(b, "🐢")}
        </div>
      </div>
      <button className="active" onClick={() => setT(0)}>
        ▶ أعد القفز
      </button>
      {!playing && (
        <p className="big" dir="ltr">
          <M s={`\\mathrm{LCM}(${a},${b})=${l}`} />
        </p>
      )}
    </>
  );
}

function Fractions() {
  const [n, setN] = useState(7);
  const [d, setD] = useState(4);
  const [k, setK] = useState(2);
  const w = Math.floor(n / d);
  const rem = n % d;
  return (
    <>
      <Range label="البسط" value={n} set={setN} min={1} max={24} />
      <Range label="المقام" value={d} set={setD} min={2} max={10} />
      <Range label="اضرب الحدين بـ" value={k} set={setK} min={2} max={5} />
      {range(Math.max(1, Math.ceil(n / d))).map((c) => (
        <div key={c} className="strip" dir="ltr">
          {range(d).map((i) => (
            <button key={i} className={c * d + i < n ? "on" : ""} tabIndex={-1} aria-label="جزء" />
          ))}
        </div>
      ))}
      <p className="big" dir="ltr">
        <M s={`\\frac{${n}}{${d}}${w && rem ? `=${w}\\frac{${rem}}{${d}}` : w && !rem ? `=${w}` : ""}=\\frac{${n}\\times${k}}{${d}\\times${k}}=\\frac{${n * k}}{${d * k}}`} />
      </p>
    </>
  );
}

function Decimals() {
  const [n, setN] = useState(347);
  const s = (n / 1000).toFixed(3);
  return (
    <>
      <Range label="عدد الأجزاء من ألف" value={n} set={setN} min={0} max={1000} />
      <div className="zoom">
        {[
          [10, "أعشار"],
          [100, "أجزاء المئة"],
        ].map(([p, name]) => (
          <div key={name as string}>
            <b>{name as string}</b>
            <div className="cells" dir="ltr" style={{ gridTemplateColumns: "repeat(10,1fr)" }}>
              {range(p as number).map((i) => (
                <i key={i} className={i < Math.floor((n / 1000) * (p as number)) ? "on" : ""} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="big" dir="ltr">
        <M s={`${s}=\\frac{${n}}{1000}=\\frac{${Math.floor(n / 100) % 100}}{${n === 1000 ? 1 : 10}}+\\frac{${Math.floor(n / 10) % 10}}{100}+\\frac{${n % 10}}{1000}`.replace("\\frac{10}{1}", "1")} />
      </p>
    </>
  );
}

function Shapes() {
  const [w, setW] = useState(8);
  const [h, setH] = useState(5);
  const sq = w === h;
  const u = 26;
  return (
    <>
      <Range label="الطول (cm)" value={w} set={setW} min={2} max={10} />
      <Range label="العرض (cm)" value={h} set={setH} min={2} max={10} />
      <svg className="fig" viewBox="0 0 300 300" direction="ltr">
        <g transform={`translate(${(300 - w * u) / 2},${(300 - h * u) / 2})`}>
          <rect width={w * u} height={h * u} fill={sq ? "#ffe9a8" : "var(--soft)"} stroke="var(--dark)" strokeWidth="3" />
          <path d={`M0 0L${w * u} ${h * u}M${w * u} 0L0 ${h * u}`} stroke="var(--pop)" strokeDasharray="6 5" strokeWidth="2" />
          {[
            [0, 0, 1, 1],
            [w * u, 0, -1, 1],
            [0, h * u, 1, -1],
            [w * u, h * u, -1, -1],
          ].map(([x, y, a, b], i) => (
            <path key={i} d={`M${x + 12 * a} ${y}v${12 * b}h${-12 * a}`} fill="none" stroke="var(--accent)" strokeWidth="2" />
          ))}
        </g>
      </svg>
      <p className="big">
        {sq ? "👑 إنه مربّع! (مستطيل متساوي البعدين)" : "▭ إنه مستطيل"} — <M s={`2\\times(${w}+${h})=${2 * (w + h)}\\,\\mathrm{cm}`} />
      </p>
    </>
  );
}

const LABS = [
  {
    icon: "⚖️",
    name: "مقارنة الأعداد",
    C: Compare,
    steps: ["نعدّ المنازل أولاً: العدد ذو المنازل الأكثر هو الأكبر.", "إذا تساوى عدد المنازل نقارن من اليسار: الملايين ثم مئات الألوف وهكذا.", "أول منزلة مختلفة تقرر النتيجة، ولا حاجة لما بعدها."],
    fact: r`رمز $<$ و $>$ ظهرا في كتاب طُبع سنة $1631$. تذكّر: الفتحة الواسعة تتجه دائماً نحو العدد الأكبر.`,
    quiz: { q: r`أيهما أكبر؟`, options: [r`$999\,999$`, r`$1\,000\,000$`], correct: 1, why: "سبع منازل أكبر من ست." },
  },
  {
    icon: "🧮",
    name: "الضرب بنموذج المساحة",
    C: Area,
    steps: ["نفكك كل عامل إلى عشرات وآحاد.", "نضرب كل جزء بكل جزء (أربعة مستطيلات).", r`نجمع النواتج الأربعة: هذا هو القانون التوزيعي $a\times(b+c)=a\times b+a\times c$.`],
    fact: r`خدعة الضرب في $11$: لحساب $43\times11$ اجمع الرقمين $4+3=7$ وضعه في الوسط: $473$.`,
    quiz: { q: r`$45\times11=?$`, options: [r`$495$`, r`$4\,511$`, r`$455$`], correct: 0, why: r`$4+5=9$ نضعه بين الرقمين.` },
  },
  {
    icon: "🐸",
    name: "قفزات المضاعف المشترك",
    C: Frogs,
    steps: ["مضاعفات العدد هي مواقع قفزات الضفدع.", "المضاعف المشترك موقع يهبط عليه الاثنان.", "أصغر موقع مشترك بعد الصفر هو المضاعف المشترك الأصغر."],
    fact: r`بعض أنواع حشرات الزيز تخرج كل $13$ أو $17$ سنة، وLCM لهما $221$ سنة، فنادراً ما تلتقي!`,
    quiz: { q: r`متى يلتقي من يقفز $3$ مع من يقفز $7$؟`, options: [r`$10$`, r`$21$`, r`$14$`], correct: 1, why: r`$3\times7=21$` },
  },
  {
    icon: "🍰",
    name: "مختبر الكسور",
    C: Fractions,
    steps: ["المقام يخبرنا بعدد الأجزاء المتساوية للواحد، والبسط بعدد الأجزاء المأخوذة.", "الكسر المركب = القسمة: الناتج عدد صحيح، والباقي بسط الكسر.", "ضرب البسط والمقام بالعدد نفسه يعطي كسراً مكافئاً.", "للمقارنة نوحّد المقامات ثم نقارن البسوط."],
    fact: r`المصريون القدماء كتبوا الكسور غالباً على شكل مجموع كسور بسطها $1$ مثل $\frac34=\frac12+\frac14$.`,
    quiz: { q: r`$\frac12+\frac14+\frac14$ تملأ:`, options: ["نصف قرص", "قرصاً كاملاً", "قرصين"], correct: 1, why: r`$\frac24+\frac14+\frac14=\frac44=1$` },
  },
  {
    icon: "🔬",
    name: "عدسة الأجزاء العشرية",
    C: Decimals,
    steps: ["نقسم الواحد إلى عشرة أجزاء: كل جزء عُشر.", "نقسم العُشر إلى عشرة: نحصل على أجزاء من مئة.", "وبالقسمة مرة أخرى نحصل على أجزاء من ألف.", r`الأصفار على يمين الجزء العشري لا تغيّر القيمة: $0.5=0.50=0.500$.`],
    fact: r`في سباقات السرعة قد يُحسم الفوز بفارق $0.001$ من الثانية.`,
    quiz: { q: "أيهما أكبر؟", options: [r`$0.4$`, r`$0.399$`], correct: 0, why: r`$0.400>0.399$` },
  },
  {
    icon: "🟨",
    name: "من المستطيل إلى المربّع",
    C: Shapes,
    steps: ["المستطيل متوازي أضلاع فيه زاوية قائمة، فتكون زواياه الأربع قائمة.", "أضلاعه المتقابلة متوازية ومتساوية.", "إذا تساوى بعداه أصبح مربّعاً.", "المربّع أيضاً معيّن فيه زاوية قائمة."],
    fact: "البلاط المربّع يغطي الأرض بلا فراغات لأن أربع زوايا قائمة تلتقي لتكوّن 360 درجة.",
    quiz: { q: "هل يمكن أن يكون المستطيل معيّناً؟", options: ["لا أبداً", "نعم، إذا كان مربّعاً"], correct: 1, why: "المربع مستطيل ومعيّن معاً." },
  },
];

export function Lab() {
  const [i, setI] = useState(0);
  const lab = LABS[i];
  return (
    <>
      <div className="box nav">
        <div className="row wrap" role="tablist">
          {LABS.map((l, n) => (
            <button key={l.name} className={n === i ? "active" : ""} onClick={() => setI(n)}>
              {l.icon} {l.name}
            </button>
          ))}
        </div>
      </div>
      <div className="labgrid" key={i}>
        <section className="box">
          <h2>
            {lab.icon} {lab.name}
          </h2>
          <lab.C />
        </section>
        <section className="box">
          <Explain steps={lab.steps} fact={lab.fact} quiz={lab.quiz} />
        </section>
      </div>
    </>
  );
}
