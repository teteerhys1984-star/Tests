import katex from "katex";
import "katex/dist/katex.min.css";

/** تجميع الأعداد الطويلة بمسافات رقيقة (آلاف) داخل KaTeX */
const group = (s: string) =>
  s.replace(/(?<![\d.])\d{5,}(?![\d.])/g, (m) =>
    m.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,"),
  );

/** اختصارات الكتابة: 3/4 كسر، 2 3/4 عدد كسري، × ÷ ° cm */
const pre = (s: string) =>
  s
    .replace(/(\d+)\s+(\d+)\/(\d+)/g, "$1\\,\\dfrac{$2}{$3}")
    .replace(/(\d+)\/(\d+)/g, "\\dfrac{$1}{$2}")
    .replace(/×/g, "\\times ")
    .replace(/÷/g, "\\div ")
    .replace(/−/g, "-")
    .replace(/□/g, "\\square ")
    .replace(/…/g, "\\ldots ")
    .replace(/°/g, "^{\\circ}")
    .replace(/cm²/g, "\\,\\text{cm}^2")
    .replace(/cm/g, "\\,\\text{cm}");

/** عرض صيغة LaTeX حقيقية — دائماً من اليسار إلى اليمين ومعزولة عن اتجاه النص العربي */
export function Tex({ s }: { s: string }) {
  let html = "";
  try {
    html = katex.renderToString(group(pre(s)), {
      throwOnError: false,
      strict: false,
      output: "html",
    });
  } catch {
    html = s;
  }
  return <bdi dir="ltr" className="tex" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** نص عربي مع صيغ بين $…$ ؛ والأرقام العارية تُعرض بخط KaTeX أيضاً */
export function T({ s }: { s: string }) {
  return (
    <>
      {s.split("$").map((p, i) =>
        i % 2 ? (
          <Tex key={i} s={p} />
        ) : (
          p
            .split(/(\d+(?:\.\d+)?)/)
            .map((q, j) => (j % 2 ? <Tex key={i + "-" + j} s={q} /> : q))
        ),
      )}
    </>
  );
}

/** تحويل ما يكتبه الطالب (3/4، 2 3/4، ×، ÷ …) إلى LaTeX للمعاينة */
export function liteToTex(s: string) {
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/٫/g, ".")
    .replace(/،/g, ",")
    .replace(/\*/g, "×")
    .replace(/(\d) (?=\d{3}(?!\d))/g, "$1\\,")
    .replace(/…/g, "\\ldots ");
}

export function Lite({ s }: { s: string }) {
  if (!s) return null;
  if (/[ء-ي]/.test(s)) return <bdi>{s}</bdi>;
  return <Tex s={liteToTex(s)} />;
}

/** توحيد الإجابات للمقارنة الآلية */
export function norm(raw: string) {
  let s = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/٫/g, ".")
    .replace(/[−–—]/g, "-")
    .replace(/×|\*/g, "*")
    .replace(/÷/g, "/")
    .replace(/،/g, ",")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/cm²?|سم²?|م²|°|درجة|درجه|\^2|\^\{\\circ\}/gi, "")
    .trim();
  s = s.replace(/(\d)\s+(\d+\/\d+)/g, "$1_$2");
  s = s.replace(/\s+/g, "");
  s = s.replace(/\d+\.\d+/g, (m) => String(parseFloat(m)));
  return s;
}
