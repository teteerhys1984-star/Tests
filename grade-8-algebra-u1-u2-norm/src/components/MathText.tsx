import { useMemo } from "react";
import { splitMarkup, texHtml } from "../lib/markup";

/**
 * يعرض نصاً عربياً مدموجاً مع تعابير رياضية عبر KaTeX.
 * كل عنصر رياضي يُعزل باتجاه LTR (direction:ltr; unicode-bidi:isolate)
 * فلا يؤثر اتجاه الصفحة RTL على ترتيب الرموز والكسور والأسس.
 */
export default function MathText({
  text,
  className,
  block = false,
}: {
  text: string;
  className?: string;
  block?: boolean;
}) {
  const segments = useMemo(() => splitMarkup(text), [text]);

  const nodes = segments.map((seg, i) =>
    seg.math ? (
      <span
        key={i}
        className="math-slot"
        dir="ltr"
        dangerouslySetInnerHTML={{ __html: texHtml(seg.value) }}
      />
    ) : seg.value ? (
      <span key={i}>{seg.value}</span>
    ) : null
  );

  if (block) {
    return (
      <div className={className} dir="rtl">
        {nodes}
      </div>
    );
  }
  return (
    <span className={className} dir="rtl">
      {nodes}
    </span>
  );
}

/** يعرض LaTeX خاماً (بدون صيغة {{}}) داخل عنصر KaTeX معزول LTR */
export function Math({
  tex,
  className,
  display = false,
}: {
  tex: string;
  className?: string;
  display?: boolean;
}) {
  const html = useMemo(() => texHtml(tex), [tex]);
  if (display) {
    return (
      <div
        className={`math-slot ${className ?? ""}`}
        dir="ltr"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <span
      className={`math-slot ${className ?? ""}`}
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
