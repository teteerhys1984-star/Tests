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

/**
 * للتحقق البرمجي على نص غنّي: يكشف أوامر KaTeX غير الصالحة، وأقواس \(\) / \[\]
 * غير المتوازنة (التي كان التعبير النقطي يتجاوزها بصمت في المصدر)، وأوامر LaTeX
 * الخام الواقعة خارج محددات الرياضيات.
 */
export function findInvalidTex(text: string): string[] {
  const invalid: string[] = [];
  const opens = (text.match(/\\\(/g) ?? []).length;
  const closes = (text.match(/\\\)/g) ?? []).length;
  const displayOpens = (text.match(/\\\[/g) ?? []).length;
  const displayCloses = (text.match(/\\\]/g) ?? []).length;
  if (opens !== closes) invalid.push(`unbalanced \\(...\\): ${opens}/${closes} in ${text.slice(0, 60)}`);
  if (displayOpens !== displayCloses) invalid.push(`unbalanced \\[...\\]: ${displayOpens}/${displayCloses} in ${text.slice(0, 60)}`);

  const stack: string[] = [];
  for (const token of text.matchAll(/\\[()[\]]/g)) {
    const t = token[0];
    if (t === "\\(" || t === "\\[") stack.push(t);
    else {
      const expected = t === "\\)" ? "\\(" : "\\[";
      if (stack.pop() !== expected) {
        invalid.push(`misordered delimiter ${t} in ${text.slice(0, 60)}`);
        break;
      }
    }
  }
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
  const outside = text.replace(regex, "");
  if (/\\[a-zA-Z]+/.test(outside)) {
    invalid.push(`raw LaTeX outside delimiters: ${outside.slice(0, 60)}`);
  }
  return invalid;
}