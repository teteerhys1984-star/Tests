import katex from "katex";
import type { ReactNode } from "react";

const cache = new Map<string, string>();

export function tex(s: string, display = false): string {
  const key = (display ? "D:" : "I:") + s;
  const hit = cache.get(key);
  if (hit) return hit;
  let html: string;
  try {
    html = katex.renderToString(s, {
      throwOnError: false,
      displayMode: display,
      output: "html",
      strict: "ignore",
      trust: false,
    });
  } catch {
    html = s;
  }
  cache.set(key, html);
  return html;
}

/** Inline / display math, always isolated LTR. */
export function M({ t, d }: { t: string; d?: boolean }) {
  return (
    <span
      className={d ? "math math-d" : "math"}
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: tex(t, !!d) }}
    />
  );
}

/** Mixed Arabic text + $math$ segments. */
export function Tx({ s }: { s: string }) {
  const parts = s.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g);
  const out: ReactNode[] = parts.map((p, i) => {
    if (p.length > 1 && p.startsWith("$") && p.endsWith("$")) {
      return <M key={i} t={p.slice(1, -1)} />;
    }
    if (p.length > 4 && p.startsWith("**") && p.endsWith("**")) {
      return <b key={i}>{p.slice(2, -2)}</b>;
    }
    return <span key={i}>{p}</span>;
  });
  return <span className="tx">{out}</span>;
}

/** Plain-text version (for TXT reports). */
export function plain(s: string): string {
  return s
    .replace(/\$([^$]+)\$/g, (_m, g: string) =>
      g
        .replace(/\\left|\\right/g, "")
        .replace(/\\dfrac|\\frac/g, "frac")
        .replace(/\\times/g, "×")
        .replace(/\\div/g, "÷")
        .replace(/\\sqrt/g, "√")
        .replace(/\\widehat\{([^}]*)\}/g, "∠$1")
        .replace(/\\parallel/g, "∥")
        .replace(/\\perp/g, "⟂")
        .replace(/\\cong/g, "≅")
        .replace(/\\circ/g, "°")
        .replace(/\\,|\\;|\\!/g, " ")
        .replace(/[{}]/g, "")
    )
    .trim();
}
