// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import Student from './pages/Student'
import Teacher from './pages/Teacher'
import { ALL_BRANCHES, QUESTIONS, TOTAL_MARKS } from './data'
import { runChecks } from './lib/qa'
import { emptyState, grade, gradeLabel, loadState, saveState } from './lib/store'
import { buildPayload, pendingKey, retryPending, sendWithRetry } from './lib/submit'
import { EXAM_ID } from './config'

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); window.HTMLElement.prototype.scrollIntoView = vi.fn(); vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { fn(0); return 1 }) })
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })
const state = () => ({...emptyState(), name: 'طالب تجريبي', submissionId: 'mock-attempt-1', startAt: '2026-12-16T00:00:00.000Z', submitAt: '2026-12-16T00:00:10.000Z'})

describe('source integrity and grading', () => {
  it('retains 12 questions, 36 branches, the source total and checks', () => {
    expect(QUESTIONS).toHaveLength(12); expect(ALL_BRANCHES).toHaveLength(36); expect(TOTAL_MARKS).toBe(100)
    expect(runChecks().filter(x => !x.ok)).toEqual([])
  })
  it('scores every correct answer, wrong answer, blank and mixed questions', () => {
    const answers = Object.fromEntries(ALL_BRANCHES.map(({b}) => [b.id,b.answer]))
    expect(grade(answers).score).toBe(TOTAL_MARKS)
    expect(grade({}).blank).toBe(36)
    const b = QUESTIONS[0].branches[0]; expect(grade({[b.id]: b.answer}).score).toBe(b.marks)
    const wrong = b.answer === 'A' ? 'B' : 'A'; expect(grade({[b.id]: wrong}).wrong).toBe(1)
  })
  it('applies the requested grade boundaries', () => {
    expect([95,94,85,84,75,74,65,64,50,49].map(gradeLabel)).toEqual(['Excellent','Very Good','Very Good','Good','Good','Acceptable','Acceptable','Weak','Weak','Needs Support'])
  })
  it('isolates saved progress and restores it', () => {
    const s = {...state(), phase:'quiz' as const, answers: {[ALL_BRANCHES[0].b.id]: 'B' as const}}
    saveState(s); expect(loadState()).toEqual(s); expect(localStorage.getItem(`progress:${EXAM_ID}:v1`)).not.toBeNull()
    expect(localStorage.getItem('chem8-u1-l123:state')).toBeNull()
  })
})

describe('Sheets contract (mock only)', () => {
  it('builds the complete payload and weighted lesson totals', () => {
    const s=state(); s.answers[QUESTIONS[0].branches[0].id]=QUESTIONS[0].branches[0].answer
    const p=buildPayload(s)
    expect(Object.keys(p).sort()).toEqual(['token','attemptId','examId','examTitle','studentName','startAt','submitAt','elapsedSec','summary','lessons','details','reportText'].sort())
    expect(p.attemptId).toBe('mock-attempt-1'); expect(p.elapsedSec).toBe(10); expect(p.details).toHaveLength(36)
    expect(p.summary.partialQuestions).toBe(1); expect(p.summary.correctSubparts).toBe(1); expect(p.summary.unansweredSubparts).toBe(35)
    expect(p.lessons.reduce((n,l) => n+l.max,0)).toBe(100); expect(p.lessons.reduce((n,l) => n+l.awarded,0)).toBe(p.summary.total)
    expect(Object.keys(p.details[0]).sort()).toEqual(['q','qTitle','lessons','label','status','awarded','marks','studentAnswer','correctAnswer'].sort())
  })
  it('retries 3 times with required delays, stores failure, and resends same attempt', async () => {
    const p=buildPayload(state()); const sleep=vi.fn(async (_ms: number) => {}); const fail=vi.fn(async () => ({text: async () => '{"ok":false}'}))
    expect(await sendWithRetry(p,{fetchImpl:fail,sleep})).toBe(false)
    expect(fail).toHaveBeenCalledTimes(3); expect(sleep.mock.calls.map(x => x[0])).toEqual([2000,5000])
    expect(JSON.parse(localStorage.getItem(pendingKey(p.attemptId))!).attemptId).toBe(p.attemptId)
    const ok=vi.fn(async (_url: string, _init: RequestInit) => ({text: async () => '{"ok":true}'}))
    expect(await retryPending({fetchImpl:ok,sleep})).toBe(1); expect(localStorage.getItem(pendingKey(p.attemptId))).toBeNull()
    const init=ok.mock.calls[0][1] as RequestInit; expect((init.headers as Record<string,string>)['Content-Type']).toBe('text/plain;charset=utf-8'); expect(JSON.parse(init.body as string).attemptId).toBe(p.attemptId)
  })
  it('times out each nonresponding request and keeps it pending', async () => {
    const p=buildPayload(state()); const hanging=vi.fn(() => new Promise<{text:()=>Promise<string>}>(() => {}))
    expect(await sendWithRetry(p,{fetchImpl:hanging,sleep:async()=>{},timeoutMs:1})).toBe(false)
    expect(hanging).toHaveBeenCalledTimes(3); expect(localStorage.getItem(pendingKey(p.attemptId))).not.toBeNull()
  })
})

describe('student and teacher flows', () => {
  it('requires name, saves answer, reviews neutrally and confirms before results', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ text: async () => '{"ok":true}' })))
    render(<Student />)
    fireEvent.click(screen.getByRole('button',{name:/ابدأ الاختبار/})); expect(screen.getByText('اسم الطالب مطلوب للبدء.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('اسم الطالب'),{target:{value:'طالب تجريبي'}}); fireEvent.click(screen.getByRole('button',{name:/ابدأ الاختبار/}))
    expect(screen.getAllByText(QUESTIONS[0].branches[0].prompt)).toHaveLength(1)
    fireEvent.click(screen.getAllByRole('radio')[0]); await waitFor(() => expect(Object.keys(loadState().answers)).toHaveLength(1))
    fireEvent.click(screen.getByRole('button',{name:'تسليم الاختبار'})); expect(screen.getByText('مراجعة الإجابات قبل التسليم')).toBeTruthy(); expect(screen.queryByText('التفسير العلمي')).toBeNull()
    fireEvent.click(screen.getByRole('button',{name:'تأكيد التسليم النهائي'})); expect(await screen.findByText(/التقدير:/)).toBeTruthy(); expect(screen.getByText('تنزيل التقرير (TXT)')).toBeTruthy()
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('أكد الخادم'))
    const first = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string).attemptId
    fireEvent.click(screen.getByRole('button', { name: 'إعادة إرسال النتيجة' }))
    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2))
    expect(JSON.parse(vi.mocked(fetch).mock.calls[1][1]!.body as string).attemptId).toBe(first)
  })
  it('protects teacher area using platform password', () => {
    render(<Teacher />); fireEvent.change(screen.getByLabelText('كلمة المرور'), {target:{value:'invalid'}}); fireEvent.click(screen.getByRole('button',{name:'دخول'})); expect(screen.getByText('كلمة المرور غير صحيحة.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('كلمة المرور'), {target:{value:'somer173'}}); fireEvent.click(screen.getByRole('button',{name:'دخول'})); expect(screen.getByText('الملخص والتحقق')).toBeTruthy()
  })
})
