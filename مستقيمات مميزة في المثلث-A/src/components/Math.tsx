import { Children, cloneElement, isValidElement, memo, useMemo, type ReactElement, type ReactNode } from "react";
import katex from "katex";

const cache = new Map<string, string>();

const macros = {
  "\\cm": "\\,\\text{cm}",
  "\\cmsq": "\\,\\text{cm}^{2}",
  "\\deg": "^{\\circ}",
  "\\seg": "\\left[#1\\right]",
  "\\drt": "\\left(#1\\right)",
};

function renderMath(src: string, display: boolean): string {
  const key = (display ? "D" : "I") + src;
  let html = cache.get(key);
  if (html === undefined) {
    try {
      html = katex.renderToString(src, {
        displayMode: display,
        throwOnError: false,
        strict: "ignore",
        macros: { ...macros },
        trust: false,
      });
    } catch {
      html = src;
    }
    cache.set(key, html);
  }
  return html;
}

/** Inline math — always LTR and bidi-isolated. */
export const M = memo(function M({ children, className = "" }: { children: string; className?: string }) {
  const html = useMemo(() => renderMath(children, false), [children]);
  return <span className={`m-in ${className}`} dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Display math — centred block, LTR. */
export const MB = memo(function MB({ children, className = "" }: { children: string; className?: string }) {
  const html = useMemo(() => renderMath(children, true), [children]);
  return <span className={`m-block ${className}`} dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
});

const SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;

function mathParts(seg: string, keyPrefix: string): ReactNode[] {
  const kids: ReactNode[] = [];
  seg.split(SPLIT).forEach((chunk, i) => {
    if (!chunk) return;
    if (chunk.startsWith("$$")) kids.push(<MB key={`${keyPrefix}-${i}`}>{chunk.slice(2, -2).trim()}</MB>);
    else if (chunk.startsWith("$")) kids.push(<M key={`${keyPrefix}-${i}`}>{chunk.slice(1, -1).trim()}</M>);
    else kids.push(<span key={`${keyPrefix}-${i}`}>{chunk}</span>);
  });
  return kids;
}

function richText(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  s.split("**").forEach((seg, bi) => {
    if (!seg) return;
    const kids = mathParts(seg, String(bi));
    out.push(
      bi % 2 === 1 ? (
        <strong key={`b${bi}`} className="font-semibold text-ink">
          {kids}
        </strong>
      ) : (
        <span key={`b${bi}`}>{kids}</span>
      ),
    );
  });
  return out;
}

/**
 * Rich Arabic text with inline $math$, display $$math$$ and **bold**.
 * Every digit and symbol lives inside math so KaTeX typesets it.
 */
export const Tx = memo(function Tx({ children, className }: { children: string; className?: string }) {
  const nodes = useMemo(() => richText(children), [children]);
  return <span className={className}>{nodes}</span>;
});

export const r = String.raw;

/* ------------------------------------------------------------------ */
/*  Auto-typeset: converts raw "$…$" strings found in plain DOM nodes  */
/* ------------------------------------------------------------------ */
const PASS = new Set<unknown>();
export function allowAuto(...types: unknown[]) {
  types.forEach((t) => PASS.add(t));
}

function auto(node: ReactNode): ReactNode {
  if (typeof node === "string") {
    return node.includes("$") || node.includes("**") ? <Tx>{node}</Tx> : node;
  }
  if (Array.isArray(node)) return Children.map(node, auto);
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    const ok = typeof el.type === "string" || PASS.has(el.type);
    if (!ok || el.props.children === undefined) return node;
    return cloneElement(el, undefined, ...Children.toArray(el.props.children).map(auto));
  }
  return node;
}

export function AM({ children }: { children: ReactNode }) {
  return <>{auto(children)}</>;
}

/** Wrap a tab body so that stray $math$ in plain elements is typeset. */
export function amWrap(f: () => ReactNode) {
  return () => <AM>{f()}</AM>;
}
