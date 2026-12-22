import { Fragment, useMemo } from "react";
import katex from "katex";

function render(tex: string, display: boolean) {
  return katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: false,
    output: "html",
  });
}

/** Math expression — always LTR. */
export function M({ tex, display = false, className = "" }: { tex: string; display?: boolean; className?: string }) {
  const html = useMemo(() => render(tex, display), [tex, display]);
  return (
    <span
      dir="ltr"
      className={`${display ? "math-block" : "math-inline"} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;

function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <strong key={i} className="font-semibold text-tealdeep">{p}</strong> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

/** Arabic text with embedded $inline$ / $$display$$ math and **bold**. */
export function T({ children, className = "" }: { children: string; className?: string }) {
  const parts = useMemo(() => children.split(SPLIT).filter((x) => x !== ""), [children]);
  return (
    <span className={`whitespace-pre-line ${className}`}>
      {parts.map((p, i) => {
        if (p.startsWith("$$")) return <M key={i} tex={p.slice(2, -2).trim()} display />;
        if (p.startsWith("$")) return <M key={i} tex={p.slice(1, -1).trim()} />;
        let txt = p;
        if (i > 0 && parts[i - 1].startsWith("$$")) txt = txt.replace(/^\s+/, "");
        if (i < parts.length - 1 && parts[i + 1].startsWith("$$")) txt = txt.replace(/\s+$/, "");
        if (!txt) return null;
        return <Rich key={i} text={txt} />;
      })}
    </span>
  );
}
