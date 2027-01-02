import katex from "katex";
import { useRef, useState } from "react";
import { Delete, Sigma } from "lucide-react";
import { items } from "./exam";

function tex(s: string) {
  let r = s
    .replace(/[\\${}&#%_~]/g, "")
    .replace(/−/g, "-")
    .replace(/([A-Z])̂/g, "\\hat{$1}")
    .replace(
      /√\(([^()]+)\)|√([\d.]+|[a-z])/gi,
      (_, a, b) => `\\sqrt{${a || b}}`,
    )
    .replace(/\^\(([^()]+)\)|\^(-?[0-9]+)/g, (_, a, b) => `^{${a || b}}`);
  const frac =
    /(\([^()]+\)(?:\^\{[^}]+\})?|[\d.A-Za-z]+(?:\^\{[^}]+\})?)\/(\([^()]+\)|[\d.A-Za-z]+(?:\^\{[^}]+\})?)/g;
  for (let k = 0; k < 3; k++) {
    const n = r.replace(frac, "\\dfrac{$1}{$2}");
    if (n === r) break;
    r = n;
  }
  return r
    .replace(/cm/g, "\\,\\mathrm{cm}")
    .replace(/∥/g, "\\parallel ")
    .replace(/≅/g, "\\cong ")
    .replace(/△/g, "\\triangle ")
    .replace(/∠/g, "\\angle ");
}
export function MathText({ s }: { s: string }) {
  const raw = s.startsWith("!");
  try {
    return (
      <bdi
        dir="ltr"
        className="math"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(raw ? s.slice(1) : tex(s), {
            strict: "ignore",
            maxSize: 8,
          }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s.replace(/[\\$!]/g, "")}</bdi>;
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

/* ---------------- diagrams ---------------- */
function Lbl({
  x,
  y,
  s,
  c = "#14281d",
  w = 40,
}: {
  x: number;
  y: number;
  s: string;
  c?: string;
  w?: number;
}) {
  return (
    <foreignObject x={x - w / 2} y={y - 16} width={w} height="32">
      <div style={{ textAlign: "center", lineHeight: "32px", color: c }}>
        <MathText s={s} />
      </div>
    </foreignObject>
  );
}
const Arrows = ({ id }: { id: string }) => (
  <defs>
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="5"
      refY="5"
      markerWidth="7"
      markerHeight="7"
      orient="auto-start-reverse"
    >
      <path d="M0 1L9 5L0 9Z" fill="#4b6354" />
    </marker>
  </defs>
);
function Triangle() {
  const dim = {
    stroke: "#4b6354",
    strokeWidth: 1.4,
    markerStart: "url(#ta)",
    markerEnd: "url(#ta)",
  };
  return (
    <svg
      className="figure"
      direction="ltr"
      viewBox="0 -14 350 374"
      aria-label="الشكل المرافق"
    >
      <Arrows id="ta" />
      <g stroke="#14281d" strokeWidth="2.4" fill="none" strokeLinejoin="round">
        <path d="M80 300V28L284 300Z" />
        <path d="M80 202.08H210.56" />
        <path d="M80 300L210.56 202.08" />
      </g>
      <g stroke="#b4452a" strokeWidth="2" fill="none">
        <path d="M80 290H90V300" />
        <path d="M80 192.08H90V202.08" />
      </g>
      <path d="M40 28V300" {...dim} />
      <path d="M80 328H284" {...dim} />
      <path d="M116.8 0.4L320.8 272.4" {...dim} />
      <Lbl x={24} y={164} s="8" w={30} />
      <Lbl x={182} y={346} s="6" w={30} />
      <Lbl x={234} y={124} s="10" w={36} />
      <Lbl x={130} y={126} s="6.4" w={44} />
      <Lbl x={62} y={20} s="A" w={30} />
      <Lbl x={62} y={314} s="B" w={30} />
      <Lbl x={300} y={314} s="C" w={30} />
      <Lbl x={62} y={202} s="N" w={30} />
      <Lbl x={236} y={198} s="M" w={26} />
    </svg>
  );
}
function Parallelogram() {
  const dim = {
    stroke: "#4b6354",
    strokeWidth: 1.4,
    markerStart: "url(#pa)",
    markerEnd: "url(#pa)",
  };
  return (
    <svg
      className="figure"
      direction="ltr"
      viewBox="0 0 360 320"
      aria-label="الشكل المرافق"
    >
      <Arrows id="pa" />
      <g stroke="#14281d" strokeWidth="2.4" fill="none" strokeLinejoin="round">
        <path d="M70 250H286L314.8 145.92H98.8Z" />
        <path d="M127.6 41.85L70 250" />
        <path d="M127.6 41.85L286 250" />
        <path d="M98.8 145.92L178 250" />
      </g>
      <g stroke="#b4452a" strokeWidth="2" fill="none">
        <path d="M119 256L123 244M125 256L129 244" />
        <path d="M227 256L231 244M233 256L237 244" />
      </g>
      <path d="M41.1 242L69.9 137.9" {...dim} />
      <path d="M70 284H286" {...dim} />
      <Lbl x={24} y={192} s="3 cm" w={46} />
      <Lbl x={178} y={304} s="6 cm" w={46} />
      <Lbl x={114} y={32} s="M" w={30} />
      <Lbl x={86} y={150} s="A" w={30} />
      <Lbl x={210} y={130} s="K" w={30} />
      <Lbl x={332} y={146} s="D" w={30} />
      <Lbl x={56} y={264} s="B" w={30} />
      <Lbl x={178} y={268} s="N" w={30} />
      <Lbl x={302} y={266} s="C" w={30} />
    </svg>
  );
}
export function Diagram({ kind }: { kind?: "tri" | "par" }) {
  if (kind === "tri") return <Triangle />;
  if (kind === "par") return <Parallelogram />;
  return null;
}

/* ---------------- editor ---------------- */
const digits = "0 1 2 3 4 5 6 7 8 9";
const rows: Record<string, [string, string]> = {
  sym: ["رموز", "x a b √() ^() / < > ≤ ≥"],
  ops: ["عمليات", `= + − × ÷ ( ) . ${digits} ⌫`],
  opsCm: ["عمليات", `= + − × ÷ ( ) . cm ${digits} ⌫`],
  geo4: ["هندسة", "A B C M N ∥ ⊥ [ ]"],
  geo8: ["هندسة", "A B C D K M N ∠ ∥ ≅ ∈ [ ] cm"],
};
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
            {q.s !== 1 && <b>{"ABCD"[j]}</b>}
            <Text s={s} />
          </button>
        ))}
      </div>
    );
  const math = q.pad.length > 0;
  return (
    <div className={"edit" + (math ? "" : " solo")}>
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
              {math && <Preview s={a[j]} />}
            </div>
          </label>
        ))}
      </div>
      {math && (
        <div className="pad">
          <div>
            <Sigma /> لوحة الكتابة الرياضية
          </div>
          {q.pad.map((k) => (
            <section key={k}>
              <small>{rows[k][0]}</small>
              <div dir="ltr">
                {rows[k][1].split(" ").map((v) => (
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
      )}
    </div>
  );
}
