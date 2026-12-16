import { useState } from 'react';
import { KEYS, QUESTIONS } from '../data/exam';
import type { Answers, FieldDef, FieldKey, PartDef, QuestionDef } from '../data/types';
import { marksWord, statusLabel, studentAnswerPlain } from '../lib/display';
import { fmt, type FieldResult, type Graded, type PartResult } from '../lib/grade';
import { Ltr, Tx, toPlain } from '../lib/math';
import { FigureView } from './Fields';

const LETTERS = ['أ', 'ب', 'ج'];

function Table({ t }: { t: NonNullable<PartDef['table']> }) {
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            {t.head.map((h, i) => (
              <th key={i}>
                <Tx s={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>
                  <Tx s={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export { Table };

function OptionView({ def, k }: { def: Extract<FieldDef, { type: 'choice' }>; k: string }) {
  const o = def.options.find((x) => x.k === k);
  if (!o) return <span className="muted">لم تُجب</span>;
  return (
    <span className="opt-view">
      {def.letters && (
        <span className="opt-key sm" dir="ltr">
          {o.k}
        </span>
      )}
      {o.fig ? <FigureView id={o.fig} compact /> : <Tx s={o.t ?? ''} />}
    </span>
  );
}

function StudentView({ def, a }: { def: FieldDef; a: Parameters<typeof studentAnswerPlain>[1] }) {
  if (a === undefined) return <span className="muted">لم تُجب</span>;
  if (def.type === 'choice') return <OptionView def={def} k={a as string} />;
  if (def.type === 'num') {
    const x = a as { v: string; u: string };
    if (!String(x.v ?? '').trim()) return <span className="muted">لم تُجب</span>;
    const unit = def.units ? x.u || def.units[0].u : def.unit ? toPlain(`$${def.unit}$`) : '';
    return (
      <Ltr>
        {x.v.trim()} {unit}
      </Ltr>
    );
  }
  if (def.type === 'text') return <span className="pre">{String(a)}</span>;
  return (
    <ol className="order-view">
      {(a as string[]).map((k, i) => (
        <li key={i}>
          <Tx s={def.type === 'order' ? def.items.find((x) => x.k === k)?.t ?? '' : ''} />
        </li>
      ))}
    </ol>
  );
}

function CorrectView({ def, fk }: { def: FieldDef; fk: FieldKey }) {
  if (def.type === 'choice' && fk.type === 'choice') return <OptionView def={def} k={fk.answer} />;
  if (def.type === 'num' && fk.type === 'num') return <Tx s={fk.shown} />;
  if (def.type === 'text' && fk.type === 'text') return <Tx s={fk.model} />;
  if (def.type === 'order' && fk.type === 'order')
    return (
      <ol className="order-view">
        {fk.correct.map((k) => (
          <li key={k}>
            <Tx s={def.items.find((x) => x.k === k)?.t ?? ''} />
          </li>
        ))}
      </ol>
    );
  return null;
}

export function PartReview({
  q,
  part,
  index,
  answers,
  graded,
  teacher,
  onOverride,
  overrides,
}: {
  q: QuestionDef;
  part: PartDef;
  index: number;
  answers?: Answers;
  graded?: PartResult;
  teacher?: boolean;
  onOverride?: (fieldId: string, v: number | undefined) => void;
  overrides?: Record<string, number>;
}) {
  const key = KEYS[part.id];
  return (
    <section className={`rp ${graded ? `rp-${graded.status}` : ''}`} id={`rv-${part.id}`}>
      <header className="rp-head">
        <span className="part-badge">{LETTERS[index]}</span>
        <span className="rp-title">
          الفرع ({LETTERS[index]}) من السؤال {q.no}
        </span>
        <span className="chip chip-muted">{marksWord(part.marks)}</span>
        {graded && (
          <span className={`chip chip-${graded.status}`}>
            {statusLabel[graded.status]} · {fmt(graded.earned)} / {graded.max}
          </span>
        )}
      </header>
      <div className="prompt">
        <Tx s={part.prompt} />
      </div>
      {part.figure && <FigureView id={part.figure} />}
      {part.table && <Table t={part.table} />}

      <div className="rf-list">
        {part.fields.map((f, i) => {
          const fr: FieldResult | undefined = graded?.fields[i];
          const fk = key.fields[f.id];
          return (
            <div key={f.id} className={`rf ${fr ? `rf-${fr.status}` : ''}`}>
              {f.label && (
                <div className="rf-label">
                  <Tx s={f.label} />
                </div>
              )}
              {f.type === 'order' && (
                <div className="rf-label">
                  <Tx s="ترتيب الخطوات" />
                </div>
              )}
              {answers && (
                <div className="rf-row">
                  <span className="rf-k">إجابتك</span>
                  <span className="rf-v">
                    <StudentView def={f} a={answers[f.id]} />
                  </span>
                </div>
              )}
              <div className="rf-row">
                <span className="rf-k ok">الإجابة الصحيحة</span>
                <span className="rf-v">
                  <CorrectView def={f} fk={fk} />
                </span>
              </div>
              {fk.type === 'text' && teacher && (
                <ul className="crit">
                  {fk.criteria.map((c) => (
                    <li key={c.id}>
                      <Tx s={c.label} /> — {marksWord(c.marks)}
                    </li>
                  ))}
                </ul>
              )}
              {fr && (
                <div className="rf-foot">
                  <span className={`chip chip-${fr.status}`}>
                    {statusLabel[fr.status]} · {fmt(fr.earned)} / {fr.max}
                  </span>
                  {fr.note && (
                    <span className="rf-note">
                      <Tx s={fr.note} />
                    </span>
                  )}
                  {teacher && onOverride && f.type === 'text' && fr.status !== 'blank' && (
                    <label className="override">
                      تعديل العلامة يدوياً
                      <input
                        type="number"
                        min={0}
                        max={f.marks}
                        step={0.5}
                        dir="ltr"
                        value={overrides?.[f.id] ?? ''}
                        placeholder={String(fr.earned)}
                        onChange={(e) => onOverride(f.id, e.target.value === '' ? undefined : Number(e.target.value))}
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="expl">
        <h4>خطوات الحل والتفسير</h4>
        <ol>
          {key.solution.map((s, i) => (
            <li key={i}>
              <Tx s={s} />
            </li>
          ))}
        </ol>
        <h4>القانون أو المبدأ المستخدم</h4>
        <ul>
          {key.law.map((s, i) => (
            <li key={i}>
              <Tx s={s} />
            </li>
          ))}
        </ul>
        {teacher && (
          <>
            <h4>الوحدات الصحيحة</h4>
            <p>
              <Tx s={key.units} />
            </p>
            <h4>الأخطاء الشائعة</h4>
            <ul>
              {key.errors.map((s, i) => (
                <li key={i}>
                  <Tx s={s} />
                </li>
              ))}
            </ul>
            <h4>معايير العلامات الجزئية</h4>
            <ul>
              {key.partial.map((s, i) => (
                <li key={i}>
                  <Tx s={s} />
                </li>
              ))}
            </ul>
            <h4>الإجابات البديلة المقبولة</h4>
            <ul>
              {key.alts.map((s, i) => (
                <li key={i}>
                  <Tx s={s} />
                </li>
              ))}
            </ul>
            <div className="src-box">
              <h4>المصدر والتوثيق</h4>
              <dl>
                <dt>الوحدة</dt>
                <dd>{key.source.unit}</dd>
                <dt>الدرس</dt>
                <dd>
                  {key.source.lessonNo} — {key.source.lesson}
                </dd>
                <dt>المهارة المستهدفة</dt>
                <dd>{key.source.skill}</dd>
                <dt>الملف/الصفحة المرجعية</dt>
                <dd>
                  <span dir="ltr" className="ltr-inline">
                    {key.source.refs}
                  </span>
                </dd>
              </dl>
              <div className="src-tags">
                <div className="src-tag t-book">
                  <b>منقول من الكتاب</b>
                  <Tx s={key.source.fromBook} />
                </div>
                <div className="src-tag t-new">
                  <b>مسألة جديدة صيغت للتقييم</b>
                  <Tx s={key.source.newItems} />
                </div>
                {key.source.figure && (
                  <div className="src-tag t-fig">
                    <b>رسم أعيد إنشاؤه بواسطة المنصة</b>
                    <Tx s={key.source.figure} />
                  </div>
                )}
                {!key.source.figure && part.figure && (
                  <div className="src-tag t-fig">
                    <b>رسم أعيد إنشاؤه بواسطة المنصة</b>
                    <span>الشكل المرافق من إعداد المنصة.</span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function ResultDetails({
  answers,
  graded,
  teacher,
  forceOpen,
  onOverride,
  overrides,
}: {
  answers: Answers;
  graded: Graded;
  teacher?: boolean;
  forceOpen?: boolean;
  onOverride?: (id: string, v: number | undefined) => void;
  overrides?: Record<string, number>;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const allOpen = QUESTIONS.every((q) => open[q.id]);
  return (
    <div className="rd">
      <div className="rd-tools no-print">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(Object.fromEntries(QUESTIONS.map((q) => [q.id, !allOpen])))}>
          {allOpen ? 'طيّ كل الأسئلة' : 'فتح كل الأسئلة'}
        </button>
      </div>
      {QUESTIONS.map((q, qi) => {
        const qr = graded.questions[qi];
        const isOpen = forceOpen || open[q.id];
        return (
          <article key={q.id} className="rq">
            <button type="button" className="rq-head" aria-expanded={!!isOpen} onClick={() => setOpen({ ...open, [q.id]: !open[q.id] })}>
              <span className="q-no">{q.no}</span>
              <span className="rq-title">السؤال {q.no}</span>
              <span className="rq-parts" aria-hidden>
                {qr.parts.map((p) => (
                  <i key={p.id} className={`dot dot-${p.status}`} />
                ))}
              </span>
              <span className="rq-score" dir="ltr">
                {fmt(qr.earned)} / {qr.max}
              </span>
              <svg className={`chev ${isOpen ? 'up' : ''}`} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {isOpen && (
              <div className="rq-body">
                {q.stem && (
                  <div className="stem">
                    <Tx s={q.stem} />
                  </div>
                )}
                {q.figure && <FigureView id={q.figure} />}
                {q.parts.map((p, pi) => (
                  <PartReview key={p.id} q={q} part={p} index={pi} answers={answers} graded={qr.parts[pi]} teacher={teacher} onOverride={onOverride} overrides={overrides} />
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
