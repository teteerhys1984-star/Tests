import katex from "katex";
import "katex/dist/katex.min.css";

const cache = new Map<string, string>();

/** تصيير أي تعبير رياضي عبر KaTeX حصراً */
export function renderTex(tex: string): string {
  const hit = cache.get(tex);
  if (hit) return hit;
  const html = katex.renderToString(tex, {
    throwOnError: false,
    strict: false,
    output: "html",
    trust: false,
  });
  cache.set(tex, html);
  return html;
}

/** عنصر رياضي معزول باتجاه LTR */
export function K({ t, className }: { t: string; className?: string }) {
  return (
    <span
      dir="ltr"
      className={"km" + (className ? " " + className : "")}
      dangerouslySetInnerHTML={{ __html: renderTex(t) }}
    />
  );
}

/** نص عربي تتخلله مقاطع رياضية بين علامتي $…$ — كل مقطع يمر عبر KaTeX */
export function MathText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/\$([^$]+)\$/g);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        i % 2 === 1 ? <K key={i} t={p} /> : p ? <span key={i}>{p}</span> : null
      )}
    </span>
  );
}

/** تنسيق عدد بفواصل الآلاف داخل KaTeX */
export const fmt = (n: number): string => n.toLocaleString("en-US").replace(/,/g, "{,}");

/** تحويل ترميز KaTeX إلى نص مقروء لتقرير TXT (ملف نصي لا يدعم التصيير) */
export function detex(s: string): string {
  return s
    .replace(/\$/g, "")
    .replace(/\{,\}/g, ",")
    .replace(/\{:\}/g, ":")
    .replace(/\\times/g, "×")
    .replace(/\\circ/g, "°")
    .replace(/\\%/g, "%")
    .replace(/\\square/g, "□")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\\begin\{array\}\{[^}]*\}/g, " ")
    .replace(/\\end\{array\}/g, " ")
    .replace(/\\hline/g, " ")
    .replace(/\\\\/g, " ثم ")
    .replace(/\\[;,!:> ]/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** تنسيق زمن mm:ss */
export function timeTex(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}{:}${String(s).padStart(2, "0")}`;
}

export function timePlain(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
