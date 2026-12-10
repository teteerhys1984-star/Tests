import { useMemo } from "react";
import katex from "katex";

type TeXProps = {
  latex: string;
  display?: boolean;
  className?: string;
};

export function TeX({ latex, display = false, className = "" }: TeXProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: display,
        output: "html",
        strict: false,
        trust: false,
      });
    } catch {
      return "";
    }
  }, [latex, display]);

  return (
    <span
      dir="ltr"
      className={`tex-isolate ${display ? "tex-display" : ""} ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * يعرض نصاً عربياً قد يحتوي صيغاً بين علامتي $. كل صيغة تُعرض منفصلة
 * باتجاه LTR معزول، فلا يقلب اتجاه الصفحة ترتيب الرموز أو الأرقام.
 */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const segments = useMemo(() => text.split("$"), [text]);
  return (
    <span className={className}>
      {segments.map((segment, index) =>
        index % 2 === 1 ? (
          <TeX key={`${index}-${segment.slice(0, 12)}`} latex={segment} />
        ) : (
          <span key={`t-${index}`}>{segment}</span>
        ),
      )}
    </span>
  );
}

export function PlainText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={className} dir="auto">
      {text}
    </span>
  );
}
