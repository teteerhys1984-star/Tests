// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../src/App'
import { CURRENT_ATTEMPT_KEY, TEACHER_PASSWORD } from '../src/config'
import type { FetchLike } from '../src/lib/submit'

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto =
    el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
  setter?.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

async function flushAsync(): Promise<void> {
  for (let i = 0; i < 6; i++) {
    await act(async () => {
      await Promise.resolve()
    })
  }
}

describe('full interactive exam workflow (jsdom)', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.location.hash = ''
    window.scrollTo = () => {}
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('validates student name, autosaves progress, restores on reload, reviews, submits, and supports teacher grading', async () => {
    const sentBodies: string[] = []
    let shouldFail = true
    const mockFetch: FetchLike = async (_url, init) => {
      sentBodies.push(String(init.body))
      if (shouldFail) throw new Error('offline')
      return { text: async () => JSON.stringify({ ok: true }) }
    }
    const opts = { fetchImpl: mockFetch, sleep: async () => {} }

    act(() => {
      root.render(<App sendOptions={opts} />)
    })

    // 1. Name validation
    const startBtn = container.querySelector('#btn-start') as HTMLButtonElement
    act(() => startBtn.click())
    expect(container.querySelector('#name-err')?.textContent).toContain('3 أحرف')

    // 2. Start exam
    const nameInput = container.querySelector('#inp-name') as HTMLInputElement
    act(() => setNativeValue(nameInput, 'أحمد سامر'))
    act(() => startBtn.click())
    expect(container.querySelector('#view-quiz')).not.toBeNull()
    expect(container.querySelector('#quiz-student-name')?.textContent).toBe('أحمد سامر')

    // 3. Answer Q1a (B) and Q1e (30) and verify autosave
    const q1aB = container.querySelector('[data-part="q1a"][data-val="B"]') as HTMLButtonElement
    act(() => q1aB.click())
    const q1eInp = container.querySelector('input[data-part="q1e"]') as HTMLInputElement
    act(() => setNativeValue(q1eInp, '30'))
    const savedRaw = window.localStorage.getItem(CURRENT_ATTEMPT_KEY)
    expect(savedRaw).not.toBeNull()
    expect(JSON.parse(savedRaw!).answers).toMatchObject({ q1a: 'B', q1e: '30' })

    // 4. Reload app and verify resume banner appears and restores answers
    act(() => root.unmount())
    root = createRoot(container)
    act(() => {
      root.render(<App sendOptions={opts} />)
    })
    expect(container.querySelector('#resume-banner')).not.toBeNull()
    act(() => (container.querySelector('#btn-resume') as HTMLButtonElement).click())
    expect(container.querySelector('[data-part="q1a"][data-val="B"]')?.className).toContain(
      'selected',
    )

    // 5. Check Q3 child prompt has no answer-leaking text
    act(() => (container.querySelector('#pal-2') as HTMLButtonElement).click())
    expect(container.textContent).not.toContain('الخاطئة أعلاه')
    expect(container.textContent).toContain('صحّح العبارة إن كانت خاطئة، أو علّل صحتها إن كانت صحيحة:')

    // 6. Open Review screen before submitting
    act(() => (container.querySelector('#btn-submit-top') as HTMLButtonElement).click())
    expect(container.querySelector('#view-review')).not.toBeNull()
    expect(container.textContent).toContain('مراجعة الإجابات قبل التسليم')

    // 7. Confirm submit (initial send fails → shows failed banner + resend button)
    act(() => (container.querySelector('#btn-confirm-submit') as HTMLButtonElement).click())
    await flushAsync()
    expect(container.querySelector('#view-results')).not.toBeNull()
    expect(container.querySelector('[data-send-status]')?.getAttribute('data-send-status')).toBe(
      'failed',
    )
    const firstAttemptId = (JSON.parse(sentBodies[0]) as { attemptId: string }).attemptId
    expect(sentBodies).toHaveLength(3) // 1 initial + 2 retries

    // 8. Resend manually with SAME attemptId when network recovers
    shouldFail = false
    act(() => (container.querySelector('#btn-resend-result') as HTMLButtonElement).click())
    await flushAsync()
    expect(container.querySelector('[data-send-status]')?.getAttribute('data-send-status')).toBe(
      'success',
    )
    const lastAttemptId = (JSON.parse(sentBodies[sentBodies.length - 1]) as { attemptId: string })
      .attemptId
    expect(lastAttemptId).toBe(firstAttemptId)

    // 9. Teacher portal rejects wrong password and accepts somer173
    act(() => (container.querySelector('#btn-teacher-entry') as HTMLButtonElement).click())
    expect(container.querySelector('#view-gate')).not.toBeNull()
    const passInp = container.querySelector('#inp-pass') as HTMLInputElement
    act(() => setNativeValue(passInp, 'wrong'))
    act(() => (container.querySelector('#btn-gate') as HTMLButtonElement).click())
    expect(container.querySelector('#pass-err')).not.toBeNull()

    act(() => setNativeValue(passInp, TEACHER_PASSWORD))
    act(() => (container.querySelector('#btn-gate') as HTMLButtonElement).click())
    expect(container.querySelector('#view-teacher')).not.toBeNull()
    expect(container.textContent).toContain('منطقة المعلم — اختبار الحركة والقوى')

    // 10. Open Attempts tab & save a manual score (q10c = 2)
    const tabs = Array.from(container.querySelectorAll('[role="tab"]')) as HTMLButtonElement[]
    act(() => tabs[1].click())
    const viewBtn = container.querySelector('#tab-attempts button.btn-teal') as HTMLButtonElement
    expect(viewBtn).not.toBeNull()
    act(() => viewBtn.click())
    const q10cInp = container.querySelector('input[data-mid="q10c"]') as HTMLInputElement
    act(() => setNativeValue(q10cInp, '2'))
    act(() => (container.querySelector('#btn-save-manual') as HTMLButtonElement).click())

    // Exit teacher portal → results reflect updated total (2 auto + 2 manual = 4 / 50)
    act(() => (container.querySelector('#btn-logout') as HTMLButtonElement).click())
    expect(container.querySelector('[data-testid="total-score"]')?.textContent).toContain('4')
    expect(container.querySelector('[data-testid="total-score"]')?.textContent).toContain('50')
  })
})
