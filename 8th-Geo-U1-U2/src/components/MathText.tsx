import katex from 'katex';
import type { ReactNode } from 'react';
import 'katex/dist/katex.min.css';

const FALLBACK: [RegExp, string][] = [
  [/\\parallel/g, '∥'],
  [/\\perp/g, '⟂'],
  [/\\angle/g, '∠'],
  [/\\triangle/g, '△'],
  [/\\circ/g, '°'],
  [/\\times/g, '×'],
  [/\\cdot/g, '·'],
  [/\\left/g, ''],
  [/\\right/g, ''],
  [/\\,/g, ' '],
  [/\\;/g, ' '],
  [/\\text\{([^}]*)\}/g, '$1'],
  [/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2'],
  [/\\sqrt\{([^}]*)\}/g, '√($1)'],
  [/\\cdots/g, '…'],
  [/\\\\/g, ' '],
  [/[{}$]/g, ''],
  [/\\[a-zA-Z]+/g, ''],
  [/\^/g, ''],
];

/** تحويل احتياطي يمنع ظهور أي أمر LaTeX خام إذا تعذّر العرض. */
export function sanitizeMath(source: string): string {
  let out = source;
  for (const [pattern, replacement] of FALLBACK) out = out.replace(pattern, replacement);
  return out.replace(/\s+/g, ' ').trim();
}

function renderMath(source: string): string {
  try {
    return katex.renderToString(source, {
      throwOnError: true,
      displayMode: false,
      strict: false,
      output: 'html',
      trust: false,
    });
  } catch {
    return '';
  }
}

/**
 * يعرض نصاً عربياً يحتوي مقاطع رياضية محصورة بين $...$ باستخدام KaTeX،
 * مع عزل كل مقطع باتجاه LTR حتى لا ينعكس ترتيب الرموز داخل سياق RTL.
 */
export function MathText({ text, block = false }: { text: string; block?: boolean }) {
  const nodes: ReactNode[] = [];
  const parts = text.split('$');
  parts.forEach((segment, index) => {
    if (segment === '') return;
    const isMath = index % 2 === 1;
    if (isMath) {
      const html = renderMath(segment);
      if (html) {
        nodes.push(
          <span
            key={`m-${index}`}
            className="math"
            dir="ltr"
            dangerouslySetInnerHTML={{ __html: html }}
          />,
        );
      } else {
        nodes.push(
          <span key={`mf-${index}`} className="math math--fallback" dir="ltr">
            {sanitizeMath(segment)}
          </span>,
        );
      }
    } else {
      nodes.push(<span key={`t-${index}`}>{segment}</span>);
    }
  });
  return <span className={block ? 'math-text math-text--block' : 'math-text'}>{nodes}</span>;
}
