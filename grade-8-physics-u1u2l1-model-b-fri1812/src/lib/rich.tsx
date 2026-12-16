import { Fragment, useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

const cache = new Map<string, string>();

export function texHtml(src: string, display = false): string {
  const k = (display ? "D:" : "I:") + src;
  let v = cache.get(k);
  if (v === undefined) {
    try {
      v = katex.renderToString(src, { throwOnError: false, displayMode: display, strict: "ignore" });
    } catch {
      v = src;
    }
    cache.set(k, v);
  }
  return v;
}

/** تعبير رياضي معزول LTR */
export function Tex({ children, display = false }: { children: string; display?: boolean }) {
  return <span className={display ? "tex tex-display" : "tex"} dir="ltr" dangerouslySetInnerHTML={{ __html: texHtml(children, display) }} />;
}

type Part = { t: "text" | "math" | "display"; v: string };

export function splitRich(text: string): Part[] {
  const out: Part[] = [];
  let i = 0;
  let buf = "";
  const flush = () => { if (buf) { out.push({ t: "text", v: buf }); buf = ""; } };
  while (i < text.length) {
    if (text[i] === "$") {
      if (text[i + 1] === "$") {
        const j = text.indexOf("$$", i + 2);
        if (j > -1) { flush(); out.push({ t: "display", v: text.slice(i + 2, j) }); i = j + 2; continue; }
      }
      const j = text.indexOf("$", i + 1);
      if (j > -1) { flush(); out.push({ t: "math", v: text.slice(i + 1, j) }); i = j + 1; continue; }
    }
    buf += text[i];
    i++;
  }
  flush();
  return out;
}

/** نص عربي يتخلله تعبيرات رياضية بين علامتي $ */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => splitRich(text), [text]);
  return (
    <span className={className}>
      {parts.map((p, i) => {
        if (p.t === "text") {
          const lines = p.v.split("\n");
          return (
            <Fragment key={i}>
              {lines.map((l, k) => (
                <Fragment key={k}>{k > 0 && <br />}{l}</Fragment>
              ))}
            </Fragment>
          );
        }
        return <Tex key={i} display={p.t === "display"}>{p.v}</Tex>;
      })}
    </span>
  );
}

/** تحويل نص غني إلى نص عادي لتقرير TXT */
export function toPlain(text: string): string {
  return splitRich(text)
    .map((p) => (p.t === "text" ? p.v : texToPlain(p.v)))
    .join("");
}

export function texToPlain(s: string): string {
  let x = s;
  const rep = (re: RegExp, to: string | ((...a: string[]) => string)) => { x = x.replace(re, to as never); };
  rep(/\\mathrm\{([^}]*)\}/g, "$1");
  rep(/\\(?:d)?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)");
  rep(/\\tfrac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)");
  rep(/\\sqrt\{([^{}]*)\}/g, "√($1)");
  rep(/\\overrightarrow\{([^{}]*)\}/g, "$1→");
  rep(/\\vec\{([^{}]*)\}/g, "$1→");
  rep(/\\times/g, "×");
  rep(/\\cdot/g, "·");
  rep(/\\mu/g, "μ");
  rep(/\\circ/g, "°");
  rep(/\\Rightarrow/g, "⇒");
  rep(/\\leftrightarrow/g, "↔");
  rep(/\\approx/g, "≈");
  rep(/\\neq/g, "≠");
  rep(/\\div/g, "÷");
  rep(/\\[,;: ]/g, " ");
  rep(/\\left|\\right/g, "");
  const sup: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺" };
  const sub: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  rep(/\^\{([^{}]*)\}/g, (_m: string, a: string) => [...a].map((c) => sup[c] ?? c).join(""));
  rep(/\^(\d)/g, (_m: string, a: string) => sup[a] ?? a);
  rep(/_\{([^{}]*)\}/g, (_m: string, a: string) => [...a].map((c) => sub[c] ?? c).join(""));
  rep(/_(\w)/g, (_m: string, a: string) => sub[a] ?? "_" + a);
  rep(/[{}]/g, "");
  rep(/\s+/g, " ");
  return x.trim();
}
