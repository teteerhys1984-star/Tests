import katex from "katex";

/** يعرض صيغة KaTeX معزولة LTR — لا يظهر LaTeX الخام ولا علامات $. */
export function tex(tex: string, displayMode = false): string {
  try {
    return katex.renderToString(tex, {
      throwOnError: false,
      displayMode,
      strict: false,
      output: "htmlAndMathml",
    });
  } catch {
    return "";
  }
}

/**
 * نص عربي قد يحتوي على صيغ بين $ ... $ يُعرض كل جزء رياضي بمعزل LTR.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = String(text ?? "").split(/(\$[^$]+\$)/g);
  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) {
          const body = part.slice(1, -1);
          return (
            <span
              key={i}
              className="tex"
              dir="ltr"
              dangerouslySetInnerHTML={{ __html: tex(body) }}
            />
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}
