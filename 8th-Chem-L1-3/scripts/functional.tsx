/* =====================================================================
   فحص وظيفي على DOM حقيقي (jsdom): دورة الطالب الكاملة
   التشغيل: npx tsx scripts/functional.tsx
   ===================================================================== */
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><html dir="rtl" lang="ar"><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
})
const w = dom.window as any
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const globals = ['window', 'document', 'navigator', 'HTMLElement', 'HTMLInputElement', 'HTMLButtonElement', 'Element', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'CustomEvent', 'MouseEvent', 'KeyboardEvent', 'Event', 'InputEvent', 'SVGElement', 'location', 'history', 'localStorage', 'sessionStorage']
for (const g of globals) {
  try {
    ;(globalThis as any)[g] = w[g]
  } catch {
    /* بعضها غير قابل للتعيين */
  }
}
w.scrollTo = () => {}
w.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} })
class IO {
  observe() {}
  disconnect() {}
  unobserve() {}
}
;(w as any).IntersectionObserver = IO
;(globalThis as any).IntersectionObserver = IO

import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../src/App'

let pass = 0
let fail = 0
function check(name: string, cond: boolean, detail = '') {
  if (cond) {
    pass++
    console.log('  ✓', name)
  } else {
    fail++
    console.error('  ✗', name, detail)
  }
}
const $ = (sel: string, root: ParentNode = w.document) => root.querySelector(sel) as HTMLElement | null
const $$ = (sel: string, root: ParentNode = w.document) => Array.from(root.querySelectorAll(sel)) as HTMLElement[]
const text = (root: ParentNode = w.document.body) => root.textContent ?? ''

function reactProps(el: any) {
  const k = Object.keys(el).find((k) => k.startsWith('__reactProps'))
  return k ? el[k] : null
}
function click(el: HTMLElement | null) {
  if (!el) throw new Error('عنصر غير موجود للنقر')
  const p = reactProps(el)
  act(() => {
    if (p?.onClick) p.onClick({ preventDefault() {}, stopPropagation() {} })
    else el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }))
  })
}
function type(el: HTMLInputElement | null, value: string) {
  if (!el) throw new Error('حقل إدخال غير موجود')
  const p = reactProps(el)
  act(() => {
    if (p?.onChange) p.onChange({ target: { value } })
    else {
      const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value')!.set!
      setter.call(el, value)
      el.dispatchEvent(new w.Event('input', { bubbles: true }))
    }
  })
}

const root = createRoot($('#root')!)

async function main() {
  console.log('=== دورة الطالب الكاملة ===')
  await act(async () => {
    root.render(React.createElement(App))
  })

  check('شاشة البداية ظاهرة', text().includes('من الذرّة'))
  check('اسم الطالب هو الحقل الوحيد', $$('#root input').length === 1)

  // بدء بدون اسم → خطأ
  click($$('button').find((b) => b.textContent?.includes('ابدأ الاختبار'))!)
  check('رفض البدء دون اسم', text().includes('اكتب اسم الطالب أولاً'))
  check('لا يوجد اختبار بعد', !text().includes('خريطة الأسئلة'))

  // بدء باسم
  type($('#student-name') as HTMLInputElement, 'ليلى أحمد')
  click($$('button').find((b) => b.textContent?.includes('ابدأ الاختبار'))!)
  check('بدأ الاختبار', text().includes('خريطة الأسئلة'))
  check('اسم الطالب في الترويسة', text().includes('ليلى أحمد'))
  check('المؤقت يعمل', /30:00|29:5\d/.test(text()))

  const progressRaw = w.localStorage.getItem('chem8exam.progress.v1')
  check('حفظ تلقائي بعد البدء', !!progressRaw && progressRaw.includes('ليلى أحمد'))
  const saved = JSON.parse(progressRaw)
  check('لا حقول إضافية في الحفظ (الاسم والتوقيت والإجابات فقط)', !JSON.stringify(Object.keys(saved)).includes('شعبة') && Object.keys(saved).sort().join(',') === 'answers,index,name,startedAt')

  // الإجابة عن السؤال الأول: اختيار ج (الألمنيوم index 2)
  const optC = $$('.opt')[2]
  click(optC)
  check('اختيار جواب ممكن', optC.className.includes('sel'))
  const after = JSON.parse(w.localStorage.getItem('chem8exam.progress.v1'))
  check('حفظ الإجابة فوراً في localStorage', Object.keys(after.answers).length === 1 && after.answers['1.a.0'] === '2')

  // الإجابة الرقمية: نيوترونات = 14
  const numInputs = $$('.num-input')
  type(numInputs[0] as HTMLInputElement, '14')
  const after2 = JSON.parse(w.localStorage.getItem('chem8exam.progress.v1'))
  check('حفظ الإجابة الرقمية', after2.answers['1.b.0'] === '14')

  // لا تغذية راجعة أثناء الاختبار
  check('لا علامة ظاهرة أثناء الاختبار', !text().includes('صحيح') && !text().includes('خطأ:'))

  // الانتقال للسؤال 10 مباشرة عبر الخريطة
  const navTiles = $$('.nav-tile')
  check('خريطة عشرة أسئلة', navTiles.length === 10)
  click(navTiles[9])
  check('الوصول للسؤال العاشر', text().includes('مسألة تركيبية'))
  check('مؤشر جزئي في الخريطة', $$('.nav-tile.partial').length === 1)

  // تسليم فوري
  const submitBtn = $$('button').find((b) => b.textContent?.trim() === 'تسليم الاختبار')
  check('زر التسليم بالنص الحرفي', !!submitBtn)
  click(submitBtn)
  check('تم التسليم فوراً بلا تأكيد', text().includes('التفصيل العلمي لكل سؤال'))
  check('العلامة ظاهرة بعد التسليم فقط', /العلامة النهائية/.test(text()))
  check('الحلول العلمية بعد التسليم', text().includes('الحل العلمي والتفسير'))
  check('المحاولة محفوظة', w.localStorage.getItem('chem8exam.attempts.v1')?.includes('ليلى أحمد'))
  check('التقدم محذوف بعد التسليم', !w.localStorage.getItem('chem8exam.progress.v1'))

  // حساب متوقع: س1 أ=0.5 (صحيح) + ب=1 (صحيح) = 1.5 من 40
  check('حساب العلامة الجزئية صحيح (1.5/40)', text().includes('1.5'))

  // إعادة التحميل على #result: تظهر النتيجة مباشرة
  await act(async () => {
    root.unmount()
  })
  $('#root')!.innerHTML = ''
  const root2 = createRoot($('#root')!)
  await act(async () => {
    root2.render(React.createElement(App))
  })
  check('بعد إعادة التحميل: النتيجة محفوظة وتظهر', text().includes('ليلى أحمد') && text().includes('التفصيل العلمي'))

  // بدء محاولة جديدة ثم العودة للرئيسية لرؤية شريط الاستئناف
  click($$('button').find((b) => b.textContent?.includes('بدء اختبار جديد'))!)
  type($('#student-name') as HTMLInputElement, 'سامر')
  click($$('button').find((b) => b.textContent?.includes('ابدأ الاختبار'))!)
  check('محاولة جديدة بدأت', text().includes('سامر'))
  click($$('.opt')[0])
  w.location.hash = '#home'
  await act(async () => {
    w.dispatchEvent(new w.Event('hashchange'))
  })
  check('شريط استئناف المحاولة في الرئيسية', text().includes('محاولة محفوظة باسم سامر'))
  click($$('button').find((b) => b.textContent?.includes('متابعة الاختبار'))!)
  check('المتابعة من حيث توقفت', text().includes('خريطة الأسئلة') && text().includes('سامر'))

  // إعادة تحميل مباشرة أثناء الاختبار (#exam): استعادة سلسة
  await act(async () => {
    root2.unmount()
  })
  $('#root')!.innerHTML = ''
  const root3 = createRoot($('#root')!)
  await act(async () => {
    root3.render(React.createElement(App))
  })
  check('استعادة سلسة بعد إعادة التحميل أثناء الاختبار', text().includes('خريطة الأسئلة') && text().includes('سامر'))
  check('الإجابة المحفوظة مستعادة (مؤشر جزئي)', $$('.nav-tile.partial').length >= 1)
  await act(async () => {
    root3.unmount()
  })
  $('#root')!.innerHTML = ''
  const root4 = createRoot($('#root')!)
  w.location.hash = '#teacher'
  await act(async () => {
    root4.render(React.createElement(App))
  })

  // منطقة المعلم
  w.location.hash = '#teacher'
  await act(async () => {
    w.dispatchEvent(new w.Event('hashchange'))
  })
  check('بوابة المعلم', text().includes('كلمة المرور'))
  check('كلمة المرور غير ظاهرة في DOM', !text().includes('somer173'))
  type($('#teacher-pw') as HTMLInputElement, 'خطأ')
  click($$('button').find((b) => b.textContent?.includes('دخول منطقة المعلم'))!)
  check('رفض كلمة مرور خاطئة', text().includes('كلمة المرور غير صحيحة'))
  type($('#teacher-pw') as HTMLInputElement, 'somer173')
  click($$('button').find((b) => b.textContent?.includes('دخول منطقة المعلم'))!)
  check('دخول منطقة المعلم', text().includes('الأسئلة والحلول'))
  check('الإجابات النموذجية في منطقة المعلم', text().includes('الإجابة النموذجية'))
  check('الحلول التفصيلية في منطقة المعلم', text().includes('الحل العلمي التفصيلي'))
  check('مراجع الأسئلة من الملفات', text().includes('chemistryLesson1.ts'))
  check('دليل العلامات', (click($$('.tab-btn')[1]), text().includes('توزيع العلامات')))
  check('محاولات الطلاب', (click($$('.tab-btn')[2]), text().includes('محاولات الطلاب')))
  check('محاولة ليلى في السجل', text().includes('ليلى أحمد'))

  console.log('\n' + '='.repeat(50))
  console.log(`الفحص الوظيفي: ${pass} ناجحاً، ${fail} إخفاقاً`)
  process.exit(fail > 0 ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
