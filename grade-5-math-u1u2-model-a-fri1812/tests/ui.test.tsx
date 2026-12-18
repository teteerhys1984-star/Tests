import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { Exam } from '../src/components/Exam'
import { optText } from '../src/components/inputs'
import { Review } from '../src/components/Review'
import { Results } from '../src/components/Results'
import { Teacher } from '../src/components/Teacher'
import { Rich } from '../src/components/Tex'
import { ALL_BRANCHES, QUESTIONS } from '../src/data'
import { EXAM_ID, TEACHER_PASSWORD } from '../src/config'
import { keyAnswer } from '../src/lib/grade'
import { loadSession, saveSession, SESSION_KEY, STORAGE_PREFIX, type Session } from '../src/lib/store'

const perfectAnswers = () => Object.fromEntries(ALL_BRANCHES.map(({ b }) => [b.id, keyAnswer(b)]))
const attempt = { id: 'test-attempt', name: 'Test Student', answers: perfectAnswers(), startAt: '2026-12-18T10:00:00.000Z', submitAt: '2026-12-18T10:01:00.000Z' }

afterEach(() => vi.unstubAllGlobals())

describe('RTL/LTR and pre-submit privacy', () => {
  it('renders every question with isolated LTR math and no pre-answer hint UI', () => {
    for (let q = 0; q < QUESTIONS.length; q++) {
      const html = renderToStaticMarkup(
        <div dir="rtl"><Exam answers={{}} q={q} setQ={() => {}} setAnswer={() => {}} submit={() => {}} /></div>,
      )
      expect(html).toContain('dir="rtl"')
      expect(html).not.toContain('ghint')
      expect(html).not.toContain('مفتاح الإجابة')
      expect(html).not.toContain('شرح الحل')
      expect(html).toContain('dir="ltr"')
    }
  })

  it('isolates equations, numbers and units in mixed Arabic text', () => {
    const html = renderToStaticMarkup(
      <div dir="rtl"><Rich t="الزاوية $∠AOB$ = 130° و $EF = 8 cm$ و $3/4 < 5/6$ و $0.7$." /></div>,
    )
    expect(html).toContain('dir="rtl"')
    expect(html).toContain('ltr-isolate')
    expect((html.match(/dir="ltr"/g) ?? []).length).toBeGreaterThanOrEqual(4)
    expect(html).toContain('class="tex')
  })

  it('isolates LTR runs inside mixed Arabic dropdown choices', () => {
    expect(optText('$3/4$')).toBe('3/4')
    expect(optText('الصحيح $2,065,700$')).toBe('الصحيح \u20662,065,700\u2069')
  })

  it('retains fluid figures, scrollable navigation/tables, and responsive breakpoints', () => {
    const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
    expect(css).toContain('@media (min-width: 700px)')
    expect(css).toContain('.fig-svg { display: block; width: 100%; max-width: 600px; height: auto;')
    expect(css).toContain('.qnav { display: flex; gap: 6px; overflow-x: auto;')
    expect(css).toContain('.tablewrap { overflow-x: auto; }')
    expect(css).toContain('.res-actions { display: flex; gap: 8px; flex-wrap: wrap;')
    expect(css).toContain('.mrow { flex: 1; min-width: 0; }')
  })

  it('shows only the student work in review, never keys or solutions', () => {
    const html = renderToStaticMarkup(
      <Review answers={perfectAnswers()} onBack={() => {}} onConfirm={() => {}} onEdit={() => {}} />,
    )
    expect(html).toContain('مراجعة الإجابات قبل التسليم')
    expect(html).toContain('إجابتك')
    expect(html).not.toContain('مفتاح الإجابة')
    expect(html).not.toContain('الإجابة الصحيحة')
    expect(html).not.toContain('شرح الحل')
    expect(html).not.toContain('class="sol"')
    expect(html).not.toContain('ghint')
  })

  it('shows correct answers and the unified lesson distribution only in results', () => {
    const html = renderToStaticMarkup(<Results attempt={attempt} />)
    expect(html).toContain('الإجابة الصحيحة')
    expect(html).toContain('شرح الحل')
    expect(html).toContain('توزيع العلامات على الدروس')
    expect(html).toContain('الفروع المشتركة')
  })

  it('restores both the unsubmitted exam and submitted results phases', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value) },
      removeItem: (key: string) => { values.delete(key) },
    }
    vi.stubGlobal('localStorage', storage)
    vi.stubGlobal('window', { location: { hash: '' }, localStorage: storage })
    const session: Session = {
      name: 'Test Student', started: true, answers: {}, q: 0, reviewing: false,
      startAt: '2026-12-18T10:00:00.000Z', attemptId: 'test-attempt', submitAt: null,
    }
    values.set(SESSION_KEY, JSON.stringify(session))
    expect(renderToStaticMarkup(<App />)).toContain('أجبتِ عن')
    values.set(SESSION_KEY, JSON.stringify({ ...session, answers: perfectAnswers(), submitAt: '2026-12-18T10:01:00.000Z' }))
    expect(renderToStaticMarkup(<App />)).toContain('توزيع العلامات على الدروس')
  })
})

describe('exam-scoped persistence', () => {
  it('uses EXAM_ID in every local storage key and restores the session', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value) },
      removeItem: (key: string) => { values.delete(key) },
    }
    vi.stubGlobal('localStorage', storage)
    const session: Session = {
      name: 'Test Student', started: true, answers: { q1a: [1] }, q: 2, reviewing: false,
      startAt: '2026-12-18T10:00:00.000Z', attemptId: 'test-attempt', submitAt: null,
    }
    saveSession(session)
    expect([...values.keys()]).toEqual([SESSION_KEY])
    expect(SESSION_KEY).toBe(`exam:${EXAM_ID}:v1:session`)
    expect(SESSION_KEY.startsWith(STORAGE_PREFIX)).toBe(true)
    expect(loadSession()).toMatchObject({ name: 'Test Student', q: 2, attemptId: 'test-attempt' })
  })
})

describe('teacher gate', () => {
  it('uses the required password without rendering it in the student or gate UI', () => {
    expect(TEACHER_PASSWORD).toBe('somer173')
    vi.stubGlobal('sessionStorage', {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    })
    const html = renderToStaticMarkup(<Teacher />)
    expect(html).toContain('type="password"')
    expect(html).toContain('منطقة المعلم')
    expect(html).not.toContain(TEACHER_PASSWORD)
  })

  it('uses an exam-scoped teacher session key', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => key === `exam:${EXAM_ID}:v1:teacher` ? '1' : null,
      setItem: () => {},
      removeItem: () => {},
    })
    const html = renderToStaticMarkup(<Teacher />)
    expect(html).toContain('مفتاح الإجابة')
    expect(html).not.toContain(TEACHER_PASSWORD)
  })
})
