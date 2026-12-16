import { useMemo, ReactNode } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/** عرض معادلة بـ KaTeX داخل عنصر معزول LTR */
export function Tex({ m, block }: { m: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(m, { throwOnError: false, displayMode: !!block, strict: 'ignore' }), [m, block]);
  return <span className="tex" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** نص عربي يحوي معادلات $...$ ؛ كل معادلة تُعزل LTR */
export function Rich({ s }: { s: string }) {
  const parts = useMemo(() => s.split(/(\$[^$]+\$)/g), [s]);
  const out: ReactNode[] = parts.map((p, i) =>
    p.startsWith('$') && p.endsWith('$') && p.length > 2 ? <Tex key={i} m={p.slice(1, -1)} /> : <span key={i}>{p}</span>
  );
  return <span className="rich">{out}</span>;
}
