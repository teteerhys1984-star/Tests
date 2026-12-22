import { useMemo } from "react";
import katex from "katex";

/** String.raw — write LaTeX without doubling backslashes */
export const r = String.raw;

export function M({ t, block = false }: { t: string; block?: boolean }) {
  const html = useMemo(
    () =>
      katex.renderToString(t, {
        throwOnError: false,
        displayMode: block,
        strict: false,
        trust: false,
      }),
    [t, block]
  );
  if (block) return <div className="math-block" dangerouslySetInnerHTML={{ __html: html }} />;
  return <span className="ltr-iso" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Rich Arabic text: $inline math$, $$display math$$ and **bold** */
export function R({ t }: { t: string }) {
  const parts = t.split(/(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.startsWith("$$")) return <M key={i} block t={p.slice(2, -2)} />;
        if (p.startsWith("$")) return <M key={i} t={p.slice(1, -1)} />;
        if (p.startsWith("**")) return <strong key={i} className="font-semibold text-[#1a2440]"><R t={p.slice(2, -2)} /></strong>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

/** a phone number / latin run isolated as LTR */
export function Ltr({ children }: { children: React.ReactNode }) {
  return <span className="num-ltr">{children}</span>;
}
