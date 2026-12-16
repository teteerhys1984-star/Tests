import { EXAM_ID } from '../config'
import { Fragment, useMemo, useState } from 'react'
import { ALL_BRANCHES, EXAM_TITLE, LESSONS, QUESTIONS, REPO, REPO_BLOB, TOTAL_MARKS, UNIT_NAME } from '../data'
import { BranchView, QuestionStem } from '../components/Question'
import { CheckIcon, CrossIcon, FlaskIcon, LockIcon, PrinterIcon } from '../components/Icons'
import { Rich } from '../components/Rich'
import { loadAttempts, saveAttempts, type Attempt } from '../lib/store'
import { runChecks } from '../lib/qa'

const PASSWORD = 'somer173'
const Pg = ({ v }: { v: string }) => <Rich text={'ص' + v} />
const SESSION_KEY = `teacher:${EXAM_ID}:v1`

type Tab = 'summary' | 'key' | 'marks' | 'sources' | 'attempts'
const TABS: { id: Tab; label: string }[] = [
  { id: 'summary', label: 'الملخص والتحقق' },
  { id: 'key', label: 'الأسئلة ومفتاح الإجابة' },
  { id: 'marks', label: 'توزيع العلامات' },
  { id: 'sources', label: 'المصادر' },
  { id: 'attempts', label: 'محاولات الطلاب' },
]

export default function Teacher() {
  const [ok, setOk] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)
  const [tab, setTab] = useState<Tab>('summary')

  if (!ok) {
    return (
      <div className="teacher-login-page">
        <form
          className="login-card"
          onSubmit={(e) => {
            e.preventDefault()
            if (pw === PASSWORD) {
              try {
                sessionStorage.setItem(SESSION_KEY, '1')
              } catch {
                /* */
              }
              setOk(true)
            } else setErr(true)
          }}
        >
          <span className="login-icon">
            <LockIcon width={28} height={28} />
          </span>
          <h1>منطقة المعلم</h1>
          <label htmlFor="tp" className="field-label">
            كلمة المرور
          </label>
          <input
            id="tp"
            type="password"
            className={'field' + (err ? ' field--error' : '')}
            value={pw}
            onChange={(e) => {
              setPw(e.target.value)
              setErr(false)
            }}
            autoComplete="off"
            dir="ltr"
          />
          {err && <p className="field-error">كلمة المرور غير صحيحة.</p>}
          <button type="submit" className="btn btn-primary btn-lg">
            دخول
          </button>
          <p className="login-warn">
            تنبيه: هذا الموقع ثابت ولا يملك خادماً، لذلك كلمة المرور <b>حاجز واجهة فقط</b> وليست حماية حقيقية ولا تشفيراً؛ فهي والإجابات موجودة في ملفات الصفحة نفسها ويمكن لمن يفحصها الاطلاع عليها.
          </p>
          <a className="teacher-link" href="#/">
            العودة إلى واجهة الطالب
          </a>
        </form>
      </div>
    )
  }

  return (
    <div className="teacher">
      <header className="t-top no-print">
        <div className="t-top-inner">
          <span className="topbar-logo" aria-hidden>
            <FlaskIcon width={22} height={22} />
          </span>
          <div className="t-title">
            <h1>منطقة المعلم</h1>
            <p>{EXAM_TITLE}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
            <PrinterIcon /> طباعة
          </button>
          <a className="btn btn-ghost btn-sm" href="#/">
            واجهة الطالب
          </a>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              try {
                sessionStorage.removeItem(SESSION_KEY)
              } catch {
                /* */
              }
              setOk(false)
              setPw('')
            }}
          >
            خروج
          </button>
        </div>
        <nav className="t-tabs" aria-label="أقسام منطقة المعلم">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={'t-tab' + (tab === t.id ? ' t-tab--on' : '')} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="t-main">
        <p className="print-only print-title">{EXAM_TITLE} — منطقة المعلم</p>
        {tab === 'summary' && <Summary />}
        {tab === 'key' && <KeyView />}
        {tab === 'marks' && <Marks />}
        {tab === 'sources' && <Sources />}
        {tab === 'attempts' && <Attempts />}
      </main>
    </div>
  )
}

/* ------------------------------- الملخص والتحقق ------------------------------- */
function Summary() {
  const checks = useMemo(() => runChecks(), [])
  const pass = checks.filter((c) => c.ok).length
  return (
    <section className="t-section">
      <h2 className="section-title">بنية الاختبار</h2>
      <div className="stat-grid">
        <div className="stat">
          <b>{QUESTIONS.length}</b>
          <span>سؤالاً رئيسياً</span>
        </div>
        <div className="stat">
          <b>{ALL_BRANCHES.length}</b>
          <span>فرعاً (اختيار من متعدد)</span>
        </div>
        <div className="stat">
          <b>{TOTAL_MARKS}</b>
          <span>العلامة الكلية</span>
        </div>
        <div className="stat">
          <b>4</b>
          <span>خيارات لكل فرع: A–D</span>
        </div>
      </div>

      <h2 className="section-title">ترتيب الأسئلة في الاختبار (للمعلم فقط)</h2>
      <div className="tbl-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>رقم السؤال</th>
              <th>الدرس</th>
              <th>الصفحات المرجعية</th>
              <th>الإجابات الصحيحة (1، 2، 3)</th>
              <th>علامة السؤال</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q) => (
              <tr key={q.no}>
                <td dir="ltr">{q.no}</td>
                <td>
                  {q.lesson}. {LESSONS[q.lesson - 1].title}
                </td>
                <td><Pg v={LESSONS[q.lesson - 1].pages} /></td>
                <td dir="ltr">{q.branches.map((b) => b.answer).join(' · ')}</td>
                <td dir="ltr">{q.branches.reduce((s, b) => s + b.marks, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="section-title">
        فحص الجودة الآلي ({pass} من {checks.length} ناجح)
      </h2>
      <p className="muted">يُنفَّذ هذا الفحص على بيانات الاختبار نفسها عند فتح الصفحة.</p>
      <ul className="check-list">
        {checks.map((c) => (
          <li key={c.id} className={c.ok ? 'ok' : 'bad'}>
            <span className="check-ic">{c.ok ? <CheckIcon width={18} height={18} /> : <CrossIcon width={18} height={18} />}</span>
            <span>{c.label}</span>
            {c.detail && <small dir="auto">{c.detail}</small>}
          </li>
        ))}
      </ul>
      <div className="notice">
        <b>حدود الحماية:</b> منطقة المعلم هذه تعمل في المتصفح فقط ضمن موقع ثابت بلا خادم؛ كلمة المرور حاجز واجهة وليست تشفيراً، ومحاولات الطلاب محفوظة في هذا المتصفح، وتُرسل النتائج عند التسليم إلى Google Sheets إن توفر الاتصال.
      </div>
    </section>
  )
}

/* ------------------------------- الأسئلة والمفتاح ------------------------------- */
function KeyView() {
  return (
    <section className="t-section">
      <div className="notice notice--key">
        تعرض هذه الصفحة الإجابات والتفسيرات وأسباب خطأ الخيارات المشتتة. الخيار الصحيح مظلّل بالأخضر.
      </div>
      {QUESTIONS.map((q) => {
        const L = LESSONS[q.lesson - 1]
        return (
          <article className="q-card q-card--key" key={q.no}>
            <header className="q-head">
              <h2 className="q-no">
                السؤال <span dir="ltr">{q.no}</span>
              </h2>
              <span className="lesson-badge">
                {UNIT_NAME} · الدرس {q.lesson}: {L.title} (<Pg v={L.pages} />)
              </span>
            </header>
            <QuestionStem q={q} />
            <div className="branches">
              {q.branches.map((b, i) => (
                <div key={b.id}>
                  <BranchView q={q} b={b} index={i} mode="key" />
                  <div className="src-box">
                    <dl>
                      <div>
                        <dt>الإجابة الصحيحة</dt>
                        <dd dir="ltr">{b.answer}</dd>
                      </div>
                      <div>
                        <dt>العلامة</dt>
                        <dd>{b.marks}</dd>
                      </div>
                      <div>
                        <dt>المهارة</dt>
                        <dd>{b.skill}</dd>
                      </div>
                      <div>
                        <dt>نمط التفكير</dt>
                        <dd>{b.level}</dd>
                      </div>
                      <div>
                        <dt>الوحدة / الدرس</dt>
                        <dd>
                          {UNIT_NAME} — الدرس {q.lesson}: {L.title}
                        </dd>
                      </div>
                      <div>
                        <dt>الصفحة في الكتاب</dt>
                        <dd><Pg v={b.page} /></dd>
                      </div>
                      <div className="wide">
                        <dt>معلومة الكتاب الأصلية المعتمدة</dt>
                        <dd>
                          <Rich text={b.bookBasis} />
                        </dd>
                      </div>
                      <div className="wide">
                        <dt>بنود سجل المصدر في المستودع</dt>
                        <dd dir="ltr" className="mono">
                          {b.ledger}
                        </dd>
                      </div>
                      <div className="wide">
                        <dt>ملفات المصدر</dt>
                        <dd dir="ltr" className="mono">
                          {L.files[0]}
                        </dd>
                      </div>
                      <div className="wide">
                        <dt>تصنيف المحتوى</dt>
                        <dd>
                          <span className="prov prov--new">سؤال جديد مصاغ للتقييم</span>
                          <span className="prov prov--book">معلومة الكتاب: مذكورة أعلاه</span>
                          {(b.figure || b.optionFigures || q.figure) && <span className="prov prov--fig">رسم مُعاد بناؤه تعليمياً (SVG)</span>}
                        </dd>
                      </div>
                      {b.note && (
                        <div className="wide">
                          <dt>ملاحظة توثيقية</dt>
                          <dd>
                            <Rich text={b.note} />
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              ))}
            </div>
          </article>
        )
      })}
    </section>
  )
}

/* ------------------------------- توزيع العلامات ------------------------------- */
function Marks() {
  const two = ALL_BRANCHES.filter((x) => x.b.marks === 2).length
  const three = ALL_BRANCHES.filter((x) => x.b.marks === 3).length
  return (
    <section className="t-section">
      <h2 className="section-title">التوزيع النهائي للعلامات</h2>
      <p>
        {three} فرعاً × 3 علامات + {two} فروع × علامتين = <b dir="ltr">{three * 3 + two * 2}</b> علامة. العلامة الأقل (2) خُصصت للفروع الأقرب إلى الفهم الأساسي والقراءة المباشرة للنموذج، والعلامة (3) للفروع التي تتطلب تطبيقاً أو تحليلاً أو ربطاً بين مفهومين.
      </p>
      <div className="tbl-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>السؤال</th>
              <th>الفرع 1</th>
              <th>الفرع 2</th>
              <th>الفرع 3</th>
              <th>مجموع السؤال</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q) => (
              <tr key={q.no}>
                <td dir="ltr">{q.no}</td>
                {q.branches.map((b) => (
                  <td key={b.id} dir="ltr">
                    {q.no}.{q.branches.indexOf(b) + 1} → {b.marks}
                  </td>
                ))}
                <td dir="ltr">
                  <b>{q.branches.reduce((s, b) => s + b.marks, 0)}</b>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4}>المجموع النهائي</td>
              <td dir="ltr">
                <b>{TOTAL_MARKS}</b>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <h2 className="section-title">التوزيع بحسب الدرس</h2>
      <div className="tbl-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>الدرس</th>
              <th>الصفحات</th>
              <th>أسئلته (أرقامها في الاختبار)</th>
              <th>عدد الفروع</th>
              <th>العلامة</th>
            </tr>
          </thead>
          <tbody>
            {LESSONS.map((L) => {
              const qs = QUESTIONS.filter((q) => q.lesson === L.no)
              return (
                <tr key={L.no}>
                  <td>
                    {L.no}. {L.title}
                  </td>
                  <td><Pg v={L.pages} /></td>
                  <td dir="ltr">{qs.map((q) => q.no).join(', ')}</td>
                  <td dir="ltr">{qs.length * 3}</td>
                  <td dir="ltr">{qs.reduce((s, q) => s + q.branches.reduce((a, b) => a + b.marks, 0), 0)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* ------------------------------- المصادر ------------------------------- */
function Sources() {
  return (
    <section className="t-section">
      <h2 className="section-title">مستودع المصدر</h2>
      <p>
        <a href={REPO} target="_blank" rel="noopener noreferrer" dir="ltr" className="mono-link">
          {REPO}
        </a>
      </p>
      <div className="notice">
        <b>ما فُحص فعلياً:</b> سجلات المصدر (lessonNSourceLedger) وملفات أسئلة الكتاب (chemistryLessonNBook) ودفاتر الطالب (chemistryLessonNNotebook) وتقارير التغطية للدروس 1 و2 و3 داخل المستودع. <b>قيد مهم:</b> صور صفحات الكتاب الأصلية غير محفوظة في المستودع (يصرّح بذلك دفتر الدرس الأول نفسه)، لذلك استُمدّت المعلومات من تفريغ الكتاب الموثّق في هذه الملفات، ولم تُقارَن بصور الصفحات المطبوعة مباشرة.
      </div>
      <div className="tbl-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>الوحدة</th>
              <th>الدرس</th>
              <th>الصفحات</th>
              <th>ملفات المصدر داخل المستودع</th>
            </tr>
          </thead>
          <tbody>
            {LESSONS.map((L) => (
              <tr key={L.no}>
                <td>{UNIT_NAME}</td>
                <td>
                  الدرس {L.no}: {L.title}
                </td>
                <td><Pg v={L.pages} /></td>
                <td>
                  <ul className="file-list" dir="ltr">
                    {[...L.files, ...L.reports].map((f) => (
                      <li key={f}>
                        <a href={REPO_BLOB + f} target="_blank" rel="noopener noreferrer">
                          {f}
                        </a>
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="section-title">تمييز أنواع المحتوى</h2>
      <ul className="plain-list">
        <li>
          <span className="prov prov--book">معلومات الكتاب الأصلية</span> التعريفات والجداول والقواعد والأمثلة المطبوعة (مثل: تعريف النظائر ص11، جدول أمثلة الأيونات ص9، تعريف الرابطة الأيونية ص15، جدول التكافؤات ص20، جدول الجذور ص21). تُذكر في حقل «معلومة الكتاب الأصلية المعتمدة» لكل فرع.
        </li>
        <li>
          <span className="prov prov--new">الأسئلة الجديدة المصاغة للتقييم</span> نصوص الأسئلة الستة والثلاثين وخياراتها المشتتة وتفسيراتها جديدة بالكامل وليست من الكتاب، وبعض أمثلتها (MgO وFe₂O₃ وCu(OH)₂ وCa₃(PO₄)₂ وغيرها) جديدة وتطبّق قواعد الكتاب.
        </li>
        <li>
          <span className="prov prov--fig">الرسوم المعاد بناؤها تعليمياً</span> جميع الرسوم (نماذج بور ولويس والنوى ونموذج الكرات والعصي) مرسومة بـ SVG حتمي من بيانات الفرع، وليست صور الكتاب الأصلية.
        </li>
        <li>
          <span className="prov prov--ext">توسعة من دفتر المستودع (المنصة)</span> أمثلة HCl وH₂O بتمثيل لويس، وقاعدة الرقم الروماني، وترتيب الاسم (الجزء السالب أولاً)، وقراءة الرقم بعد القوس، مذكورة في دفاتر المستودع كتوضيحات من المنصة وليست نصاً مطبوعاً في الكتاب؛ وقد وُسمت في ملاحظات الفروع المعنية.
        </li>
        <li>
          <b>ما استُبعد عمداً:</b> مركّب AlCl₃ (لتفادي اللبس في تصنيف رابطته)، وأي محتوى من الدروس 4–7 أو من وحدات أخرى.
        </li>
      </ul>
    </section>
  )
}

/* ------------------------------- المحاولات ------------------------------- */
function Attempts() {
  const [list, setList] = useState<Attempt[]>(() => loadAttempts())
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section className="t-section">
      <h2 className="section-title">محاولات الطلاب ونتائجهم</h2>
      <div className="notice">
        المحاولات محفوظة في <b>هذا المتصفح وهذا الجهاز فقط</b> (localStorage) لأن الموقع ثابت بلا خادم؛ ولا تُخزَّن معها أي بيانات زمنية أو بيانات شخصية سوى الاسم.
      </div>
      {list.length === 0 ? (
        <p className="muted">لا توجد محاولات مسلّمة حتى الآن.</p>
      ) : (
        <>
          <div className="tbl-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>الاسم</th>
                  <th>العلامة من 100</th>
                  <th>النسبة</th>
                  <th>صحيحة</th>
                  <th>خاطئة</th>
                  <th>غير مجابة</th>
                  <th className="no-print">التفاصيل</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <Fragment key={a.id}>
                    <tr>
                      <td dir="ltr">{a.id}</td>
                      <td>{a.name}</td>
                      <td dir="ltr">
                        <b>{a.score}</b>
                      </td>
                      <td dir="ltr">{a.percent}%</td>
                      <td dir="ltr">{a.correct}</td>
                      <td dir="ltr">{a.wrong}</td>
                      <td dir="ltr">{a.blank}</td>
                      <td className="no-print">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(open === a.id ? null : a.id)}>
                          {open === a.id ? 'إخفاء' : 'عرض الإجابات'}
                        </button>
                      </td>
                    </tr>
                    {open === a.id && (
                      <tr>
                        <td colSpan={8}>
                          <div className="ans-grid" dir="ltr">
                            {ALL_BRANCHES.map(({ q, b }) => {
                              const sel = a.answers[b.id]
                              const st = !sel ? 'blank' : sel === b.answer ? 'correct' : 'wrong'
                              return (
                                <span key={b.id} className={'ans-cell ans-cell--' + st}>
                                  {q.no}.{q.branches.indexOf(b) + 1}: {sel ?? '—'}
                                  <small> ({b.answer})</small>
                                </span>
                              )
                            })}
                          </div>
                          <p className="muted">بين القوسين الإجابة الصحيحة.</p>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="btn btn-danger btn-sm no-print"
            onClick={() => {
              if (window.confirm('هل تريد حذف جميع المحاولات المحفوظة في هذا المتصفح؟')) {
                saveAttempts([])
                setList([])
              }
            }}
          >
            حذف جميع المحاولات
          </button>
        </>
      )}
    </section>
  )
}
