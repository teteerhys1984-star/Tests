import { useEffect, useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Undo2, Delete, Keyboard, CornerDownLeft } from "lucide-react";
import { questions, normalize, id, type Work, type Kind } from "./exam";

/* ───────── عرض الرياضيات (معزول LTR) ───────── */
export function M({ s }: { s: string }) {
  if (/[ء-ي]/.test(s)) return <bdi>{s}</bdi>;
  const tex = s
    .replace(/[^A-Za-z0-9….,+×÷=°<>∥⊥∠□\-−/()[\] \n]/g, "")
    .replace(/\bcm\b/g, "\u0001")
    .replace(/\bm\b/g, "\u0002")
    .replace(/([\d□…]+)\/([\d□…]+)/g, "\\dfrac{$1}{$2}")
    .replace(/°/g, "^{\\circ}")
    .replace(/ /g, "\\,")
    .replace(/\u0001/g, "\\mathrm{cm}")
    .replace(/\u0002/g, "\\mathrm{m}");
  try {
    return (
      <bdi
        dir="ltr"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(tex, { output: "html", strict: false }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s}</bdi>;
  }
}
export function T({ s }: { s: string }) {
  return <>{s.split("$").map((p, i) => (i % 2 ? <M key={i} s={p} /> : p))}</>;
}
/** نص متعدد الأسطر (كل سطر خطوة) */
export function Lines({ s }: { s: string }) {
  return (
    <ol className="steps">
      {s.split("\n").map((l, n) => (
        <li key={n}>
          <T s={l} />
        </li>
      ))}
    </ol>
  );
}

const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function L({ x, y, t }: { x: number; y: number; t: string }) {
  return (
    <foreignObject
      x={x - 36}
      y={y - 16}
      width="72"
      height="32"
      pointerEvents="none"
    >
      <div style={{ textAlign: "center", fontSize: 14, lineHeight: "32px" }}>
        <M s={t} />
      </div>
    </foreignObject>
  );
}

/* ───────── خط الأعداد ───────── */
function NumberLine({
  ends,
  pts,
}: {
  ends: [string, string];
  pts: [string, number][];
}) {
  const x0 = 30;
  const step = 40;
  return (
    <svg
      className="fig"
      viewBox="0 0 460 120"
      style={{ direction: "ltr" }}
      role="img"
      aria-label="خط الأعداد"
    >
      <path d="M14 78H446M440 72l8 6-8 6" stroke="#234" fill="none" strokeWidth="2" />
      {seq(11).map((n) => (
        <path
          key={n}
          stroke="#234"
          strokeWidth={n === 0 || n === 10 ? 2.5 : 1.6}
          d={`M${x0 + n * step} ${n === 0 || n === 10 ? 66 : 70}V${n === 0 || n === 10 ? 90 : 86}`}
        />
      ))}
      <L x={x0} y={106} t={ends[0]} />
      <L x={x0 + 10 * step} y={106} t={ends[1]} />
      {pts.map(([name, k]) => (
        <g key={name}>
          <path
            stroke="#fb774a"
            strokeDasharray="3 3"
            d={`M${x0 + k * step} 50V72`}
          />
          <circle cx={x0 + k * step} cy={78} r="6" fill="#fb774a" />
          <L x={x0 + k * step} y={36} t={name} />
        </g>
      ))}
    </svg>
  );
}

/* ───────── الأشكال الهندسية (إحداثيات دقيقة) ───────── */
type P = [number, number];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const unit = (v: P): P => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};
const pt = (p: P, u: P, k: number): P => [p[0] + u[0] * k, p[1] + u[1] * k];
const STR = "#193650";
function Ticks({ a, b, n }: { a: P; b: P; n: number }) {
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const u = unit(sub(b, a));
  const nr: P = [-u[1], u[0]];
  return (
    <>
      {seq(n).map((k) => {
        const c = pt(m, u, (k - (n - 1) / 2) * 6);
        const p1 = pt(c, nr, -7),
          p2 = pt(c, nr, 7);
        return (
          <path
            key={k}
            stroke={STR}
            strokeWidth="2"
            d={`M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}`}
          />
        );
      })}
    </>
  );
}
function Arrows({ a, b, n }: { a: P; b: P; n: number }) {
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const u = unit(sub(b, a));
  const nr: P = [-u[1], u[0]];
  return (
    <>
      {seq(n).map((k) => {
        const c = pt(m, u, (k - (n - 1) / 2) * 8);
        const tip = pt(c, u, 4);
        const l1 = pt(pt(c, u, -4), nr, 6),
          l2 = pt(pt(c, u, -4), nr, -6);
        return (
          <path
            key={k}
            fill="none"
            stroke="#d9482b"
            strokeWidth="2"
            d={`M${l1[0]} ${l1[1]}L${tip[0]} ${tip[1]}L${l2[0]} ${l2[1]}`}
          />
        );
      })}
    </>
  );
}
function Right({ v, a, b }: { v: P; a: P; b: P }) {
  const s = 13;
  const u = unit(sub(a, v)),
    w = unit(sub(b, v));
  const p1 = pt(v, u, s),
    p2 = pt(pt(v, u, s), w, s),
    p3 = pt(v, w, s);
  return (
    <path
      fill="none"
      stroke={STR}
      strokeWidth="2"
      d={`M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}L${p3[0]} ${p3[1]}`}
    />
  );
}
const poly = (ps: P[]) => "M" + ps.map((p) => p.join(" ")).join("L") + "Z";
const FILL = { stroke: "#13536b", strokeWidth: 2.5, fill: "#f2fbfb" };
const tag = (x: number, y: number, t: string) => (
  <text
    x={x}
    y={y}
    fontSize="17"
    fontWeight="700"
    fill="#193650"
    style={{ direction: "ltr" }}
  >
    {t}
  </text>
);

function Shapes() {
  // (1) مستطيل 7 × 5 بالنسبة نفسها
  const r1: P[] = [
    [50, 45],
    [190, 45],
    [190, 145],
    [50, 145],
  ];
  // (2) متوازي أضلاع مائل بلا زاوية قائمة
  const r2: P[] = [
    [270, 145],
    [410, 145],
    [440, 55],
    [300, 55],
  ];
  // (3) مربع
  const r3: P[] = [
    [50, 205],
    [150, 205],
    [150, 305],
    [50, 305],
  ];
  // (4) معيّن بزاوية 60° (طول الضلع 80)
  const h = 80 * Math.sin(Math.PI / 3);
  const r4: P[] = [
    [270, 305],
    [350, 305],
    [390, 305 - h],
    [310, 305 - h],
  ];
  return (
    <svg
      className="fig shapes"
      viewBox="0 0 480 330"
      style={{ direction: "ltr", maxWidth: 480 }}
      role="img"
      aria-label="أربعة أشكال رباعية"
    >
      {/* الشكل 1 */}
      <path d={poly(r1)} {...FILL} />
      <Arrows a={r1[0]} b={r1[1]} n={1} />
      <Arrows a={r1[3]} b={r1[2]} n={1} />
      <Arrows a={r1[0]} b={r1[3]} n={2} />
      <Arrows a={r1[1]} b={r1[2]} n={2} />
      <Right v={r1[3]} a={r1[0]} b={r1[2]} />
      <L x={120} y={22} t="7 cm" />
      {tag(14, 30, "(1)")}
      {/* الشكل 2 */}
      <path d={poly(r2)} {...FILL} />
      <Arrows a={r2[0]} b={r2[1]} n={1} />
      <Arrows a={r2[3]} b={r2[2]} n={1} />
      <Arrows a={r2[0]} b={r2[3]} n={2} />
      <Arrows a={r2[1]} b={r2[2]} n={2} />
      {tag(244, 30, "(2)")}
      {/* الشكل 3 */}
      <path d={poly(r3)} {...FILL} />
      {r3.map((p, k) => (
        <Ticks key={k} a={p} b={r3[(k + 1) % 4]} n={1} />
      ))}
      <Right v={r3[3]} a={r3[0]} b={r3[2]} />
      {tag(14, 190, "(3)")}
      {/* الشكل 4 */}
      <path d={poly(r4)} {...FILL} />
      {r4.map((p, k) => (
        <Ticks key={k} a={p} b={r4[(k + 1) % 4]} n={1} />
      ))}
      {tag(244, 210, "(4)")}
    </svg>
  );
}

/* ───────── الجداول ───────── */
const FAIRS: [string, string][] = [
  ["معرض الكتاب", "3 408 215"],
  ["معرض الحاسوب", "3 480 125"],
  ["معرض السيارات", "983 764"],
  ["معرض الزراعة", "3 408 512"],
];
const PIECES: [string, string][] = [
  ["A", "0.5"],
  ["B", "0.45"],
  ["C", "0.405"],
  ["D", "0.54"],
];
export function Pieces() {
  return (
    <div className="table-scroll">
      <table className="dtable">
        <tbody>
          <tr>
            <th>القطعة</th>
            {PIECES.map(([a]) => (
              <td key={a}>
                <M s={a} />
              </td>
            ))}
          </tr>
          <tr>
            <th>
              الطول <M s="(m)" />
            </th>
            {PIECES.map(([a, v]) => (
              <td key={a}>
                <M s={v} />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
function Visitors() {
  return (
    <div className="table-scroll">
      <table className="dtable">
        <tbody>
          <tr>
            <th>المعرض</th>
            <th>عدد الزوّار</th>
          </tr>
          {FAIRS.map(([n, v]) => (
            <tr key={n}>
              <td>{n}</td>
              <td>
                <M s={v} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Figure({ fig }: { fig?: string }) {
  switch (fig) {
    case "nl1":
      return (
        <NumberLine
          ends={["0", "1"]}
          pts={[
            ["A", 2],
            ["B", 5],
            ["C", 8],
          ]}
        />
      );
    case "nl2":
      return (
        <NumberLine
          ends={["0.3", "0.4"]}
          pts={[
            ["P", 3],
            ["Q", 8],
          ]}
        />
      );
    case "pieces":
      return <Pieces />;
    case "visitors":
      return <Visitors />;
    case "shapes":
      return <Shapes />;
    default:
      return null;
  }
}

/* ───────── مساحة الإجابة ولوحة الرياضيات ───────── */
type Edit = (key: string, v: string) => void;
const MATH: Kind[] = ["num", "dec", "dec3", "frac", "mixed", "sym", "order", "step"];
const isMath = (k: string) => (MATH as string[]).includes(k);

function useMobile() {
  const q = "(max-width: 800px)";
  const [m, set] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const h = () => set(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return m;
}

export function Panel({ i, w, edit }: { i: number; w: Work; edit: Edit }) {
  const q = questions[i];
  const mobile = useMobile();
  const fields = q.fields.map((f, j) => ({ ...f, j }));
  const needsPad = fields.some((f) => isMath(f.kind));
  const list = [
    ...fields,
    ...(needsPad && !fields.some((f) => f.kind === "step")
      ? [
          {
            label: "مساحة للحساب",
            j: 9,
            kind: "step" as Kind,
            marks: 0,
            key: "",
            options: [] as string[],
          },
        ]
      : []),
  ];
  const firstMath = fields.find((f) => isMath(f.kind))?.j ?? 9;
  const [active, select] = useState(firstMath);
  const refs = useRef<Record<number, HTMLTextAreaElement | null>>({});
  const history = useRef<Record<number, string[]>>({});
  const key = id(i, active),
    v = w[key] || "";
  const activeKind = list.find((f) => f.j === active)?.kind;
  const showPad = needsPad && !!activeKind && isMath(activeKind);

  function change(j: number, s: string) {
    const k = id(i, j);
    (history.current[j] ??= []).push(w[k] || "");
    edit(
      k,
      s
        .replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 1632))
        .replace(/٫/g, ".")
        .replace(/[*]/g, "×")
        .replace(/[$\\]/g, ""),
    );
  }
  function focus(j: number) {
    select(j);
    refs.current[j]?.focus();
  }
  function insert(t: string) {
    const el = refs.current[active];
    if (!el) return;
    let a = el.selectionStart,
      b = el.selectionEnd;
    if (t === "undo") {
      const old = history.current[active]?.pop();
      if (old !== undefined) edit(key, old);
      el.focus();
      return;
    }
    if (t === "del") {
      if (a === b) a = Math.max(0, a - 1);
      t = "";
    }
    if (t === "□/□" && /\d$/.test(v.slice(0, a))) t = "/";
    let end = a + t.length;
    if (v[a] === "□" && /^\d$/.test(t)) b = a + 1;
    if (v.slice(a, a + 2) === "/□" && t === "□/□") {
      el.focus();
      el.setSelectionRange(a + 1, a + 1);
      return;
    }
    if (t === "□/□" || t === "□ □/□") end = a;
    change(active, v.slice(0, a) + t + v.slice(b));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(end, end));
  }
  const kinds = new Set(fields.map((f) => f.kind));
  const extra: string[] = [
    ...(kinds.has("sym") || kinds.has("order") ? ["<", ">"] : []),
    ...(kinds.has("order") || kinds.has("step") ? [","] : []),
    ...(kinds.has("step") ? ["…"] : []),
    ...Array.from(
      new Set(
        fields.flatMap((f) => (f.kind === "order" && f.alias ? Object.keys(f.alias) : [])),
      ),
    ),
  ];
  const pad = (
    <div className="pad">
      <div className="row">
        <Keyboard size={20} /> لوحة الرياضيات
      </div>
      <small>الأعداد والعمليات</small>
      <div className="keys">
        {[
          "7", "8", "9", "÷", "×",
          "4", "5", "6", "+", "−",
          "1", "2", "3", "(", ")",
          "0", ".", "=", "□/□", "del",
        ].map((t) => (
          <button
            key={t}
            aria-label={t === "del" ? "حذف" : t === "□/□" ? "كسر" : t}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(t)}
          >
            {t === "del" ? <Delete size={19} /> : <M s={t} />}
          </button>
        ))}
      </div>
      {(kinds.has("mixed") || extra.length > 0) && (
        <>
          <small>الرموز</small>
          <div className="keys">
            {kinds.has("mixed") && (
              <button
                className="mixed-key"
                aria-label="عدد مركب"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insert("□ □/□")}
              >
                عدد مركب
              </button>
            )}
            {extra.map((t) => (
              <button
                key={t}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insert(t)}
              >
                <M s={t} />
              </button>
            ))}
          </div>
        </>
      )}
      {v.includes("□") && (
        <button
          className="fraction-next"
          onClick={() => {
            focus(active);
            const n = v.indexOf("□");
            refs.current[active]?.setSelectionRange(n, n + 1);
          }}
        >
          الانتقال للخانة الفارغة
        </button>
      )}
      <div className="row actions">
        <button onClick={() => insert("undo")}>
          <Undo2 size={16} /> تراجع
        </button>
        <button onClick={() => insert(" ")}>مسافة</button>
        <button onClick={() => insert("\n")}>
          <CornerDownLeft size={16} /> سطر
        </button>
      </div>
    </div>
  );

  return (
    <div className={"tools" + (needsPad ? "" : " nopad")}>
      {showPad && !mobile && pad}
      {needsPad && !showPad && !mobile && (
        <div className="pad hint">
          <div className="row">
            <Keyboard size={20} /> لوحة الرياضيات
          </div>
          <small>اضغط على أحد حقول الكتابة لاستعمال اللوحة.</small>
        </div>
      )}
      <div className="workspace">
        {list.map(({ j, label, marks, kind, options }) => {
          const s = w[id(i, j)] || "";
          if (kind === "choice" || kind === "multi") {
            const sel = new Set(kind === "multi" ? s.split(",").filter(Boolean) : [s]);
            return (
              <div
                key={j}
                className={"field workspace-item"}
                style={{
                  padding: "12px 13px",
                  border: "1px solid var(--line)",
                  borderRadius: 15,
                  marginBottom: 10,
                  fontWeight: 750,
                }}
              >
                <span className="field-label">
                  <T s={label} />
                  {!!marks && <small> · {marks} د</small>}
                  {kind === "multi" && <small> (يمكن اختيار أكثر من رقم)</small>}
                </span>
                <div className="opts" role="group" aria-label={label}>
                  {options.map((o) => (
                    <button
                      key={o}
                      aria-pressed={sel.has(o)}
                      className={sel.has(o) ? "filled" : ""}
                      onClick={() => {
                        if (kind === "multi") {
                          const n = new Set(sel);
                          if (n.has(o)) n.delete(o);
                          else n.add(o);
                          edit(
                            id(i, j),
                            [...n].filter(Boolean).sort().join(","),
                          );
                        } else edit(id(i, j), o);
                      }}
                    >
                      <M s={o} />
                    </button>
                  ))}
                </div>
              </div>
            );
          }
          const text = kind === "reason";
          return (
            <div key={j}>
              <label className={active === j ? "current" : ""}>
                <span>
                  <T s={label} />
                  {!!marks && <small> · {marks} د</small>}
                </span>
                <textarea
                  dir={text ? "rtl" : "ltr"}
                  ref={(el) => {
                    refs.current[j] = el;
                  }}
                  id={`entry-${j}`}
                  rows={kind === "step" || text ? (text ? 2 : 4) : 1}
                  maxLength={500}
                  placeholder={
                    kind === "step"
                      ? "اكتب خطواتك هنا"
                      : text
                        ? "اكتب تعليلك هنا"
                        : "اكتب إجابتك"
                  }
                  onFocus={() => select(j)}
                  value={s}
                  onChange={(e) => change(j, e.target.value)}
                />
                {s && !text && (
                  <div dir="ltr" className="preview">
                    {s.split("\n").map((t, n) => (
                      <div key={n}>
                        <M s={normalize(t)} />
                      </div>
                    ))}
                  </div>
                )}
              </label>
              {mobile && showPad && active === j && pad}
            </div>
          );
        })}
      </div>
    </div>
  );
}
