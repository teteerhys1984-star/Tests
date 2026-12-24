import katex from "katex";
import { Fragment, type ReactNode } from "react";

const cache = new Map<string, string>();
export function texHtml(tex: string, block = false): string {
  const k = (block ? "B" : "I") + tex;
  let h = cache.get(k);
  if (!h) {
    h = katex.renderToString(tex, { throwOnError: false, displayMode: block, output: "html", strict: "ignore" });
    cache.set(k, h);
  }
  return h;
}

export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  return <span dir="ltr" className={block ? "tex tex-block" : "tex"} dangerouslySetInnerHTML={{ __html: texHtml(tex, block) }} />;
}

const LTR_RUN = /([A-Za-z0-9][A-Za-z0-9.,/·%+\-×÷=′'_⁻¹²₁₂ ]*[A-Za-z0-9′'⁻¹²₁₂]|[A-Za-z0-9])/g;

/** Wrap Latin/digit runs inside Arabic text so they never get reordered. */
function ltrRuns(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(LTR_RUN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    out.push(<bdi key={keyBase + "l" + i++} className="ltr" dir="ltr">{m[0]}</bdi>);
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Rich text: $tex$ => KaTeX (always LTR), **bold**, \n => line break. $$tex$$ => display. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);
  return (
    <span className={className}>
      {parts.map((p, i) => {
        if (p.startsWith("$$")) return <Tex key={i} tex={p.slice(2, -2)} block />;
        if (p.startsWith("$")) return <Tex key={i} tex={p.slice(1, -1)} />;
        const lines = p.split("\n");
        return (
          <Fragment key={i}>
            {lines.map((ln, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {ln.split(/(\*\*[^*]+\*\*)/g).map((s, k) =>
                  s.startsWith("**") ? <strong key={k}>{ltrRuns(s.slice(2, -2), `${i}${j}${k}`)}</strong> : <Fragment key={k}>{ltrRuns(s, `${i}${j}${k}`)}</Fragment>
                )}
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </span>
  );
}

const LRI = "\u2066";
const PDI = "\u2069";
/** For <option> text (plain strings): isolate Latin/digit runs. */
export function iso(text: string): string {
  return text.replace(LTR_RUN, (m) => LRI + m + PDI);
}

/** Convert rich text (with $tex$) into plain readable text (for TXT reports). */
export function plain(text: string): string {
  return text
    .replace(/\$\$?([^$]+)\$\$?/g, (_, t: string) => texToPlain(t))
    .replace(/\*\*/g, "");
}
const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄" };
export function texToPlain(t: string): string {
  let s = t;
  s = s.replace(/\\text\{([^}]*)\}/g, "$1").replace(/\\mathrm\{([^}]*)\}/g, "$1");
  s = s.replace(/\\vec\{([^}]*)\}/g, "$1⃗").replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)");
  s = s.replace(/_\{?([0-4])\}?/g, (_, d: string) => SUB[d]).replace(/_\{([^}]*)\}/g, "_$1").replace(/\^\{-1\}/g, "⁻¹").replace(/\^\{?2\}?/g, "²");
  s = s.replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\cdot/g, "·").replace(/\\Rightarrow/g, "⇒").replace(/\\rightarrow/g, "→").replace(/\\leftarrow/g, "←").replace(/\\prime/g, "′").replace(/\\approx/g, "≈").replace(/\\circ/g, "°");
  s = s.replace(/\\[,;: !]/g, " ").replace(/\\quad/g, "  ").replace(/[{}]/g, "");
  return s.replace(/\s+/g, " ").trim();
}
