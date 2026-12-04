import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import {
  ATTEMPTS_KEY,
  EXAM_ID,
  EXAM_TITLE,
  PENDING_PREFIX,
  PREFS_KEY,
  PROGRESS_KEY,
  RECEIPT_PREFIX,
  TEACHER_PASSWORD,
  TEACHER_SESSION_KEY,
} from '../src/config'
import { chargeSum, ELEMENTS, parseFormula, RADICALS, simplestRatio, validateAtom, validateLewis } from '../src/data/chem'
import { EXAM, QUESTIONS, TOTAL_MARKS } from '../src/data/questions'
import {
  buildLeaves,
  buildReport,
  fmtTime,
  grade,
  LEAVES,
  leafStatus,
  normalizeNum,
  richToPlain,
  TOTAL_BRANCHES,
  TOTAL_LEAVES,
  type Answers,
  type Attempt,
} from '../src/lib/engine'
import { lessonOverlaps, lessonTotals } from '../src/lib/lessons'
import { Exam } from '../src/screens/Exam'
import { Results } from '../src/screens/Results'
import { Review } from '../src/screens/Review'
import { Start } from '../src/screens/Start'
import { Teacher } from '../src/screens/Teacher'

function collectAllStrings(): { where: string; s: string }[] {
  const out: { where: string; s: string }[] = []
  const push = (where: string, s: string | undefined) => s !== undefined && out.push({ where, s })
  for (const q of QUESTIONS) {
    push(`q${q.n}.title`, q.title)
    push(`q${q.n}.stem`, q.stem)
    push(`q${q.n}.notation`, q.notation)
    for (const b of q.branches) {
      const w = `q${q.n}.${b.id}`
      push(`${w}.prompt`, b.prompt)
      b.solution.forEach((s, i) => push(`${w}.sol${i}`, s))
      b.errors.forEach((s, i) => push(`${w}.err${i}`, s))
      push(`${w}.partial`, b.partial)
      if (b.kind === 'mcq') b.choices.forEach((c, i) => push(`${w}.c${i}`, c))
      if (b.kind === 'tf') b.statements.forEach((s, i) => push(`${w}.s${i}`, s.text))
      if (b.kind === 'match') {
        b.left.forEach((s, i) => push(`${w}.l${i}`, s))
        b.right.forEach((s, i) => push(`${w}.r${i}`, s))
      }
      if (b.kind === 'cells') {
        b.columns.forEach((c, i) => push(`${w}.col${i}`, c))
        b.rows.forEach((r, ri) => {
          push(`${w}.row${ri}.label`, r.label)
          r.given.forEach((g, gi) => push(`${w}.row${ri}.g${gi}`, g))
          r.cells.forEach((c, ci) => {
            if ('choices' in c) c.choices.forEach((ch, j) => push(`${w}.row${ri}.c${ci}.${j}`, ch))
          })
        })
      }
    }
  }
  return out
}

describe('Exam metadata & storage isolation', () => {
  it('uses isolated EXAM_ID, title, password, and storage keys', () => {
    expect(EXAM_ID).toBe('grade-8-chem-l1-to-3')
    expect(EXAM_TITLE).toBe('Grade 8 Chem L1-3')
    expect(TEACHER_PASSWORD).toBe('somer173')
    expect(PROGRESS_KEY).toBe('progress:grade-8-chem-l1-to-3:v1')
    expect(ATTEMPTS_KEY).toBe('attempts:grade-8-chem-l1-to-3:v1')
    expect(PREFS_KEY).toBe('prefs:grade-8-chem-l1-to-3:v1')
    expect(TEACHER_SESSION_KEY).toBe('teacher:grade-8-chem-l1-to-3:v1')
    expect(PENDING_PREFIX).toBe('pending:grade-8-chem-l1-to-3:')
    expect(RECEIPT_PREFIX).toBe('sent:grade-8-chem-l1-to-3:')
  })

  it('has all question hints removed while retaining post-answer solutions', () => {
    for (const q of QUESTIONS) {
      expect('hint' in (q as unknown as Record<string, unknown>)).toBe(false)
      expect('hints' in (q as unknown as Record<string, unknown>)).toBe(false)
      for (const b of q.branches) {
        expect('hint' in (b as unknown as Record<string, unknown>)).toBe(false)
        expect('hints' in (b as unknown as Record<string, unknown>)).toBe(false)
        expect(b.solution.length).toBeGreaterThan(0)
      }
    }
    const questionsSrc = fs.readFileSync(path.resolve(__dirname, '../src/data/questions.ts'), 'utf8')
    expect(questionsSrc).not.toMatch(/\bhints?\s*[?:]/)
  })
})

describe('Questions, marks, lessons & scientific accuracy', () => {
  it('preserves exact counts: 10 questions, 42 branches, 57 answer units, 40 marks', () => {
    expect(QUESTIONS).toHaveLength(10)
    expect(TOTAL_BRANCHES).toBe(42)
    expect(TOTAL_LEAVES).toBe(57)
    expect(LEAVES).toHaveLength(57)
    expect(TOTAL_MARKS).toBe(40)
    expect(EXAM.durationSec).toBe(1800)
    expect(QUESTIONS.map((q) => q.marks)).toEqual([3, 4, 4, 4, 4, 5, 4, 4, 4, 4])

    for (const q of QUESTIONS) {
      const branchSum = q.branches.reduce((s, b) => s + b.marks, 0)
      expect(branchSum).toBeCloseTo(q.marks, 9)
    }
    const leafSum = LEAVES.reduce((s, l) => s + l.marks, 0)
    expect(leafSum).toBeCloseTo(40, 9)
  })

  it('computes lesson distribution (15, 16, 21) and handles shared questions (Q7, Q10) without double-counting in total (40)', () => {
    const perfectAnswers: Answers = {}
    for (const l of LEAVES) perfectAnswers[l.key] = String(l.correct)
    const full = grade(perfectAnswers)
    expect(full.total).toBe(40)
    expect(full.totalMarks).toBe(40)

    const lt = lessonTotals(full)
    expect(lt).toHaveLength(3)
    expect(lt.map((x) => ({ n: x.n, max: x.max, awarded: x.awarded, exclusive: x.exclusiveMax, shared: x.sharedMax }))).toEqual([
      { n: 1, max: 15, awarded: 15, exclusive: 7, shared: 8 },
      { n: 2, max: 16, awarded: 16, exclusive: 12, shared: 4 },
      { n: 3, max: 21, awarded: 21, exclusive: 13, shared: 8 },
    ])

    const overlaps = lessonOverlaps()
    expect(overlaps.map((o) => ({ qn: o.qn, lessons: o.lessons, marks: o.marks }))).toEqual([
      { qn: 7, lessons: [1, 3], marks: 4 },
      { qn: 10, lessons: [1, 2, 3], marks: 4 },
    ])
    // 15 + 16 + 21 = 52; subtracting extra appearances of Q7 (once = 4) and Q10 (twice = 8) yields 40
    const sumLessonMax = lt.reduce((s, x) => s + x.max, 0)
    const extraOverlap = overlaps.reduce((s, o) => s + o.marks * (o.lessons.length - 1), 0)
    expect(sumLessonMax - extraOverlap).toBe(TOTAL_MARKS)
  })

  it('validates all chemical formulas, diagrams, and KaTeX expressions', () => {
    const strings = collectAllStrings()
    const arabicIndic = /[٠-٩۰-۹]/
    for (const { where, s } of strings) {
      expect(arabicIndic.test(s), `Arabic-Indic digit in ${where}`).toBe(false)
      const parts = s.split('$')
      expect(parts.length % 2, `Unbalanced $ in ${where}`).toBe(1)
      parts.forEach((p, i) => {
        if (i % 2 === 1) {
          expect(() => katex.renderToString(p, { throwOnError: true, strict: 'ignore' }), `KaTeX error in ${where}: ${p}`).not.toThrow()
        }
      })
    }

    expect(RADICALS).toHaveLength(8)
    expect(chargeSum([{ sym: 'K', count: 2 }, { sym: 'SO4', count: 1 }])).toBe(0)
    expect(chargeSum([{ sym: 'Ca', count: 1 }, { sym: 'OH', count: 2 }])).toBe(0)
    expect(chargeSum([{ sym: 'Al', count: 1 }, { sym: 'NO3', count: 3 }])).toBe(0)
    expect(chargeSum([{ sym: 'Na', count: 2 }, { sym: 'CO3', count: 1 }])).toBe(0)
    expect(chargeSum([{ sym: 'Fe', count: 2 }, { sym: 'SO4', count: 3 }])).toBe(0)
    expect(chargeSum([{ sym: 'Ag', count: 2 }, { sym: 'O', count: 1 }])).toBe(0)
    expect(chargeSum([{ sym: 'Ca', count: 1 }, { sym: 'NO3', count: 2 }])).toBe(0)
    expect(parseFormula('Al(NO3)3')).toEqual({ Al: 1, N: 3, O: 9 })
    expect(simplestRatio(3, 2)).toEqual([2, 3])

    for (const q of QUESTIONS) {
      const d = q.diagram
      if (!d) continue
      if (d.type === 'atom') {
        expect(validateAtom(`q${q.n}`, d.protons, d.shells)).toEqual([])
      } else if (d.type === 'twoAtoms') {
        expect(validateAtom(`q${q.n}:a`, ELEMENTS[d.a.sym].z, d.a.shells)).toEqual([])
        expect(validateAtom(`q${q.n}:b`, ELEMENTS[d.b.sym].z, d.b.shells)).toEqual([])
      } else {
        const vl = ELEMENTS[d.left].shells.at(-1)!
        const vr = ELEMENTS[d.right].shells.at(-1)!
        expect(validateLewis(`q${q.n}`, vl, vr, d.sharedPairs, d.loneLeft, d.loneRight)).toEqual([])
      }
    }
  })

  it('grades full, blank, partial, Arabic-Indic numeric answers, and maps table column labels accurately', () => {
    const allCorrect: Answers = {}
    for (const l of buildLeaves()) allCorrect[l.key] = String(l.correct)
    const full = grade(allCorrect)
    expect(full.total).toBe(40)
    expect(full.pct).toBe(100)
    expect(full.counts).toEqual({ correct: 57, wrong: 0, unanswered: 0 })

    const blank = grade({})
    expect(blank.total).toBe(0)
    expect(blank.pct).toBe(0)
    expect(blank.counts).toEqual({ correct: 0, wrong: 0, unanswered: 57 })

    const partial = grade({ '4.d.0': 'true', '4.d.1': 'true', '9.a.x': '2', '9.a.br': '0' })
    const q4d = partial.questions.find((q) => q.qn === 4)!.branches.find((b) => b.id === 'd')!
    expect(q4d.earned).toBe(1)
    expect(q4d.marks).toBe(1.5)
    const q9a = partial.questions.find((q) => q.qn === 9)!.branches.find((b) => b.id === 'a')!
    expect(q9a.earned).toBe(1)
    expect(q9a.marks).toBe(1.5)

    expect(normalizeNum('١٤')).toBe('14')
    expect(normalizeNum('+3')).toBe('3')
    expect(leafStatus(LEAVES.find((l) => l.key === '1.b.0')!, '١٤')).toBe('correct')
    expect(fmtTime(1800)).toBe('30:00')

    // Verify table column header labels (regression test for off-by-one column index fix)
    const q6Cell0 = LEAVES.find((l) => l.key === '6.a.0.0')!
    expect(q6Cell0.label).toContain('الصيغة الصحيحة')
    const q7Row0Neutrons = LEAVES.find((l) => l.key === '7.a.0.0')!
    const q7Row0Charge = LEAVES.find((l) => l.key === '7.a.0.1')!
    const q7Row0Type = LEAVES.find((l) => l.key === '7.a.0.2')!
    expect(q7Row0Neutrons.label).toContain('عدد النيوترونات')
    expect(q7Row0Charge.label).toContain('الشحنة')
    expect(q7Row0Type.label).toContain('النوع')
  })

  it('builds a clean UTF-8 TXT report with lesson breakdown and plain nuclide notation', () => {
    const allCorrect: Answers = {}
    for (const l of LEAVES) allCorrect[l.key] = String(l.correct)
    const full = grade(allCorrect)
    const att: Attempt = {
      id: 'att-1',
      name: 'ليلى أحمد',
      startedAt: 1700000000000,
      submittedAt: 1700000600000,
      elapsedSec: 600,
      answers: allCorrect,
      total: 40,
      pct: 100,
    }
    const report = buildReport(att, full)
    expect(report.charCodeAt(0)).toBe(0xfeff)
    expect(report).toContain('ليلى أحمد')
    expect(report).toContain('40 من 40')
    expect(report).toContain('الدرس الأول: الذرّة والعنصر (ص3–12): 15 من 15')
    expect(report).toContain('الدرس الثاني: الروابط الكيميائية (ص13–17): 16 من 16')
    expect(report).toContain('الدرس الثالث: صيغة المركّبات الكيميائية (ص18–23): 21 من 21')
    expect(report).toContain('(23/11)Na')
    expect(report).not.toContain('^2311Na')
    expect(report).not.toContain('\\mathrm')
    expect(richToPlain('$^{35}_{17}\\mathrm{Cl}$')).toBe('(35/17)Cl')
  })

  it('renders SSR markup cleanly with LTR bidi isolation on all screens and zero leaked solutions before submit', () => {
    const noop = () => {}
    const startHtml = renderToStaticMarkup(
      React.createElement(Start, {
        progress: null,
        muted: false,
        onToggleMute: noop,
        onStart: noop,
        onResume: noop,
        onDiscard: noop,
        hasResult: false,
        onViewResult: noop,
      }),
    )
    expect(startHtml).toContain('ابدأ الاختبار')
    expect(startHtml).toContain('unicode-bidi:isolate')

    for (let i = 0; i < QUESTIONS.length; i++) {
      const examHtml = renderToStaticMarkup(
        React.createElement(Exam, {
          name: 'طالب',
          startedAt: Date.now(),
          answers: {},
          index: i,
          muted: false,
          onToggleMute: noop,
          onAnswer: noop,
          onNav: noop,
          onReview: noop,
          onExpire: noop,
        }),
      )
      expect(examHtml).toContain('class="katex"')
      expect(examHtml).not.toContain('الحل العلمي')
      expect(examHtml).not.toContain('الإجابة النموذجية')
    }

    const reviewHtml = renderToStaticMarkup(
      React.createElement(Review, {
        name: 'طالب',
        startedAt: Date.now(),
        answers: { '1.a.0': '2' },
        muted: false,
        onToggleMute: noop,
        onEditQuestion: noop,
        onBack: noop,
        onConfirmSubmit: noop,
      }),
    )
    expect(reviewHtml).toContain('تسليم الاختبار')
    expect(reviewHtml).not.toContain('الحل العلمي')
    expect(reviewHtml).not.toContain('الإجابة النموذجية')

    const allCorrect: Answers = {}
    for (const l of LEAVES) allCorrect[l.key] = String(l.correct)
    const full = grade(allCorrect)
    const att: Attempt = {
      id: 'att-ssr',
      name: 'طالب',
      startedAt: Date.now() - 300000,
      submittedAt: Date.now(),
      elapsedSec: 300,
      answers: allCorrect,
      total: 40,
      pct: 100,
    }
    const resHtml = renderToStaticMarkup(
      React.createElement(Results, {
        attempt: att,
        result: full,
        sendStatus: 'success',
        onResend: noop,
        onNewExam: noop,
      }),
    )
    expect(resHtml).toContain('الحل العلمي والتفسير')
    expect(resHtml).toContain('توزيع العلامات حسب الدروس')
    expect(resHtml).toContain('تم إرسال النتيجة إلى المعلّم بنجاح.')

    const teacherGateHtml = renderToStaticMarkup(React.createElement(Teacher))
    expect(teacherGateHtml).toContain('كلمة المرور')
    expect(teacherGateHtml).not.toContain('somer173')
  })

  it('produces a self-contained single-file dist/index.html with embedded fonts, KaTeX, and EXAM_ID when built', () => {
    const distPath = path.resolve(__dirname, '../dist/index.html')
    if (!fs.existsSync(distPath)) return
    const dist = fs.readFileSync(distPath, 'utf8')
    expect(dist).not.toMatch(/(?:src|href)="\/assets\//)
    expect(dist).toMatch(/data:(?:font\/woff2|application\/font-woff2|font\/woff)/)
    expect(dist).toContain('katex')
    expect(dist).toContain('"grade-8-chem-l1-to-3"')
    expect(dist).toContain('name="exam-added-at" content="04-12-2026"')
  })

  it('preserves original responsive breakpoints, mobile table scroll wrappers, and RTL/LTR CSS isolation', () => {
    const css = fs.readFileSync(path.resolve(__dirname, '../src/index.css'), 'utf8')
    expect(css).toContain('@media (max-width: 1080px)')
    expect(css).toContain('@media (max-width: 940px)')
    expect(css).toContain('@media (max-width: 620px)')
    expect(css).toMatch(/\.tbl-scroll\s*\{[^}]*overflow-x:\s*auto/)
    expect(css).toMatch(/\.k\s*\{[^}]*direction:\s*ltr;[^}]*unicode-bidi:\s*isolate/)
    expect(css).toContain('--teal: #0e7c86;')
    expect(css).toContain('--amber: #d9822b;')
  })
})
