import katex from "katex";
import "katex/dist/katex.min.css";

const macros = {
  "\\cm": "\\,\\text{cm}",
  "\\deg": "^{\\circ}",
  "\\ang": "\\widehat{#1}",
  "\\fr": "\\dfrac{#1}{#2}",
  "\\mx": "#1\\dfrac{#2}{#3}",
  "\\blank": "\\underline{\\hspace{1.6em}}",
};

export function texOf(s: string) {
  return s.replace(/(\d) (?=\d{3}(?!\d))/g, "$1\\,").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\\,");
}

/** عبارة رياضية معزولة LTR بخط KaTeX */
export function M({ s, block }: { s: string; block?: boolean }) {
  let html = "";
  try {
    html = katex.renderToString(texOf(s), {
      output: "html",
      strict: false,
      throwOnError: false,
      displayMode: !!block,
      macros,
    });
  } catch {
    html = s;
  }
  return <bdi dir="ltr" className="m" dangerouslySetInnerHTML={{ __html: html }} />;
}

const LAT = /([A-Z]{1,5}(?:\s*\(cm\))?(?:\s*=\s*(?:[A-Z]{1,5}|\d+(?:\.\d+)?(?:\s*cm)?))*)/;
const latTex = (r: string) =>
  r.replace(/\s*\(cm\)/g, "\\,\\text{(cm)}").replace(/(\d)\s*cm/g, "$1\\,\\text{cm}");

/** الأرقام العادية داخل النص العربي تُعرض أيضاً بخط KaTeX */
function Digits({ s }: { s: string }) {
  if (!/\d/.test(s)) return <span>{s}</span>;
  return (
    <>
      {s.split(/(\d+(?:\.\d+)?)/).map((p, i) => (i % 2 ? <M key={i} s={p} /> : <span key={i}>{p}</span>))}
    </>
  );
}

/** نص عادي: أي رموز لاتينية (أسماء نقاط وأضلاع) تُعزل وتُعرض بخط KaTeX */
function Plain({ s }: { s: string }) {
  if (!/[A-Z]/.test(s)) return <Digits s={s} />;
  return (
    <>
      {s.split(LAT).map((p, i) => (i % 2 ? <M key={i} s={latTex(p)} /> : <Digits key={i} s={p} />))}
    </>
  );
}

/** نص عربي يتخلله رياضيات بين $ ... $ */
export function T({ s }: { s: string }) {
  return (
    <>
      {s.split("$").map((p, i) => (i % 2 ? <M key={i} s={p} /> : <Plain key={i} s={p} />))}
    </>
  );
}

/** ما يكتبه الطالب (نص حر) → معاينة KaTeX */
export function typedToTex(v: string) {
  const t = v
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^A-Za-z0-9.,+×÷=°<>∠⊥∥\-−/()\[\] \n،]/g, "")
    .replace(/(\d+)\s+(\d+)\/(\d+)/g, "$1\\dfrac{$2}{$3}")
    .replace(/(\d+)\/(\d+)/g, "\\dfrac{$1}{$2}")
    .replace(/°/g, "^{\\circ}")
    .replace(/cm/g, "\\,\\text{cm}")
    .replace(/،/g, ",\\;")
    .replace(/\n/g, "\\\\ ");
  return t;
}

export function Num({ n }: { n: number | string }) {
  return <M s={String(n)} />;
}
