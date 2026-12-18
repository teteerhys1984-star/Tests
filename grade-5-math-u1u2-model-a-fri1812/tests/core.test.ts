import { describe, expect, it } from 'vitest'
import { ALL_BRANCHES, BRANCH_MARKS, COVERAGE, QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS, TOTAL_QUESTIONS } from '../src/data'
import { gradeBranch, keyAnswer, scoreAll } from '../src/lib/grade'
import { parseAnswer, qEq, qOf, rowInfo, sameValue, unitOf } from '../src/lib/math'
import { branchLessonTitles, lessonOverlap, lessonTotals } from '../src/lib/lessons'
import type { Branch, MathAns } from '../src/lib/types'

const perfectAnswers = () => Object.fromEntries(ALL_BRANCHES.map(({ b }) => [b.id, keyAnswer(b)]))
const branch = (id: string): Branch => {
  const found = ALL_BRANCHES.find((item) => item.b.id === id)
  if (!found) throw new Error(`Missing branch ${id}`)
  return found.b
}

describe('source inventory and marks', () => {
  it('keeps 20 questions, 60 unique branches and 60 real marks', () => {
    expect([TOTAL_QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS, BRANCH_MARKS]).toEqual([20, 60, 60, 1])
    expect(QUESTIONS.map((question) => question.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
    expect(QUESTIONS.every((question) => question.b.length === 3)).toBe(true)
    expect(new Set(ALL_BRANCHES.map(({ b }) => b.id)).size).toBe(60)
    for (const { b } of ALL_BRANCHES) {
      if (b.i.t === 'mcq') expect(b.i.a).toBeGreaterThanOrEqual(0)
      if (b.i.t === 'mcq') expect(b.i.a).toBeLessThan(b.i.o.length)
      if (b.i.t === 'order') expect([...b.i.a].sort((a, z) => a - z)).toEqual(b.i.o.map((_, i) => i))
      if (b.i.t === 'cloze') {
        const blanks = b.i.s.filter((segment) => typeof segment !== 'string')
        for (const blank of blanks) if (blank.k === 'sel') expect(blank.a).toBeLessThan(blank.o.length)
      }
    }
  })

  it('awards a perfect key exactly 60 without duplicating shared marks', () => {
    const scored = scoreAll(QUESTIONS, perfectAnswers())
    expect(scored).toMatchObject({ total: 60, max: 60, pct: 100, ok: 60, part: 0, wrong: 0, blank: 0, fullQuestions: 20, partialQuestions: 0, wrongQuestions: 0 })
    const distribution = lessonTotals(scored)
    expect(distribution).toHaveLength(18)
    expect(distribution.reduce((sum, lesson) => sum + lesson.max, 0)).toBe(71)
    expect(distribution.reduce((sum, lesson) => sum + lesson.awarded, 0)).toBe(71)
    expect(lessonOverlap().map((item) => item.partId).sort()).toEqual(['q1a', 'q10c', 'q19a', 'q19b', 'q19c', 'q2b', 'q20b', 'q20c'].sort())
    for (const { b } of ALL_BRANCHES) expect(branchLessonTitles(b).length).toBeGreaterThan(0)
    const ids = COVERAGE.flatMap((coverage) => coverage.ids)
    for (const coverage of COVERAGE) expect(new Set(coverage.ids).size).toBe(coverage.ids.length)
    for (const id of ids) expect(ALL_BRANCHES.some(({ b }) => b.id === id)).toBe(true)
    for (const { b } of ALL_BRANCHES) expect(ids).toContain(b.id)
  })

  it('keeps the corrected zero-holder places for 5,030,407', () => {
    const q3c = branch('q3c')
    expect(q3c.sol.join(' ')).toContain('مئات الألوف، وآحاد الألوف، والعشرات')
    expect(q3c.sol.join(' ')).toContain('$5,030,407$')
    expect(gradeBranch(q3c, ['5030407']).earned).toBe(1)
  })

  it('accepts exact equivalent forms and rejects a different value', () => {
    expect(sameValue('7/10', '0.7', 'dec')).toBe(true)
    expect(sameValue('0.37', '37/100', 'dec')).toBe(true)
    expect(sameValue('7.375', '59/8', 'frac')).toBe(true)
    expect(sameValue('3 5/6', '23/6', 'mixed')).toBe(true)
    expect(sameValue('130°', '130')).toBe(true)
    expect(sameValue('$0.7$', '0.7')).toBe(true)
    expect(sameValue('12 345 678', '12345678')).toBe(true)
    expect(unitOf('9 cm')).toBe('cm')
    expect(unitOf('$9 cm$')).toBe('cm')
    expect(unitOf('130°')).toBe('°')
    expect(sameValue('0.30000000000000004', '0.3')).toBe(false)
    expect(sameValue('٠٫٣٧', '37/100')).toBe(true)
    expect(sameValue('1 2', '12')).toBe(false)
    expect(sameValue('87500', '90000')).toBe(false)
    expect(qEq(parseAnswer('2 1/2').q, qOf('5/2'))).toBe(true)
  })

  it('audits the declared arithmetic results independently', () => {
    const integerCases: [string, number, number][] = [
      ['q2b', 0, 40 + 55 + 50 + 70 + 65], ['q2b', 1, 70 - 40],
      ['q5a', 0, 245680 + 38725 - 12450], ['q8b', 0, 36 / 4],
      ['q9c', 0, 40 / 2 - 12], ['q10c', 0, 48 / 4], ['q10c', 1, 48 * 3],
      ['q12a', 0, 25 * 18 * 4], ['q12b', 0, 99 * 47], ['q13a', 0, 24],
      ['q13c', 0, 36], ['q19b', 0, 13 - 4], ['q19b', 1, 2 * (9 + 4)],
      ['q19c', 0, 2 * (4 + 6)], ['q19c', 1, 26 - 20], ['q20a', 0, 60],
      ['q20c', 0, 4375 * 20], ['q20c', 1, Math.round(87500 / 10000) * 10000],
    ]
    for (const [id, index, expected] of integerCases) {
      const input = branch(id).i
      if (input.t !== 'math') throw new Error(`${id} must be math`)
      const part = input.p[index]
      expect(part, `${id} part ${index}`).toBeDefined()
      expect(qEq(parseAnswer(part.a).q, qOf(String(expected))), `${id} part ${index}`).toBe(true)
    }
    const fraction = branch('q15c').i
    if (fraction.t !== 'math') throw new Error('q15c must be math')
    expect(7 * 8 + 3).toBe(59)
    expect(23).toBe(3 * 6 + 5)
    expect(sameValue(fraction.p[0].a, '59/8')).toBe(true)
    expect(sameValue(fraction.p[1].a, '3 5/6')).toBe(true)
  })
})

describe('automatic and partial grading', () => {
  it('handles blank, full and partial answers without exceeding one mark per branch', () => {
    expect(scoreAll(QUESTIONS, {}).total).toBe(0)
    expect(scoreAll(QUESTIONS, {}).blank).toBe(60)
    const partialMath: MathAns[] = [{ rows: ['245,680 + 38,725 = 284,405', '284,405 − 12,450 = 271,955'], fin: '0' }]
    const mathResult = gradeBranch(branch('q5a'), partialMath)
    expect(mathResult.status).toBe('partial')
    expect(mathResult.earned).toBe(0.6)
    const distributive = gradeBranch(branch('q12b'), [{ rows: ['99 × 47 = (100 − 1) × 47', '= 4700 − 47', '= 4653'], fin: '0' }])
    expect(distributive.status).toBe('partial')
    expect(distributive.earned).toBe(0.6)
    const cloze = branch('q14a').i
    if (cloze.t !== 'cloze') throw new Error('q14a must be cloze')
    expect(gradeBranch(branch('q14a'), ['12', '9', '', '0']).earned).toBe(0.75)
    expect(gradeBranch(branch('q6c'), [1, 2, 0, 0]).earned).toBe(0.75)
    expect(gradeBranch(branch('q5a'), partialMath).earned).toBeLessThanOrEqual(1)
    const copiedPrompt = gradeBranch(branch('q12b'), [{ rows: ['99 × 47'], fin: '0' }])
    expect(copiedPrompt.earned).toBe(0)
    expect(() => gradeBranch(branch('q2a'), 99)).not.toThrow()
    expect(() => gradeBranch(branch('q1b'), [99])).not.toThrow()
    expect(() => gradeBranch(branch('q1a'), 'not-a-geometry-answer')).not.toThrow()
    expect(gradeBranch(branch('q1a'), { pt: [3, 4], lab: 'D', eq: 'invalid' }).earned).toBe(1)
  })

  it('treats a geometry segment and its reversed endpoint order as equivalent', () => {
    expect(gradeBranch(branch('q7c'), { segs: ['RP', 'SQ'] }).earned).toBe(1)
  })

  it('parses worked rows and does not award copied givens', () => {
    const nested = rowInfo('$2 × (4 + 6) = 20$')
    expect(nested.operands.some((value) => qEq(value, qOf('10')))).toBe(true)
    expect(rowInfo('$AB = 13 − 4 = 9$').vals.some((value) => qEq(value, qOf('9')))).toBe(true)
    const copied = gradeBranch(branch('q12a'), [{ rows: ['احسبي ذهنياً: $25 × 18 × 4$'], fin: 'wrong' }])
    expect(copied.earned).toBe(0)
    const genuine = gradeBranch(branch('q12a'), [{ rows: ['$25 × 4 = 100$'], fin: 'wrong' }])
    expect(genuine.earned).toBe(0.6)
    for (const id of ['q5a', 'q20c']) {
      const item = branch(id)
      if (item.i.t !== 'math') throw new Error(`${id} must be math`)
      const answer = item.i.p.map((part) => ({ rows: [item.p, part.q ?? ''], fin: 'wrong' }))
      expect(gradeBranch(item, answer).earned).toBe(0)
    }
  })

  it('accepts equivalent unit formatting but rejects incompatible units', () => {
    expect(gradeBranch(branch('q8b'), [{ rows: [], fin: '9 cm' }]).earned).toBe(1)
    expect(gradeBranch(branch('q8b'), [{ rows: [], fin: '9' }]).earned).toBe(0.8)
    expect(gradeBranch(branch('q8b'), [{ rows: [], fin: '9 m' }]).earned).toBe(0)
    expect(gradeBranch(branch('q12a'), [{ rows: [], fin: '1800 cm' }]).earned).toBe(0)
    expect(gradeBranch(branch('q6a'), ['130°', '2']).earned).toBe(1)
    expect(gradeBranch(branch('q6a'), ['130', '2']).earned).toBe(1)
    expect(gradeBranch(branch('q6a'), ['130 cm', '2']).earned).toBe(0.5)
  })
})
