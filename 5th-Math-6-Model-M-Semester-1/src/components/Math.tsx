import katex from "katex";

/** عبارة رياضية دائماً من اليسار إلى اليمين */
export function M({ s }: { s: string }) {
  return (
    <bdi
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: katex.renderToString(s, { throwOnError: false, output: "htmlAndMathml", strict: false }) }}
    />
  );
}

/** نص عربي تتخلله عبارات رياضية بين $ $ */
export function T({ s }: { s: string }) {
  return <>{s.split("$").map((p, i) => (i % 2 ? <M key={i} s={p} /> : <span key={i}>{p}</span>))}</>;
}

/** تحويل ما يكتبه الطالب إلى KaTeX للمعاينة */
export function toTex(s: string): string {
  return s
    .replace(/[\\{}$#%&^_~]/g, "")
    .replace(/(\d+) +(\d+)\/(\d+)/g, "$1\\tfrac{$2}{$3}")
    .replace(/(\d+)\/(\d+)/g, "\\dfrac{$1}{$2}")
    .replace(/×/g, "\\times ")
    .replace(/</g, "\\,<\\,")
    .replace(/>/g, "\\,>\\,")
    .replace(/[،,]/g, ",\\ ");
}
