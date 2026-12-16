import { useEffect, useMemo, useRef } from 'react';
import { EXAM_TITLE, QUESTIONS, TOTAL_PARTS } from '../data/exam';
import type { Answer, PartDef, QuestionDef } from '../data/types';
import { marksWord } from '../lib/display';
import { partAnswered } from '../lib/grade';
import { Tx } from '../lib/math';
import type { Session } from '../lib/store';
import { ContactBar } from './Contact';
import { LogoIcon, MuteButton } from './Common';
import { FieldInput, FigureView } from './Fields';
import { Table } from './Review';

const LETTERS = ['أ', 'ب', 'ج'];

function PartCard({ part, index, answers, onSet }: { part: PartDef; index: number; answers: Session['answers']; onSet: (id: string, v: Answer | undefined) => void }) {
  const st = partAnswered(part.id, answers);
  return (
    <section className={`pc pc-${st}`} id={`p-${part.id}`} aria-labelledby={`ph-${part.id}`}>
      <header className="pc-head">
        <span className="part-badge" id={`ph-${part.id}`}>
          {LETTERS[index]}
        </span>
        <span className="chip chip-muted">{marksWord(part.marks)}</span>
        <span className={`chip chip-state-${st}`}>{st === 'all' ? 'مُجابة' : st === 'some' ? 'مُجابة جزئياً' : 'غير مُجابة'}</span>
      </header>
      <div className="prompt">
        <Tx s={part.prompt} />
      </div>
      {part.figure && <FigureView id={part.figure} />}
      {part.table && <Table t={part.table} />}
      <div className="fields">
        {part.fields.map((f) => (
          <FieldInput key={f.id} def={f} value={answers[f.id]} onChange={(v) => onSet(f.id, v)} />
        ))}
      </div>
    </section>
  );
}

function QuestionView({ q, answers, onSet }: { q: QuestionDef; answers: Session['answers']; onSet: (id: string, v: Answer | undefined) => void }) {
  return (
    <article className="qc">
      <header className="qc-head">
        <span className="q-no big">{q.no}</span>
        <h2>السؤال {q.no}</h2>
        <span className="chip chip-brand">{marksWord(q.marks)}</span>
      </header>
      {q.stem && (
        <div className="stem">
          <Tx s={q.stem} />
        </div>
      )}
      {q.figure && <FigureView id={q.figure} />}
      <div className="part-pills no-print" role="navigation" aria-label="فروع السؤال">
        {q.parts.map((p, i) => {
          const st = partAnswered(p.id, answers);
          return (
            <button key={p.id} type="button" className={`pill pill-${st}`} onClick={() => document.getElementById(`p-${p.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              <span>الفرع {LETTERS[i]}</span>
              <i className={`dot dot-st-${st}`} aria-hidden />
            </button>
          );
        })}
      </div>
      {q.parts.map((p, i) => (
        <PartCard key={p.id} part={p} index={i} answers={answers} onSet={onSet} />
      ))}
    </article>
  );
}

export function Exam({
  session,
  setSession,
  onSubmit,
}: {
  session: Session;
  setSession: (f: (s: Session) => Session) => void;
  onSubmit: () => void;
}) {
  const { answers } = session;
  const q = Math.min(Math.max(session.q, 0), QUESTIONS.length - 1);
  const answered = useMemo(() => QUESTIONS.flatMap((x) => x.parts).filter((p) => partAnswered(p.id, answers) === 'all').length, [answers]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [q]);

  const onSet = (id: string, v: Answer | undefined) =>
    setSession((s) => {
      const next = { ...s.answers };
      if (v === undefined) delete next[id];
      else next[id] = v;
      return { ...s, answers: next };
    });
  const go = (i: number) => setSession((s) => ({ ...s, q: Math.min(Math.max(i, 0), QUESTIONS.length - 1) }));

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
          <button type="button" className="btn btn-submit btn-sm" onClick={onSubmit}>
            مراجعة الإجابات
          </button>
        </div>
        <nav className="qnav" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((x, i) => {
            const sts = x.parts.map((p) => partAnswered(p.id, answers));
            return (
              <button key={x.id} type="button" className={`qn ${i === q ? 'cur' : ''}`} aria-current={i === q ? 'true' : undefined} onClick={() => go(i)} aria-label={`السؤال ${x.no}`}>
                <b>{x.no}</b>
                <span className="qn-dots" aria-hidden>
                  {sts.map((s, k) => (
                    <i key={k} className={`dot dot-st-${s}`} />
                  ))}
                </span>
              </button>
            );
          })}
        </nav>
        <div className="progress-row">
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_PARTS} aria-valuenow={answered} aria-label="الفروع المجابة">
            <div style={{ width: `${(answered / TOTAL_PARTS) * 100}%` }} />
          </div>
          <span className="progress-t">
            <span dir="ltr" className="iso">
              {answered} / {TOTAL_PARTS}
            </span>{' '}
            فرعاً مُجاباً
          </span>
        </div>
      </header>

      <main className="wrap">
        <QuestionView key={QUESTIONS[q].id} q={QUESTIONS[q]} answers={answers} onSet={onSet} />
      </main>

      <div className="bottombar no-print">
        <div className="bottombar-in">
          <button type="button" className="btn btn-outline" onClick={() => go(q - 1)} disabled={q === 0}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            السابق
          </button>
          <span className="bb-count" dir="ltr">
            {q + 1} / {QUESTIONS.length}
          </span>
          {q < QUESTIONS.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={() => go(q + 1)}>
              التالي
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <button type="button" className="btn btn-submit" onClick={onSubmit}>
              مراجعة الإجابات
            </button>
          )}
        </div>
      </div>
      <ContactBar />
    </div>
  );
}
