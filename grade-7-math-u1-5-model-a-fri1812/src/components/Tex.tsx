import { memo, useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export function renderTex(tex: string, display = false): string {
  try {
    return katex.renderToString(tex, { throwOnError: false, strict: false, displayMode: display, output: "html" });
  } catch {
    return "";
  }
}

export const Tex = memo(function Tex({ tex, display = false, className = "" }: { tex: string; display?: boolean; className?: string }) {
  const html = useMemo(() => renderTex(tex, display), [tex, display]);
  return <span dir="ltr" className={`mathspan ${display ? "block text-center my-1" : ""} ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** حروف عربية + علاماتها تصل الكلمة — تُستثنى من التغليف */
const AR = "\\u0621-\\u064A\\u064B-\\u0655\\u0670\\u06D2\\u06D3\\u06DF-\\u06E8\\u06EA-\\u06ED";
/** و المفردة (بين مسافات أو حدود) — غير متصلة بحرف عربي */
const SOLO_WAW = new RegExp(`(^|[^${AR}])و(?=[^${AR}]|$)`, "g");

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * و المفردة بخط Cairo تُرسم كحرف g لاتيني (خطأ بصرية متكررة في الاختبار).
 * نلتف حولها بِوسم .waw يعرضها بخط عربي جاهز في الجهاز، أو null إن لم توجد.
 */
function soloWawHtml(ln: string): string | null {
  if (ln.indexOf("و") < 0) return null;
  const esc = escapeHtml(ln);
  const html = esc.replace(SOLO_WAW, (_m, p1: string) => `${p1}<span class="waw">و</span>`);
  return html === esc ? null : html;
}

/** نص عربي RTL تتخلله عبارات رياضية بين علامتي $ ... $ تُعرض LTR عبر KaTeX */
export const Rich = memo(function Rich({ text, className = "" }: { text: string; className?: string }) {
  const nodes = useMemo(() => {
    const out: { m: boolean; s: string }[] = [];
    text.split(/(\$[^$]+\$)/g).forEach((chunk) => {
      if (!chunk) return;
      if (chunk.length > 1 && chunk.startsWith("$") && chunk.endsWith("$")) out.push({ m: true, s: chunk.slice(1, -1) });
      else out.push({ m: false, s: chunk });
    });
    return out;
  }, [text]);
  return (
    <span className={className}>
      {nodes.map((n, i) =>
        n.m ? (
          <Tex key={i} tex={n.s} />
        ) : (
          n.s.split("\n").map((ln, j, arr) => {
            const html = soloWawHtml(ln);
            return (
              <span key={`${i}-${j}`}>
                {html !== null ? <span dangerouslySetInnerHTML={{ __html: html }} /> : ln}
                {j < arr.length - 1 && <br />}
              </span>
            );
          })
        ),
      )}
    </span>
  );
});
