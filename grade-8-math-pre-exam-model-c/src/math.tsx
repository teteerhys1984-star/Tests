import katex from "katex";
import { useRef, useState } from "react";
import { Delete, Sigma } from "lucide-react";
import { Figure, items, letters } from "./exam";

/* ---------- typed text → LaTeX (for the live preview and the keyboard labels) ---------- */
const symbols: Record<string, string> = {
  "−": "-", "-": "-", "×": "\\times ", "*": "\\times ", "÷": "\\div ", "π": "\\pi ", "≤": "\\le ", "≥": "\\ge ",
  "∠": "\\angle ", "∥": "\\parallel ", "⊥": "\\perp ", "≅": "\\cong ", "∈": "\\in ", "°": "{}^{\\circ}",
  "²": "^{2}", "³": "^{3}", " ": "\\ ",
};
const bare = (a: string) => (a.startsWith("\\left(") && a.endsWith("\\right)") ? a.slice(6, -7) : a);

export function toTex(input: string): string {
  const s = input.replace(/[\\${}&#%_~]/g, "");
  let i = 0;
  const skip = () => {
    while (s[i] === " ") i++;
  };
  function atom(): string {
    const rest = s.slice(i);
    const word = rest.match(/^cm(?![a-z])/) ?? rest.match(/^[A-Za-z0-9.']+/);
    if (word) {
      i += word[0].length;
      return word[0] === "cm" ? "\\,\\mathrm{cm}" : word[0].replace(/cm$/, "\\,\\mathrm{cm}");
    }
    const c = s[i++] ?? "";
    if (c === "(") {
      const inner = list(")");
      if (s[i] === ")") {
        i++;
        return `\\left(${inner}\\right)`;
      }
      return "(" + inner;
    }
    if (c === "√") {
      skip();
      return `\\sqrt{${i < s.length ? bare(atom()) : ""}}`;
    }
    return symbols[c] ?? c;
  }
  function list(end: string): string {
    const out: string[] = [];
    while (i < s.length && s[i] !== end) {
      const c = s[i];
      if (c === "^") {
        i++;
        skip();
        const sign = s[i] === "-" || s[i] === "−" ? (i++, "-") : "";
        const e = i < s.length && s[i] !== end ? bare(atom()) : "\\square ";
        out.push(`${out.pop() ?? "{}"}^{${sign}${e}}`);
      } else if (c === "/") {
        i++;
        skip();
        const top = out.pop() ?? "\\square ";
        const sign = s[i] === "-" || s[i] === "−" ? (i++, "-") : "";
        let bottom = i < s.length && s[i] !== end ? atom() : "\\square ";
        if (s[i] === "^") {
          i++;
          const neg = s[i] === "-" || s[i] === "−" ? (i++, "-") : "";
          bottom += `^{${neg}${i < s.length ? bare(atom()) : "\\square "}}`;
        }
        out.push(`\\dfrac{${bare(top)}}{${sign}${bare(bottom)}}`);
      } else out.push(atom());
    }
    return out.join("");
  }
  let result = "";
  while (i < s.length) {
    result += list(")");
    if (s[i] === ")") {
      result += ")";
      i++;
    }
  }
  return result;
}

export function MathText({ s }: { s: string }) {
  try {
    return (
      <bdi
        dir="ltr"
        className="math"
        dangerouslySetInnerHTML={{ __html: katex.renderToString(s, { strict: "ignore", maxSize: 8 }) }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s.replace(/\\[a-z]+|[\\{}$]/gi, "")}</bdi>;
  }
}

/** Exam text: odd $…$ segments are mathematics. */
export function Text({ s }: { s: string }) {
  return <>{s.split("$").map((v, j) => (j % 2 ? <MathText key={j} s={v} /> : v))}</>;
}

/** Student text: Arabic stays RTL, everything else is typeset as an LTR expression. */
export function Preview({ s }: { s: string }) {
  return (
    <div className="preview">
      {s.split("\n").map((line, l) => (
        <div key={l} dir={/[ء-ي]/.test(line) ? "rtl" : "ltr"}>
          {line
            .split(/([ء-يً-ْ،؛؟]+(?: [ء-يً-ْ،؛؟]+)*)/)
            .map((v, i) => (i % 2 ? v : v.trim() ? <MathText key={i} s={toTex(v.trim())} /> : v))}
        </div>
      ))}
    </div>
  );
}

/* ---------- figures, traced from the paper's coordinates ---------- */
type Label = [string, number, number];
const figures: Record<Figure, { box: string; lines: string; inner: string; marks: string; labels: Label[]; dot?: [number, number]; alt: string }> = {
  parallelogram: {
    box: "40 0 290 180",
    lines: "M107 146H296L260 35H70Z",
    inner: "M107 146L260 35M70 35L296 146",
    marks: "",
    dot: [183, 90.5],
    labels: [["A", 98, 164], ["B", 306, 164], ["C", 262, 18], ["D", 62, 18], ["O", 183, 72]],
    alt: "متوازي الأضلاع ABCD، D أعلى اليسار و C أعلى اليمين و A أسفل اليسار و B أسفل اليمين، يتقاطع قطراه في O",
  },
  thales: {
    box: "0 0 290 165",
    lines: "M112 25L30 134H258Z",
    inner: "M58 97H209",
    marks: "M134 92L142 97L134 102M132 129L140 134L132 139",
    labels: [["A", 112, 9], ["B", 18, 146], ["C", 270, 146], ["M", 38, 95], ["N", 229, 95]],
    alt: "المثلث ABC فيه M على AB و N على AC والمستقيم MN يوازي BC",
  },
  isosceles: {
    box: "0 0 292 210",
    lines: "M146 28L30 176H262Z",
    inner: "M146 28V176M88 102H204",
    marks: "M112 61L122 69M54 135L64 143M180 61L170 69M238 135L228 143M85 170V182M91 170V182M201 170V182M207 170V182",
    labels: [["A", 146, 11], ["B", 16, 188], ["C", 276, 188], ["M", 146, 196], ["N", 70, 100], ["P", 222, 100]],
    alt: "المثلث ABC المتساوي الساقين، N منتصف AB و P منتصف AC و M منتصف BC",
  },
};
export function Diagram({ name }: { name: Figure }) {
  const d = figures[name];
  return (
    <svg className="figure" direction="ltr" viewBox={d.box} role="img" aria-label={d.alt}>
      <g stroke="#152e46" strokeWidth="1.9" fill="none">
        <path d={d.lines} />
        <path d={d.inner} />
        <path d={d.marks} />
      </g>
      {d.dot && <circle cx={d.dot[0]} cy={d.dot[1]} r="3" fill="#152e46" />}
      {d.labels.map(([s, x, y]) => (
        <foreignObject key={s} x={x - 18} y={y - 16} width="36" height="32">
          <div className="figure-label">
            <MathText s={s} />
          </div>
        </foreignObject>
      ))}
    </svg>
  );
}

/* ---------- answer editor + scientific keyboard ---------- */
const rows = [
  ["رموز", "x a b √() ^() / ° [ ]"],
  ["عمليات", "= + − × ÷ ( ) . 0 1 2 3 4 5 6 7 8 9 ⌫"],
  ["هندسة", "A B C D M N O P ∠ ∥ ⊥ ≅ ∈ cm"],
];
const keyTex: Record<string, string> = {
  "^()": "x^{2}", "√()": "\\sqrt{x}", "/": "\\dfrac{a}{b}", "°": "{}^{\\circ}", cm: "\\mathrm{cm}", "[": "[", "]": "]",
};

export function Editor({ i, a, change }: { i: number; a: string[]; change: (v: string[]) => void }) {
  const q = items[i];
  const [active, set] = useState(0);
  const refs = useRef<(HTMLTextAreaElement | null)[]>([]);
  function update(j: number, v: string) {
    change(a.map((s, l) => (l === j ? v : s)));
  }
  function insert(v: string) {
    const el = refs.current[active];
    if (!el) return;
    el.focus();
    let start = el.selectionStart;
    const end = el.selectionEnd;
    if (v === "⌫") {
      if (start === end) start = Math.max(0, start - 1);
      v = "";
    }
    const pos = start + v.length - Number(v.endsWith("()"));
    const next = el.value.slice(0, start) + v + el.value.slice(end);
    if (next.length > 500) return;
    update(active, next);
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }
  if (q.choices)
    return (
      <div className="choices">
        {q.choices.map((s, j) => (
          <button key={j} aria-pressed={a[0] === String(j)} onClick={() => change([String(j)])}>
            <b>{letters[j]}</b>
            <Text s={s} />
          </button>
        ))}
      </div>
    );
  return (
    <div className={q.pad ? "edit" : "edit no-pad"}>
      <div className="fields">
        {q.fields.map((s, j) => (
          <label key={j} className={active === j ? "active" : ""}>
            <strong>
              <Text s={s} />
            </strong>
            <div className={q.pad ? undefined : "plain-input"}>
              <textarea
                dir="auto"
                ref={(el) => {
                  refs.current[j] = el;
                }}
                onFocus={() => set(j)}
                placeholder="اكتب هنا…"
                maxLength={500}
                value={a[j]}
                onChange={(e) => update(j, e.target.value.replace(/[\\$]/g, ""))}
              />
              {q.pad && <Preview s={a[j]} />}
            </div>
          </label>
        ))}
      </div>
      {q.pad && (
        <div className="pad">
          <div>
            <Sigma /> لوحة الكتابة الرياضية
          </div>
          {rows.map(([name, row]) => (
            <section key={name}>
              <small>{name}</small>
              <div dir="ltr">
                {row.split(" ").map((v) => (
                  <button
                    type="button"
                    key={v}
                    aria-label={v === "⌫" ? "حذف" : v}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insert(v)}
                  >
                    {v === "⌫" ? <Delete size={19} /> : <MathText s={keyTex[v] ?? toTex(v)} />}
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
