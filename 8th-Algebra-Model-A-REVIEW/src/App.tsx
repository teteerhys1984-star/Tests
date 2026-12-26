import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Award, Calculator, ChevronLeft, ClipboardList, CloudCheck, GraduationCap, Layers, LockKeyhole, Phone, RotateCcw, ShieldUser, UserRound, Volume2, VolumeX } from 'lucide-react';
import '@fontsource-variable/cairo';
import coverImage from './assets/algebra-cover.jpg';
import startSound from './assets/sounds/start.wav';
import submitSound from './assets/sounds/submit.wav';
import { branchLetters, branches, questions, questionTitles } from './data/exam';
import { branchComplete, hasResponse } from './grading';
import { Text } from './MathText';
import { CutoutFigure, Editor } from './Tools';
import { Results } from './Results';
import Teacher from './Teacher';
import { createAttempt, loadAttempts, loadDraft, storage } from './storage';
import { buildPayload, newAttemptId, retryPending, sendWithRetry, type SendStatus, type SubmissionPayload } from './submit';
import type { Attempt, Response } from './types';

type Page = 'home' | 'exam' | 'login' | 'teacher' | 'result';

function Contact() {
  return <footer className="contact-footer">
    <span>المهندس سومر شاهين</span><i />
    <a href="tel:0930215022" dir="ltr">0930215022<Phone size={16} /></a>
    <a className="whatsapp" aria-label="تواصل عبر واتساب" href="https://wa.me/963930215022" target="_blank" rel="noreferrer"><svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z" /></svg></a>
  </footer>;
}

export default function App() {
  const [attempt, setAttempt] = useState<Attempt | null>(loadDraft);
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts);
  const [page, setPage] = useState<Page>(() => { const draft = loadDraft(); return draft ? draft.submitted ? 'result' : 'exam' : 'home'; });
  const [muted, setMuted] = useState(() => storage.read<boolean>('muted', false));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [returnPage, setReturnPage] = useState<Page>('home');
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');
  const outbox = useRef<SubmissionPayload | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const questionTitle = useRef<HTMLHeadingElement | null>(null);
  const current = attempt?.current ?? 0;
  const branch = branches[current];
  const q = Math.floor(current / 3);
  const j = current % 3;
  const completed = attempt ? branches.filter(b => branchComplete(b, attempt.answers[b.id])).length : 0;
  const resume = !!attempt && !attempt.submitted;
  const isLogin = page === 'login';

  /* ---------- عند تحميل التطبيق: إعادة إرسال النتائج المعلّقة من محاولات سابقة، بصمت ---------- */
  useEffect(() => {
    void retryPending();
  }, []);

  function go(next: Page) {
    setError('');
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function store(next: Attempt) {
    setAttempt(next);
    setSaved(storage.write('draft', next));
  }
  function edit(response: Response) {
    if (!attempt || attempt.submitted) return;
    store({ ...attempt, answers: { ...attempt.answers, [branch.id]: response } });
  }
  function move(index: number) {
    if (!attempt || index < 0 || index >= branches.length) return;
    questionTitle.current?.focus({ preventScroll: true });
    store({ ...attempt, current: index });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function play(kind: 'start' | 'submit') {
    if (muted) return;
    audio.current?.pause();
    const sound = new Audio(kind === 'start' ? startSound : submitSound);
    sound.volume = 0.55;
    audio.current = sound;
    sound.play().catch(() => { /* Audio permission never blocks examination actions. */ });
  }
  /* ---------- إرسال النتيجة إلى المعلّم في الخلفية (لا ينتظره شيء في الواجهة) ---------- */
  function sendPayload(payload: SubmissionPayload) {
    setSendStatus('sending');
    void sendWithRetry(payload).then(ok => {
      // تُهمل النتيجة إن بدأ الطالب محاولة جديدة في هذه الأثناء
      if (outbox.current === payload) setSendStatus(ok ? 'success' : 'failed');
    });
  }
  function sendResult(submitted: Attempt) {
    try {
      const submitAt = new Date();
      const rawStart = storage.read<string>('startedAt', '');
      const parsedStart = rawStart ? new Date(rawStart) : null;
      const startAt = parsedStart && !Number.isNaN(parsedStart.getTime()) ? parsedStart : submitAt;
      const payload = buildPayload({
        attemptId: newAttemptId(),
        attempt: submitted,
        meta: { studentName: submitted.name, startAt, submitAt, elapsedMs: Math.max(0, submitAt.getTime() - startAt.getTime()) },
      });
      outbox.current = payload;
      sendPayload(payload);
    } catch {
      // أي خلل في بناء الحمولة أو إرسالها لا يمسّ صفحة النتيجة ولا ملف التقرير
      outbox.current = null;
      setSendStatus('failed');
    }
  }
  function resendResult() {
    // الحمولة نفسها بمعرّف المحاولة نفسه (attemptId) — إعادة الإرسال آمنة ولا تُنشئ سجلاً جديداً
    if (outbox.current) sendPayload(outbox.current);
  }
  function submit() {
    if (!attempt || attempt.submitted) return;
    const submitted = { ...attempt, submitted: true };
    store(submitted);
    const next = [submitted, ...attempts.filter(a => a.id !== submitted.id)];
    setAttempts(next);
    setSaved(storage.write('attempts', next) && storage.write('draft', submitted));
    play('submit');
    go('result');
    sendResult(submitted);
  }
  function updateAttempt(updated: Attempt) {
    const next = attempts.map(a => a.id === updated.id ? updated : a);
    setAttempts(next);
    storage.write('attempts', next);
    if (attempt?.id === updated.id) store(updated);
  }
  function teacherEntry() {
    setReturnPage(page === 'exam' || page === 'result' ? page : 'home');
    setUnlocked(false);
    go('login');
  }
  function toggleSound() {
    const next = !muted;
    setMuted(next);
    storage.write('muted', next);
    if (next) audio.current?.pause();
  }

  return <MotionConfig reducedMotion="user">
    <a className="skip-link" href="#main-content">انتقل إلى المحتوى</a>
    <header className="site-header">
      <div className="between header-inner">
        <button className="brand" aria-label="الجبر، العودة إلى البداية" onClick={() => { setUnlocked(false); go('home'); }}><span className="brand-icon"><Calculator size={26} strokeWidth={1.8} /></span><span className="brand-title">الجبر</span><i /><small>الصف الثامن</small></button>
        <div className="row header-actions"><button className="audio" onClick={toggleSound} aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} aria-pressed={!muted} title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>{page === 'teacher' || isLogin ? <button onClick={() => { setUnlocked(false); go(returnPage); }}><ArrowRight size={17} />عودة للاختبار</button> : <button className="teacher-entry" onClick={teacherEntry}><ShieldUser size={18} />منطقة المعلّم</button>}</div>
      </div>
    </header>
    {page === 'home' || isLogin ? <main id="main-content" className="welcome">
      <motion.section className={`landing ${isLogin ? 'login-landing' : ''}`} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} key={page}>
        <form className="welcome-form" key={page} noValidate onSubmit={event => {
          event.preventDefault();
          const value = String(new FormData(event.currentTarget).get('entry') ?? '').trim();
          if (!value) { setError(isLogin ? 'يرجى إدخال كلمة المرور.' : 'يرجى كتابة اسم الطالب للبدء.'); return; }
          if (isLogin) {
            if (value !== 'somer173') { setError('كلمة المرور غير صحيحة. حاول مجدداً.'); return; }
            setUnlocked(true);
            go('teacher');
          } else {
            if (!resume) { outbox.current = null; setSendStatus('idle'); store(createAttempt(value)); }
            play('start');
            go('exam');
          }
        }}>
          <div className="badge">{isLogin ? <LockKeyhole size={18} /> : <GraduationCap size={20} />}{isLogin ? 'دخول خاص' : 'الصف الثامن'}</div>
          <h1>{isLogin ? 'منطقة المعلّم' : <>اختبار <span>الجبر</span></>}</h1>
          <p className="welcome-copy">{isLogin ? 'كل ما تحتاجه لمراجعة الإجابات ومتابعة النتائج.' : 'فكّر بعمق، واكتب خطواتك بثقة.'}</p>
          {!isLogin && <div className="facts"><span><ClipboardList size={19} />20 سؤالاً</span><i /><span><Layers size={18} />60 فرعاً</span><i /><span><Award size={19} />100 درجة</span></div>}
          <label className="entry-label" htmlFor="entry">{isLogin ? 'كلمة المرور' : 'اسم الطالب'}</label>
          <div className="entry">{isLogin ? <LockKeyhole size={20} /> : <UserRound size={20} />}<input id="entry" name="entry" type={isLogin ? 'password' : 'text'} required maxLength={90} defaultValue={!isLogin && resume ? attempt.name : ''} readOnly={!isLogin && resume} autoComplete={isLogin ? 'current-password' : 'name'} placeholder={isLogin ? 'أدخل كلمة المرور' : 'أدخل اسمك الكامل'} aria-invalid={!!error} aria-describedby={error ? 'entry-error' : undefined} onChange={() => setError('')} /></div>
          {error && <p className="entry-error" id="entry-error" role="alert">{error}</p>}
          <button type="submit" className="primary start">{isLogin ? 'دخول منطقة المعلّم' : resume ? 'متابعة الاختبار' : 'بدء الاختبار'}<ArrowLeft size={22} /></button>
          <div className="auto">{isLogin ? <><ShieldUser size={17} />الإجابات والحلول في مساحة محمية</> : <><CloudCheck size={18} />{resume ? 'إجاباتك محفوظة، تابع من حيث توقفت' : 'يتم حفظ إجاباتك تلقائياً'}</>}</div>
        </form>
        <div className="art"><motion.img src={coverImage} alt="تكوين إبداعي بألوان برتقالية وصفراء يضم آلة حاسبة وقلماً ورموزاً رياضية فوق دفتر" initial={{ scale: 1.055 }} animate={{ scale: 1 }} transition={{ duration: 1.1, ease: 'easeOut' }} /></div>
      </motion.section>
    </main> : <main id="main-content" className="content">
      {!saved && <div className="save-warning" role="alert">تعذّر الحفظ في المتصفح. أبقِ الصفحة مفتوحة، وتحقّق من إتاحة التخزين المحلي.</div>}
      {page === 'exam' && attempt && !attempt.submitted ? <>
        <section className="box exam-navigation" aria-label="التنقل بين الأسئلة">
          <div className="between navigation-top"><strong className="student-name"><UserRound size={19} />{attempt.name}</strong><span className="answered-count">الفروع المُجابة <bdi dir="ltr"><b>{completed}</b> / 60</bdi></span><button className="primary submit" onClick={submit}>تسليم الاختبار<ChevronLeft size={17} /></button></div>
          <div className="progress-track" role="progressbar" aria-label="الفروع المكتملة" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={60}><div style={{ width: `${completed / 60 * 100}%` }} /></div>
          <nav className="numbers" aria-label="أرقام الأسئلة">{questions.map((question, n) => {
            const full = question.branches.every(b => branchComplete(b, attempt.answers[b.id]));
            const started = question.branches.some(b => hasResponse(attempt.answers[b.id]));
            return <button key={question.id} className={n === q ? 'selected' : full ? 'done' : started ? 'part' : ''} aria-label={`السؤال ${question.id}`} aria-current={n === q ? 'step' : undefined} title={`السؤال ${question.id}: ${full ? 'مكتمل الإجابات' : started ? 'أُجيب جزئياً' : 'دون إجابة'}`} onClick={() => move(n * 3)}>{question.id}{full && n !== q && <span className="nav-complete-dot" />}</button>;
          })}</nav>
          <div className="navigation-key"><span><i className="status-dot answered" />مكتمل</span><span><i className="status-dot started" />أُجيب جزئياً</span><span><i className="status-dot blank" />دون إجابة</span><small>الألوان لحالة الإجابة فقط</small></div>
        </section>
        <section className="box question-workspace" aria-labelledby="question-title">
          <div className="between workspace-heading"><h2 ref={questionTitle} tabIndex={-1} id="question-title">السؤال {questionTitles[q]}</h2><div className="branch-navigation" aria-label="فروع السؤال">{questions[q].branches.map((b, n) => <button key={b.id} className={j === n ? 'selected' : branchComplete(b, attempt.answers[b.id]) ? 'done' : hasResponse(attempt.answers[b.id]) ? 'part' : ''} aria-label={`الفرع (${branchLetters[n]})`} aria-current={j === n ? 'step' : undefined} onClick={() => move(q * 3 + n)}>({branchLetters[n]})</button>)}</div></div>
          <motion.div className={`solve ${branch.keyboard ? 'written-solve' : ''}`} key={branch.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.16 }}>
            <div className="question"><span className="branch-eyebrow">الفرع ({branchLetters[j]})</span><h3><Text s={branch.prompt} /></h3>{branch.figure && <CutoutFigure />}<button className="text-button clear-branch" disabled={!hasResponse(attempt.answers[branch.id])} onClick={() => edit({})}><RotateCcw size={14} />مسح إجابة هذا الفرع</button></div>
            <Editor key={branch.id} branch={branch} response={attempt.answers[branch.id] ?? {}} onChange={edit} />
          </motion.div>
          <div className="between bottom"><button disabled={current === 0} onClick={() => move(current - 1)}><ArrowRight size={18} />السابق</button><small className={saved ? 'saved' : 'not-saved'}><CloudCheck size={17} />{saved ? 'تم الحفظ تلقائياً' : 'تعذّر الحفظ'}</small>{current === 59 ? <button className="primary" onClick={submit}>تسليم الاختبار</button> : <button className="primary" onClick={() => move(current + 1)}>التالي<ArrowLeft size={18} /></button>}</div>
        </section>
        <p className="exam-bottom-note">السؤال {q + 1} من 20 · يمكنك التنقّل والعودة إلى إجاباتك قبل التسليم.</p>
      </> : page === 'teacher' && unlocked ? <Teacher attempts={attempts} draft={attempt} onUpdate={updateAttempt} /> : page === 'result' && attempt?.submitted ? <><Results key={attempt.id} attempt={attempt} sendStatus={sendStatus} onResend={resendResult} /><div className="result-home"><button onClick={() => go('home')}><ArrowRight size={17} />العودة إلى البداية</button></div></> : <section className="box empty-state"><LockKeyhole size={36} /><h2>العودة إلى الاختبار</h2><button className="primary" onClick={() => go('home')}>صفحة البداية<ArrowLeft size={17} /></button></section>}
    </main>}
    <Contact />
  </MotionConfig>;
}
