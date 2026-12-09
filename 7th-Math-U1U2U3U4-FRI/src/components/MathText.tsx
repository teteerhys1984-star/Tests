import katex from "katex";
import type { ReactNode } from "react";

function renderTex(tex: string, displayMode = false): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: true,
      strict: false,
      trust: false,
      output: "html",
    });
  } catch {
    return "";
  }
}

/** عرض رياضيات مستقل الاتجاه LTR عن النص العربي */
export function M({ tex, className = "" }: { tex: string; className?: string }) {
  const html = renderTex(tex, false);
  if (!html) {
    return <span className="text-slate-400">…</span>;
  }
  return (
    <span
      dir="ltr"
      className={`math-ltr ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathBlock({ tex }: { tex: string }) {
  const html = renderTex(tex, true);
  if (!html) return null;
  return (
    <div
      dir="ltr"
      className="math-ltr my-2 overflow-x-auto text-center"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * نص عربي مختلط برياضيات بين \( ... \) أو \[ ... \].
 * لا يظهر أي LaTeX خام للطالبة.
 */
export function MathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g);
  const nodes: ReactNode[] = [];

  parts.forEach((part, index) => {
    if (!part) return;
    if (part.startsWith("\\(") && part.endsWith("\\)")) {
      const tex = part.slice(2, -2);
      nodes.push(<M key={index} tex={tex} />);
    } else if (part.startsWith("\\[") && part.endsWith("\\]")) {
      const tex = part.slice(2, -2);
      nodes.push(<MathBlock key={index} tex={tex} />);
    } else {
      nodes.push(
        <span key={index} className="whitespace-pre-wrap">
          {part}
        </span>,
      );
    }
  });

  return <span className={className}>{nodes}</span>;
}

/** للتحقق البرمجي: هل كل مقاطع الرياضيات صالحة في KaTeX؟ */
export function findInvalidTex(text: string): string[] {
  const invalid: string[] = [];
  const regex = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const tex = match[1] ?? match[2];
    try {
      katex.renderToString(tex, { throwOnError: true, strict: false });
    } catch {
      invalid.push(tex);
    }
  }
  return invalid;
}