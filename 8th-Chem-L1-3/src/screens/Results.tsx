/* صفحة النتائج — الحلول العلمية تظهر بعد التسليم فقط */
import { useEffect } from 'react'
import { K, R } from '../lib/tex'
import { QUESTIONS } from '../data/questions'
import { ScoreDial } from '../components/diagrams'
import { ContactBar, Logo, CheckIcon } from '../components/ui'
import {
  downloadReport,
  fmtTime,
  normalizeNum,
  type Attempt,
  type ExamResult,
  type Leaf,
} from '../lib/engine'

export function useReveal(dep: unknown) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal'))
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in')),
      { threshold: 0.08 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [dep])
}

function AnswerText({ leaf, raw }: { leaf: Leaf; raw: string | undefined }) {
  if (raw === undefined || raw === '') return <span className="ans-none">بدون إجابة</span>
  if (leaf.kind === 'tf') return <span>{raw === 'true' ? 'صواب' : 'خطأ'}</span>
  if (leaf.kind === 'pick') return <R s={leaf.choices?.[Number(raw)] ?? ''} />
  return <K t={normalizeNum(raw)} />
}

function CorrectText({ leaf }: { leaf: Leaf }) {
  if (leaf.kind === 'tf') return <span>{leaf.correct ? 'صواب' : 'خطأ'}</span>
  if (leaf.kind === 'pick') return <R s={leaf.choices?.[leaf.correct as number] ?? ''} />
  return <K t={String(leaf.correct)} />
}

export function Results({
  attempt,
  result,
  onNewExam,
}: {
  attempt: Attempt
  result: ExamResult
  onNewExam: () => void
}) {
  useReveal(attempt.id)
  const mins = Math.floor(attempt.elapsedSec / 60)
  const secs = attempt.elapsedSec % 60

  return (
    <div className="page results-page">
      <header className="topbar">
        <span className="brand">
          <Logo />
          <span className="brand-text">
            <strong>نتيجة الاختبار</strong>
            <small>{attempt.name}</small>
          </span>
        </span>
        <span className="topbar-actions">
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>طباعة</button>
          <button type="button" className="btn btn-primary" onClick={() => downloadReport(attempt, result)}>
            تنزيل التقرير TXT
          </button>
        </span>
      </header>

      <main className="results-main">
        <section className="score-card reveal">
          <ScoreDial pct={result.pct} />
          <div className="score-stats">
            <h1 className="score-name">{attempt.name}</h1>
            <p className="score-line">
              العلامة النهائية <K t={`${result.total}`} /> من <K t={String(result.totalMarks)} />
            </p>
            <div className="stat-grid">
              <div className="stat stat-ok">
                <K t={String(result.counts.correct)} />
                <span>إجابات صحيحة</span>
              </div>
              <div className="stat stat-bad">
                <K t={String(result.counts.wrong)} />
                <span>إجابات خاطئة</span>
              </div>
              <div className="stat stat-none">
                <K t={String(result.counts.unanswered)} />
                <span>غير مجابة</span>
              </div>
              <div className="stat stat-time">
                <K t={fmtTime(attempt.elapsedSec)} />
                <span>الوقت المستغرق (<K t={String(mins > 0 ? mins : secs)} /> {mins > 0 ? 'دقيقة' : 'ثانية'})</span>
              </div>
            </div>
            <p className="score-note">
              عدد الوحدات المصححة <K t={String(result.counts.correct + result.counts.wrong + result.counts.unanswered)} /> وحدة إجابة (فروع وعبارات وخلايا). العلامات الجزئية محسوبة لكل وحدة على حدة.
            </p>
          </div>
        </section>

        <div className="results-actions reveal">
          <button type="button" className="btn btn-primary" onClick={() => downloadReport(attempt, result)}>
            تنزيل التقرير نصياً (UTF-8)
          </button>
          <button type="button" className="btn btn-ghost" onClick={onNewExam}>
            بدء اختبار جديد
          </button>
        </div>

        <h2 className="section-title reveal">التفصيل العلمي لكل سؤال وفرع</h2>

        {QUESTIONS.map((q) => {
          const qr = result.questions.find((x) => x.qn === q.n)!
          return (
            <article className="result-q reveal" key={q.n}>
              <header className="result-q-head">
                <div className="q-tile" aria-hidden="true">
                  <span className="q-tile-n"><K t={String(q.n)} /></span>
                  <span className="q-tile-m"><K t={String(q.marks)} /></span>
                </div>
                <div className="result-q-title">
                  <h3>{q.title}</h3>
                  <p className="result-q-stem"><R s={q.stem} /></p>
                </div>
                <span className={'earned-chip' + (qr.earned === q.marks ? ' full' : qr.earned > 0 ? ' part' : ' zero')}>
                  <K t={`${qr.earned}`} /> / <K t={String(q.marks)} />
                </span>
              </header>

              {qr.branches.map((br) => {
                const b = q.branches.find((x) => x.id === br.id)!
                return (
                  <section className="result-branch" key={br.id}>
                    <header className="result-branch-head">
                      <strong>الفرع ({br.id})</strong>
                      <span className="rb-prompt"><R s={b.prompt} /></span>
                      <span className="marks-chip"><K t={`${br.earned}`} /> / <K t={String(b.marks)} /></span>
                    </header>
                    <div className="leaf-rows">
                      {br.leaves.map((lr) => (
                        <div className={'leaf-row st-' + lr.status} key={lr.leaf.key}>
                          <span className="leaf-status" aria-label={lr.status === 'correct' ? 'صحيح' : lr.status === 'wrong' ? 'خاطئ' : 'غير مجاب'}>
                            {lr.status === 'correct' ? <CheckIcon /> : lr.status === 'wrong' ? '✗' : '—'}
                          </span>
                          <div className="leaf-body">
                            <p className="leaf-label"><R s={lr.leaf.label} /></p>
                            <p className="leaf-answers">
                              <span className="ans-block">
                                <em>إجابتك:</em> <AnswerText leaf={lr.leaf} raw={lr.raw} />
                              </span>
                              <span className="ans-block">
                                <em>الصحيحة:</em> <CorrectText leaf={lr.leaf} />
                              </span>
                              <span className="ans-block leaf-mark">
                                <em>العلامة:</em> <K t={`${lr.earned}`} /> / <K t={String(lr.leaf.marks)} />
                              </span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="solution-box">
                      <h4>الحل العلمي والتفسير</h4>
                      <ol>
                        {b.solution.map((s, i) => (
                          <li key={i}><R s={s} /></li>
                        ))}
                      </ol>
                      <p className="partial-note">قاعدة العلامة الجزئية: {b.partial}</p>
                    </div>
                  </section>
                )
              })}
            </article>
          )
        })}
      </main>

      <ContactBar />
    </div>
  )
}
