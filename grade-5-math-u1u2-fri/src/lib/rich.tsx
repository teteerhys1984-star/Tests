import { useMemo } from "react";
import katex from "katex";

/**
 * عارض رياضيات: يعرض أي تعبير LaTeX عبر KaTeX داخل حاوية LTR معزولة
 * (direction: ltr + unicode-bidi: isolate) حتى لا يعكس السياق العربي الرموز.
 */
export function MathTex({
  tex,
  block = false,
  className = "",
}: {
  tex: string;
  block?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        strict: false,
        displayMode: block,
      });
    } catch {
      return tex;
    }
  }, [tex, block]);
  return (
    <span
      dir="ltr"
      className={`${block ? "math-block" : "math-ltr"} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * نص غني: كل مقطع محصور بين علامتَي `...` يُعامل كتعبير رياضي KaTeX،
 * وما عداه نص عربي عادي.
 */
export function Rich({ text, className = "" }: { text: string; className?: string }) {
  const segments = useMemo(() => text.split(/`([^`]+)`/g), [text]);
  return (
    <span className={className}>
      {segments.map((seg, i) =>
        i % 2 === 1 ? <MathTex key={i} tex={seg} /> : <span key={i}>{seg}</span>,
      )}
    </span>
  );
}
