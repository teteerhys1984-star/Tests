import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  CURRENT_ATTEMPT_KEY,
  EXAM_DURATION_SEC,
  EXAM_ID,
  EXAM_TITLE,
  HISTORY_KEY,
  MUTE_KEY,
  PENDING_PREFIX,
  RECEIPT_PREFIX,
  TEACHER_PASSWORD,
  TEACHER_SESSION_KEY,
} from '../src/config'
import { DIAGRAMS } from '../src/components/Diagrams'
import {
  ALL_PARTS,
  AUTO_MAX,
  CHILD_BRANCH_COUNT,
  FILL_BANK,
  MANUAL_MAX,
  MATCH_DEFS,
  QUESTIONS,
  TOP_BRANCH_COUNT,
  TOTAL_MARKS,
  partById,
  qMarks,
} from '../src/data/questions'
import {
  buildReport,
  computeResult,
  gradePart,
  isPartAnswered,
  marksWordAr,
  parseNum,
  runSelfChecks,
  type AnswersMap,
  type Attempt,
} from '../src/lib/engine'
import { lessonOverlaps, lessonTotals, overlapSummaryNote } from '../src/lib/lessons'
import { buildPayload } from '../src/lib/submit'

function perfectAutoAnswers(): AnswersMap {
  const ans: AnswersMap = {}
  for (const p of ALL_PARTS) {
    if (p.type === 'mcq' || p.type === 'tf') ans[p.id] = p.answer
    else if (p.type === 'num') ans[p.id] = String(p.answer)
    else if (p.type === 'select') ans[p.id] = String(p.answer)
    else if (p.type === 'text') ans[p.id] = 'إجابة نصية تجريبية كاملة.'
  }
  return ans
}

describe('exam configuration and storage isolation', () => {
  it('uses exact EXAM_ID, title, duration, and teacher password', () => {
    expect(EXAM_ID).toBe('grade-8-physics-u1')
    expect(EXAM_TITLE).toBe('Grade 8 Phys U1')
    expect(TEACHER_PASSWORD).toBe('somer173')
    expect(EXAM_DURATION_SEC).toBe(45 * 60)
  })

  it('namespaces every localStorage/sessionStorage key with EXAM_ID', () => {
    for (const key of [
      CURRENT_ATTEMPT_KEY,
      HISTORY_KEY,
      MUTE_KEY,
      TEACHER_SESSION_KEY,
      PENDING_PREFIX,
      RECEIPT_PREFIX,
    ]) {
      expect(key).toContain(EXAM_ID)
    }
    expect(PENDING_PREFIX).toBe('pending:grade-8-physics-u1:')
    expect(RECEIPT_PREFIX).toBe('sent:grade-8-physics-u1:')
  })
})

describe('source preservation, counts, and SHA-256 verification', () => {
  it('keeps 8th-Phy-U1/index.html untouched against SOURCE_SHA256SUMS.txt', () => {
    const repoRoot = path.resolve(__dirname, '../..')
    const sumFile = readFileSync(path.resolve(__dirname, '../SOURCE_SHA256SUMS.txt'), 'utf8').trim()
    const [expectedHash, relPath] = sumFile.split(/\s+/)
    const actualHash = createHash('sha256')
      .update(readFileSync(path.join(repoRoot, relPath)))
      .digest('hex')
    expect(relPath).toBe('8th-Phy-U1/index.html')
    expect(actualHash).toBe(expectedHash)
  })

  it('has exact question, branch, answer-field, and mark totals from source', () => {
    expect(QUESTIONS).toHaveLength(10)
    expect(TOP_BRANCH_COUNT).toBe(45)
    expect(CHILD_BRANCH_COUNT).toBe(4)
    expect(ALL_PARTS).toHaveLength(49)
    expect(TOTAL_MARKS).toBe(50)
    expect(AUTO_MAX).toBe(43)
    expect(MANUAL_MAX).toBe(7)
    expect(QUESTIONS.map((q) => qMarks(q))).toEqual([6, 5, 8, 6, 5, 4, 4, 4, 4, 4])
    expect(QUESTIONS.map((q) => q.lesson)).toEqual([2, 1, 0, 2, 1, 0, 1, 2, 0, 2])
  })

  it('includes all 5 required SVG diagrams', () => {
    const used = QUESTIONS.filter((q) => q.diagram).map((q) => q.diagram)
    expect(used).toEqual(['q1', 'q2', 'q4', 'q5', 'q8'])
    for (const id of used) {
      expect(DIAGRAMS[id!]).toBeDefined()
      expect(DIAGRAMS[id!].svgInner.length).toBeGreaterThan(100)
      expect(DIAGRAMS[id!].labels.length).toBeGreaterThan(0)
    }
  })

  it('passes all runtime self-checks', () => {
    const checks = runSelfChecks()
    expect(checks.length).toBeGreaterThanOrEqual(10)
    for (const c of checks) {
      expect(c.pass, `${c.name}: ${c.detail}`).toBe(true)
    }
  })

  it('contains all documented linguistic fixes and removed answer-leaking Q3 prompts', () => {
    expect(partById('q1b')?.solution[0]).toContain('لحامليهما')
    expect(partById('q1b')?.solution[0]).not.toContain('ل حامليهما')
    expect(partById('q1c')?.text).toContain('عنها')
    expect(partById('q1d')?.solution[0]).toContain('بُعدها')
    expect(partById('q2d')?.text).toContain('لو لم تكن')
    expect(partById('q2d')?.text).not.toContain('لو لم تكون')
    for (const id of ['q3a2', 'q3b2', 'q3c2', 'q3d2']) {
      const text = partById(id)?.text ?? ''
      expect(text).toBe('صحّح العبارة إن كانت خاطئة، أو علّل صحتها إن كانت صحيحة:')
      expect(text).not.toContain('الخاطئة أعلاه')
    }
    expect(FILL_BANK).toEqual(['متلاقية', 'فرق', 'الأكبر', 'متعامدين', 'متوازيين'])
    expect(MATCH_DEFS).toHaveLength(4)
    expect(marksWordAr(1)).toBe('علامة')
    expect(marksWordAr(2)).toBe('علامتان')
    expect(marksWordAr(4)).toBe('علامات')
    expect(marksWordAr(50)).toBe('علامة')
  })

  it('contains no explicit hint fields or hint UI terms in question data', () => {
    const json = JSON.stringify(QUESTIONS)
    expect(json).not.toMatch(/تلميح|"hint"/i)
  })
})

describe('numeric parsing and auto/manual grading', () => {
  it('normalizes Western, Arabic-Indic, Persian digits, decimals, and trailing units', () => {
    expect(parseNum('30')).toBe(30)
    expect(parseNum('30.0')).toBe(30)
    expect(parseNum('٣٠')).toBe(30)
    expect(parseNum('۳۵')).toBe(35)
    expect(parseNum('30 cm')).toBe(30)
    expect(parseNum('50 N')).toBe(50)
    expect(parseNum('20 نيوتن')).toBe(20)
    expect(parseNum('12٫5')).toBe(12.5)
    expect(parseNum('12,5')).toBe(12.5)
    expect(Number.isNaN(parseNum(''))).toBe(true)
    expect(Number.isNaN(parseNum('   '))).toBe(true)
    expect(Number.isNaN(parseNum('abc'))).toBe(true)
    expect(Number.isNaN(parseNum('10-5'))).toBe(true)
    expect(Number.isNaN(parseNum('30 40'))).toBe(true)
  })

  it('verifies every physics calculation in the answer key', () => {
    const expectedNum: Record<string, number> = {
      q1e: 30, // 20*d1 = 30*(50-d1) => d1 = 30 cm
      q2c: 10, // sqrt(6^2 + 8^2) = 10 N
      q4b: 20, // 45 - 25 = 20 N
      q4f: 50, // 45*d1 = 25*(d1+40) => d1 = 50 cm
      q5a: 30, // 3 squares * 10 N = 30 N
      q5b: 40, // 4 squares * 10 N = 40 N
      q5d: 50, // sqrt(30^2 + 40^2) = 50 N
      q8a: 30, // 70 - 40 = 30 N
      q8c: 20, // 40*15 / 30 = 20 cm
      q8d: 35, // 15 + 20 = 35 cm
      q10b: 30, // 10*d1 = 30*(40-d1) => d1 = 30 cm
    }
    for (const [id, val] of Object.entries(expectedNum)) {
      const p = partById(id)!
      expect(p.type).toBe('num')
      expect(gradePart(p, { [id]: String(val) }).ok).toBe(true)
      expect(gradePart(p, { [id]: String(val + 1) }).ok).toBe(false)
    }
  })

  it('scores blank, auto-perfect (43/50 pending 7), and fully graded (50/50) accurately', () => {
    const blank = computeResult({})
    expect(blank.autoScore).toBe(0)
    expect(blank.knownEarned).toBe(0)
    expect(blank.knownMax).toBe(43)
    expect(blank.manualPending).toBe(7)
    expect(blank.skipped).toBe(43)
    expect(blank.totalPct).toBe(0)

    const ans = perfectAutoAnswers()
    const beforeManual = computeResult(ans)
    expect(beforeManual.autoScore).toBe(43)
    expect(beforeManual.knownEarned).toBe(43)
    expect(beforeManual.knownMax).toBe(43)
    expect(beforeManual.knownPct).toBe(100)
    expect(beforeManual.totalPct).toBe(86) // Math.round(43/50 * 100)
    expect(beforeManual.manualPending).toBe(7)
    expect(beforeManual.correct).toBe(43)
    expect(beforeManual.wrong).toBe(0)
    expect(beforeManual.skipped).toBe(0)

    const afterManual = computeResult(ans, {
      q3a2: 1,
      q3b2: 1,
      q3c2: 1,
      q3d2: 1,
      q5e: 1,
      q10c: 2,
    })
    expect(afterManual.autoScore).toBe(43)
    expect(afterManual.manualGiven).toBe(7)
    expect(afterManual.manualPending).toBe(0)
    expect(afterManual.knownEarned).toBe(50)
    expect(afterManual.knownMax).toBe(50)
    expect(afterManual.knownPct).toBe(100)
    expect(afterManual.totalPct).toBe(100)
  })

  it('rejects out-of-range select indexes as unanswered', () => {
    const p = partById('q6a')!
    expect(isPartAnswered(p, { q6a: '0' })).toBe(true)
    expect(isPartAnswered(p, { q6a: '99' })).toBe(false)
    expect(isPartAnswered(p, { q6a: '' })).toBe(false)
  })
})

describe('lesson distribution and cross-surface parity (Results, TXT, Sheets)', () => {
  it('computes lesson totals without double-counting shared questions in TOTAL_MARKS', () => {
    const full = computeResult(perfectAutoAnswers(), {
      q3a2: 1,
      q3b2: 1,
      q3c2: 1,
      q3d2: 1,
      q5e: 1,
      q10c: 2,
    })
    const lt = lessonTotals(full)
    expect(lt).toHaveLength(2)
    expect(lt[0].exclusiveMax).toBe(14)
    expect(lt[0].sharedMax).toBe(16)
    expect(lt[0].max).toBe(30)
    expect(lt[0].awarded).toBe(30)
    expect(lt[1].exclusiveMax).toBe(20)
    expect(lt[1].sharedMax).toBe(16)
    expect(lt[1].max).toBe(36)
    expect(lt[1].awarded).toBe(36)

    const overlaps = lessonOverlaps()
    expect(overlaps.map((o) => [o.qn, o.marks])).toEqual([
      [3, 8],
      [6, 4],
      [9, 4],
    ])
    const sharedSum = overlaps.reduce((s, o) => s + o.marks, 0)
    expect(lt[0].max + lt[1].max - sharedSum).toBe(TOTAL_MARKS)
    expect(overlapSummaryNote()).toContain('50')
  })

  it('keeps Results, TXT report, and Google Sheets payload identical on partial attempt', () => {
    const attempt: Attempt = {
      id: 'att-parity-1',
      examId: EXAM_ID,
      name: 'سارة علي',
      startedAt: Date.parse('2026-12-04T10:00:00.000Z'),
      deadline: Date.parse('2026-12-04T10:45:00.000Z'),
      submitted: true,
      submittedAt: Date.parse('2026-12-04T10:20:00.000Z'),
      timeTaken: 1200,
      answers: {
        q1a: 'B', // +1 L2
        q2c: '10', // +1 L1
        q3a: 'F', // +1 shared (L1+L2)
        q3a2: 'تساوي مجموع شدتيهما', // manual pending
        q4b: '999', // wrong L2
      },
      manual: {},
      curIndex: 3,
    }
    const res = computeResult(attempt.answers, attempt.manual)
    const report = buildReport(attempt, res)
    const payload = buildPayload({ attempt, result: res, reportText: report })
    const lt = lessonTotals(res)

    expect(res.knownEarned).toBe(3)
    expect(payload.summary.total).toBe(3)
    expect(payload.summary.max).toBe(50)
    expect(payload.summary.percentage).toBe(res.totalPct)
    expect(payload.lessons).toEqual([
      { title: lt[0].fullTitle, awarded: 2, max: 30 }, // q2c + q3a
      { title: lt[1].fullTitle, awarded: 2, max: 36 }, // q1a + q3a
    ])
    expect(report.startsWith('\uFEFF')).toBe(true)
    expect(report).toContain('3 / 50')
    expect(report).toContain('2 / 30')
    expect(report).toContain('2 / 36')
    expect(report).toContain('التصحيح الآلي: 3 / 43')
    expect(payload.reportText).toBe(report)
    expect(payload.details).toHaveLength(49)
  })
})
