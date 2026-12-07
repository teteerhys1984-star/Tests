import { useMemo } from "react";
import katex from "katex";

/**
 * كل رياضيات في المشروع تمرّ من هنا فقط.
 * العزل إلزامي: direction: ltr + unicode-bidi: isolate حتى لا يعكس
 * اتجاه العربية ترتيب الأرقام أو الكسور أو الأسس أو الجذور.
 */
export function Math({
  tex,
  block = false,
  className = "",
}: {
  tex: string;
  block?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        displayMode: block,
        strict: false,
      });
    } catch {
      return "";
    }
  }, [tex, block]);

  return (
    <span
      dir="ltr"
      className={`math ${block ? "math-block" : ""} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * نص عربي قد يحتوي على تعابير رياضية بين $ ... $.
 * الأجزاء الرياضية تُعرض عبر KaTeX معزولة LTR، والباقي نصٌّ عربي عادي.
 */
export function RichText({ text }: { text: string }) {
  const parts = useMemo(() => splitMath(text), [text]);
  return (
    <>
      {parts.map((p, i) =>
        p.type === "math" ? (
          <Math key={i} tex={p.value} />
        ) : (
          <span key={i}>{p.value}</span>
        )
      )}
    </>
  );
}

function splitMath(text: string): { type: "text" | "math"; value: string }[] {
  const out: { type: "text" | "math"; value: string }[] = [];
  const re = /\$([^$]+)\$/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push({ type: "text", value: text.slice(last, m.index) });
    out.push({ type: "math", value: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", value: text.slice(last) });
  return out;
}

/** تحويل TeX بسيط إلى نص مقروء للتقرير النصي (TXT). */
export function texToPlain(text: string): string {
  return text.replace(/\$([^$]+)\$/g, (_, tex: string) => texToPlainExpr(tex));
}

function texToPlainExpr(t: string): string {
  let s = t;
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
  }
  return s
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\pm/g, "±")
    .replace(/\\leqslant|\\leq/g, "≤")
    .replace(/\\geqslant|\\geq/g, "≥")
    .replace(/\^\{([^{}]+)\}/g, "^$1")
    .replace(/_\{([^{}]+)\}/g, "_$1")
    .replace(/[{}]/g, "")
    .replace(/\\,/g, " ");
}
