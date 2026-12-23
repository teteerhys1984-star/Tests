import { describe, expect, it } from 'vitest'
import { gradeBranch, gradeExam } from '../exam/grade'
import { BRANCHES, QUESTIONS } from '../exam/questions'
import { ARROW } from '../exam/types'
import type { Answer } from '../exam/types'
import { openKey } from '../exam/unseal'
import { formatTypedConfig, formatTypedFormula } from '../lib/chem'
import { PERFECT, plainKey } from './fixtures'

const key = openKey()
const byId = Object.fromEntries(BRANCHES.map((branch) => [branch.id, branch]))
const score = (id: string, answer: Answer) => gradeBranch(byId[id], key[id], answer).score

describe('البنية والعلامات الأصلية', () => {
  it('12 سؤالاً و36 فرعاً و100 علامة، والمفتاح المرمَّز مطابق للأصل', () => {
    expect(QUESTIONS).toHaveLength(12)
    expect(BRANCHES).toHaveLength(36)
    expect(QUESTIONS.map((q) => q.branches.reduce((sum, b) => sum + b.marks, 0))).toEqual([7, 9, 8, 9, 8, 8, 8, 8, 9, 9, 9, 8])
    expect(BRANCHES.reduce((sum, b) => sum + b.marks, 0)).toBe(100)
    expect(key).toEqual(plainKey)
  })
})

describe('التصحيح', () => {
  it('الإجابات النموذجية = 100، وبلا إجابات = 0', () => {
    const full = gradeExam(PERFECT, key)
    expect(full.score).toBe(100)
    expect(full.counts).toEqual({ correct: 36, partial: 0, wrong: 0, blank: 0 })
    expect(gradeExam({}, key)).toMatchObject({ score: 0, counts: { blank: 36 } })
  })

  it('أجزاء كل فرع تساوي علامته بالضبط، فلا يُحتسب جزء مرتين', () => {
    const { branches } = gradeExam(PERFECT, key)
    for (const branch of BRANCHES) expect(branches[branch.id].parts.reduce((sum, part) => sum + part.max, 0), branch.id).toBeCloseTo(branch.marks, 9)
  })

  it('حذف أي فرع واحد يُنقص علامته وحدها', () => {
    for (const branch of BRANCHES) expect(gradeExam({ ...PERFECT, [branch.id]: undefined }, key).score, branch.id).toBe(100 - branch.marks)
  })

  it('صور مكافئة علمياً مقبولة', () => {
    for (const text of ['Ca2+', 'Ca^2+', 'Ca+2', 'Ca++', 'Ca²⁺']) expect(score('q6b3', { ion: formatTypedFormula(text) }), text).toBe(1)
    for (const text of ['Al3+', 'Al+3', 'Al+++']) expect(score('q10b2', { ion: formatTypedFormula(text) }), text).toBe(1)
    for (const text of ['Cu+', 'Cu1+', 'Cu+1']) expect(score('q4b3', { ion: formatTypedFormula(text) }), text).toBe(1)
    for (const text of ['2-8-5', '2,8,5', '2 8 5', '٢-٨-٥', 'K(2) L(8) M(5)']) expect(score('q8b2', { dist: formatTypedConfig(text) }), text).toBe(3)
    expect(score('q2b1', { z: '١١', a: '٢٣', e: '١٠' })).toBe(3)
    expect(score('q1b2', { b1: 'الهواء', b2: 'غير كافية', b3: 'الكربون' })).toBe(3)
    expect(score('q1b3', ['oxygen', 'butane', ARROW, 'water', 'co2'])).toBe(2)
    expect(score('q12b2', { top: 1, right: 2, bottom: 1, left: 2 })).toBe(2)
  })

  it('صيغ خاطئة مرفوضة', () => {
    for (const text of ['CaOH2', 'Ca(OH)', 'CaO', 'Ca2(OH)']) expect(score('q6b3', { formula: formatTypedFormula(text) }), text).toBe(0)
    for (const text of ['CuO', 'CuO2', 'OCu2']) expect(score('q4b3', { formula: formatTypedFormula(text) }), text).toBe(0)
    for (const text of ['Al3O2', 'AlO', 'O3Al2']) expect(score('q10b2', { formula: formatTypedFormula(text) }), text).toBe(0)
  })

  it('العلامات الجزئية', () => {
    expect(score('q4b3', { ion: 'Cu²⁺', formula: 'Cu₂O' })).toBe(2)
    expect(score('q3b3', { b1: '⟦N2⟧', b2: 'مضاعفة', b3: 'وحيدة' })).toBe(2)
    expect(score('q9b2', ['zinc', 'sulfur', ARROW, 'zinc-oxide'])).toBe(1)
    expect(score('q9b2', ['zinc-sulfide', ARROW, 'zinc', 'sulfur'])).toBe(0)
    expect(score('q8b2', { dist: '2-8-8' })).toBe(2)
    expect(score('q12b2', { top: 2, right: 2, bottom: 2, left: 0 })).toBe(1)
    expect(score('q9b1', { s1: true, s2: true })).toBe(0.5)
  })
})
