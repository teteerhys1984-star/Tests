import { memo, useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import type { Rich } from "../data/exam";
import { texToPlain } from "../lib/rich";

export const TeX = memo(function TeX({ children, display = false, className = "" }: { children: string; display?: boolean; className?: string }) {
  const html = useMemo(
    () => katex.renderToString(children, { displayMode: display, throwOnError: false, strict: "ignore", output: "html" }),
    [children, display],
  );
  return (
    <span
      className={`${display ? "math-display" : "math-inline"} ${className}`}
      dir="ltr"
      aria-label={texToPlain(children)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

export function RichText({ children, className = "" }: { children: Rich; className?: string }) {
  const parts = useMemo(() => {
    const output: { key: number; tex: boolean; value: string }[] = [];
    const pattern = /\[\[([\s\S]*?)\]\]/g;
    let cursor = 0;
    let match: RegExpExecArray | null;
    let key = 0;
    while ((match = pattern.exec(children)) !== null) {
      if (match.index > cursor) output.push({ key: key++, tex: false, value: children.slice(cursor, match.index) });
      output.push({ key: key++, tex: true, value: match[1] });
      cursor = match.index + match[0].length;
    }
    if (cursor < children.length) output.push({ key: key++, tex: false, value: children.slice(cursor) });
    return output;
  }, [children]);

  return (
    <span className={className} dir="rtl">
      {parts.map((part) => part.tex ? <TeX key={part.key}>{part.value}</TeX> : <span key={part.key}>{part.value}</span>)}
    </span>
  );
}
