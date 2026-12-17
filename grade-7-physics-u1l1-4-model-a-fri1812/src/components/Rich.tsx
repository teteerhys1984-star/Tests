import katex from "katex";
import "../styles/katex/katex.css";
import { memo } from "react";

const cache = new Map<string, string>();

function render(tex: string, display: boolean): string {
  const key = (display ? "D:" : "I:") + tex;
  let html = cache.get(key);
  if (!html) {
    html = katex.renderToString(tex, { throwOnError: false, displayMode: display, output: "html", strict: "ignore" });
    cache.set(key, html);
  }
  return html;
}

/** عرض KaTeX مباشرة (معزول LTR) */
export const Tex = memo(function Tex({ tex, display = false, className = "" }: { tex: string; display?: boolean; className?: string }) {
  return (
    <span
      dir="ltr"
      className={`tex-iso ${display ? "tex-display" : ""} ${className}`}
      dangerouslySetInnerHTML={{ __html: render(tex, display) }}
    />
  );
});

/** نص عربي يتضمن معادلات بين علامتي $...$ (أو $$...$$) تُعرض بـ KaTeX */
export const Rich = memo(function Rich({ text, className = "" }: { text: string; className?: string }) {
  const out: React.ReactNode[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<span key={i++}>{text.slice(last, m.index)}</span>);
    if (m[1] !== undefined) out.push(<Tex key={i++} tex={m[1]} display />);
    else out.push(<Tex key={i++} tex={m[2]} />);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<span key={i++}>{text.slice(last)}</span>);
  return <span className={className}>{out}</span>;
});
