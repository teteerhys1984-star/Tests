import { useEffect, useMemo, useState } from 'react';
import { EXAM, ALL_PARTS, TOTAL_MARKS } from './data/exam';
import { FIGS } from './geo/figures';
import { FigureView } from './components/FigureView';
import { Board } from './components/Board';
import { PartBody, SymbolBar } from './components/PartBody';
import { Rich } from './components/Tex';
import { ResultView } from './components/Results';
import { Teacher } from './components/Teacher';
import { gradeLabel } from './lib/lessons';
import { buildPayload, newAttemptId, pendingKey, retryPending, sendWithRetry } from './lib/submit';
import {
  loadState, saveState, loadSubs, saveSubs, emptyState, beep, isMuted, setMuted, answeredPart, boardSpec, evaluate, buildReport, downloadText,
  type AppState, type Sub,
} from './lib/store';

const Logo = () => (
  <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect x="1.5" y="1.5" width="37" height="37" rx="9" fill="#12365f" />
    <path d="M10 29L20 9l10 20z" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    <path d="M15 19h10" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
    <circle cx="20" cy="9" r="2" fill="#f59e0b" /><circle cx="10" cy="29" r="2" fill="#fff" /><circle cx="30" cy="29" r="2" fill="#fff" />
  </svg>
);
const Speaker = ({ off }: { off: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9z" />{off ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />}
  </svg>
);
const WA = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

function Contact() {
  return (
    <footer className="contact no-print">
      <span className="cname">المهندس سومر شاهين</span>
      <a className="cphone" href="tel:0930215022" dir="ltr">0930215022</a>
      <a className="cwa" href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" aria-label="تواصل عبر WhatsApp"><WA /><span dir="ltr">WhatsApp</span></a>
      <a className="tlink" href="#/teacher">منطقة المعلم</a>
    </footer>
  );
}

const marksWord = (m: number) => (m === 1 ? 'علامة' : m === 2 ? 'علامتان' : 'علامات');

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const h = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  if (route.startsWith('#/teacher')) return <Teacher onExit={() => { window.location.hash = ''; }} />;
  return <Student />;
}

function Student() {
  const [st, setSt] = useState<AppState>(loadState);
  const [muted, setM] = useState(isMuted());
  useEffect(() => saveState(st), [st]);
  useEffect(() => {
    void retryPending().then(() => {
      const rows = loadSubs().map((x) => {
        if (x.sendStatus !== 'failed' || !x.attemptId) return x;
        try { return localStorage.getItem(pendingKey(x.attemptId)) === null ? { ...x, sendStatus: 'success' as const } : x; } catch { return x; }
      });
      saveSubs(rows);
      setSt((prev) => ({ ...prev }));
    });
  }, []);
  const sub = st.subId !== null ? loadSubs().find((s) => s.id === st.subId) : undefined;

  const start = () => { beep('start'); setSt({ ...st, name: st.name.trim(), started: true, startedAt: Date.now(), review: false }); window.scrollTo(0, 0); };
  const openReview = () => setSt({ ...st, review: true });
  const backToExam = () => setSt({ ...st, review: false });
  const editQuestion = (q: number) => setSt({ ...st, q, review: false });
  const submit = () => {
    const subs = loadSubs();
    const id = Math.max(0, ...subs.map((s) => s.id)) + 1;
    const submitAt = Date.now();
    const attemptId = st.attemptId ?? newAttemptId();
    const sub: Sub = { id, name: st.name.trim(), answers: st.answers, board: st.board, override: {}, attemptId, sendStatus: 'sending', startAt: st.startedAt ?? submitAt, submitAt, elapsedSec: Math.max(0, Math.floor((submitAt - (st.startedAt ?? submitAt)) / 1000)) };
    saveSubs([...subs, sub]);
    beep('submit');
    setSt({ ...st, subId: id, attemptId, submittedAt: submitAt, review: false });
    window.scrollTo(0, 0);
    const report = buildReport(sub);
    void sendWithRetry(buildPayload(sub, { attemptId, name: sub.name, startAt: sub.startAt!, submitAt, elapsedSec: sub.elapsedSec! }, report)).then((ok) => {
      const current = loadSubs().map((x) => x.id === id ? { ...x, sendStatus: ok ? 'success' as const : 'failed' as const } : x);
      saveSubs(current);
      setSt((prev) => ({ ...prev }));
    });
  };
  const toggleMute = () => { setMuted(!muted); setM(!muted); };

  return (
    <div className="app" dir="rtl">
      <TopBar muted={muted} onMute={toggleMute} st={st} onSubmit={st.started && st.subId === null && !st.review ? openReview : undefined} />
      {!st.started ? <Start st={st} setSt={setSt} onStart={start} /> : st.subId !== null && sub ? <Results sub={sub} onNew={() => setSt(emptyState())} /> : st.review ? <Review st={st} onBack={backToExam} onEdit={editQuestion} onConfirm={submit} /> : <Exam st={st} setSt={setSt} onSubmit={openReview} />}
      <Contact />
    </div>
  );
}

function TopBar({ muted, onMute, st, onSubmit }: { muted: boolean; onMute: () => void; st: AppState; onSubmit?: () => void }) {
  const done = useMemo(() => (st.started ? ALL_PARTS.filter(({ q, p }) => answeredPart(st, q, p)).length : 0), [st]);
  return (
    <header className="topbar no-print">
      <div className="brand"><Logo /><h1>Grade 8 Geometry-U1-U2-FRI1812</h1></div>
      <div className="topact">
        {onSubmit && <span className="prog" aria-live="polite">أُجيب على <b dir="ltr">{done}/{ALL_PARTS.length}</b> فرعاً</span>}
        <button type="button" className="iconbtn" onClick={onMute} aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}><Speaker off={muted} /></button>
        {onSubmit && <button type="button" className="btn primary submit" onClick={onSubmit}>تسليم الاختبار</button>}
      </div>
    </header>
  );
}

function Start({ st, setSt, onStart }: { st: AppState; setSt: (s: AppState) => void; onStart: () => void }) {
  const ok = st.name.trim().length > 1;
  return (
    <main className="start">
      <section className="startcard">
        <h2>مرحباً بك</h2>
        <p>اختبار هندسة يضم <b>15 سؤالاً</b> و<b>45 فرعاً</b> من <b>100 علامة</b>. اقرأ كل شكل جيداً، ثم أكمل الفراغات بالكلمات والرموز والأعداد المناسبة.</p>
        <ul className="tips">
          <li>اكتب في كل فراغ الكلمة أو الاسم أو العدد فقط. أسماء النقاط بحروف لاتينية كبيرة، والأعداد بالأرقام الإنجليزية.</li>
          <li>تحت كل سؤال «ورقة رسم» تحوي الشكل جاهزاً، وتستطيع الإضافة عليه بأدوات القطعة والمثلث والمربع ومتوازي الأضلاع.</li>
          <li>تُحفظ إجاباتك تلقائياً على هذا الجهاز، ويمكنك التنقل بين الأسئلة والفروع بحرية.</li>
          <li>لا يوجد مؤقت. عندما تنتهي اضغط «تسليم الاختبار».</li>
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); if (ok) onStart(); }}>
          <label className="namefield">اسم الطالب
            <input value={st.name} onChange={(e) => setSt({ ...st, name: e.target.value })} placeholder="اكتب اسمك الكامل" autoComplete="name" required />
          </label>
          <button type="submit" className="btn primary big" disabled={!ok}>ابدأ الاختبار</button>
        </form>
      </section>
      <aside className="startart" aria-hidden="true">
        <svg viewBox="0 0 320 260" className="heroart">
          <g fill="none" stroke="#12365f" strokeWidth="2.4" strokeLinejoin="round">
            <path d="M60 220L170 40l100 180z" />
            <path d="M115 130h105" stroke="#0b7a75" strokeWidth="3" />
          </g>
          <g stroke="#c2410c" strokeWidth="2.4" strokeLinecap="round"><path d="M112 125l6 10M118 125l6 10" /><path d="M222 125l6 10M228 125l6 10" transform="translate(-6 0)" /></g>
          <g fill="#12365f"><circle cx="170" cy="40" r="4" /><circle cx="60" cy="220" r="4" /><circle cx="270" cy="220" r="4" /></g>
          <g fontFamily="KaTeX_Math, serif" fontStyle="italic" fontSize="22" fill="#12365f"><text x="162" y="28">A</text><text x="38" y="238">B</text><text x="272" y="238">C</text></g>
        </svg>
      </aside>
    </main>
  );
}

function Exam({ st, setSt, onSubmit }: { st: AppState; setSt: (f: (s: AppState) => AppState) => void; onSubmit: () => void }) {
  const q = EXAM[Math.min(Math.max(st.q, 1), EXAM.length) - 1];
  const setQ = (n: number) => { setSt((s) => ({ ...s, q: n })); window.scrollTo({ top: 0 }); };
  const setAns = (pid: string, id: string, v: string) => setSt((s) => ({ ...s, answers: { ...s.answers, [pid]: { ...(s.answers[pid] ?? {}), [id]: v } } }));
  const hasDraw = q.parts.some((p) => p.draw);
  const spec = boardSpec(q);
  return (
    <div className="examwrap">
      <nav className="qnav no-print" aria-label="التنقل بين الأسئلة">
        {EXAM.map((x) => (
          <button key={x.id} type="button" className={`qn ${x.id === q.id ? 'on' : ''}`} onClick={() => setQ(x.id)} aria-current={x.id === q.id} aria-label={`السؤال ${x.id}`}>
            <b>{x.id}</b>
            <span className="dots">{x.parts.map((p) => <i key={p.id} className={answeredPart(st, x, p) ? 'on' : ''} />)}</span>
          </button>
        ))}
      </nav>
      <main className="qmain" key={q.id}>
        <div className="qhead">
          <span className="qnum big">{q.id}</span>
          <div><h2>{q.title}</h2><p className="qmeta">{q.unit === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} · {q.marks} علامة</p></div>
        </div>
        <div className="qgrid">
          <div className="qcol">
            <p className="stem"><Rich s={q.stem} /></p>
            {q.parts.map((p, i) => {
              const done = answeredPart(st, q, p);
              return (
                <section key={p.id} className={`part ${done ? 'done' : ''}`} id={`part-${p.id}`}>
                  <header>
                    <span className="plabel">الفرع ({['أ', 'ب', 'ج'][i]})</span>
                    <span className="pmarks">{p.marks} {marksWord(p.marks)}</span>
                    <span className={`pstate ${done ? 'on' : ''}`}>{done ? 'مُجاب' : 'غير مُجاب'}</span>
                  </header>
                  <p className="prompt"><Rich s={p.prompt} /></p>
                  <PartBody part={p} mode="exam" ans={st.answers[p.id] ?? {}} onAns={(id, v) => setAns(p.id, id, v)} />
                  <details className="notebox">
                    <summary>ملاحظة إضافية للمعلم (اختيارية)</summary>
                    <textarea rows={3} value={st.answers[p.id]?.__note ?? ''} onChange={(e) => setAns(p.id, '__note', e.target.value)} placeholder="إن حللت بطريقة مختلفة عن الفراغات، اكتب فكرتك هنا بإيجاز." />
                  </details>
                </section>
              );
            })}
            <details className="boarddet" open={hasDraw}>
              <summary>ورقة الرسم {spec ? '— الشكل الأساسي جاهز وتضيف عليه' : '— ورقة منقطة للرسم'}</summary>
              <Board spec={spec} shapes={st.board[String(q.id)] ?? []} onChange={(s) => setSt((x) => ({ ...x, board: { ...x.board, [String(q.id)]: s } }))} />
            </details>
          </div>
          <aside className={`figcol ${q.figs.length > 1 ? 'multi' : ''}`}>
            {q.figs.map((f, i) => <FigureView key={f} spec={FIGS[f]} tag={q.figs.length > 1 ? ['①', '②', '③'][i] : undefined} big={q.figs.length === 1} />)}
          </aside>
        </div>
        <SymbolBar />
        <div className="pager no-print">
          <button type="button" className="btn" disabled={q.id === 1} onClick={() => setQ(q.id - 1)}>← السؤال السابق</button>
          <span>السؤال {q.id} من {EXAM.length}</span>
          {q.id < EXAM.length ? <button type="button" className="btn primary" onClick={() => setQ(q.id + 1)}>السؤال التالي →</button> : <button type="button" className="btn primary" onClick={onSubmit}>تسليم الاختبار</button>}
        </div>
      </main>
    </div>
  );
}

function Review({ st, onBack, onEdit, onConfirm }: { st: AppState; onBack: () => void; onEdit: (q: number) => void; onConfirm: () => void }) {
  const result = useMemo(() => evaluate({ answers: st.answers, board: st.board, override: {} }), [st]);
  return <main className="results review-screen"><section className="startcard"><h2>مراجعة الإجابات قبل التسليم</h2><p>تحقق من إجاباتك. بعد التأكيد لن تتمكن من تعديل المحاولة.</p><p>الاسم: <b>{st.name}</b> · الفروع المجابة: <b dir="ltr">{ALL_PARTS.filter(({q,p}) => answeredPart(st,q,p)).length}/{ALL_PARTS.length}</b></p><div className="qnav">{EXAM.map((q) => <button key={q.id} type="button" className="qn" onClick={() => onEdit(q.id)}><b>{q.id}</b><span className="dots">{q.parts.map((p) => <i key={p.id} className={answeredPart(st,q,p) ? 'on' : ''}/>)}</span></button>)}</div><div className="review-answers">{EXAM.map((q) => <details key={q.id} className="rq"><summary>السؤال {q.id} — {q.title} <span dir="ltr">{result.qTotals[q.id]}/{q.marks}</span></summary>{q.parts.map((p,i) => <section key={p.id} className="part"><header><span className="plabel">الفرع ({['أ','ب','ج'][i]})</span><span className="pmarks">{p.marks} علامات</span></header><p className="prompt"><Rich s={p.prompt}/></p><PartBody part={p} mode="preview" ans={st.answers[p.id] ?? {}} /></section>)}</details>)}</div><p>المجموع الآلي المبدئي: <b dir="ltr">{result.total}/{TOTAL_MARKS}</b></p><div className="pager"><button className="btn" onClick={onBack}>العودة للتعديل</button><button className="btn primary" onClick={onConfirm}>تأكيد التسليم النهائي</button></div></section></main>;
}

async function resendSubmission(sub: Sub) {
  if (!sub.attemptId) return;
  const meta = { attemptId: sub.attemptId, name: sub.name, startAt: sub.startAt ?? Date.now(), submitAt: sub.submitAt ?? Date.now(), elapsedSec: sub.elapsedSec ?? 0 };
  const ok = await sendWithRetry(buildPayload(sub, meta, buildReport(sub)));
  const rows = loadSubs().map((x) => x.id === sub.id ? { ...x, sendStatus: ok ? 'success' as const : 'failed' as const } : x);
  saveSubs(rows);
  window.location.reload();
}

function Results({ sub, onNew }: { sub: Sub; onNew: () => void }) {
  const res = useMemo(() => evaluate(sub), [sub]);
  const [openAll, setOpenAll] = useState(false);
  return (
    <main className="results">
      <div className="ractions no-print">
        <button className="btn primary" onClick={() => downloadText(`تقرير-${sub.name}.txt`, buildReport(sub))}>تنزيل التقرير (TXT)</button>
        <button className="btn" onClick={() => downloadText(`إجابات-${sub.name}.json`, JSON.stringify(sub), 'application/json')}>ملف الإجابات للمعلم (JSON)</button>
        <button className="btn" onClick={() => { setOpenAll(true); setTimeout(() => window.print(), 300); }}>طباعة</button>
        <button className="btn" onClick={onNew}>بدء اختبار جديد</button>
      </div>
      <ResultView sub={sub} res={res} openAll={openAll} />
      <section className="startcard send-status"><h2>نتيجة الإرسال</h2><p>{sub.sendStatus === 'success' ? 'تم تأكيد استقبال الإرسال من خدمة Sheets.' : sub.sendStatus === 'sending' ? 'جارٍ الإرسال…' : 'لم يتم تأكيد الإرسال؛ ستبقى المحاولة محفوظة محلياً.'}</p><p>التقدير: <b>{gradeLabel(res.pct)}</b> · <b dir="ltr">{res.pct}%</b></p><button className="btn" disabled={sub.sendStatus === 'sending'} onClick={() => void resendSubmission(sub)}>إعادة إرسال المحاولة نفسها</button></section>
      <p className="hint">يتضمن كل سؤال إجابتك كاملة، والحل النموذجي، وطرق الحل البديلة المقبولة، وعناصر العلامة الجزئية. المجموع الكلي للاختبار <b dir="ltr">{TOTAL_MARKS}</b> علامة.</p>
    </main>
  );
}
