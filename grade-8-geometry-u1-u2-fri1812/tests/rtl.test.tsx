import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { EXAM } from '../src/data/exam';
import { PartBody } from '../src/components/PartBody';

function outerSpanAt(html: string, start: number): string {
  const tags = /<\/?span\b[^>]*>/g;
  tags.lastIndex = start;
  let depth = 0;
  let match: RegExpExecArray | null;
  while ((match = tags.exec(html))) {
    if (match[0].startsWith('</')) depth--;
    else depth++;
    if (depth === 0) return html.slice(start, tags.lastIndex);
  }
  throw new Error('Unclosed span in rendered markup');
}

describe('mixed Arabic and geometry RTL/LTR rendering', () => {
  it('keeps each equation, answer blank, and cm unit together in an isolated LTR run', () => {
    const question = EXAM.find((q) => q.id === 2)!;
    const part = question.parts[0];
    const html = renderToStaticMarkup(<div dir="rtl"><PartBody part={part} mode="exam" ans={{}} /></div>);

    expect(html).toContain('class="ln rtl" dir="rtl"');
    const starts = [...html.matchAll(/<span class="math-run" dir="ltr">/g)].map((m) => m.index!);
    expect(starts).toHaveLength(2);
    const oa = outerSpanAt(html, starts[0]);
    const ob = outerSpanAt(html, starts[1]);
    for (const [run, label] of [[oa, 'OA ='], [ob, 'OB =']]) {
      expect(run).toContain(label);
      expect(run).toContain('class="bw" dir="ltr"');
      expect(run).toContain('\\mathrm{cm}');
      expect(run.indexOf(label)).toBeLessThan(run.indexOf('class="bw"'));
      expect(run.indexOf('class="bw"')).toBeLessThan(run.indexOf('\\mathrm{cm}'));
    }
  });

  it('isolates plain Latin measurements embedded in Arabic paragraphs as well', () => {
    const base = EXAM[0].parts[0];
    const part = { ...base, id: 'rtl-plain-latin', blocks: [{ k: 'p' as const, s: 'احسب MN = {{n|6.5}} cm' }] };
    const html = renderToStaticMarkup(<div dir="rtl"><PartBody part={part} mode="exam" ans={{}} /></div>);
    const start = html.indexOf('<span class="math-run" dir="ltr">');
    expect(start).toBeGreaterThanOrEqual(0);
    const run = outerSpanAt(html, start);
    expect(run).toContain('MN =');
    expect(run).toContain('class="bw" dir="ltr"');
    expect(run).toContain('>cm</annotation>');
  });
});
