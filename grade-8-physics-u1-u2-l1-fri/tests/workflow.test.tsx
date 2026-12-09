// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../src/App'
import { CURRENT_ATTEMPT_KEY, TEACHER_PASSWORD } from '../src/config'
import type { FetchLike } from '../src/lib/submit'

function setNativeValue(el: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

async function flush(): Promise<void> {
  for (let i = 0; i < 6; i++) {
    await act(async () => {
      await Promise.resolve()
    })
  }
}

function click(el: Element): void {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

describe('full interactive workflow (jsdom)', () => {
  let container: HTMLDivElement
  let root: Root
  const sentBodies: string[] = []

  /* Mock Fetch فقط: إرسال ناجح دائماً. سلوك الفشل/إعادة المحاولة بنفس attemptId
     تُغطيه اختبارات submit.test بدوال نوم وهمية (بلا انتظار حقيقي). */
  const mockFetch: FetchLike = async (_url, init) => {
    sentBodies.push(init?.body ?? '')
    return { ok: true, status: 200, text: async () => '{"ok": true}' }
  }

  beforeEach(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    ;(globalThis as { fetch?: unknown }).fetch = mockFetch
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.scrollTo = () => {}
    sentBodies.length = 0
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    act(() => {
      root.render(<App />)
    })
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  const mount = () => {
    act(() => {
      root.render(<App />)
    })
  }

  it('requires a student name before starting', async () => {
    await flush()
    const form = container.querySelector('#start-form') as HTMLFormElement
    expect(form).toBeTruthy()
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    await flush()
    expect((container.querySelector('#name-error') as HTMLElement).hidden).toBe(false)
    expect(container.querySelector('[data-screen="exam"]')).toBeNull()
  })

  it('runs the exam, autosaves, restores after reload, reviews and submits', async () => {
    await flush()
    const input = container.querySelector('#student-name') as HTMLInputElement
    act(() => {
      setNativeValue(input, 'طالب اختبار')
    })
    act(() => {
      ;(container.querySelector('#start-form') as HTMLFormElement).dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      )
    })
    await flush()
    expect(container.querySelector('[data-screen="exam"]')).toBeTruthy()

    // إجابة السؤال الأول (الخيار الثاني = الإجابة الصحيحة)
    const options = container.querySelectorAll('#question-card .option')
    expect(options.length).toBe(4)
    click(options[1])
    await flush()
    expect(container.querySelector('#exam-progress-text')?.textContent).toContain('1 من 10')
    const savedRaw = localStorage.getItem(CURRENT_ATTEMPT_KEY)
    expect(savedRaw).toBeTruthy()
    expect(JSON.parse(savedRaw as string).answers[0]).toBe(1)

    // إعادة تحميل التطبيق: تستأنف المحاولة المحفوظة
    act(() => {
      root.unmount()
    })
    container.remove()
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    mount()
    await flush()
    expect((container.querySelector('#resume-note') as HTMLElement).hidden).toBe(false)
    act(() => {
      ;(container.querySelector('#start-form') as HTMLFormElement).dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      )
    })
    await flush()
    expect(container.querySelector('#exam-progress-text')?.textContent).toContain('1 من 10')

    // مراجعة الإجابات قبل التسليم ثم التأكيد
    click(container.querySelector('#submit-btn') as Element)
    await flush()
    expect((container.querySelector('#review-modal') as HTMLElement).hidden).toBe(false)
    click(container.querySelector('#confirm-submit-btn') as Element)
    await flush()
    expect(container.querySelector('[data-screen="results"]')).toBeTruthy()
    expect(container.querySelector('#result-mark')?.textContent).toBe('10')

    // الإرسال عبر Mock Fetch: حمولة واحدة بنفس attemptId وحالة إرسال مسلَّمة
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30))
    })
    await flush()
    expect(sentBodies.length).toBe(1)
    const sent = JSON.parse(sentBodies[0])
    expect(sent.examId).toBe('grade-8-physics-u1-u2-l1-fri')
    expect(sent.attemptId).toBeTruthy()
    expect(sent.summary.total).toBe(10)
    const sendBar = container.querySelector('.send-bar') as HTMLElement
    expect(sendBar.hidden).toBe(true)

    // المراجعة مخفية قبل الطلب ثم تعرض 10 بطاقات محلولة
    expect((container.querySelector('#review') as HTMLElement).hidden).toBe(true)
    click(container.querySelector('#review-btn') as Element)
    await flush()
    expect((container.querySelector('#review') as HTMLElement).hidden).toBe(false)
    expect(container.querySelectorAll('#review .review-card').length).toBe(10)
  })

  it('gates the teacher area behind the password and shows keys + solutions', async () => {
    await flush()
    click(container.querySelector('#teacher-fab') as Element)
    await flush()
    expect((container.querySelector('#teacher-modal') as HTMLElement).hidden).toBe(false)
    const pw = container.querySelector('#teacher-password') as HTMLInputElement
    act(() => {
      setNativeValue(pw, 'wrong-password')
    })
    act(() => {
      ;(container.querySelector('#teacher-login') as HTMLFormElement).dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      )
    })
    await flush()
    expect((container.querySelector('#teacher-error') as HTMLElement).hidden).toBe(false)

    act(() => {
      setNativeValue(pw, TEACHER_PASSWORD)
    })
    act(() => {
      ;(container.querySelector('#teacher-login') as HTMLFormElement).dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      )
    })
    await flush()
    expect((container.querySelector('#teacher-area') as HTMLElement).hidden).toBe(false)
    expect(container.querySelectorAll('#teacher-questions .review-card').length).toBe(10)

    click(container.querySelector('[data-teacher-tab="attempts"]') as Element)
    await flush()
    expect((container.querySelector('#teacher-attempts') as HTMLElement).hidden).toBe(false)
  })
})
