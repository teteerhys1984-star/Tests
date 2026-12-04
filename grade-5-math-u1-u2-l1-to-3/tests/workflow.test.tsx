import './setup-dom'
import { D, W, net, downloads, blobTexts } from './setup-dom'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import assert from 'node:assert/strict'
import App from '../src/App'
import { EXAM_ID } from '../src/config'
let root = createRoot(D.getElementById('root')!)
const button = (text: string) => {
  const b = [...D.querySelectorAll('button')].find((e: any) => e.textContent.includes(text)) as HTMLButtonElement
  assert.ok(b, text)
  return b
}
const click = async (b: HTMLElement) => act(async () => { b.click() })
async function input(value: string) {
  await act(async () => {
    const el = D.querySelector('input')!
    Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value')!.set!.call(el, value)
    el.dispatchEvent(new W.Event('input', { bubbles: true }))
  })
}
await act(async () => { root.render(<App />) })
assert.equal(button('بدء الاختبار').disabled, true)
await input('طالب اختبار')
await click(button('بدء الاختبار'))
assert.ok(D.querySelector('.exam-screen'))
const option = D.querySelector('.opt') as HTMLElement
assert.ok(option)
await click(option)
const saved = JSON.parse(W.localStorage.getItem(`${EXAM_ID}.state.v1`))
assert.equal(saved.name, 'طالب اختبار')
assert.equal(Object.keys(saved.answers).length, 1)
assert.equal(W.localStorage.getItem('mg5exam.state.v1'), null)
await act(async () => { root.unmount() })
root = createRoot(D.getElementById('root')!)
await act(async () => { root.render(<App />) })
assert.ok(D.querySelector('.exam-screen'))
await click(button('مراجعة وتسليم'))
assert.match(D.body.textContent!, /مراجعة قبل التسليم/)
assert.equal(D.querySelectorAll('.branch-review').length, 0)
assert.equal(net.calls.length, 0)
await click(button('العودة إلى الأسئلة'))
await click(button('مراجعة وتسليم'))
await click(button('تأكيد التسليم'))
assert.equal(net.calls.length, 1)
const payload = JSON.parse(net.calls[0].init.body)
assert.equal(payload.summary.max, 50)
assert.equal(payload.summary.unansweredSubparts, 42)
assert.equal(D.querySelector('[data-send-status]')?.getAttribute('data-send-status'), 'success')
await click(button('تنزيل التقرير'))
assert.equal(downloads.length, 1)
assert.match(downloads[0].href, /text\/plain;charset=utf-8/)
assert.match(blobTexts[0], /طالب اختبار/)
assert.match(blobTexts[0], /توزيع العلامات/)
await act(async () => { W.location.hash = '#teacher'; W.dispatchEvent(new W.Event('hashchange')) })
assert.ok(D.querySelector('input[type="password"]'))
await input('wrong')
await click(button('دخول'))
assert.ok(D.querySelector('input[type="password"]'))
await input('somer173')
await click(button('دخول'))
assert.equal(D.querySelector('input[type="password"]'), null)
await act(async () => { root.unmount() })
console.log('PASS: name/start, isolated persistence/restore, answer, review/back/no solution leak, submit/Mock Fetch, UTF-8 download, teacher gate')
W.close()
process.exit(0)
