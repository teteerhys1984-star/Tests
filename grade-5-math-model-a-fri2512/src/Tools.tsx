import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Undo2, Delete, Keyboard, CornerDownLeft } from "lucide-react";
import { questions, normalize, id, type Work } from "./exam";
export function M({ s }: { s: string }) {
  if (/[ء-ي]/.test(s)) return <bdi>{s}</bdi>;
  const tex = s
    .replace(/[^A-Za-z0-9ÂĈ̂….,+×÷=°<>∥⊥∠□\-−/()\[\] \n]/g, "")
    .replace(/([\d□…]+)\/([\d□…]+)/g, "\\dfrac{$1}{$2}")
    .replace(/cm/g, "\\,\\mathrm{cm}")
    .replace(/°/g, "^{\\circ}")
    .replace(/Â/g, "\\widehat A")
    .replace(/Ĉ/g, "\\widehat C")
    .replace(/([BD])̂/g, "\\widehat $1")
    .replace(/ /g, "\\,")
    .replace(/\\widehat\\,/g, "\\widehat ");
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
type Edit = (key: string, v: string) => void;
export function Figure({
  i,
  w = {},
  edit,
}: {
  i: number;
  w?: Work;
  edit?: Edit;
}) {
  const [pin, set] = useState(i === 11 ? 3 : 0);
  const g = questions[i].g;
  if (g === 2) {
    const points = ["10:0", "10:1", "10:2", "11:0"].map((k) =>
      w[k]?.match(/\d+/g)?.map(Number),
    );
    const xy = (p: number[]) => [45 + p[0] * 50, 280 - p[1] * 50];
    return (
      <>
        {edit && (
          <div className="row wrap">
            اختر نقطة ثم موقعها{" "}
            {seq(4)
              .filter((n) => (i === 10 ? n < 3 : n === 3))
              .map((n) => (
                <button
                  key={n}
                  className={pin === n ? "active" : ""}
                  onClick={() => set(n)}
                >
                  {"ABCD"[n]}
                </button>
              ))}
            <button onClick={() => edit(pin === 3 ? "11:0" : id(10, pin), "")}>
              مسح
            </button>
          </div>
        )}
        <svg className="fig" viewBox="0 0 390 330" style={{ direction: "ltr" }}>
          {seq(7).map((n) => (
            <g key={n}>
              <path
                d={`M${45 + n * 50} 30v250 M45 ${280 - 50 * n}h300`}
                stroke={n === 0 ? "#234" : "#cfdae2"}
                visibility={n === 6 ? "hidden" : "visible"}
              />
              <path d="M345 30v250" stroke="#cfdae2" />
              {n > 0 && <L x={45 + n * 50} y={306} t={String(n)} />}
              {n > 0 && n < 6 && <L x={20} y={280 - 50 * n} t={String(n)} />}
            </g>
          ))}
          <path
            stroke="#234"
            fill="none"
            d="M39 17l6 -8 6 8M45 9V280H367l-8 -6m8 6 -8 6"
          />
          <L x={32} y={303} t="O(0,0)" />
          {points.map((p, n) => {
            const next = points[(n + 1) % 4];
            if (!p || p.length !== 2) return null;
            let [x, y] = xy(p);
            return (
              <g key={n}>
                {next && (
                  <path
                    stroke="#008c84"
                    strokeWidth="2"
                    d={`M${x} ${y} L${xy(next).join(" ")}`}
                  />
                )}
                <circle cx={x} cy={y} r="6" fill="#fb774a" />
                <L x={x + 12} y={y - 12} t={"ABCD"[n]} />
              </g>
            );
          })}
          {edit &&
            seq(42).map((n) => {
              let x = n % 7,
                y = Math.floor(n / 7);
              return (
                <circle
                  key={n}
                  className="hit"
                  aria-label={`${x},${y}`}
                  cx={45 + x * 50}
                  cy={280 - y * 50}
                  r="23"
                  onClick={() => {
                    edit(pin === 3 ? "11:0" : id(10, pin), `(${x},${y})`);
                    if (pin < 2) set(pin + 1);
                  }}
                />
              );
            })}
        </svg>
      </>
    );
  }
  if (g === 6)
    return (
      <svg className="fig" viewBox="0 0 400 255" style={{ direction: "ltr" }}>
        {seq(7).map((n) => (
          <g key={n}>
            <path
              stroke="#dde5eb"
              d={`M51 ${220 - 32 * n}h320 ${n < 6 ? `M${51 + n * 64} 28v192` : ""}`}
            />
            <L x={24} y={220 - 32 * n} t={String(50 + 10 * n)} />
            {n < 6 && <L x={51 + n * 64} y={238} t={String(2019 + n)} />}
          </g>
        ))}
        <path stroke="#193650" fill="none" d="M51 22V220H384" />
        <polyline
          fill="none"
          stroke="#13657a"
          strokeWidth="3"
          points="51,188 115,156 179,108 243,92 307,60 371,44"
        />
        {[188, 156, 108, 92, 60, 44].map((y, n) => (
          <circle key={n} cy={y} cx={51 + n * 64} r="4" fill="#164357" />
        ))}
      </svg>
    );
  if (g < 7) return null;
  const rh = g === 7;
  return (
    <svg className="fig" viewBox="0 0 420 240" style={{ direction: "ltr" }}>
      <path
        stroke="#13536b"
        strokeWidth="2.5"
        fill="#f2fbfb"
        d={
          rh
            ? "M43 192H243L371.558 38.791H171.558Z"
            : "M65 60h320v120H65ZM185 60v120"
        }
      />
      {(rh
        ? [
            [24, 201],
            [256, 204],
            [387, 31],
            [158, 27],
            [143, 214],
            [87, 176],
            [224, 176],
          ]
        : [
            [52, 46],
            [185, 43],
            [185, 199],
            [52, 197],
            [399, 47],
            [398, 198],
            [32, 120],
            [286, 42],
          ]
      ).map(([x, y], n) => (
        <L
          key={n}
          x={x}
          y={y}
          t={
            (rh
              ? ["A", "B", "C", "D", "4 cm", "50°", "130°"]
              : ["A", "B", "C", "D", "E", "F", "3 cm", "5 cm"])[n]
          }
        />
      ))}
    </svg>
  );
}
export function Table({
  w,
  choose,
}: {
  w: Work;
  choose?: (j: number) => void;
}) {
  return (
    <table>
      <tbody>
        <tr>
          <th>العام</th>
          {seq(6).map((n) => (
            <td key={n}>
              <M s={String(2019 + n)} />
            </td>
          ))}
        </tr>
        <tr>
          <th>عدد الطلاب</th>
          {[-1, 70, -2, 90, 100, -3].map((n) => (
            <td key={n}>
              {n > 0 ? (
                <M s={String(n)} />
              ) : (
                <button disabled={!choose} onClick={() => choose?.(-n - 1)}>
                  <M s={w[id(18, -n - 1)] || "…"} />
                </button>
              )}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
export function Panel({ i, w, edit }: { i: number; w: Work; edit: Edit }) {
  const q = questions[i],
    g = q.g;
  const fields = q.fields
    .map((f, j) => ({ ...f, j }))
    .filter((f) => !["choice", "point"].includes(f.kind));
  const list = [
    ...([23, 28].includes(i)
      ? [
          {
            label: "القانون أو العلاقة الرياضية",
            j: 8,
            kind: "reason",
            marks: 0,
          },
        ]
      : []),
    ...(fields.some((f) => f.kind === "step")
      ? []
      : [{ label: "مساحة للحساب", j: 9, kind: "step", marks: 0 }]),
    ...fields.map((f) =>
      [23, 28].includes(i) && f.kind === "step"
        ? { ...f, label: "التعويض وخطوات الحساب" }
        : f,
    ),
  ];
  const [active, select] = useState(fields[0]?.j ?? 9);
  const refs = useRef<Record<number, HTMLTextAreaElement | null>>({});
  const history = useRef<Record<number, string[]>>({});
  const key = id(i, active),
    v = w[key] || "";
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
    let el = refs.current[active]!;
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
    if (t === "□/□") end = a;
    change(active, v.slice(0, a) + t + v.slice(b));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(end, end));
  }
  const extra =
    g === 2
      ? ["A", "B", "C", "D", ","]
      : g >= 7
        ? [
            "A",
            "B",
            "C",
            "D",
            ...(g === 8 ? ["E", "F"] : ["°", "∠", "∥", "⊥"]),
            "cm",
          ]
        : [">", "<", ",", "[", "]"];
  return (
    <div className="tools">
      <div className="pad">
        <div className="row">
          <Keyboard size={20} /> لوحة الرياضيات
        </div>
        <small>الأعداد والعمليات</small>
        <div className="keys">
          {[
            "7",
            "8",
            "9",
            "÷",
            "×",
            "4",
            "5",
            "6",
            "+",
            "−",
            "1",
            "2",
            "3",
            "(",
            ")",
            "0",
            ".",
            "=",
            "□/□",
            "del",
          ].map((t) => (
            <button
              key={t}
              aria-label={t === "del" ? "حذف" : t}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(t)}
            >
              {t === "del" ? <Delete size={19} /> : <M s={t} />}
            </button>
          ))}
        </div>
        <small>
          {g >= 7 ? "الهندسة والقياس" : g === 2 ? "النقاط" : "الرموز"}
        </small>
        <div className="keys">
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
        {v.includes("□") && (
          <button
            className="fraction-next"
            onClick={() => {
              focus(active);
              const n = v.indexOf("□");
              refs.current[active]?.setSelectionRange(n, n);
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
      <div className="workspace">
        {list.map(({ j, label, marks, kind }) => {
          const s = w[id(i, j)] || "";
          const text = ["right", "reason", "prop"].includes(kind);
          return (
            <label key={j} className={active === j ? "current" : ""}>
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
                rows={kind === "step" ? 4 : 1}
                maxLength={500}
                placeholder={
                  kind === "step" ? "اكتب خطواتك هنا" : "اكتب إجابتك"
                }
                onFocus={() => select(j)}
                value={s}
                onChange={(e) => change(j, e.target.value)}
              />
              {s && (!text || !/[ء-ي]/.test(s)) && (
                <div dir="ltr" className="preview">
                  {s.split("\n").map((t, n) => (
                    <div key={n}>
                      <M s={normalize(t)} />
                    </div>
                  ))}
                </div>
              )}
            </label>
          );
        })}
        {i === 18 && <button onClick={() => focus(0)}>تحرير الجدول</button>}
      </div>
    </div>
  );
}
