/**
 * محرّر نصوص مبسّط: يدعم <sub> و<sup> و<b>، ويعزل المقاطع العلمية اللاتينية
 * في اتجاه LTR منفصل كي لا تختلّ قراءتها داخل الجملة العربية.
 */

import type { ReactNode } from "react";

const TAG_SPLIT = /(<\/?(?:sub|sup|b)>)/g;
const LATIN_RUN = /([A-Za-z0-9][A-Za-z0-9 .,()/=+\-*×÷°%:⁰¹²³⁴⁵⁶⁷⁸⁹−–]*)/g;

function renderText(chunk: string, keyPrefix: string): ReactNode[] {
  if (!chunk) return [];
  const out: ReactNode[] = [];
  const matches = chunk.match(LATIN_RUN);
  if (!matches) {
    out.push(<span key={`${keyPrefix}-a`}>{chunk}</span>);
    return out;
  }
  let lastIndex = 0;
  let i = 0;
  for (const m of matches) {
    const idx = chunk.indexOf(m, lastIndex);
    if (idx > lastIndex) {
      out.push(<span key={`${keyPrefix}-t${i}`}>{chunk.slice(lastIndex, idx)}</span>);
    }
    out.push(
      <span key={`${keyPrefix}-l${i}`} className="ltr" dir="ltr">
        {m}
      </span>
    );
    lastIndex = idx + m.length;
    i += 1;
  }
  if (lastIndex < chunk.length) {
    out.push(<span key={`${keyPrefix}-t${i}`}>{chunk.slice(lastIndex)}</span>);
  }
  return out;
}

export function Rich({ text }: { text: string }): ReactNode {
  const tokens = text.split(TAG_SPLIT);
  const nodes: ReactNode[] = [];
  const stack: Array<"sub" | "sup" | "b"> = [];
  let key = 0;

  for (const token of tokens) {
    if (token === "") continue;
    const open = token.match(/^<((?:\/)?)(sub|sup|b)>$/);
    if (open) {
      const [, closing, tag] = open;
      if (closing) {
        const idx = stack.lastIndexOf(tag as "sub" | "sup" | "b");
        if (idx >= 0) stack.splice(idx, 1);
      } else {
        stack.push(tag as "sub" | "sup" | "b");
      }
      continue;
    }
    const top = stack[stack.length - 1];
    const content = renderText(token, `k${key}`);
    key += 1;
    if (top === "sub") nodes.push(<sub key={`s${key}`}>{content}</sub>);
    else if (top === "sup") nodes.push(<sup key={`p${key}`}>{content}</sup>);
    else if (top === "b") nodes.push(<strong key={`b${key}`}>{content}</strong>);
    else nodes.push(<span key={`n${key}`}>{content}</span>);
  }

  return <>{nodes}</>;
}
