import { afterEach, describe, expect, it, vi } from 'vitest'
import { ALL_BRANCHES, QUESTIONS } from '../src/data'
import { buildReport, downloadTxt, teacherKeyText } from '../src/components/report'
import { keyAnswer } from '../src/lib/grade'
import type { Attempt } from '../src/lib/store'

const attempt: Attempt = {
  id: 'report-attempt',
  name: 'طالبة الاختبار',
  answers: Object.fromEntries(ALL_BRANCHES.map(({ b }) => [b.id, keyAnswer(b)])),
  startAt: '2026-12-18T10:00:00.000Z',
  submitAt: '2026-12-18T10:01:00.000Z',
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('TXT report and teacher key', () => {
  it('contains every question and branch with the unified 60-mark total', () => {
    const report = buildReport(attempt)
    expect(report.match(/^السؤال \d+ —/gm)).toHaveLength(QUESTIONS.length)
    expect(report.match(/^  الفرع [أبج] —/gm)).toHaveLength(ALL_BRANCHES.length)
    expect(report).toContain('العلامة النهائية: 60 / 60')
    expect(report).toContain('مجموع توزيعات الدروس: 71؛ مجموع الاختبار الفعلي: 60.')
    expect(report).toContain('الأسئلة/الفروع المشتركة تُحتسب')
    expect(teacherKeyText().match(/^  الفرع [أبج] \[/gm)).toHaveLength(ALL_BRANCHES.length)
  })

  it('downloads a UTF-8 BOM text file and revokes its object URL', async () => {
    vi.useFakeTimers()
    let blob: Blob | undefined
    let clicked = false
    let removed = false
    let revoked = ''
    const anchor = {
      href: '', download: '',
      click: () => { clicked = true },
      remove: () => { removed = true },
    }
    vi.stubGlobal('document', {
      createElement: (tag: string) => {
        expect(tag).toBe('a')
        return anchor
      },
      body: { appendChild: () => {} },
    })
    vi.stubGlobal('URL', {
      createObjectURL: (value: Blob) => { blob = value; return 'blob:report' },
      revokeObjectURL: (url: string) => { revoked = url },
    })

    downloadTxt(' طالبة/1 ', 'نتيجة')
    expect(clicked).toBe(true)
    expect(removed).toBe(true)
    expect(anchor.href).toBe('blob:report')
    expect(anchor.download.startsWith('نتيجة_Grade5_Math_U1U2_Model_A_')).toBe(true)
    expect(anchor.download).toContain('طالبة')
    expect(anchor.download).not.toMatch(/[\\/:*?"<>|\s]/)
    const bytes = new Uint8Array(await blob!.arrayBuffer())
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    expect(await blob!.text()).toBe('نتيجة')
    await vi.runAllTimersAsync()
    expect(revoked).toBe('blob:report')
  })
})
