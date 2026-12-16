import { useMemo, useState } from 'react';
import { EXAM_TITLE, KEYS, QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from '../data/exam';
import { marksWord } from '../lib/display';
import { fmt, gradeAll } from '../lib/grade';
import { downloadReport } from '../lib/report';
import {
  changeTeacherPassword,
  checkTeacherPassword,
  deleteAttempt,
  isTeacherUnlocked,
  loadAttempts,
  resetTeacherPassword,
  setTeacherUnlocked,
  updateAttempt,
  type Attempt,
} from '../lib/store';
import { LogoIcon } from './Common';
import { Counts, Ring, ScoreTable } from './Results';
import { FigureView } from './Fields';
import { PartReview, ResultDetails } from './Review';
import { Tx } from '../lib/math';

const TRACK: Record<string, string> = {
  concurrent: 'الوحدة الأولى — القوى المتلاقية وتحليل القوة',
  parallel: 'الوحدة الأولى — القوى المتوازية',
  static: 'الوحدة الثانية — الدرس الأول: الكهرباء الساكنة',
};

const NOTICE =
  'تنبيه: هذا مشروع ثابت يعمل في المتصفح بلا خادم. كلمة المرور حاجز واجهة فقط وليست حماية حقيقية ولا تشفيراً؛ فمفتاح الإجابة مضمّن في ملفات الصفحة ويمكن لمن يفحص الشيفرة الاطلاع عليه، والمحاولات تُحفظ في متصفح هذا الجهاز فقط.';

function Gate({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState(false);
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-in">
          <div className="brand">
            <LogoIcon size={28} />
            <span className="brand-t">منطقة المعلم</span>
          </div>
          <div className="spacer" />
          <a className="btn btn-ghost-light btn-sm" href="#/">
            واجهة الطالب
          </a>
        </div>
      </header>
      <main className="wrap narrow">
        <form
          className="start-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (checkTeacherPassword(pw)) {
              setTeacherUnlocked(true);
              onOk();
            } else setErr(true);
          }}
        >
          <h1 className="sec-title" style={{ marginTop: 0 }}>
            دخول المعلم
          </h1>
          <label htmlFor="pw" className="f-label big">
            كلمة المرور
          </label>
          <input id="pw" className={`text-field ${err ? 'invalid' : ''}`} type="password" dir="ltr" autoComplete="current-password" value={pw} onChange={(e) => (setPw(e.target.value), setErr(false))} />
          {err && (
            <p className="err" role="alert">
              كلمة المرور غير صحيحة.
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-lg">
            دخول
          </button>
          <p className="warn-note">{NOTICE}</p>
        </form>
      </main>
    </div>
  );
}

function KeyTab({ forceOpen }: { forceOpen: boolean }) {
  return (
    <div>
      <div className="tbl-wrap">
        <table className="tbl">
          <caption className="sr-only">فهرس الأسئلة</caption>
          <thead>
            <tr>
              <th>السؤال</th>
              <th>المحور</th>
              <th>العلامات</th>
              <th>علامات الفروع</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q) => (
              <tr key={q.id}>
                <th scope="row">{q.no}</th>
                <td>{TRACK[q.track]}</td>
                <td dir="ltr">{q.marks}</td>
                <td dir="ltr">{q.parts.map((p) => p.marks).join(' + ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {QUESTIONS.map((q) => (
        <section key={q.id} className="tq">
          <header className="tq-head">
            <span className="q-no big">{q.no}</span>
            <h2>السؤال {q.no}</h2>
            <span className="chip chip-brand">{marksWord(q.marks)}</span>
            <span className="chip chip-muted">{TRACK[q.track]}</span>
          </header>
          {q.stem && (
            <div className="stem">
              <Tx s={q.stem} />
            </div>
          )}
          {q.figure && <FigureView id={q.figure} />}
          {q.parts.map((p, i) => (
            <PartReview key={p.id} q={q} part={p} index={i} teacher />
          ))}
        </section>
      ))}
      <span className="sr-only">{String(forceOpen)}</span>
    </div>
  );
}

function AttemptsTab({ forceOpen, setForceOpen }: { forceOpen: boolean; setForceOpen: (v: boolean) => void }) {
  const [store, setStore] = useState(loadAttempts());
  const [sel, setSel] = useState<number | null>(null);
  const refresh = () => setStore(loadAttempts());
  const graded = useMemo(() => store.list.map((a) => ({ a, g: gradeAll(a.answers, a.overrides) })), [store]);
  const cur = graded.find((x) => x.a.id === sel);
  const avg = graded.length ? graded.reduce((s, x) => s + x.g.total, 0) / graded.length : 0;
  const setOverride = (a: Attempt, id: string, v: number | undefined) => {
    const next = { ...a.overrides };
    if (v === undefined || Number.isNaN(v)) delete next[id];
    else next[id] = v;
    updateAttempt(a.id, { overrides: next });
    refresh();
  };
  return (
    <div>
      <div className="stat-row no-print">
        <div className="stat">
          <b dir="ltr">{graded.length}</b>
          <span>محاولة محفوظة على هذا الجهاز</span>
        </div>
        <div className="stat">
          <b dir="ltr">{graded.length ? fmt(avg) : '—'}</b>
          <span>متوسط العلامات من {TOTAL_MARKS}</span>
        </div>
      </div>
      {graded.length === 0 ? (
        <p className="empty">لا توجد محاولات مسلَّمة بعد.</p>
      ) : (
        <div className="tbl-wrap">
          <table className="tbl att-tbl">
            <thead>
              <tr>
                <th>#</th>
                <th>اسم الطالب</th>
                <th>العلامة</th>
                <th>النسبة</th>
                <th className="no-print">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {graded.map(({ a, g }) => (
                <tr key={a.id} className={sel === a.id ? 'row-sel' : ''}>
                  <th scope="row" dir="ltr">
                    {a.id}
                  </th>
                  <td>{a.name}</td>
                  <td dir="ltr">
                    {fmt(g.total)} / {g.max}
                  </td>
                  <td dir="ltr">{fmt(g.percent)}%</td>
                  <td className="no-print">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setSel(sel === a.id ? null : a.id)}>
                      {sel === a.id ? 'إخفاء' : 'عرض التفاصيل'}
                    </button>{' '}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        deleteAttempt(a.id);
                        if (sel === a.id) setSel(null);
                        refresh();
                      }}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {cur && (
        <section className="attempt-detail">
          <div className="score-hero">
            <div className="sh-text">
              <p className="muted">محاولة رقم {cur.a.id}</p>
              <h2 className="sh-name">{cur.a.name}</h2>
              <p className="sh-mark">
                العلامة: <b dir="ltr">{fmt(cur.g.total)} / {cur.g.max}</b>
              </p>
              <p className="sh-mark">
                النسبة: <b dir="ltr">{fmt(cur.g.percent)}%</b>
              </p>
            </div>
            <Ring percent={cur.g.percent} size={120} />
          </div>
          <Counts g={cur.g} />
          <div className="actions no-print">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => downloadReport(cur.a.name, cur.a.answers, cur.g)}>
              تنزيل تقرير TXT
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setForceOpen(true);
                setTimeout(() => window.print(), 250);
              }}
            >
              طباعة المحاولة
            </button>
          </div>
          <ScoreTable g={cur.g} />
          <p className="muted small no-print">يُقدَّر فرع التفسير الكتابي آلياً بمعايير كلمات مفتاحية؛ يمكنك تعديل علامته يدوياً أسفله إن رأيت ذلك.</p>
          <ResultDetails
            answers={cur.a.answers}
            graded={cur.g}
            teacher
            forceOpen={forceOpen}
            overrides={cur.a.overrides}
            onOverride={(id, v) => setOverride(cur.a, id, v)}
          />
        </section>
      )}
    </div>
  );
}

function SettingsTab() {
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const trackCount = (t: string) => QUESTIONS.filter((q) => q.track === t).length;
  const rows: [string, string, boolean][] = [
    ['عدد الأسئلة الرئيسية', `${QUESTIONS.length}`, QUESTIONS.length === 10],
    ['عدد الفروع لكل سؤال', QUESTIONS.map((q) => q.parts.length).join(' · '), QUESTIONS.every((q) => q.parts.length === 3)],
    ['إجمالي الفروع', `${TOTAL_PARTS}`, TOTAL_PARTS === 30],
    ['مجموع العلامات', `${TOTAL_MARKS}`, Math.abs(TOTAL_MARKS - 100) < 1e-9],
    ['التوزيع (متلاقية + متوازية + كهرباء ساكنة)', `${trackCount('concurrent')} + ${trackCount('parallel')} + ${trackCount('static')}`, trackCount('concurrent') === 4 && trackCount('parallel') === 3 && trackCount('static') === 3],
    ['علامات الأسئلة بالترتيب', QUESTIONS.map((q) => q.marks).join(' · '), true],
    ['عدد فروع مفتاح الإجابة', `${Object.keys(KEYS).length}`, Object.keys(KEYS).length === 30],
  ];
  return (
    <div>
      <h3 className="sec-title">فحص بنية الاختبار (محسوب مباشرة من البيانات)</h3>
      <div className="tbl-wrap">
        <table className="tbl">
          <tbody>
            {rows.map(([k, v, ok]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td dir="ltr">{v}</td>
                <td className={ok ? 's-correct' : 's-wrong'}>{ok ? 'مطابق' : 'غير مطابق'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="sec-title">كلمة مرور المعلم</h3>
      <p className="warn-note">{NOTICE}</p>
      <form
        className="pw-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (pw.trim().length < 4) {
            setMsg('يجب ألا تقل كلمة المرور عن 4 أحرف.');
            return;
          }
          changeTeacherPassword(pw.trim());
          setPw('');
          setMsg('تم تغيير كلمة المرور على هذا المتصفح.');
        }}
      >
        <input className="text-field" type="password" dir="ltr" placeholder="كلمة مرور جديدة" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className="btn btn-primary btn-sm" type="submit">
          حفظ
        </button>
        <button
          className="btn btn-outline btn-sm"
          type="button"
          onClick={() => {
            resetTeacherPassword();
            setMsg('أُعيدت كلمة المرور الافتراضية.');
          }}
        >
          استعادة الافتراضية
        </button>
      </form>
      {msg && <p className="ok-note">{msg}</p>}
    </div>
  );
}

export function Teacher() {
  const [ok, setOk] = useState(isTeacherUnlocked());
  const [tab, setTab] = useState<'key' | 'attempts' | 'settings'>('key');
  const [forceOpen, setForceOpen] = useState(false);
  if (!ok) return <Gate onOk={() => setOk(true)} />;
  const print = () => {
    setForceOpen(true);
    setTimeout(() => window.print(), 250);
  };
  return (
    <div className="app teacher">
      <header className="topbar no-print">
        <div className="topbar-in">
          <div className="brand">
            <LogoIcon size={28} />
            <span className="brand-t">منطقة المعلم</span>
          </div>
          <div className="spacer" />
          <button type="button" className="btn btn-ghost-light btn-sm" onClick={print}>
            طباعة
          </button>
          <a className="btn btn-ghost-light btn-sm" href="#/">
            واجهة الطالب
          </a>
          <button
            type="button"
            className="btn btn-ghost-light btn-sm"
            onClick={() => {
              setTeacherUnlocked(false);
              setOk(false);
            }}
          >
            خروج
          </button>
        </div>
        <nav className="tabs" role="tablist">
          {(
            [
              ['key', 'الأسئلة ومفتاح الإجابة'],
              ['attempts', 'محاولات الطلاب ونتائجهم'],
              ['settings', 'الفحص والإعدادات'],
            ] as const
          ).map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'cur' : ''}`} onClick={() => (setForceOpen(false), setTab(k))}>
              {t}
            </button>
          ))}
        </nav>
      </header>
      <main className="wrap wide">
        <p className="print-only print-title">{EXAM_TITLE} — منطقة المعلم</p>
        <p className="warn-note no-print">{NOTICE}</p>
        {tab === 'key' && <KeyTab forceOpen={forceOpen} />}
        {tab === 'attempts' && <AttemptsTab forceOpen={forceOpen} setForceOpen={setForceOpen} />}
        {tab === 'settings' && <SettingsTab />}
      </main>
    </div>
  );
}
