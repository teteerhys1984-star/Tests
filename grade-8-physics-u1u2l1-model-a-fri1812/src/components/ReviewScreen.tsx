import { EXAM_TITLE, QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from '../data/exam';
import { partAnswered } from '../lib/grade';
import { Tx } from '../lib/math';
import type { Session } from '../lib/store';
import { marksWord, studentAnswerPlain } from '../lib/display';
import { LogoIcon, MuteButton } from './Common';
import { ContactBar } from './Contact';
import { Table } from './Review';

const LETTERS = ['أ', 'ب', 'ج'];

/**
 * شاشة مراجعة الإجابات قبل التسليم: تعرض إجابات الطالب كما كتبها دون كشف
 * الصحة أو أي إجابة صحيحة، وتسمح بالعودة إلى أي سؤال لتعديله قبل التأكيد النهائي.
 */
export function ReviewScreen({
  session,
  onBack,
  onConfirm,
}: {
  session: Session;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const answered = QUESTIONS.flatMap((q) => q.parts).filter((p) => partAnswered(p.id, session.answers) === 'all').length;
  const unanswered = TOTAL_PARTS - answered;

  return (
    <div className="app">
      <header className="topbar no-print">
        <div className="topbar-in">
          <div className="brand">
            <LogoIcon size={28} />
            <span className="brand-t">{EXAM_TITLE}</span>
          </div>
          <div className="spacer" />
          <MuteButton light />
          <button type="button" className="btn btn-ghost-light btn-sm" onClick={onBack}>
            العودة إلى الأسئلة
          </button>
        </div>
      </header>

      <main className="wrap">
        <section className="stem">
          <h2 className="sec-title" style={{ marginTop: 0 }}>
            مراجعة الإجابات قبل التسليم
          </h2>
          <p>
            الطالب: <b>{session.name}</b> — الفروع المجابة:{' '}
            <b dir="ltr" className="iso">
              {answered} / {TOTAL_PARTS}
            </b>{' '}
            — المجموع الكلي {TOTAL_MARKS} علامة.
          </p>
          <p className="muted small">
            راجع إجاباتك أدناه، ويمكنك العودة إلى أي سؤال لتعديل إجابتك قبل التأكيد النهائي. لا تظهر الإجابات الصحيحة ولا التصحيح إلا بعد التسليم.
          </p>
          {unanswered > 0 && (
            <p className="warn-note">
              لديك <b>{unanswered}</b> فرعاً غير مجاب. يمكنك الرجوع لإكمالها قبل التسليم.
            </p>
          )}
        </section>

        <div className="rd" style={{ marginTop: 12 }}>
          {QUESTIONS.map((q) => {
            const sts = q.parts.map((p) => partAnswered(p.id, session.answers));
            const all = sts.every((s) => s === 'all');
            const none = sts.every((s) => s === 'none');
            return (
              <article key={q.id} className="rq">
                <div className="rq-head">
                  <span className="q-no">{q.no}</span>
                  <span className="rq-title">السؤال {q.no}</span>
                  <span className={`chip ${all ? 'chip-correct' : none ? 'chip-blank' : 'chip-partial'}`}>
                    {all ? 'مُجاب' : none ? 'غير مُجاب' : 'مُجاب جزئياً'}
                  </span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => onBack()}>
                    تعديل
                  </button>
                </div>
                <div className="rq-body">
                  {q.stem && (
                    <div className="stem">
                      <Tx s={q.stem} />
                    </div>
                  )}
                  {q.parts.map((p, pi) => (
                    <section key={p.id} className="rp">
                      <header className="rp-head">
                        <span className="part-badge">{LETTERS[pi]}</span>
                        <span className="rp-title">
                          الفرع ({LETTERS[pi]}) من السؤال {q.no}
                        </span>
                        <span className="chip chip-muted">{marksWord(p.marks)}</span>
                      </header>
                      <div className="prompt">
                        <Tx s={p.prompt} />
                      </div>
                      {p.table && <Table t={p.table} />}
                      <div className="rf-list">
                        {p.fields.map((f, fi) => (
                          <div key={f.id} className="rf">
                            <div className="rf-label">{f.label ? <Tx s={f.label} /> : `البند ${fi + 1}`}</div>
                            <div className="rf-row">
                              <span className="rf-k">إجابتك</span>
                              <span className="rf-v">
                                <span className="pre">{studentAnswerPlain(f, session.answers[f.id])}</span>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="actions no-print">
          <button type="button" className="btn btn-submit btn-lg" onClick={onConfirm}>
            تأكيد التسليم وإظهار النتيجة
          </button>
          <button type="button" className="btn btn-outline btn-lg" onClick={onBack}>
            العودة إلى الأسئلة
          </button>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}

export { LETTERS as REVIEW_LETTERS };
