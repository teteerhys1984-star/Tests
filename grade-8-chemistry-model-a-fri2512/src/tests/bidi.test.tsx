import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Formula, Rich, Typed, WordEquation } from '../components/Formula'
import { gradeExam } from '../exam/grade'
import { BRANCHES } from '../exam/questions'
import { buildReport } from '../exam/report'
import { openKey } from '../exam/unseal'
import { ceToText, formatTypedFormula } from '../lib/chem'
import { ReviewPage } from '../pages/ReviewPage'
import { PERFECT } from './fixtures'

const nothing = () => {}

describe('عزل اتجاه الصيغ داخل النص العربي', () => {
  it('كل ⟦…⟧ يصبح عنصراً dir="ltr" ولا يبقى رمز خام', () => {
    for (const branch of BRANCHES) {
      const count = (branch.prompt.match(/⟦/g) ?? []).length
      const html = renderToStaticMarkup(<Rich text={branch.prompt} />)
      expect((html.match(/dir="ltr"/g) ?? []).length, branch.id).toBe(count)
      expect(html).not.toMatch(/⟦|⟧|katex-error/)
    }
  })
  it('الصيغة والصيغة المكتوبة معزولتان، والمعادلة اللفظية LTR بأسماء RTL', () => {
    expect(renderToStaticMarkup(<Formula ce="Al2(SO4)3" />)).toMatch(/^<span dir="ltr"[^>]*aria-label="Al₂\(SO₄\)₃" class="formula"/)
    expect(renderToStaticMarkup(<Typed text="Ca(OH)₂" />)).toContain('dir="ltr"')
    const equation = renderToStaticMarkup(<WordEquation left={['الزنك', 'الكبريت']} right={['كبريتيد الزنك']} />)
    expect(equation).toContain('class="word-eq"')
    expect(equation.indexOf('الزنك')).toBeLessThan(equation.indexOf('→'))
    expect((equation.match(/<bdi dir="rtl">/g) ?? []).length).toBe(3)
  })
  it('الأرقام السفلية والعلوية والشحنات محفوظة بالترتيب المنطقي', () => {
    expect(ceToText('^{16}_{8}O^{2-}')).toBe('¹⁶₈O²⁻')
    expect(ceToText('H3PO4 -> 3H^{+} + PO4^{3-}')).toBe('H₃PO₄ → 3H⁺ + PO₄³⁻')
    expect(ceToText('Zn(CH3COO)2')).toBe('Zn(CH₃COO)₂')
    expect(formatTypedFormula('SO42-')).toBe('SO₄²⁻')
  })
  it('التقرير: كل صيغة محاطة بعلامتي LRM داخل السطر العربي', () => {
    const report = buildReport({ id: 1, name: 'طالب', answers: PERFECT, score: 100 }, gradeExam(PERFECT, openKey()), openKey())
    for (const formula of ['Al₂O₃', 'Ca(OH)₂', 'Cu₂O', 'H₃PO₄ → 3H⁺ + PO₄³⁻']) expect(report).toContain(`\u200e${formula}\u200e`)
  })
  it('صفحة المراجعة تعرض 36 فرعاً دون أي حكم أو شرح', () => {
    const html = renderToStaticMarkup(<ReviewPage name="طالب" answers={{ ...PERFECT, q1b1: 'a', q7b1: undefined }} onEdit={nothing} onBack={nothing} onSubmit={nothing} />)
    expect((html.match(/data-review-branch=/g) ?? []).length).toBe(36)
    expect((html.match(/data-state="complete" class="grid/g) ?? []).length).toBe(35)
    expect(html).not.toMatch(/الإجابة الصحيحة|الشرح|خاطئ|text-wrong|⟦/)
  })
})
