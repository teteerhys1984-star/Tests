// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { ATTEMPTS_KEY, PROGRESS_KEY, RECEIPT_PREFIX, TEACHER_SESSION_KEY } from '../src/config'

;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function setupGlobals() {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  window.print = vi.fn()
  class MockIO {
    observe() {}
    disconnect() {}
    unobserve() {}
  }
  ;(globalThis as unknown as { IntersectionObserver: typeof MockIO }).IntersectionObserver = MockIO
}

function click(el: HTMLElement | null | undefined) {
  expect(el, 'Expected clickable element to exist').toBeTruthy()
  act(() => {
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })
}

function typeInput(el: HTMLInputElement | null | undefined, value: string) {
  expect(el, 'Expected input element to exist').toBeTruthy()
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    setter.call(el, value)
    el!.dispatchEvent(new Event('input', { bubbles: true }))
    el!.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

describe('End-to-end interactive workflow (jsdom + Mock Fetch)', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    setupGlobals()
    localStorage.clear()
    sessionStorage.clear()
    window.location.hash = ''
    container = document.createElement('div')
    document.body.innerHTML = ''
    document.body.appendChild(container)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('completes start → save/restore → pre-submit review → confirm submit → mock Sheets → teacher portal', async () => {
    const fetchCalls: { url: string; body: Record<string, unknown> }[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        fetchCalls.push({ url, body: JSON.parse(String(init?.body ?? '{}')) })
        return { text: async () => JSON.stringify({ ok: true }) }
      }),
    )

    let root = createRoot(container)
    await act(async () => {
      root.render(React.createElement(App))
    })

    // 1. Rejects blank student name
    const startBtn = () => Array.from(container.querySelectorAll('button')).find((b) => b.textContent?.includes('ابدأ الاختبار'))
    click(startBtn())
    expect(container.textContent).toContain('اكتب اسم الطالب أولاً')

    // 2. Starts exam with student name and persists under isolated PROGRESS_KEY
    typeInput(container.querySelector('#student-name') as HTMLInputElement, 'ليلى أحمد')
    click(startBtn())
    expect(container.textContent).toContain('خريطة الأسئلة')
    expect(localStorage.getItem(PROGRESS_KEY)).toContain('ليلى أحمد')
    expect(localStorage.getItem('chem8exam.progress.v1')).toBeNull()

    // 3. Answer Q1.a (index 2 = Al, 0.5 mark) and Q1.b (14 neutrons, 1 mark)
    const opts = Array.from(container.querySelectorAll('.opt')) as HTMLElement[]
    click(opts[2])
    const numInputs = Array.from(container.querySelectorAll('.num-input')) as HTMLInputElement[]
    typeInput(numInputs[0], '14')
    expect(container.textContent).not.toContain('الحل العلمي')

    // 4. Remount App to verify seamless progress restoration
    await act(async () => {
      root.unmount()
    })
    container.innerHTML = ''
    root = createRoot(container)
    await act(async () => {
      root.render(React.createElement(App))
    })
    expect(container.textContent).toContain('خريطة الأسئلة')
    expect(container.querySelectorAll('.nav-tile.partial').length).toBe(1)

    // 5. Open pre-submit Review screen — no solutions leaked and no network call yet
    const reviewBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('مراجعة الإجابات والتسليم'),
    )
    click(reviewBtn)
    expect(container.textContent).toContain('تحقّق من إجاباتك قبل تسليم الاختبار')
    expect(container.textContent).not.toContain('الحل العلمي والتفسير')
    expect(fetchCalls).toHaveLength(0)

    // Jump back to Q10 from Review, then return to Review
    const backBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('العودة إلى الأسئلة'),
    )
    click(backBtn)
    expect(container.textContent).toContain('خريطة الأسئلة')
    click(
      Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('مراجعة الإجابات والتسليم'),
      ),
    )

    // 6. Confirm final submission
    const confirmBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'تسليم الاختبار',
    )
    await act(async () => {
      confirmBtn!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    // Allow microtasks for mock fetch to resolve
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(container.textContent).toContain('التفصيل العلمي لكل سؤال وفرع')
    expect(container.textContent).toContain('توزيع العلامات حسب الدروس')
    expect(container.textContent).toContain('تم إرسال النتيجة إلى المعلّم بنجاح.')
    expect(localStorage.getItem(PROGRESS_KEY)).toBeNull()
    expect(localStorage.getItem(ATTEMPTS_KEY)).toContain('ليلى أحمد')

    expect(fetchCalls).toHaveLength(1)
    expect(fetchCalls[0].body.examId).toBe('grade-8-chem-l1-to-3')
    expect(fetchCalls[0].body.examTitle).toBe('Grade 8 Chem L1-3')
    expect((fetchCalls[0].body.summary as { total: number; max: number }).total).toBe(1.5)
    expect((fetchCalls[0].body.summary as { total: number; max: number }).max).toBe(40)
    const attemptId = String(fetchCalls[0].body.attemptId)
    expect(localStorage.getItem(RECEIPT_PREFIX + attemptId)).toBeTruthy()

    // 7. Teacher portal gate & authentication
    await act(async () => {
      window.location.hash = '#teacher'
      window.dispatchEvent(new Event('hashchange'))
    })
    expect(container.textContent).toContain('كلمة المرور')
    expect(container.textContent).not.toContain('somer173')

    typeInput(container.querySelector('#teacher-pw') as HTMLInputElement, 'wrong-pass')
    click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent?.includes('دخول منطقة المعلم')))
    expect(container.textContent).toContain('كلمة المرور غير صحيحة')

    typeInput(container.querySelector('#teacher-pw') as HTMLInputElement, 'somer173')
    click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent?.includes('دخول منطقة المعلم')))
    expect(sessionStorage.getItem(TEACHER_SESSION_KEY)).toBe('1')
    expect(container.textContent).toContain('الإجابة النموذجية')

    const tabs = Array.from(container.querySelectorAll('.tab-btn')) as HTMLElement[]
    click(tabs[1])
    expect(container.textContent).toContain('توزيع الدروس والأسئلة المشتركة')
    click(tabs[2])
    expect(container.textContent).toContain('ليلى أحمد')

    await act(async () => {
      root.unmount()
    })
  })

  it('supports manual resend with identical attemptId after mock network failure and English/RTL student names', async () => {
    vi.useFakeTimers()
    const attemptIds: string[] = []
    let shouldSucceed = false
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        const parsed = JSON.parse(String(init?.body ?? '{}'))
        attemptIds.push(parsed.attemptId)
        return { text: async () => (shouldSucceed ? JSON.stringify({ ok: true }) : 'error') }
      }),
    )

    const root = createRoot(container)
    await act(async () => {
      root.render(React.createElement(App))
    })

    typeInput(container.querySelector('#student-name') as HTMLInputElement, 'Layla Ahmad')
    click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent?.includes('ابدأ الاختبار')))
    click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent?.includes('مراجعة الإجابات والتسليم')))
    const confirmBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'تسليم الاختبار',
    )
    click(confirmBtn)

    // Advance through 2000ms and 5000ms retry delays
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8000)
    })

    expect(attemptIds).toHaveLength(3)
    expect(new Set(attemptIds).size).toBe(1)
    expect(container.querySelector('[data-send-status="failed"]')).toBeTruthy()

    // Manual resend succeeds with the exact same attemptId
    shouldSucceed = true
    const resendBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('إعادة إرسال النتيجة'),
    )
    click(resendBtn)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })

    expect(attemptIds).toHaveLength(4)
    expect(new Set(attemptIds).size).toBe(1)
    expect(container.querySelector('[data-send-status="success"]')).toBeTruthy()

    await act(async () => {
      root.unmount()
    })
    vi.useRealTimers()
  })
})
