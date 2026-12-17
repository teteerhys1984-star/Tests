import katex from "katex";
import { Fragment, memo, type ReactNode } from "react";

const cache = new Map<string, string>();

export function texHtml(tex: string, display: boolean): string {
  const key = (display ? "D:" : "I:") + tex;
  let out = cache.get(key);
  if (out === undefined) {
    out = katex.renderToString(tex, {
      displayMode: display,
      throwOnError: false,
      strict: "ignore",
      output: "html",
    });
    cache.set(key, out);
  }
  return out;
}

const MATH_SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;
/** مقاطع لاتينية/رقمية (أرقام، رموز، معادلات بسيطة) تُعزل LTR كي لا ينعكس ترتيبها داخل النص العربي */
const LATIN_RUN = /[A-Za-z0-9](?:[A-Za-z0-9.,+−\-–=×÷()/:% ]*[A-Za-z0-9)])?/g;

function isolateLatin(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(LATIN_RUN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    out.push(
      <span key={`${keyPrefix}-${i++}`} dir="ltr" className="ltr-iso">
        {m[0]}
      </span>,
    );
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** نص عربي مع صيغ KaTeX معزولة LTR */
export const Rich = memo(function Rich({ text }: { text: string }) {
  const parts = text.split(MATH_SPLIT);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
          return (
            <span
              key={i}
              dir="ltr"
              className="tex-display"
              dangerouslySetInnerHTML={{ __html: texHtml(part.slice(2, -2), true) }}
            />
          );
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          return (
            <span
              key={i}
              dir="ltr"
              className="tex-inline"
              dangerouslySetInnerHTML={{ __html: texHtml(part.slice(1, -1), false) }}
            />
          );
        }
        return <Fragment key={i}>{isolateLatin(part, String(i))}</Fragment>;
      })}
    </>
  );
});

/** نص لاتيني/أرقام معزول LTR */
export function Ltr({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={`ltr-iso ${className}`}>
      {children}
    </span>
  );
}
