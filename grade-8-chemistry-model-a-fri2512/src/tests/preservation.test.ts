import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { EXAM_ID, STORAGE_KEYS } from '../config'
import { isPassword } from '../pages/teacher/gate'

const root = new URL('../../', import.meta.url)
const repo = new URL('../', root)
const SOURCE = '8th-Chemistry-Model-A-FRI2512'
const bytes = (path: string, base: URL) => readFileSync(new URL(path, base))
const text = (path: string, base: URL) => bytes(path, base).toString('utf8')
const sums = text('SOURCE_SHA256SUMS.txt', root).trim().split('\n').map((line) => line.split(/\s+/) as [string, string])

/** الملفات الوحيدة التي عُدّلت للتكامل؛ كل ما عداها مطابق للمصدر بايتاً ببايت */
const TOUCHED = [
  'index.html', 'package.json', 'package-lock.json', 'tsconfig.json', 'src/App.tsx', 'src/exam/report.ts', 'src/exam/store.ts', 'src/exam/types.ts',
  'src/pages/ExamPage.tsx', 'src/pages/ResultPage.tsx', 'src/pages/teacher/TeacherApp.tsx',
]

describe('الحفاظ على المصدر', () => {
  it('61 ملف مصدر ببصماتها المسجّلة، و50 منها منقولة كما هي', () => {
    expect(sums).toHaveLength(61)
    let same = 0
    for (const [hash, path] of sums) {
      const source = bytes(`${SOURCE}/${path}`, repo)
      expect(createHash('sha256').update(source).digest('hex'), path).toBe(hash)
      if (TOUCHED.includes(path)) continue
      expect(bytes(path, root).equals(source), path).toBe(true)
      same += 1
    }
    expect(same).toBe(61 - TOUCHED.length)
  })

  it('الشاشات المعدّلة: لا سطر JSX أصلي محذوف من صفحتي الاختبار والنتيجة', () => {
    /* المسموح تغييره: توقيع المكوّن، وسطر التمرير الذي كان يوقف التطبيق (الاختبار التالي) */
    const allowed = /^export function|^ {2}useEffect\(\(\) => window\.scrollTo/
    for (const path of ['src/pages/ExamPage.tsx', 'src/pages/ResultPage.tsx']) {
      const now = new Set(text(path, root).split('\n'))
      const lost = text(`${SOURCE}/${path}`, repo).split('\n').filter((line) => !now.has(line))
      expect(lost.filter((line) => !allowed.test(line))).toEqual([])
    }
  })

  it('لا useEffect يعيد قيمة scrollTo: صارت Promise في Chrome الحديث، فيعاملها React كدالة تنظيف وتنهار الصفحة', () => {
    for (const path of ['src/pages/ResultPage.tsx', 'src/pages/ReviewPage.tsx']) {
      expect(text(path, root)).toContain('useEffect(() => void window.scrollTo(')
      expect(text(path, root)).not.toMatch(/useEffect\(\(\) => window\./)
    }
  })
})

describe('التكامل مع المنصة', () => {
  it('التخزين معزول بمعرّف الاختبار ولا مفاتيح عامة من المصدر', () => {
    expect(EXAM_ID).toBe('grade-8-chemistry-model-a-fri2512')
    const keys = Object.values(STORAGE_KEYS)
    expect(new Set(keys).size).toBe(5)
    expect(keys.every((name) => name.startsWith(`${EXAM_ID}:`))).toBe(true)
    for (const path of ['src/exam/store.ts', 'src/pages/teacher/TeacherApp.tsx']) expect(text(path, root)).not.toContain('chem8.')
  })
  it('بوابة المعلم', () => {
    expect(isPassword('somer173')).toBe(true)
    expect(isPassword('somer17')).toBe(false)
    expect(isPassword('')).toBe(false)
  })
  it('مسجّل في الفهرس بتاريخ ثابت، ومجلد المصدر مستثنى من النشر', () => {
    const { overrides } = JSON.parse(text('landing/exams.json', repo)) as { overrides: Record<string, unknown> }
    expect(overrides[EXAM_ID]).toEqual({ grade: 8, semester: 1, subject: 'chemistry', title: 'Grade 8 Chemistry-Model-A-FRI2512', addedAt: '23-12-2026' })
    expect(overrides[SOURCE]).toBeUndefined()
    for (const path of ['.github/workflows/deploy.yml', 'landing/scripts/build-exams.sh']) expect(text(path, repo)).toContain(`"${SOURCE}"`)
    const html = text('index.html', root)
    expect(html).toContain(`<meta name="exam-id" content="${EXAM_ID}" />`)
    expect(html).toContain('<meta name="exam-added-at" content="23-12-2026" />')
  })
})
