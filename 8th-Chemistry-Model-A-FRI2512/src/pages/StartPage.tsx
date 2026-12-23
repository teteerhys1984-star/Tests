import { useState } from 'react'
import type { FormEvent } from 'react'
import { ContactBar, SoundToggle } from '../components/Chrome'
import { Beaker } from '../components/Vessel'

const FACTS = [
  { n: '12', text: 'سؤالاً' },
  { n: '36', text: 'فرعاً، ثلاثة في كل سؤال' },
  { n: '100', text: 'درجة' },
]

/** البداية: يكتب الطالب اسمه على بطاقة الكأس المدرّجة، كما تُعنون العيّنات في المخبر */
export function StartPage({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState('')
  const [missing, setMissing] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const clean = name.trim().replace(/\s+/g, ' ')
    if (clean) onStart(clean)
    else setMissing(true)
  }

  return (
    <div className="on-cobalt flex min-h-dvh flex-col bg-cobalt-700 text-white">
      <div className="mx-auto flex w-full max-w-[74rem] justify-end px-3 pt-3 sm:px-6">
        <SoundToggle />
      </div>
      <main className="mx-auto grid w-full max-w-[74rem] flex-1 content-center items-center gap-x-12 gap-y-7 px-5 pb-10 sm:px-8 lg:grid-cols-[1.12fr_1fr] lg:pb-14">
        <div className="text-center lg:text-start">
          <h1 className="font-display text-[clamp(2.600rem,9.500vw,4.600rem)] leading-[1.200] font-extrabold whitespace-nowrap lg:text-[clamp(3.300rem,5.300vw,4.900rem)]">
            الكيمياء – <br />
            الصف الثامن
          </h1>
          <ul className="mt-6 hidden gap-3 lg:grid">
            {FACTS.map((fact) => (
              <li key={fact.n} className="flex items-center gap-4">
                <span className="h-[3px] w-9 rounded-full bg-sodium-400" aria-hidden="true" />
                <span className="min-w-[4.500rem] font-display text-[1.900rem] leading-none font-bold">{fact.n}</span>
                <span className="text-[1.150rem] text-white/90">{fact.text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[1.050rem] text-white/90 lg:hidden">12 سؤالاً، 36 فرعاً، 100 درجة</p>
          <p className="mx-auto mt-7 hidden max-w-[33rem] leading-[1.95] text-white/90 lg:mx-0 lg:block">
            تُحفظ إجاباتك على هذا الجهاز تلقائياً، وتنتقل بين الأسئلة بأيّ ترتيب. عند الضغط على «تسليم الاختبار» تظهر النتيجة فوراً ولا يمكن تعديل الإجابات بعدها.
          </p>
        </div>

        <form onSubmit={submit} noValidate className="mx-auto w-full max-w-[25rem] lg:max-w-[29rem]">
          <Beaker level={0.115} scale={{ majors: 12, minors: 3, label: (major) => String(major * 3) }}>
            <div className="rounded-xl bg-white p-4 text-ink sm:p-5">
              <label htmlFor="student-name" className="block font-semibold text-cobalt-900">
                اسم الطالب
              </label>
              <input
                id="student-name"
                name="student-name"
                type="text"
                autoComplete="name"
                maxLength={60}
                value={name}
                aria-invalid={missing}
                aria-describedby={missing ? 'name-missing' : undefined}
                onChange={(event) => {
                  setName(event.target.value)
                  setMissing(false)
                }}
                className="mt-1 h-12 w-full border-b-2 border-cobalt-700 bg-transparent text-[1.200rem] font-medium outline-none focus-visible:border-sodium-600 focus-visible:outline-none"
              />
              {missing && (
                <p id="name-missing" role="alert" className="mt-2 text-[0.950rem] leading-snug font-medium text-cobalt-800">
                  اكتب اسمك أولاً لتبدأ الاختبار.
                </p>
              )}
              <button type="submit" className="btn btn-sodium mt-4 w-full">
                ابدأ الاختبار
              </button>
            </div>
          </Beaker>
        </form>

        <p className="mx-auto max-w-[33rem] text-center leading-[1.950] text-white/90 lg:hidden">
          تُحفظ إجاباتك على هذا الجهاز تلقائياً. عند الضغط على «تسليم الاختبار» تظهر النتيجة فوراً ولا يمكن تعديل الإجابات بعدها.
        </p>
      </main>
      <p className="px-5 pb-4 text-center">
        <a href="#/teacher" className="inline-flex min-h-11 items-center rounded-lg px-3 text-white/85 underline decoration-white/40 underline-offset-[6px] hover:decoration-white">
          مدخل المعلم
        </a>
      </p>
      <ContactBar />
    </div>
  )
}
