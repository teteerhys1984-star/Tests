import katex from 'katex';
import 'katex/dist/katex.min.css';
import { digits } from './grading';

const cache = new Map<string, string>();
export function MathText({ s, block = false }: { s: string; block?: boolean }) {
  const value = digits(s).replace(/[\u2212\u2013]/g, '-');
  let html = cache.get(value + String(block));
  try {
    if (!html) {
      html = katex.renderToString(value, { throwOnError: true, strict: 'ignore', trust: false, output: 'htmlAndMathml', displayMode: block });
      if (cache.size > 2500) cache.clear();
      cache.set(value + String(block), html);
    }
  } catch {
    return <span className="incomplete-math">صيغة غير مكتملة</span>;
  }
  return <bdi className={block ? 'math-display' : 'math-inline'} dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
}
export function Text({ s }: { s: string }) {
  return <>{s.split('|').map((part, i) => i % 2 ? <MathText key={i} s={part} /> : <span key={i}>{part}</span>)}</>;
}
export function Written({ value }: { value?: string }) {
  if (!value?.trim()) return <span className="muted">لم تُكتب إجابة</span>;
  return /[\u0600-\u06ff]/.test(value) ? <span dir="auto">{value}</span> : <MathText s={value} />;
}