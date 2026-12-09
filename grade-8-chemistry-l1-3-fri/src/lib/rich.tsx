import katex from "katex";
import type { ReactNode } from "react";

/**
 * عرض علمي موحّد: كل رمز أو صيغة أو شحنة أو عدد كيميائي يمرّ عبر KaTeX،
 * ويُعزل داخل عنصر LTR مستقل كي لا يقلب اتجاه النص العربي ترتيبه.
 */

const cache = new Map<string, string>();

export function renderTex(tex: string, displayMode = false): string {
  const key = `${displayMode ? "D" : "I"}:${tex}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  let html: string;
  try {
    html = katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
      output: "htmlAndMathml",
      trust: false,
      macros: { "\\x": "\\times" },
    });
  } catch {
    html = `<span class="chem">${escapeHtml(tex)}</span>`;
  }
  cache.set(key, html);
  return html;
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** رمز كيميائي معزول LTR: <Chem tex="\mathrm{H_2O}" /> */
export function Chem({ tex, display = false, big = false }: { tex: string; display?: boolean; big?: boolean }) {
  return (
    <span
      dir="ltr"
      className={`chem${big ? " chem-lg" : ""}`}
      style={{ direction: "ltr", unicodeBidi: "isolate" }}
      dangerouslySetInnerHTML={{ __html: renderTex(tex, display) }}
    />
  );
}

/** حالة مسار النص: نص عربي عادي أو مقطع KaTeX محصور. */
export type Segment = string | { tex: string };

const DELIM = "%%";

/** يقسّم نصاً يحتوي على مقاطع KaTeX معزولة بين %% ... %% إلى مقاطع قابلة للعرض. */
export function parseSegments(src: string): Segment[] {
  const out: Segment[] = [];
  const parts = src.split(DELIM);
  parts.forEach((p, i) => {
    if (p === "") return;
    if (i % 2 === 0) out.push(p);
    else out.push({ tex: p });
  });
  return out;
}

/** يعرض نصاً مختلطاً عربياً/كيميائياً مع عزل كل مقطع كيميائي في حاوية LTR. */
export function Rich({ text, className = "" }: { text: string; className?: string }) {
  const segs = parseSegments(text);
  return (
    <span className={className}>
      {segs.map((s, i) =>
        typeof s === "string" ? (
          <span key={i}>{s}</span>
        ) : (
          <span
            key={i}
            dir="ltr"
            className="chem"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
            dangerouslySetInnerHTML={{ __html: renderTex(s.tex) }}
          />
        ),
      )}
    </span>
  );
}

/** يعرض مصفوفة مقاطع جاهزة (للتراكيب المعقّدة). */
export function RichParts({ parts, className = "" }: { parts: Segment[]; className?: string }) {
  return (
    <span className={className}>
      {parts.map((s, i) =>
        typeof s === "string" ? (
          <span key={i}>{s}</span>
        ) : (
          <span
            key={i}
            dir="ltr"
            className="chem"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
            dangerouslySetInnerHTML={{ __html: renderTex(s.tex) }}
          />
        ),
      )}
    </span>
  );
}

export function renderSegmentsPlain(segs: Segment[]): ReactNode[] {
  return segs.map((s, i) => (typeof s === "string" ? <span key={i}>{s}</span> : <Chem key={i} tex={s.tex} />));
}
