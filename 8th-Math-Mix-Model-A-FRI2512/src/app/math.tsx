import katex from "katex";
import { useRef, useState } from "react";
import { Delete, Sigma } from "lucide-react";
import { items } from "./exam";
function tex(s: string) {
  return s
    .replace(/[\\${}&#%_~]/g, "")
    .replace(/−/g, "-")
    .replace(/([A-Z])̂/g, "\\hat{$1}")
    .replace(
      /√\(([^()]+)\)|√([\d.]+|[a-z])/gi,
      (_, a, b) => `\\sqrt{${a || b}}`,
    )
    .replace(/\^\(([^()]+)\)|\^(-?[0-9]+)/g, (_, a, b) => `^{${a || b}}`)
    .replace(
      /(\([^()]+\)(?:\^\{[^}]+\})?|[\d.A-Za-z]+(?:\^\{[^}]+\})?)\/(\([^()]+\)|[\d.A-Za-z]+(?:\^\{[^}]+\})?)/g,
      "\\dfrac{$1}{$2}",
    )
    .replace(/cm/g, "\\,\\mathrm{cm}")
    .replace(/∥/g, "\\parallel ")
    .replace(/≅/g, "\\cong ")
    .replace(/∠/g, "\\angle ");
}
export function MathText({ s }: { s: string }) {
  try {
    return (
      <bdi
        dir="ltr"
        className="math"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(tex(s), {
            strict: "ignore",
            maxSize: 8,
          }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s.replace(/[\\$]/g, "")}</bdi>;
  }
}
export function Text({ s }: { s: string }) {
  return (
    <>{s.split("@").map((v, j) => (j % 2 ? <MathText key={j} s={v} /> : v))}</>
  );
}
export function Preview({ s }: { s: string }) {
  return (
    <div className="preview" dir={/[ء-ي]/.test(s) ? "rtl" : "ltr"}>
      {s
        .split(/([ء-يً-ْ،؛؟]+(?: [ء-يً-ْ،؛؟]+)*)/)
        .map((v, i) => (i % 2 ? v : v ? <MathText key={i} s={v} /> : null))}
    </div>
  );
}
const diagrams: [
  string,
  string,
  [string, number, number, number, number][],
  string?,
  string?,
][] = [
  [
    "M50 180H287L364 48H127Z",
    "M50 180L364 48",
    [
      ["A", 50, 180, -18, 17],
      ["B", 287, 180, 16, 17],
      ["C", 364, 48, 16, -10],
      ["D", 127, 48, -17, -10],
    ],
  ],
  [
    "M32 238H388L139 44Z",
    "M85.5 141H263.5",
    [
      ["A", 139, 44, 0, -19],
      ["B", 32, 238, -15, 10],
      ["C", 388, 238, 14, 10],
      ["M", 85.5, 141, -22, 0],
      ["N", 263.5, 141, 20, 0],
      ["P", 210, 238, 0, 21],
    ],
    "M103 87l18 10M50 184l18 10",
  ],
  [
    "M35 265H385L119 34Z",
    "M91 111H207.67",
    [
      ["A", 119, 34, 0, -17],
      ["B", 35, 265, -17, 8],
      ["C", 385, 265, 17, 8],
      ["E", 91, 111, -19, 0],
      ["F", 207.67, 111, 20, 0],
      ["3", 85, 68, 0, 0],
      ["4", 193, 62, 0, 0],
      ["15", 210, 290, 0, 0],
    ],
  ],
  [
    "M40 270H380L120 42Z",
    "",
    [
      ["A", 120, 42, 0, -19],
      ["B", 40, 270, -17, 9],
      ["C", 380, 270, 17, 9],
      ["O", 210, 201.614, 18, -11],
      ["(d)", 315, 235, 0, 0],
      ["(d')", 235, 164, 0, 0],
    ],
    "M91 96l18 6M51 210l18 6M121 261v18M129 261v18M291 261v18M299 261v18",
    "M6 130.035L291 230.035M210 134V298",
  ],
];
export function Diagram({ g }: { g: number }) {
  if (g < 6) return null;
  const [path, line, labels, ticks, dash] = diagrams[g - 6];
  return (
    <svg
      className="figure"
      direction="ltr"
      viewBox={`0 0 420 ${g === 6 ? 230 : g === 7 ? 280 : 310}`}
      aria-label="الشكل المرافق"
    >
      <g stroke="#152e46" strokeWidth="2.4" fill="none">
        <path d={path} />
        <path stroke="#bf7421" d={line} />
        <path d={ticks} />
        <path stroke="#325c52" strokeDasharray="10 6" d={dash} />
      </g>
      {labels.map(([s, x, y, dx, dy]) => (
        <g key={s}>
          {dx || dy ? <circle cx={x} cy={y} r="3.5" /> : null}
          <foreignObject x={x + dx - 21} y={y + dy - 16} width="42" height="32">
            <div
              style={{
                textAlign: "center",
                lineHeight: "32px",
                color: dx || dy ? "#a21d26" : "#10233b",
              }}
            >
              <MathText s={s} />
            </div>
          </foreignObject>
        </g>
      ))}
    </svg>
  );
}
const rows = [
  ["رموز", "x a b √() ^() / π ≤ ≥"],
  ["عمليات", "= + − × ÷ ( ) . 0 1 2 3 4 5 6 7 8 9 ⌫"],
  ["هندسة", "A B C D E F M N O P ∠ ∥ ⊥ ≅ ∈ [ ] cm"],
];
export function Editor({
  i,
  a,
  change,
}: {
  i: number;
  a: string[];
  change: (v: string[]) => void;
}) {
  const q = items[i];
  const [active, set] = useState(0);
  const refs = useRef<(HTMLTextAreaElement | null)[]>([]);
  function update(j: number, v: string) {
    change(a.map((s, l) => (l === j ? v : s)));
  }
  function insert(v: string) {
    const el = refs.current[active]!;
    el.focus();
    let start = el.selectionStart,
      end = el.selectionEnd;
    if (v === "⌫") {
      if (start === end) start = Math.max(0, start - 1);
      v = "";
    }
    const pos = start + v.length - Number(v.endsWith("()"));
    update(
      active,
      (el.value.slice(0, start) + v + el.value.slice(end)).slice(0, 500),
    );
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }
  if (q.choices)
    return (
      <div className="choices">
        {q.choices.map((s, j) => (
          <button
            key={j}
            aria-pressed={a[0] === String(j)}
            onClick={() => change([String(j)])}
          >
            <b>{"أبجد"[j]}</b>
            <Text s={s} />
          </button>
        ))}
      </div>
    );
  return (
    <div className="edit">
      <div className="fields">
        {q.fields.map((s, j) => (
          <label key={j} className={active === j ? "active" : ""}>
            <strong>
              <Text s={s} />
            </strong>
            <div>
              <textarea
                dir="auto"
                ref={(el) => {
                  refs.current[j] = el;
                }}
                onFocus={() => set(j)}
                placeholder="اكتب هنا…"
                maxLength={500}
                value={a[j]}
                onChange={(e) =>
                  update(j, e.target.value.replace(/[\\$]/g, ""))
                }
              />
              <Preview s={a[j]} />
            </div>
          </label>
        ))}
      </div>
      <div className="pad">
        <div>
          <Sigma /> لوحة الكتابة الرياضية
        </div>
        {rows.map(([label, row]) => (
          <section key={label}>
            <small>{label}</small>
            <div dir="ltr">
              {row.split(" ").map((v) => (
                <button
                  key={v}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insert(v)}
                >
                  {v === "⌫" ? (
                    <Delete size={19} />
                  ) : (
                    <MathText
                      s={
                        v === "^()"
                          ? "x^2"
                          : v === "√()"
                            ? "√x"
                            : v === "/"
                              ? "a/b"
                              : v
                      }
                    />
                  )}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
