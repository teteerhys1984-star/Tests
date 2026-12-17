import { memo, useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export function renderTex(tex: string, display = false): string {
  try {
    return katex.renderToString(tex, { throwOnError: false, strict: false, displayMode: display, output: "html" });
  } catch {
    return "";
  }
}

export const Tex = memo(function Tex({ tex, display = false, className = "" }: { tex: string; display?: boolean; className?: string }) {
  const html = useMemo(() => renderTex(tex, display), [tex, display]);
  return <span dir="ltr" className={`mathspan ${display ? "block text-center my-1" : ""} ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** نص عربي RTL تتخلله عبارات رياضية بين علامتي $ ... $ تُعرض LTR عبر KaTeX */
export const Rich = memo(function Rich({ text, className = "" }: { text: string; className?: string }) {
  const nodes = useMemo(() => {
    const out: { m: boolean; s: string }[] = [];
    text.split(/(\$[^$]+\$)/g).forEach((chunk) => {
      if (!chunk) return;
      if (chunk.length > 1 && chunk.startsWith("$") && chunk.endsWith("$")) out.push({ m: true, s: chunk.slice(1, -1) });
      else out.push({ m: false, s: chunk });
    });
    return out;
  }, [text]);
  return (
    <span className={className}>
      {nodes.map((n, i) =>
        n.m ? (
          <Tex key={i} tex={n.s} />
        ) : (
          n.s.split("\n").map((ln, j, arr) => (
            <span key={`${i}-${j}`}>
              {ln}
              {j < arr.length - 1 && <br />}
            </span>
          ))
        ),
      )}
    </span>
  );
});
