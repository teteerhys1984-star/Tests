import katex from "katex";
import "katex/dist/katex.min.css";
import { Fragment, useMemo } from "react";

export const KATEX_MACROS: Record<string, string> = {
  "\\Nw": "\\,\\mathrm{N}",
  "\\Cm": "\\,\\mathrm{cm}",
  "\\Mt": "\\,\\mathrm{m}",
  "\\Cb": "\\,\\mathrm{C}",
};

function render(tex: string, display: boolean): string {
  return katex.renderToString(tex, {
    throwOnError: false,
    displayMode: display,
    output: "html",
    macros: { ...KATEX_MACROS },
    strict: "ignore",
  });
}

/** عرض سطر يحتوي نصاً عربياً وصيغاً بين $...$ ؛ كل صيغة معزولة اتجاهياً LTR */
function Line({ text }: { text: string }) {
  const parts = text.split("$");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <bdi key={i} dir="ltr" className="math-iso" dangerouslySetInnerHTML={{ __html: render(p, false) }} />
        ) : (
          <Fragment key={i}>{p}</Fragment>
        )
      )}
    </>
  );
}

export function Rich({ text, className = "", wrap = false }: { text: string; className?: string; wrap?: boolean }) {
  className = `${className} ${wrap ? "wrapmath" : ""}`;
  const lines = useMemo(() => text.split("\n"), [text]);
  if (lines.length === 1) {
    return (
      <span className={className}>
        <Line text={lines[0]} />
      </span>
    );
  }
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span key={i} className="rich-line">
          <Line text={l} />
        </span>
      ))}
    </span>
  );
}

/** تحويل LaTeX المستخدم في الأسئلة إلى نص عادي مقروء (لتقرير TXT) */
export function toPlain(text: string): string {
  const mathToPlain = (m: string): string => {
    let s = m;
    s = s.replace(/\\Nw/g, " N").replace(/\\Cm/g, " cm").replace(/\\Mt/g, " m").replace(/\\Cb/g, " C");
    s = s.replace(/\\mathrm\{([^}]*)\}/g, "$1");
    s = s.replace(/\\left|\\right/g, "");
    for (let i = 0; i < 3; i++) s = s.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)").replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
    s = s.replace(/\\vec\{?\\?([A-Za-z]+)\}?/g, "$1→").replace(/\\vec\s*([A-Za-z])/g, "$1→");
    s = s.replace(/\\overrightarrow\{([^}]*)\}/g, "$1→");
    const map: Record<string, string> = {
      "\\times": "×", "\\cdot": "·", "\\neq": "≠", "\\approx": "≈", "\\Rightarrow": "⇒", "\\mu": "µ", "\\propto": "∝",
      "\\perp": "⊥", "\\div": "÷", "\\,": " ", "\\ ": " ", "\\{": "{", "\\}": "}", "\\leq": "≤", "\\geq": "≥",
    };
    for (const [k, v] of Object.entries(map)) s = s.split(k).join(v);
    s = s.replace(/\^\{([^{}]*)\}/g, "^($1)").replace(/_\{([^{}]*)\}/g, "_$1");
    const SUPM: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
    const SUBM: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
    s = s.replace(/\^\((-?\d+)\)/g, (_m, d: string) => [...d].map((c) => SUPM[c]).join(""));
    s = s.replace(/\^(-?\d)/g, (_m, d: string) => [...d].map((c) => SUPM[c]).join(""));
    s = s.replace(/_(\d)/g, (_m, d: string) => SUBM[d]);
    s = s.replace(/\\[a-zA-Z]+/g, "");
    s = s.replace(/[{}]/g, "");
    return s.replace(/\s+/g, " ").trim();
  };
  return text
    .split("\n")
    .map((ln) => ln.split("$").map((p, i) => (i % 2 === 1 ? mathToPlain(p) : p)).join(""))
    .join("\n");
}
