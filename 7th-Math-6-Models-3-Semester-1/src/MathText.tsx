import katex from "katex";
import "katex/dist/katex.min.css";
import { memo } from "react";

export const Tex = memo(function Tex({ s, block = false }: { s: string; block?: boolean }) {
  return (
    <bdi
      dir="ltr"
      className={block ? "tex-block" : "tex"}
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(s, { throwOnError: false, strict: "ignore", displayMode: block }),
      }}
    />
  );
});

// أسماء النقاط والعلاقات المكتوبة داخل النص العربي تُعرض أيضاً بـ KaTeX واتجاه LTR
const LATIN = /((?:∠|\[)?[A-Z]{1,4}′?\]?(?:\s*[=⊥∥]\s*(?:\[?[A-Z]{1,4}\]?|\d+°?))*|\d+(?:\.\d+)?°)/g;
const latinTex = (t: string) =>
  t.replace(/∠/g, "\\angle ").replace(/⊥/g, "\\perp ").replace(/∥/g, "\\parallel ").replace(/°/g, "^\\circ").replace(/′/g, "'");

export function Plain({ s }: { s: string }) {
  return (
    <>
      {s.split(LATIN).map((t, i) => (i % 2 ? <Tex s={latinTex(t)} key={i} /> : t))}
    </>
  );
}

/** نص عربي تُحاط تعابيره الرياضية بعلامة | */
export function Text({ s }: { s: string }) {
  return (
    <>
      {s.split("|").map((t, i) => (i % 2 ? <Tex s={t} key={i} /> : <Plain s={t} key={i} />))}
    </>
  );
}

/** تحويل ما يكتبه الطالب إلى LaTeX للمعاينة */
export function toTex(s: string) {
  return s
    .replace(/[\\{}]/g, "")
    .replace(/\(([^()]*)\)\/\(([^()]*)\)/g, "\\frac{$1}{$2}")
    .replace(/(\d+(?:\.\d+)?|[xy])\/(\d+(?:\.\d+)?|[xy])/g, "\\frac{$1}{$2}")
    .replace(/\^\(?(-?\d+)\)?/g, "^{$1}")
    .replace(/[*×]/g, "\\times ")
    .replace(/÷/g, "\\div ")
    .replace(/−/g, "-")
    .replace(/°/g, "^{\\circ}")
    .replace(/%/g, "\\%");
}

export function Written({ s }: { s: string }) {
  if (!s) return <>—</>;
  if (/[\u0600-\u06ff]/.test(s)) return <bdi>{s}</bdi>;
  return <Tex s={toTex(s)} />;
}
