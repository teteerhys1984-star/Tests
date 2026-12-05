import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { splitRich } from "../lib/grading";

/** Renders a LaTeX string through KaTeX with true LTR isolation inside RTL Arabic text. */
export function K({ t, block = false, className = "" }: { t: string; block?: boolean; className?: string }) {
  const html = useMemo(
    () =>
      katex.renderToString(t, {
        throwOnError: false,
        displayMode: block,
        output: "html",
        strict: false,
        trust: false,
      }),
    [t, block]
  );
  return (
    <span
      dir="ltr"
      className={"kx " + className}
      style={{ direction: "ltr", unicodeBidi: "isolate" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Rich Arabic text: every {{...}} segment is rendered as isolated LTR KaTeX. */
export function RT({ t, className = "" }: { t: string; className?: string }) {
  const segs = useMemo(() => splitRich(t), [t]);
  return (
    <span className={className}>
      {segs.map((s, i) => (s.m ? <K key={i} t={s.t} /> : <span key={i}>{s.t}</span>))}
    </span>
  );
}
