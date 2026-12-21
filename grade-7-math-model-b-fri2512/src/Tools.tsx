import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Delete, Undo2, Keyboard, ArrowLeft, ArrowRight } from "lucide-react";
import { fields, labels, type Work } from "./exam";
function math(s: string) {
  const tex =
    s === "a1/b1"
      ? "\\frac{a}{b}"
      : s === "a (b)/(c)"
        ? "a\\frac{b}{c}"
        : s
            .trim()
            .replace(/(\d) (?=\d)/g, "$1\\,")
            .replace(
              /(\d+(?:\.\d+)?|\([^()]+\))\/(\d+(?:\.\d+)?|\([^()]+\))/g,
              "\\frac{$1}{$2}",
            )
            .replace(/√\(([^()]*)\)/g, "\\sqrt{$1}")
            .replace(/\^\(([^()]*)\)/g, "^{$1}")
            .replace(/\^(\d+)/g, "^{$1}")
            .replace(/²/g, "^2")
            .replace(/³/g, "^3")
            .replace(/⁴/g, "^4")
            .replace(/₁/g, "_1")
            .replace(/₂/g, "_2")
            .replace(/°/g, "^{\\circ}")
            .replace(/km\/h|km|\bmin\b|\bh\b/g, "\\mathrm{$&}")
            .replace(/∠/g, "\\angle ")
            .replace(/∥/g, "\\parallel ")
            .replace(/⊥/g, "\\perp ");
  try {
    return (
      <bdi
        dir="ltr"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(tex, {
            output: "html",
            strict: "ignore",
          }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s}</bdi>;
  }
}
export function T({ v = "" }: { v?: string }) {
  return (
    <>
      {v
        .split(
          /([A-Za-z0-9₁₂²³⁴√°,.;=×÷+−*/^()[\]∠∥⊥<>≤≥≠-]+(?: +[A-Za-z0-9₁₂²³⁴√°,=×÷+−*/^()[\]∠∥⊥<>≤≥≠-]+)*)/g,
        )
        .map((s, i) => (
          <span key={i}>{i % 2 ? math(s) : s}</span>
        ))}
    </>
  );
}
export function Editor({
  i,
  w,
  change,
}: {
  i: number;
  w: Work;
  change: (k: string, v: string) => void;
}) {
  const fs = fields(i),
    [active, set] = useState(fs.at(-1)!),
    [cat, tab] = useState(0),
    refs = useRef<Record<string, HTMLTextAreaElement | null>>({}),
    history = useRef<Record<string, string[]>>({});
  function update(k: string, v: string) {
    (history.current[k] ??= []).push(w[k] || "");
    change(k, v);
  }
  function insert(t: string) {
    const el = refs.current[active]!,
      s = w[active] || "";
    let a = el.selectionStart,
      b = el.selectionEnd,
      z = t;
    if (t === "undo") {
      const last = history.current[active]?.pop();
      if (last !== undefined) change(active, last);
      el.focus();
      return;
    }
    if (t === "del") {
      if (a === b) a = Math.max(0, a - 1);
      z = "";
    }
    if (t === "left" || t === "right") {
      a = Math.max(0, a + (t === "left" ? -1 : 1));
      el.focus();
      el.setSelectionRange(a, a);
      return;
    }
    if (t === "a/b") z = s.slice(a, b) ? `(${s.slice(a, b)})/()` : "()/()";
    if (t === "mixed") z = " ()/()";
    if (t === "xⁿ") z = "^()";
    if (t === "√x") z = "√()";
    if (t === "( )") z = "(" + s.slice(a, b) + ")";
    update(active, s.slice(0, a) + z + s.slice(b));
    const pos =
      a +
      (z === " ()/()"
        ? 2
        : z === "()/()"
          ? 1
          : z.length - (z.endsWith("()") ? 1 : 0));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }
  const cats = [
      "الأعداد",
      "القوى والكسور",
      i >= 20 && i < 28 ? "الهندسة" : i >= 28 ? "الوحدات" : "الرموز",
    ],
    keys = [
      [
        "7",
        "8",
        "9",
        "÷",
        "(",
        "4",
        "5",
        "6",
        "×",
        ")",
        "1",
        "2",
        "3",
        "−",
        "=",
        "0",
        ".",
        ",",
        "+",
        ">",
      ],
      [
        "a/b",
        "²",
        "³",
        "⁴",
        "xⁿ",
        "√x",
        "mixed",
        "/",
        "( )",
        "[",
        "]",
        "<",
        ">",
        "≤",
        "≥",
        "≠",
      ],
      [
        "°",
        "∠",
        "∥",
        "⊥",
        ",",
        ...(i >= 20 && i < 28
          ? "ABCDEFIxy".split("")
          : i >= 28
            ? ["km", "h", "km/h", "min", "v", "d", "t"]
            : ["x", "y", "a", "b", "<", ">", "≤", "≥", "≠"]),
      ],
    ];
  return (
    <div className="workspace">
      <div className="pad">
        <strong>
          <Keyboard /> لوحة الرموز الرياضية
        </strong>
        <div className="tabs">
          {cats.map((c, j) => (
            <button
              className={cat === j ? "selected" : ""}
              key={c}
              onClick={() => tab(j)}
            >
              {c}
            </button>
          ))}
        </div>
        <div dir="ltr" className="keys">
          {keys[cat].map((t) => (
            <button
              key={t}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(t)}
            >
              {t === "mixed" ? (
                math("a (b)/(c)")
              ) : t === "xⁿ" ? (
                math("x^n")
              ) : t === "a/b" ? (
                math("a1/b1")
              ) : t === "√x" ? (
                math("√(x)")
              ) : (
                <T v={t} />
              )}
            </button>
          ))}
        </div>
        <div className="controls" dir="ltr">
          {["undo", "left", "right", "del"].map((t, j) => (
            <button
              key={t}
              aria-label={["تراجع", "يسار", "يمين", "حذف"][j]}
              onClick={() => insert(t)}
            >
              {[<Undo2 />, <ArrowLeft />, <ArrowRight />, <Delete />][j]}
            </button>
          ))}
        </div>
      </div>
      <div className="fields">
        {fs.map((k) => (
          <label key={k} className={active === k ? "on" : ""}>
            {labels[k]}
            <textarea
              maxLength={450}
              dir={
                k === "reason" || /[\u0600-\u06ff]/.test(w[k] || "")
                  ? "auto"
                  : "ltr"
              }
              rows={["notes", "steps", "reason"].includes(k) ? 3 : 1}
              ref={(el) => {
                refs.current[k] = el;
              }}
              value={w[k] || ""}
              placeholder="اكتب هنا…"
              onFocus={() => set(k)}
              onChange={(e) =>
                update(
                  k,
                  e.target.value
                    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
                    .replace(/[$\\]/g, ""),
                )
              }
            />
            {w[k] && (
              <div className="preview" dir="auto">
                <T v={w[k]} />
              </div>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}
export function Angles() {
  return (
    <svg className="diagram" direction="ltr" viewBox="0 0 400 210">
      <path d="M10 54H345M10 154H345" stroke="#193759" strokeWidth="2.5" />
      <path d="M132.35 201L223.28 6" stroke="#bf6514" strokeWidth="2.4" />
      <circle cx="200.9" cy="54" r="4" />
      <circle cx="154.27" cy="154" r="4" />
      {["(d₁)", "(d₂)", "(L)", "E", "F", "65°", "1", "2", "3"].map((v, j) => (
        <foreignObject
          key={v}
          x={[350, 350, 229, 182, 162, 214, 173, 171, 131][j]}
          y={[38, 138, 0, 21, 151, 22, 54, 121, 121][j]}
          width="50"
          height="35"
          color={j === 3 || j === 4 ? "#b32727" : "#152b46"}
        >
          <T v={v} />
        </foreignObject>
      ))}
    </svg>
  );
}
export function Grid({
  i,
  answers,
  change,
}: {
  i: number;
  answers: Work[];
  change?: (k: string, v: string) => void;
}) {
  const letters = i === 20 ? "ABCD" : "I",
    [tool, set] = useState(letters[0]),
    points: Record<string, number[]> = JSON.parse(answers[i].plot || "{}"),
    all: Record<string, number[]> = {
      ...JSON.parse(answers[20].plot || "{}"),
      ...points,
    },
    can = change && i <= 21;
  return (
    <div>
      {can && (
        <>
          <p>اختر النقطة ثم اضغط على موقعها في الشبكة.</p>
          <div className="row">
            {letters.split("").map((k) => (
              <button
                className={tool === k ? "primary" : ""}
                key={k}
                onClick={() => set(k)}
              >
                {k}
              </button>
            ))}
            <button
              onClick={() => {
                delete points[tool];
                change("plot", JSON.stringify(points));
              }}
            >
              مسح النقطة
            </button>
          </div>
        </>
      )}
      <svg
        className="diagram"
        direction="ltr"
        viewBox="0 0 360 280"
        style={{ cursor: can ? "crosshair" : "default" }}
        onClick={(e) => {
          if (!can) return;
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              e.currentTarget.getScreenCTM()!.inverse(),
            ),
            x = Math.round((p.x - 32) / 36),
            y = Math.round((240 - p.y) / 36);
          if (x >= 0 && x <= 8 && y >= 0 && y <= 6) {
            change("plot", JSON.stringify({ ...points, [tool]: [x, y] }));
            set(
              letters[Math.min(letters.length - 1, letters.indexOf(tool) + 1)],
            );
          }
        }}
      >
        {Array.from({ length: 8 }, (_, k) => (
          <g key={k}>
            <path
              d={
                `M${68 + k * 36} 24v216` +
                (k < 6 ? `M32 ${204 - k * 36}h288` : "")
              }
              stroke="#d2d8e4"
            />
            <foreignObject x={63 + k * 36} y="242" width="22" height="30">
              <T v={String(k + 1)} />
            </foreignObject>
            {k < 6 && (
              <foreignObject x="10" y={190 - k * 36} width="21" height="28">
                <T v={String(k + 1)} />
              </foreignObject>
            )}
          </g>
        ))}
        <path
          d="M28 14l4 -7 4 7M32 7V240H340l-7 -4m7 4l-7 4"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
        />
        <foreignObject x="42" y="-6" width="20" height="26">
          <T v="y" />
        </foreignObject>
        <foreignObject x="339" y="242" width="20" height="28">
          <T v="x" />
        </foreignObject>
        <foreignObject x="10" y="240" width="22" height="27">
          <T v="O" />
        </foreignObject>
        {["AB", "BC", "CD", "DA"].map(
          ([a, b]) =>
            all[a] &&
            all[b] && (
              <line
                key={a}
                x1={32 + 36 * all[a][0]}
                y1={240 - 36 * all[a][1]}
                x2={32 + 36 * all[b][0]}
                y2={240 - 36 * all[b][1]}
                stroke="#6741e6"
                strokeWidth="2"
              />
            ),
        )}
        {Object.entries(all).map(([k, [x, y]]) => (
          <g
            key={k}
            transform={`translate(${32 + x * 36},${240 - y * 36})`}
            fill="#5026c7"
          >
            <circle r="5" />
            <foreignObject x="4" y="-25" width="19" height="28">
              <T v={k} />
            </foreignObject>
          </g>
        ))}
      </svg>
    </div>
  );
}
