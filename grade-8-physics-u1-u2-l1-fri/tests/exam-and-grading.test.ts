import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  ADDED_AT,
  CURRENT_ATTEMPT_KEY,
  EXAM_ID,
  EXAM_TITLE,
  HISTORY_KEY,
  PENDING_PREFIX,
  TEACHER_PASSWORD,
} from '../src/config'
import {
  LETTERS,
  MARK_PER_QUESTION,
  PROBLEM_COUNT,
  QUESTIONS,
  QUESTION_COUNT,
  THEORY_COUNT,
  TOTAL_MARKS,
  lessonTotals,
} from '../src/data/questions'
import { buildReport, computeResult, emptyAnswers } from '../src/lib/engine'
import { buildPayload } from '../src/lib/submit'

const HERE = dirname(fileURLToPath(import.meta.url))
const SOURCE_DIR = join(HERE, '..', '..', '8th-Phy-U1&U2L1-FRI')

describe('config and isolation', () => {
  it('uses the unique exam id, teacher password and stable addedAt', () => {
    expect(EXAM_ID).toBe('grade-8-physics-u1-u2-l1-fri')
    expect(EXAM_TITLE).toBe('Grade 8 Physics U1&U2-L1-FRI')
    expect(TEACHER_PASSWORD).toBe('somer173')
    expect(ADDED_AT).toMatch(/^\d{2}-\d{2}-\d{4}$/)
  })

  it('isolates every storage key with the exam id', () => {
    for (const key of [CURRENT_ATTEMPT_KEY, HISTORY_KEY, `${PENDING_PREFIX}x`]) {
      expect(key).toContain(EXAM_ID)
    }
  })
})

describe('source integrity (SHA-256)', () => {
  it('matches SOURCE_SHA256SUMS.txt for every source file', () => {
    const sums = readFileSync(join(HERE, '..', 'SOURCE_SHA256SUMS.txt'), 'utf8')
    const lines = sums.split('\n').filter((l) => l.trim().length > 0)
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) {
      const [hash, rel] = line.split('  ')
      const body = readFileSync(join(HERE, '..', '..', rel))
      const actual = createHash('sha256').update(body).digest('hex')
      expect(actual, rel).toBe(hash)
      expect(readFileSync(join(SOURCE_DIR, rel.split('/').pop() as string)).equals(body)).toBe(true)
    }
  })
})

describe('exam structure (source spec)', () => {
  it('has exactly 10 MCQ questions: 4 theory + 6 problems, 10 marks each, 100 total', () => {
    expect(QUESTION_COUNT).toBe(10)
    expect(THEORY_COUNT).toBe(4)
    expect(PROBLEM_COUNT).toBe(6)
    expect(MARK_PER_QUESTION).toBe(10)
    for (const q of QUESTIONS) {
      expect(q.marks).toBe(10)
      expect(q.options).toHaveLength(4)
      expect(q.key).toBeGreaterThanOrEqual(0)
      expect(q.key).toBeLessThanOrEqual(3)
      expect(q.solution.length).toBeGreaterThan(0)
    }
    expect(TOTAL_MARKS).toBe(100)
  })

  it('distributes answer keys over all four letters', () => {
    const used = new Set(QUESTIONS.map((q) => LETTERS[q.key]))
    expect(used.size).toBe(4)
  })

  it('interleaves theory/problem and lessons (no unit clustering)', () => {
    const kinds = QUESTIONS.map((q) => q.kind)
    expect(kinds.join(',')).toBe('problem,theory,problem,theory,problem,theory,problem,theory,problem,problem')
    for (let i = 0; i + 1 < QUESTIONS.length; i++) {
      expect(QUESTIONS[i].lesson, `lesson adjacency at q${i + 1}`).not.toBe(QUESTIONS[i + 1].lesson)
    }
  })

  it('carries no hints and only latin digits in student-facing text', () => {
    const blob = JSON.stringify(QUESTIONS)
    expect(blob).not.toMatch(/تلميح|hint/i)
    for (const q of QUESTIONS) {
      for (const text of [q.prompt, ...q.options]) {
        expect(text, q.id).not.toMatch(/[٠-٩]/)
      }
    }
  })

  it('counts lesson marks once (no shared questions, no double counting)', () => {
    const rows = lessonTotals()
    const seen = new Set<string>()
    for (const row of rows) {
      for (const id of row.questions) {
        expect(seen.has(id), `question ${id} counted twice`).toBe(false)
        seen.add(id)
      }
    }
    expect(seen.size).toBe(QUESTION_COUNT)
    expect(rows.reduce((sum, r) => sum + r.awardedMax, 0)).toBe(TOTAL_MARKS)
  })
})

describe('grading and report', () => {
  it('grades all-correct as 100/100 and half-correct as 50/100', () => {
    const full = computeResult(QUESTIONS.map((q) => q.key))
    expect(full.total).toBe(100)
    expect(full.percentage).toBe(100)
    expect(full.correctCount).toBe(10)

    const half = computeResult(
      QUESTIONS.map((q, i) => (i < 5 ? q.key : (q.key + 1) % 4)),
    )
    expect(half.total).toBe(50)
    expect(half.percentage).toBe(50)
    expect(half.correctCount).toBe(5)
    expect(half.wrongCount).toBe(5)

    const blank = computeResult(emptyAnswers())
    expect(blank.total).toBe(0)
    expect(blank.unansweredCount).toBe(10)
  })

  it('builds a TXT report with the student name, marks and lessons but no timestamps', () => {
    const result = computeResult(QUESTIONS.map((q, i) => (i < 7 ? q.key : null)))
    const report = buildReport('طالب اختبار', result)
    expect(report).toContain('طالب اختبار')
    expect(report).toContain('70 / 100')
    expect(report).toContain('الدرس الأول: القوى المتلاقية')
    expect(report).toContain('الدرس الأول: الكهرباء الساكنة')
    expect(report).not.toMatch(/\d{4}-\d{2}-\d{2}T/)
    expect(report).not.toMatch(/\d{2}:\d{2}:\d{2}/)
  })
})

describe('submission payload contract (grade5-math-unit1)', () => {
  it('exposes the full payload shape with lessons and per-question details', () => {
    const answers = QUESTIONS.map((q, i) => (i === 0 ? null : q.key))
    const payload = buildPayload({
      attemptId: 'attempt-1',
      studentName: 'طالب',
      answers,
      startAt: new Date('2026-12-09T10:00:00Z'),
      submitAt: new Date('2026-12-09T10:20:00Z'),
      reportText: 'report',
    })
    expect(payload.token).toBeTruthy()
    expect(payload.attemptId).toBe('attempt-1')
    expect(payload.examId).toBe(EXAM_ID)
    expect(payload.examTitle).toBe(EXAM_TITLE)
    expect(payload.studentName).toBe('طالب')
    expect(payload.elapsedSec).toBe(1200)
    expect(payload.summary.max).toBe(100)
    expect(payload.summary.total).toBe(90)
    expect(payload.summary.unansweredSubparts).toBe(1)
    expect(payload.summary.correctSubparts).toBe(9)
    expect(payload.lessons).toHaveLength(3)
    expect(payload.details).toHaveLength(10)
    expect(payload.details[0].status).toBe('unanswered')
    expect(payload.reportText).toBe('report')
  })
})
