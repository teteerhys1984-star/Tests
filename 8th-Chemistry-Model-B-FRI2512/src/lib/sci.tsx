import React from "react";

/* ============================================================================
   Scientific text rendering
   ----------------------------------------------------------------------------
   Rich-text mini-markup used across the whole app:
     #H_2O#            -> chemical formula, isolated LTR
     @y = 2(n)^2@      -> mathematical expression, isolated LTR

   Formulas are rendered with KaTeX when it can be loaded from the CDN, and
   with a hand written <sub>/<sup> renderer otherwise, so sub/superscripts are
   always scientifically correct and never shown as raw markup.
============================================================================ */

let katexPromise: Promise<any> | null = null;
let katexModule: any = null;

function loadKatex(): Promise<any> {
  if (katexModule) return Promise.resolve(katexModule);
  if (katexPromise) return katexPromise;
  katexPromise = new Promise((resolve) => {
    const existing = (window as any).katex;
    if (existing) {
      katexModule = existing;
      resolve(existing);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js";
    script.integrity =
      "sha384-7zkQWkzuo3B5mTepMUcHkMB5jZaolc2xDwL6VFqjFALcbeS9Ggm/Yr2r3Dy4lfFg";
    script.crossOrigin = "anonymous";
    script.onload = () => {
      katexModule = (window as any).katex ?? null;
      resolve(katexModule);
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
  return katexPromise;
}

let katexReady = typeof window !== "undefined" && !!(window as any).katex;
const listeners = new Set<() => void>();

export function useKatex() {
  const [ready, setReady] = React.useState(katexReady);
  React.useEffect(() => {
    if (ready) return;
    let alive = true;
    loadKatex().then((mod) => {
      if (mod && alive) {
        katexReady = true;
        setReady(true);
        listeners.forEach((l) => l());
      }
    });
    return () => {
      alive = false;
    };
  }, [ready]);
  return ready;
}

/* ---------------------------------------------------------------- fallback -- */

type Node = { text: string; sub?: boolean; sup?: boolean };

/** Parses "Al_2(SO_4)_3" / "SO_4^{2-}" / "Na^+" into styled nodes. */
export function parseChemNodes(src: string): Node[] {
  const nodes: Node[] = [];
  let buf = "";
  const flush = () => {
    if (buf) {
      nodes.push({ text: buf });
      buf = "";
    }
  };
  const src2 = src.replace(/->/g, "→").replace(/=>/g, "⇌");
  let i = 0;
  while (i < src2.length) {
    const ch = src2[i];
    if (ch === "_" || ch === "^") {
      const isSub = ch === "_";
      let payload = "";
      i++;
      if (src2[i] === "{") {
        const close = src2.indexOf("}", i);
        payload = src2.slice(i + 1, close === -1 ? src2.length : close);
        i = close === -1 ? src2.length : close + 1;
      } else {
        const m = /^[0-9+\-−]+/.exec(src2.slice(i));
        if (m) {
          payload = m[0];
          i += m[0].length;
        } else {
          payload = src2[i] ?? "";
          i += 1;
        }
      }
      flush();
      nodes.push({ text: payload.replace(/−/g, "-"), sub: isSub, sup: !isSub });
      continue;
    }
    buf += ch;
    i++;
  }
  flush();
  return nodes;
}

function ChemFallback({ src }: { src: string }) {
  const nodes = parseChemNodes(src);
  return (
    <>
      {nodes.map((n, idx) =>
        n.sub ? (
          <sub key={idx}>{n.text}</sub>
        ) : n.sup ? (
          <sup key={idx}>{n.text}</sup>
        ) : (
          <span key={idx}>{n.text}</span>
        ),
      )}
    </>
  );
}

function MathFallback({ src }: { src: string }) {
  const cleaned = src
    .replace(/\\mathrm\{([^}]*)\}/g, "$1")
    .replace(/\\rightarrow/g, "→")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "");
  return <>{cleaned}</>;
}

/* ------------------------------------------------------------------- katex -- */

function toTex(src: string, mode: "chem" | "math") {
  if (mode === "chem") {
    const body = src.replace(/->/g, "\\rightarrow ").replace(/=>/g, "\\rightleftharpoons ");
    return `\\mathrm{${body}}`;
  }
  return src;
}

function renderKatex(src: string, mode: "chem" | "math"): string | null {
  if (!katexModule) return null;
  try {
    return katexModule.renderToString(toTex(src, mode), {
      throwOnError: false,
      displayMode: false,
      output: "html",
      strict: "ignore",
      trust: false,
    });
  } catch {
    return null;
  }
}

/* --------------------------------------------------------------- components - */

export const Chem: React.FC<{ children: string; className?: string }> = ({ children, className }) => {
  const ready = useKatex();
  const html = ready ? renderKatex(children, "chem") : null;
  if (html) {
    return <span className={className ? `sci ${className}` : "sci"} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return (
    <span className={className ? `sci ${className}` : "sci"}>
      <ChemFallback src={children} />
    </span>
  );
};

export const MathExpr: React.FC<{ children: string; className?: string }> = ({ children, className }) => {
  const ready = useKatex();
  const html = ready ? renderKatex(children, "math") : null;
  if (html) {
    return <span className={className ? `sci ${className}` : "sci"} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return (
    <span className={className ? `sci ${className}` : "sci"}>
      <MathFallback src={children} />
    </span>
  );
};

const TOKEN = /#([^#\n]+)#|@([^@\n]+)@/g;

/** Renders Arabic rich text with embedded #formula# and @math@ tokens. */
export const RichText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(<Chem key={key++}>{m[1]}</Chem>);
    else out.push(<MathExpr key={key++}>{m[2]}</MathExpr>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <span className={className}>{out}</span>;
};

/** Renders only the scientific token (used for answers/keys in tables). */
export const SciOnly: React.FC<{ code: string }> = ({ code }) => {
  const trimmed = code.trim();
  if (trimmed.startsWith("#") && trimmed.endsWith("#")) return <Chem>{trimmed.slice(1, -1)}</Chem>;
  if (trimmed.startsWith("@") && trimmed.endsWith("@")) return <MathExpr>{trimmed.slice(1, -1)}</MathExpr>;
  return <RichText text={code} />;
};
