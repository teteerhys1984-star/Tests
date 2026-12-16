import katex from 'katex';
import { memo } from 'react';

type Seg = { k: 't' | 'm' | 'd'; v: string };

export function parseMarkup(s: string): Seg[] {
  const out: Seg[] = [];
  s.split('$$').forEach((block, i) => {
    if (i % 2 === 1) {
      out.push({ k: 'd', v: block });
      return;
    }
    block.split('$').forEach((x, j) => {
      if (j % 2 === 1) out.push({ k: 'm', v: x });
      else if (x) out.push({ k: 't', v: x });
    });
  });
  return out;
}

const cache = new Map<string, string>();
export function renderTex(src: string, display = false): string {
  const key = (display ? 'D:' : 'I:') + src;
  const hit = cache.get(key);
  if (hit) return hit;
  const html = katex.renderToString(src, {
    throwOnError: false,
    displayMode: display,
    output: 'htmlAndMathml',
    strict: 'ignore',
  });
  cache.set(key, html);
  return html;
}

/** عرض نص عربي يحتوي رياضيات KaTeX معزولة LTR */
export const Tx = memo(function Tx({ s, className }: { s: string; className?: string }) {
  const segs = parseMarkup(s);
  return (
    <span className={className}>
      {segs.map((g, i) => {
        if (g.k === 'm')
          return <span key={i} className="tx" dir="ltr" dangerouslySetInnerHTML={{ __html: renderTex(g.v) }} />;
        if (g.k === 'd')
          return <span key={i} className="tx-block" dir="ltr" dangerouslySetInnerHTML={{ __html: renderTex(g.v, true) }} />;
        const lines = g.v.split('\n');
        return (
          <span key={i}>
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {l}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
});

/** قيمة لاتينية معزولة LTR (إجابات الطالب العددية) */
export function Ltr({ children }: { children: React.ReactNode }) {
  return (
    <span dir="ltr" className="ltr-val">
      {children}
    </span>
  );
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '⁺' };
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const mapChars = (t: string, m: Record<string, string>) => (t.split('').every((c) => m[c]) ? t.split('').map((c) => m[c]).join('') : '');

/** تحويل تقريبي للصيغة المنسقة إلى نص عادي (لتقرير TXT) */
export function toPlain(s: string): string {
  const out = parseMarkup(s)
    .map((g) => (g.k === 't' ? g.v : texToPlain(g.v)))
    .join('');
  return out.replace(/[ \t]+\n/g, '\n');
}

function texToPlain(t: string): string {
  let x = t;
  for (let i = 0; i < 6; i++) {
    x = x.replace(/\\(?:mathrm|text|operatorname)\{([^{}]*)\}/g, '$1');
    x = x.replace(/\^\{([^{}]*)\}/g, (_m, a) => mapChars(a, SUP) || `^(${a})`);
    x = x.replace(/_\{([^{}]*)\}/g, (_m, a) => mapChars(a, SUB) || `_${a}`);
    x = x.replace(/\\vec\{([^{}]*)\}/g, '$1⃗');
    x = x.replace(/\\overrightarrow\{([^{}]*)\}/g, '$1⃗');
    x = x.replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    x = x.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  }
  x = x.replace(/\^(\d)/g, (_m, a) => SUP[a]);
  x = x.replace(/_(\d)/g, (_m, a) => SUB[a]);
  const map: [RegExp, string][] = [
    [/\\times/g, '×'], [/\\cdot/g, '·'], [/\\div/g, '÷'], [/\\Rightarrow/g, '⇒'], [/\\Leftrightarrow/g, '⇔'],
    [/\\leftrightarrow/g, '↔'], [/\\rightarrow/g, '→'], [/\\approx/g, '≈'], [/\\neq?/g, '≠'], [/\\leq?/g, '≤'],
    [/\\geq?/g, '≥'], [/\\pm/g, '±'], [/\\mu/g, 'μ'], [/\\alpha/g, 'α'], [/\\circ/g, '°'], [/\\square/g, '□'],
    [/\\propto/g, '∝'], [/\\lfloor/g, '⌊'], [/\\rfloor/g, '⌋'],
    [/\\left|\\right/g, ''], [/\\displaystyle/g, ''], [/\\[,;:! ]/g, ' '], [/\\quad|\\qquad/g, '  '], [/\\\\/g, '\n'],
    [/\\ell/g, 'l'], [/\\prime/g, '′'], [/\\dots|\\ldots/g, '…'], [/\\checkmark/g, '✓'], [/\\\|/g, '‖'],
  ];
  for (const [re, r] of map) x = x.replace(re, r);
  x = x.replace(/[{}]/g, '').replace(/'/g, '′').replace(/\s{2,}/g, ' ').trim();
  return x;
}
