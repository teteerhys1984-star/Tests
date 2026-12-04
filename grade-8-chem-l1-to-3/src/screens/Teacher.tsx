/* منطقة المعلم — مدخل منفصل بكلمة مرور (حاجز واجهة فقط) */
import { useMemo, useState } from 'react'
import { TEACHER_PASSWORD, TEACHER_SESSION_KEY } from '../config'
import { K, R } from '../lib/tex'
import { QUESTIONS, TOTAL_MARKS, EXAM, type Branch } from '../data/questions'
import { QuestionDiagram } from '../components/diagrams'
import { ContactBar, Logo, LockIcon, CheckIcon } from '../components/ui'
import {
  grade,
  loadAttempts,
  deleteAttempt,
  fmtTime,
  normalizeNum,
  buildLeaves,
  type Attempt,
} from '../lib/engine'
import { LESSON_NAMES, lessonOverlaps, lessonTotals } from '../lib/lessons'

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و']

function ModelAnswer({ b }: { b: Branch }) {
  if (b.kind === 'mcq')
    return (
      <ul className="model-opts">
        {b.choices.map((c, i) => (
          <li key={i} className={i === b.correct ? 'correct' : ''}>
            <span className="opt-letter">{LETTERS[i]}</span>
            <R s={c} />
            {i === b.correct && <span className="model-check"><CheckIcon /></span>}
          </li>
        ))}
      </ul>
    )
  if (b.kind === 'tf')
    return (
      <ul className="model-tf">
        {b.statements.map((s, i) => (
          <li key={i}>
            <span className={'tf-badge' + (s.answer ? ' t' : ' f')}>{s.answer ? 'صواب' : 'خطأ'}</span>
            <R s={s.text} />
          </li>
        ))}
      </ul>
    )
  if (b.kind === 'match')
    return (
      <ul className="model-match">
        {b.left.map((l, i) => (
          <li key={i}>
            <R s={l} /> <span className="match-arrow">⟵</span> <R s={b.right[b.mapping[i]]} />
          </li>
        ))}
      </ul>
    )
  if (b.kind === 'num')
    return (
      <p className="model-num">
        الإجابة النموذجية: <K t={String(b.answer)} />
      </p>
    )
  if (b.kind === 'cells')
    return (
      <div className="tbl-scroll">
        <table className="sci-tbl model-tbl">
          <thead>
            <tr>{b.columns.map((c, i) => <th key={i}><R s={c} /></th>)}</tr>
          </thead>
          <tbody>
            {b.rows.map((row, ri) => (
              <tr key={ri}>
                <td className="row-label"><R s={row.label} /></td>
                {row.given.map((g, gi) => <td key={gi} className="given"><R s={g} /></td>)}
                {row.cells.map((c, ci) => (
                  <td key={ci} className="model-cell">
                    {'num' in c ? <K t={String(c.num)} /> : <R s={c.choices[c.correct]} />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  const catSub = b.x > 1 ? `_${b.x}` : ''
  const anPart = b.brackets ? `(${b.anion})_${b.y}` : `${b.anion}${b.y > 1 ? `_${b.y}` : ''}`
  return (
    <p className="model-num">
      الصيغة النهائية: <K t={`\\mathrm{${b.cation}${catSub}${anPart}}`} /> — الأقواس: {b.brackets ? 'مطلوبة لأن الجذر يتكرر' : 'غير مطلوبة'}
    </p>
  )
}

function QuestionsTab() {
  return (
    <div className="teacher-questions">
      {QUESTIONS.map((q) => (
        <article className="t-q print-block" key={q.n}>
          <header className="t-q-head">
            <div className="q-tile" aria-hidden="true">
              <span className="q-tile-n"><K t={String(q.n)} /></span>
              <span className="q-tile-m"><K t={String(q.marks)} /></span>
            </div>
            <div>
              <h3>{q.title}</h3>
              <div className="q-chips">
                {q.lessons.map((l) => <span key={l} className="q-chip">{LESSON_NAMES[l - 1]}</span>)}
                <span className="q-chip q-diff">{q.difficulty}</span>
                <span className="q-chip q-marks"><K t={String(q.marks)} /> علامات</span>
              </div>
            </div>
          </header>
          <p className="q-stem"><R s={q.stem} /></p>
          {q.diagram && <div className="q-diagram"><QuestionDiagram spec={q.diagram} /></div>}

          {q.branches.map((b) => (
            <section className="t-branch" key={b.id}>
              <header className="t-branch-head">
                <span className="branch-letter">{LETTERS[['a', 'b', 'c', 'd', 'e', 'f'].indexOf(b.id)] ?? b.id}</span>
                <p><R s={b.prompt} /></p>
                <span className="marks-chip"><K t={String(b.marks)} /> علامة</span>
              </header>
              <div className="t-model">
                <h4>الإجابة النموذجية</h4>
                <ModelAnswer b={b} />
              </div>
              <div className="solution-box">
                <h4>الحل العلمي التفصيلي وخطوات الحساب</h4>
                <ol>{b.solution.map((s, i) => <li key={i}><R s={s} /></li>)}</ol>
              </div>
              <div className="t-meta-grid">
                <div className="t-meta">
                  <h5>قاعدة العلامة الجزئية</h5>
                  <p>{b.partial}</p>
                </div>
                <div className="t-meta">
                  <h5>الأخطاء العلمية المتوقعة</h5>
                  <ul>{b.errors.map((e, i) => <li key={i}><R s={e} /></li>)}</ul>
                </div>
              </div>
            </section>
          ))}

          {q.notation && (
            <div className="t-notation">
              <h4>مواضع الأرقام والشحنات والأقواس</h4>
              <p><R s={q.notation} /></p>
            </div>
          )}

          <footer className="t-refs">
            <h4>مراجع السؤال من المستودع</h4>
            <ul>
              {q.refs.map((r, i) => (
                <li key={i}>
                  <strong>{LESSON_NAMES[r.lesson - 1]}</strong> — الصفحات <K t={r.pages.replace('–', '\\text{–}')} />
                  <code dir="ltr">{r.files.join(' · ')}</code>
                </li>
              ))}
            </ul>
          </footer>
        </article>
      ))}
    </div>
  )
}

function GradingTab() {
  const leaves = useMemo(() => buildLeaves(), [])
  const zeroRes = useMemo(() => grade({}), [])
  const lessons = useMemo(() => lessonTotals(zeroRes), [zeroRes])
  const overlaps = useMemo(() => lessonOverlaps(), [])

  return (
    <div className="teacher-grading print-block">
      <section className="t-card">
        <h3>توزيع العلامات</h3>
        <p className="t-note">
          العلامة الكلية <K t={String(TOTAL_MARKS)} /> علامة موزعة على <K t="10" /> أسئلة رئيسية و<K t={String(leaves.length)} /> وحدة إجابة مستقلة.
          لكل وحدة علامتها، وتُجمع العلامات الجزئية داخل الفرع والسؤال. لا توجد علامات سالبة.
        </p>
        <div className="tbl-scroll">
          <table className="sci-tbl">
            <thead>
              <tr><th>السؤال</th><th>الدرس</th><th>الصعوبة</th><th>الفروع وعلاماتها</th><th>المجموع</th></tr>
            </thead>
            <tbody>
              {QUESTIONS.map((q) => (
                <tr key={q.n}>
                  <td className="row-label"><K t={String(q.n)} /> — {q.title}</td>
                  <td>{q.lessons.map((l) => LESSON_NAMES[l - 1]).join('، ')}</td>
                  <td>{q.difficulty}</td>
                  <td>
                    {q.branches.map((b) => (
                      <span key={b.id} className="grade-chip">({b.id}) <K t={String(b.marks)} /></span>
                    ))}
                  </td>
                  <td className="model-cell"><K t={String(q.marks)} /></td>
                </tr>
              ))}
              <tr className="total-row">
                <td colSpan={4}>المجموع الكلي</td>
                <td className="model-cell"><K t={String(TOTAL_MARKS)} /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="t-card">
        <h3>توزيع الدروس والأسئلة المشتركة</h3>
        <div className="tbl-scroll">
          <table className="sci-tbl">
            <thead>
              <tr>
                <th>الدرس</th>
                <th>الصفحات</th>
                <th>علامات منفردة</th>
                <th>علامات مشتركة</th>
                <th>مجموع الدرس</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lt) => (
                <tr key={lt.n}>
                  <td className="row-label">{lt.fullTitle}</td>
                  <td><K t={lt.pages.replace('–', '\\text{–}')} /></td>
                  <td><K t={String(lt.exclusiveMax)} /></td>
                  <td><K t={String(lt.sharedMax)} /></td>
                  <td className="model-cell"><K t={String(lt.max)} /></td>
                </tr>
              ))}
              <tr className="total-row">
                <td colSpan={4}>المجموع النهائي للاختبار (دون احتساب المشترك مرتين)</td>
                <td className="model-cell"><K t={String(TOTAL_MARKS)} /></td>
              </tr>
            </tbody>
          </table>
        </div>
        {overlaps.length > 0 && (
          <p className="partial-note" style={{ marginTop: 10 }}>
            الأسئلة المشتركة:{' '}
            {overlaps.map((o, i) => (
              <span key={o.qn}>
                {i > 0 ? '، و' : ''}السؤال <K t={String(o.qn)} /> (<K t={String(o.marks)} /> علامات: {o.lessonLabels.join(' + ')})
              </span>
            ))}
            . لا تُضاعف علاماتها في المجموع النهائي (<K t={String(TOTAL_MARKS)} />).
          </p>
        )}
      </section>

      <section className="t-card">
        <h3>قواعد التصحيح والعلامات الجزئية</h3>
        <ul className="t-rules">
          <li>الاختيار من متعدد والمطابقة وخلايا الجداول: علامة الوحدة كاملة للاختيار الصحيح، وصفر لغير ذلك.</li>
          <li>فروع صح/خطأ متعددة العبارات: لكل عبارة علامتها المستقلة (نصف علامة في فروع الثلاث عبارات).</li>
          <li>المطابقة: لكل زوج مطابق نصف علامة؛ تُجمع الأزواج الصحيحة.</li>
          <li>الجداول: لكل خلية علامتها المستقلة؛ تُجمع الخلايا الصحيحة (نصف علامة في جدول السؤال السابع، علامة في جدول السؤال السادس).</li>
          <li>بناء الصيغة: ثلاث خانات مستقلة (عدد المكوّن الموجب، عدد الجذر، حكم الأقواس) لكل منها نصف علامة.</li>
          <li>المسائل العددية: تُقبل الأرقام الإنجليزية، وتُطوَّع الأرقام العربية الهندية المدخلة تلقائياً إلى إنجليزية قبل التصحيح.</li>
          <li><R s={'الشحنة كقيمة مستقلة تُكتب الإشارة أولاً ($+1$، $-2$)، وفي رمز الأيون المقدار أولاً أعلى اليمين ($\\mathrm{Ca}^{2+}$).'} /></li>
          <li>لا تُخصم علامات على الأخطاء، ولا تظهر أي تغذية راجعة للطالب قبل التسليم.</li>
        </ul>
      </section>
      <section className="t-card">
        <h3>نطاق الاختبار ومصدره</h3>
        <p className="t-note">
          الوحدة الأولى حصراً: الدرس الأول «الذرّة والعنصر» (ص<K t="3\text{–}12" />)، الدرس الثاني «الروابط الكيميائية» (ص<K t="13\text{–}17" />)،
          الدرس الثالث «صيغة المركّبات الكيميائية» (ص<K t="18\text{–}23" />). لا يتضمن الاختبار أي محتوى من الدرس الرابع أو ما بعده أو من وحدات أخرى.
          الأسئلة أصلية تقيس مهارات الكتاب وبنوك الأسئلة بعناصر وسياقات مختلفة، وجداول التكافؤات والجذور منقولة من جدولي ص<K t="20" /> وص<K t="21" />.
        </p>
        <p className="t-note">
          المستودع المرجعي: <code dir="ltr">github.com/johntaylorjt8870-cell/Interactive-Chemistry-Grade8</code> — ملفات الدروس والكتب والاختبارات وأدلة المعلم وسجلات المصادر المذكورة في مراجع كل سؤال.
        </p>
      </section>
    </div>
  )
}

function AttemptsTab() {
  const [attempts, setAttempts] = useState<Attempt[]>(() => loadAttempts())
  const [open, setOpen] = useState<string | null>(null)
  const refresh = () => setAttempts(loadAttempts())

  if (!attempts.length)
    return (
      <div className="t-card empty-attempts">
        <h3>محاولات الطلاب</h3>
        <p className="t-note">لا توجد محاولات محفوظة على هذا الجهاز بعد. تُحفظ كل محاولة مسلَّمة هنا تلقائياً مع اسم الطالب وعلامته ووقته.</p>
      </div>
    )

  return (
    <div className="teacher-attempts">
      <div className="attempts-head">
        <h3>محاولات الطلاب (<K t={String(attempts.length)} />)</h3>
        <button type="button" className="btn btn-ghost" onClick={refresh}>تحديث القائمة</button>
      </div>
      {attempts.map((a) => {
        const res = grade(a.answers)
        const isOpen = open === a.id
        const d = new Date(a.submittedAt)
        return (
          <article className="attempt-card print-block" key={a.id}>
            <header className="attempt-head" onClick={() => setOpen(isOpen ? null : a.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setOpen(isOpen ? null : a.id)}>
              <div className="attempt-id">
                <strong dir="auto">{a.name}</strong>
                <small><K t={`\\mathrm{${d.toLocaleDateString('en-GB').replace(/\//g, '\\text{/}')}\\ ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}}`} /></small>
              </div>
              <div className="attempt-stats">
                <span className="attempt-score"><K t={`${a.total}`} /> / <K t={String(TOTAL_MARKS)} /></span>
                <span className="attempt-pct"><K t={`${Math.round(a.pct)}\\%`} /></span>
                <span className="attempt-time"><K t={fmtTime(a.elapsedSec)} /></span>
              </div>
              <span className="attempt-toggle">{isOpen ? 'إخفاء التفصيل' : 'عرض التفصيل'}</span>
            </header>
            {isOpen && (
              <div className="attempt-detail">
                <p className="t-note">
                  صحيحة <K t={String(res.counts.correct)} /> · خاطئة <K t={String(res.counts.wrong)} /> · غير مجابة <K t={String(res.counts.unanswered)} />
                </p>
                <div className="tbl-scroll">
                  <table className="sci-tbl">
                    <thead><tr><th>السؤال</th><th>العلامة</th><th>تفصيل الفروع</th></tr></thead>
                    <tbody>
                      {res.questions.map((qr) => (
                        <tr key={qr.qn}>
                          <td className="row-label"><K t={String(qr.qn)} /></td>
                          <td className="model-cell"><K t={`${qr.earned}`} /> / <K t={String(qr.marks)} /></td>
                          <td>
                            {qr.branches.map((br) => (
                              <span key={br.id} className="grade-chip">({br.id}) <K t={`${br.earned}`} />/<K t={String(br.marks)} /></span>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <details className="attempt-answers">
                  <summary>إجابات الطالب لكل وحدة</summary>
                  <ul>
                    {res.questions.flatMap((qr) =>
                      qr.branches.flatMap((br) =>
                        br.leaves.map((lr) => (
                          <li key={lr.leaf.key} className={'st-' + lr.status}>
                            <span className="leaf-status">{lr.status === 'correct' ? '✓' : lr.status === 'wrong' ? '✗' : '—'}</span>
                            <R s={lr.leaf.label} /> —{' '}
                            {lr.raw === undefined || lr.raw === '' ? 'بدون إجابة' : lr.leaf.kind === 'tf' ? (lr.raw === 'true' ? 'صواب' : 'خطأ') : lr.leaf.kind === 'pick' ? <R s={lr.leaf.choices?.[Number(lr.raw)] ?? ''} /> : <K t={normalizeNum(lr.raw)} />}
                            {' '}(<K t={`${lr.earned}`} />/<K t={String(lr.leaf.marks)} />)
                          </li>
                        )),
                      ),
                    )}
                  </ul>
                </details>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    deleteAttempt(a.id)
                    refresh()
                  }}
                >
                  حذف هذه المحاولة
                </button>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}

export function Teacher() {
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(TEACHER_SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)
  const [tab, setTab] = useState<'questions' | 'grading' | 'attempts'>('questions')

  const enter = () => {
    if (pw === TEACHER_PASSWORD) {
      setAuthed(true)
      setErr(false)
      try {
        sessionStorage.setItem(TEACHER_SESSION_KEY, '1')
      } catch {
        /* ignore */
      }
    } else {
      setErr(true)
    }
  }

  if (!authed)
    return (
      <div className="page teacher-gate-page">
        <header className="topbar">
          <span className="brand"><Logo /><span className="brand-text"><strong>منطقة المعلم</strong><small>مدخل منفصل عن واجهة الطالب</small></span></span>
          <a className="teacher-link" href="#home">عودة لواجهة الطالب</a>
        </header>
        <main className="gate-wrap">
          <div className={'gate-card' + (err ? ' shake' : '')}>
            <span className="gate-lock"><LockIcon size={26} /></span>
            <h1>منطقة المعلم</h1>
            <p>الأسئلة الكاملة، الإجابات النموذجية، الحلول التفصيلية، دليل العلامات، ومحاولات الطلاب.</p>
            <label className="field-label" htmlFor="teacher-pw">كلمة المرور</label>
            <input
              id="teacher-pw"
              type="password"
              dir="ltr"
              className={'name-input' + (err ? ' err' : '')}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value)
                setErr(false)
              }}
              onKeyDown={(e) => e.key === 'Enter' && enter()}
              placeholder="••••••••"
            />
            {err && <p className="field-err">كلمة المرور غير صحيحة.</p>}
            <button type="button" className="btn btn-primary gate-btn" onClick={enter}>دخول منطقة المعلم</button>
            <p className="gate-note">
              في ملف HTML مستقل، كلمة المرور حاجز واجهة فقط وليست حماية خادمية حقيقية.
            </p>
          </div>
        </main>
        <ContactBar />
      </div>
    )

  return (
    <div className="page teacher-page">
      <header className="topbar teacher-top">
        <span className="brand"><Logo /><span className="brand-text"><strong>منطقة المعلم</strong><small>{EXAM.title}</small></span></span>
        <span className="topbar-actions">
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>طباعة</button>
          <a className="teacher-link" href="#home">واجهة الطالب</a>
        </span>
      </header>
      <nav className="teacher-tabs" aria-label="أقسام منطقة المعلم">
        {([
          ['questions', 'الأسئلة والحلول'],
          ['grading', 'دليل العلامات'],
          ['attempts', 'محاولات الطلاب'],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" className={'tab-btn' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      <main className="teacher-main">
        {tab === 'questions' && <QuestionsTab />}
        {tab === 'grading' && <GradingTab />}
        {tab === 'attempts' && <AttemptsTab />}
      </main>
      <ContactBar />
    </div>
  )
}
