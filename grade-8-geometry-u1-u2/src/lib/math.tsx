import katex from "katex";
import { useMemo, type ReactNode } from "react";

/** Render a TeX string to HTML (errors swallowed so the UI never breaks). */
export function tex2html(tex: string): string {
  return katex.renderToString(tex, {
    throwOnError: false,
    strict: false,
    output: "html",
  });
}

const TEX_RE = /\$([^$]+)\$/g;

type Part = { kind: "txt" | "tex"; value: string };

/**
 * Rich text: Arabic prose with `$...$` math islands.
 * Every math island is structurally isolated (direction:ltr; unicode-bidi:isolate)
 * so RTL Arabic can never flip symbols, points, fractions or operators.
 */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = useMemo<Part[]>(() => {
    const out: Part[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    const re = new RegExp(TEX_RE.source, "g");
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push({ kind: "txt", value: text.slice(last, m.index) });
      out.push({ kind: "tex", value: m[1] });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ kind: "txt", value: text.slice(last) });
    return out;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.kind === "tex" ? (
          <span
            key={i}
            className="math-iso"
            dangerouslySetInnerHTML={{ __html: tex2html(p.value) }}
          />
        ) : (
          <span key={i}>{p.value}</span>
        )
      )}
    </span>
  );
}

/** Standalone centered math line (LTR). */
export function MathBlock({ tex, className }: { tex: string; className?: string }) {
  const html = useMemo(() => tex2html(tex), [tex]);
  return <div className={`math-block ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function richNodes(parts: string[]): ReactNode[] {
  return parts.map((p, i) => <Rich key={i} text={p} />);
}
