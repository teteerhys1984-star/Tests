import { it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QUESTIONS } from '../src/data/exam';
import { Figure } from '../src/components/diagrams';
import { BranchEditor } from '../src/components/inputs';
import { Rich } from '../src/lib/rich';
it('renders question text, every named diagram, and editors without duplicate q6b inputs', () => {
  for (const q of QUESTIONS) {
    expect(renderToStaticMarkup(<Rich text={q.text}/>)).not.toContain('katex-error');
    if(q.figure) expect(renderToStaticMarkup(<Figure id={q.figure}/>)).toContain('<svg');
    for(const b of q.branches) {
      expect(renderToStaticMarkup(<Rich text={b.prompt}/>)).not.toContain('katex-error');
      const html=renderToStaticMarkup(<BranchEditor b={b} ans={{}} onChange={()=>{}}/>);
      if (b.id==='q6b') expect((html.match(/class="math-input res-field"/g)||[])).toHaveLength(2);
      if(b.kind==='mcq') for(const o of b.options) if(o.figure) expect(renderToStaticMarkup(<Figure id={o.figure}/>)).toContain('<svg');
    }
  }
});
