import { useMemo, type ReactNode } from "react";
import katex from "katex";

/** عرض رمز أو علاقة علمية عبر KaTeX معزولة باتجاه LTR */
export function MathInline({ tex }: { tex: string }) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        throwOnError: false,
        displayMode: false,
        output: "html",
        strict: false,
      }),
    [tex]
  );
  return <span className="math" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** نسخة بلوحة (سطر مستقل) للمعادلات الطويلة */
export function MathBlock({ tex }: { tex: string }) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        throwOnError: false,
        displayMode: true,
        output: "html",
        strict: false,
      }),
    [tex]
  );
  return <span className="math math-block" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
}

function plain(text: string, keyBase: string): ReactNode[] {
  if (!text) return [];
  const out: ReactNode[] = [];
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  parts.forEach((p, i) => {
    if (!p) return;
    if (p.startsWith("**") && p.endsWith("**")) {
      out.push(
        <strong key={`${keyBase}-b${i}`} className="font-semibold text-violet">
          {p.slice(2, -2)}
        </strong>
      );
    } else {
      out.push(<span key={`${keyBase}-t${i}`}>{p}</span>);
    }
  });
  return out;
}

/**
 * يعالج نصاً عربياً قد يحتوي على رياضيات بين \( \)
 * ويعرض كل جزء رياضي عبر KaTeX معزولاً بـ LTR.
 */
export function Rich({ text, className = "" }: { text: string; className?: string }) {
  const nodes: ReactNode[] = [];
  const re = /\\\(([\s\S]+?)\\\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(...plain(text.slice(last, m.index), `p${k}`));
    nodes.push(<MathInline key={`m${k}`} tex={m[1]} />);
    last = m.index + m[0].length;
    k++;
  }
  if (last < text.length) nodes.push(...plain(text.slice(last), `p${k}`));

  return <span className={className}>{nodes}</span>;
}
