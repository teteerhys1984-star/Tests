import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { Award, Check, ChevronDown, Download, ExternalLink, FileCheck2, Printer, RefreshCcw } from 'lucide-react';
import { branchLetters, branchMarks, questionTitles, questions } from './data/exam';
import { resolveSource } from './data/sources';
import { gradeAttempt, rubricText } from './grading';
import { downloadReport } from './report';
import { CutoutFigure } from './Tools';
import { Text, Written } from './MathText';
import type { SendStatus } from './submit';
import type { Attempt, Branch, Field, Response, SourceReference } from './types';

export function Sources({ references }: { references: SourceReference[] }) {
  return <div className="source-references">{references.map((ref, i) => {
    const s = resolveSource(ref);
    return <div key={i}><span>الوحدة {s.unit}، الدرس {s.lesson}: {s.title} · {s.pageText}</span><span>{s.section}{!s.page ? ` · ${s.blockTitle}` : ''}{s.item ? ` · ${s.item}` : ''} · <bdi dir="ltr">{ref.block}</bdi></span><a href={s.url} target="_blank" rel="noreferrer"><ExternalLink size={13} />الملف المرجعي <bdi dir="ltr">{s.path}:{s.line}</bdi></a>{s.supportUrl && <a href={s.supportUrl} target="_blank" rel="noreferrer"><ExternalLink size={13} />نص التمرين الأصلي في الملف الداعم</a>}</div>;
  })}</div>;
}

/** حالة إرسال النتيجة إلى المعلّم — بألوان المنصة الدافئة نفسها (الكهرماني من تحذير الحفظ، والأخضر من نقطة «صحيحة»). */
const SEND_META: Record<Exclude<SendStatus, 'idle'>, { text: string; cls: string }> = {
  sending: { text: 'جارٍ إرسال نتيجتك إلى معلّمك…', cls: 'sending' },
  success: { text: 'تم إرسال نتيجتك إلى معلّمك ✓', cls: 'success' },
  failed: { text: 'تعذّر إرسال النتيجة تلقائياً. حمّل ملف التقرير وأرسله لمعلّمك.', cls: 'failed' },
};

function SendBanner({ status, onResend }: { status: SendStatus; onResend?: () => void }) {
  if (status === 'idle') return null;
  const meta = SEND_META[status];
  return <div className={`send-banner ${meta.cls}`} role="status" aria-live="polite" data-send-status={status}>
    <p>{meta.text}</p>
    {status === 'failed' && onResend && <button onClick={onResend}><RefreshCcw size={15} />إعادة إرسال النتيجة</button>}
  </div>;
}

function SubmittedField({ branch, field, response }: { branch: Branch; field: Field; response: Response }) {
  const value = response[field.id];
  let body;
  if (field.kind === 'order') body = Array.isArray(value) && value.length ? <ol className="submitted-order">{value.map((key, i) => <li key={i}><Text s={field.options?.[Number(key)] ?? ''} /></li>)}</ol> : <span className="muted">دون إجابة</span>;
  else if (['choice', 'boolean', 'select'].includes(field.kind)) {
    const chosen = typeof value === 'string' && value !== '' ? Number(value) : -1;
    body = chosen >= 0 ? <Text s={field.kind === 'select' && branch.legend ? `${'ABCD'[chosen]}: ${branch.legend[chosen]}` : field.options?.[chosen] ?? 'دون إجابة'} /> : <span className="muted">دون إجابة</span>;
  } else body = <Written value={typeof value === 'string' ? value : ''} />;
  return <div className="submitted-field"><span><Text s={field.label} />:</span><div>{body}</div></div>;
}

export function Results({ attempt, teacher = false, paper = false, onUpdate, sendStatus = 'idle', onResend }: { attempt?: Attempt; teacher?: boolean; paper?: boolean; onUpdate?: (a: Attempt) => void; sendStatus?: SendStatus; onResend?: () => void }) {
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([1]));
  const result = useMemo(() => attempt ? gradeAttempt(attempt) : null, [attempt]);
  const allOpen = expanded.size === questions.length;
  function print() {
    flushSync(() => setExpanded(new Set(questions.map(q => q.id))));
    document.fonts.ready.then(() => window.print());
  }
  return <div className={paper ? 'review paper-view' : 'review'}>
    <section className="box summary">
      <div className="result-emblem">{attempt ? <Award size={28} /> : <FileCheck2 size={28} />}</div>
      <h1>{attempt ? 'نتيجة الاختبار' : paper ? 'اختبار الجبر' : 'سلم التصحيح'}</h1>
      {attempt && result ? <>
        <p className="result-name">{attempt.name}</p>
        {!attempt.submitted && <p className="muted">مسوّدة غير مسلّمة · عرض خاص بالمعلّم</p>}
        <div className="result-score" dir="ltr">{result.total}<span>/ 100</span></div>
        <p className="percentage">النسبة المئوية <bdi dir="ltr">{result.percentage}%</bdi></p>
        <div className="result-stats"><span><i className="status-dot correct" />صحيحة: <b>{result.correct}</b></span><span><i className="status-dot partial-score" />غير صحيحة أو جزئية: <b>{result.partial}</b></span><span><i className="status-dot blank" />دون إجابة: <b>{result.unanswered}</b></span></div>
      </> : <p>{paper ? 'الصف الثامن · اسم الطالب: ................................' : '20 سؤالاً · 60 فرعاً · 100 درجة'}</p>}
      <div className="row center report-actions">
        {attempt?.submitted && <button className="primary" onClick={() => downloadReport(attempt)}><Download size={18} />تحميل التقرير TXT</button>}
        <button onClick={print}><Printer size={18} />{paper ? 'طباعة الاختبار' : 'طباعة'}</button>
        {!paper && <button onClick={() => setExpanded(allOpen ? new Set() : new Set(questions.map(q => q.id)))}><ChevronDown size={17} className={allOpen ? 'rotate' : ''} />{allOpen ? 'طيّ التفاصيل' : 'عرض جميع التفاصيل'}</button>}
      </div>
      {attempt?.submitted && !teacher && !paper && <SendBanner status={sendStatus} onResend={onResend} />}
      {attempt && <p className="results-note">يمكنك مراجعة إجاباتك والحلول وتفصيل درجاتك في الأسئلة أدناه.</p>}
    </section>
    {questions.map((question, q) => {
      const isOpen = paper || expanded.has(question.id);
      return <section className={`box result-question ${isOpen ? 'is-open' : ''}`} key={question.id} data-question={question.id}>
        <button className="question-toggle" aria-expanded={isOpen} onClick={() => setExpanded(prev => { const next = new Set(prev); if (next.has(question.id)) next.delete(question.id); else next.add(question.id); return next; })}>
          <h2>السؤال {questionTitles[q]}</h2><div className="row">{result ? <b className="question-score" dir="ltr">{result.questionScores[q]} / 5</b> : <span className="muted">5 درجات</span>}<ChevronDown className={isOpen ? 'rotate' : ''} size={19} /></div>
        </button>
        {isOpen && <div className="review-branches">{question.branches.map((branch, j) => {
          const score = result?.scores.find(s => s.id === branch.id);
          const response = attempt?.answers[branch.id] ?? {};
          return <article className="review-branch" key={branch.id} data-review-branch={branch.id}>
            <div className="between branch-review-heading"><span className="branch-label">الفرع ({branchLetters[j]})</span><b className={score?.full ? 'earned full' : 'earned'} dir="ltr">{score ? `${score.earned} / ` : ''}{branchMarks(branch)}{!score && ' درجة'}</b></div>
            <h3><Text s={branch.prompt} /></h3>
            {branch.figure && <CutoutFigure />}
            {paper ? <>
              {branch.legend && <div className="paper-options">{branch.legend.map((o, i) => <span key={i}><b dir="ltr">{'ABCD'[i]}. </b><Text s={o} /></span>)}</div>}
              {branch.fields.map(field => <div className="paper-field" key={field.id}><strong><Text s={field.label} /></strong>{field.options ? <div className="paper-options">{field.options.map((o, k) => <span key={k}>{field.kind !== 'boolean' && <b dir="ltr">{'ABCD'[k]}. </b>}<Text s={o} /></span>)}</div> : <div className="writing-lines" />}</div>)}
            </> : <>
              {attempt && <div className="submitted"><strong>إجابة الطالب</strong>{branch.fields.map(field => <SubmittedField key={field.id} branch={branch} field={field} response={response} />)}{response._notes && <p className="written-notes">ملاحظات الطالب: <span dir="auto">{String(response._notes)}</span></p>}</div>}
              <div className="correct-answer"><Check size={18} /><div><strong>الإجابة الصحيحة</strong><p><Text s={branch.answer} /></p></div></div>
              <div className="worked-solution"><strong>الحل والتفسير</strong><ol>{branch.solution.map((s, n) => <li key={n}><Text s={s} /></li>)}</ol></div>
              <div className="rubric"><strong>معايير التصحيح والدرجة الجزئية</strong>{branch.criteria.map((criterion, i) => <div className="rubric-row" key={i}><div><Text s={rubricText(criterion)} />{score?.breakdown[i].note && <p className="form-note">{score.breakdown[i].note}</p>}</div><b dir="ltr">{score ? `${score.breakdown[i].earned} / ` : ''}{criterion.points}</b></div>)}</div>
              {score?.adjusted && <p className="teacher-adjusted">الدرجة بعد مراجعة المعلّم: <bdi dir="ltr">{score.earned} / {score.max}</bdi> · التقدير الآلي: {score.automatic}</p>}
              {attempt?.reviewNotes?.[branch.id] && <p className="teacher-comment">تعليق المعلّم: {attempt.reviewNotes[branch.id]}</p>}
              {teacher && <Sources references={branch.sources} />}
              {teacher && onUpdate && attempt?.submitted && <div className="teacher-review-controls"><label>مراجعة درجة الفرع ({branchLetters[j]})<select aria-label={`مراجعة درجة الفرع ${branch.id}`} value={attempt.adjustments?.[branch.id] ?? ''} onChange={e => { const adjustments = { ...attempt.adjustments }; if (e.target.value === '') delete adjustments[branch.id]; else adjustments[branch.id] = Number(e.target.value); onUpdate({ ...attempt, adjustments }); }}><option value="">التصحيح الآلي ({score?.automatic})</option>{Array.from({ length: branchMarks(branch) * 4 + 1 }, (_, i) => i / 4).map(n => <option value={n} key={n}>{n}</option>)}</select></label><label>تعليق المعلّم<input aria-label={`تعليق المعلّم ${branch.id}`} value={attempt.reviewNotes?.[branch.id] ?? ''} maxLength={500} onChange={e => onUpdate({ ...attempt, reviewNotes: { ...attempt.reviewNotes, [branch.id]: e.target.value } })} placeholder="تعليق على الحل أو الصيغة البديلة" /></label></div>}
            </>}
          </article>;
        })}</div>}
      </section>;
    })}
  </div>;
}