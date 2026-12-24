import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calculator,
  Check,
  ClipboardList,
  Download,
  GraduationCap,
  House,
  Info,
  Layers,
  LockKeyhole,
  Phone,
  Printer,
  Save,
  Send,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PART_COUNT, SECTIONS, questionMarks, questions, sectionTotals, type Answers, type Result } from "../lib/exam";
import { gradeAll, totals } from "../lib/grade";
import { hitsFor, publicKeys, publicSources, type PublicKey } from "../lib/publicKeys";
import { TEACHER_PASSWORD } from "../config";
import { sound } from "../lib/sound";
import {
  clearState,
  isMuted,
  loadAttempts,
  loadState,
  saveState,
  setMuted,
  upsertAttempt,
  type Attempt,
} from "../lib/storage";
import {
  buildPayload,
  newAttemptId,
  pendingPayloads,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "../lib/submit";
import { Figure } from "./figures";
import { PartInput, Text } from "./math";
import { ReviewQuestion, download, isAnswered, letters, markWord, qLabel, reportText } from "./review";

type View = "home" | "exam" | "review" | "result" | "teacher";
type Tab = "list" | "paper" | "key" | "review";

const blank = (): Answers => ({});
const publicRecord = (): Record<string, PublicKey> =>
  Object.fromEntries(publicKeys().map((k) => [k.id, k]));

function Footer() {
  return (
    <footer>
      <strong>المهندس سومر شاهين</strong>
      <i />
      <a href="tel:0930215022">
        <Phone size={17} />
        0930215022
      </a>
      <a aria-label="واتساب" href="https://wa.me/963930215022" target="_blank" rel="noreferrer">
        <svg width="25" height="25" viewBox="0 0 24 24" fill="#19af64" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M12 1a11 11 0 0 0-9.5 16.54L1 23l5.64-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.95 16.52l-3.27.86.87-3.2A9 9 0 0 1 12 3Zm-3.5 4c-.45 0-1.8 1.1-1.8 2.8 0 2 2.9 6.1 6.65 7.2 2.45.86 3.96-.55 4.1-1.52.15-.85.08-1.06-.28-1.23l-2.28-1.09c-.39-.18-.57-.13-.8.2l-.98 1.14c-.28.31-.63.17-.98 0a8 8 0 0 1-3.09-2.83c-.2-.36-.07-.5.1-.68l.78-1c.14-.26.07-.49-.01-.7L9.09 7.3C8.96 7 8.75 7 8.5 7Z"
          />
        </svg>
      </a>
    </footer>
  );
}

function CoverArt() {
  return (
    <div className="art" aria-hidden="true">
      <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid meet">
        <g fill="none" stroke="#152e46" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" opacity=".85">
          <path d="M70 300H250L160 130Z" />
          <path d="M115 215H205" stroke="#bf7421" />
          <path d="M240 330 330 200 340 330Z" opacity=".5" />
          <circle cx="300" cy="105" r="46" opacity=".45" />
          <circle cx="300" cy="105" r="22" opacity=".45" />
          <path d="M70 300v-18h18" strokeWidth="1.8" />
        </g>
        <g fill="#152e46" fontFamily="KaTeX_Math, serif" fontStyle="italic" fontSize="26" opacity=".8">
          <text x="150" y="118">A</text>
          <text x="46" y="325">B</text>
          <text x="256" y="325">C</text>
          <text x="40" y="70" fontSize="40">√x</text>
          <text x="262" y="394" fontSize="34">x²</text>
          <text x="60" y="390" fontSize="34">a⁄b</text>
        </g>
      </svg>
    </div>
  );
}

export default function Page() {
  const [view, setView] = useState<View>("home");
  const [name, setName] = useState("");
  const [muted, setMutedState] = useState(false);
  const [answers, setAnswers] = useState<Answers>(blank);
  const [idx, setIdx] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [openPad, setOpenPad] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [keys, setKeys] = useState<Record<string, PublicKey>>({});
  const [ready, setReady] = useState(false);
  const [startAt, setStartAt] = useState("");
  const [lastAttemptId, setLastAttemptId] = useState("");
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [pending, setPending] = useState<SubmissionPayload[]>(() =>
    pendingPayloads().map((p) => p.payload),
  );
  const [resending, setResending] = useState(false);
  // منطقة المعلم (كما في src/app/teacher/page.tsx من المصدر، محلية بدل الخادم)
  const [pass, setPass] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>("list");
  const [rows, setRows] = useState<Attempt[]>([]);
  const [curId, setCurId] = useState("");
  const [teacherScores, setTeacherScores] = useState<Record<string, number>>({});
  const [savedReview, setSavedReview] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setMutedState(isMuted());
    const st = loadState();
    const attempts = loadAttempts();
    setPending(pendingPayloads().map((p) => p.payload));
    void retryPending().then(() => setPending(pendingPayloads().map((p) => p.payload)));
    if (st.lastAttemptId) {
      const a = attempts.find((x) => x.id === st.lastAttemptId);
      if (a && !Object.values(st.answers).some((v) => v.trim())) {
        setLastAttemptId(a.id);
        setResult({ name: a.name, answers: a.answers, scores: a.scores, total: a.total, geo: a.geo, alg: a.alg });
        setKeys(publicRecord());
        setReady(true);
        setView("result");
        return;
      }
    }
    if (st.name) {
      setAnswers(st.answers);
      setName(st.name);
      setIdx(Math.min(Math.max(Number(st.idx) || 0, 0), questions.length - 1));
      setStartAt(st.startAt);
      setLastAttemptId(st.lastAttemptId ?? "");
      setView("exam");
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (ready && (view === "exam" || view === "review")) {
      saveState({ name, answers, idx, startAt, lastAttemptId: lastAttemptId || undefined });
    }
  }, [answers, name, idx, view, ready, startAt, lastAttemptId]);

  function home() {
    clearState();
    setView("home");
    setName("");
    setAnswers(blank());
    setIdx(0);
    setResult(null);
    setError("");
    setOpenPad(null);
    setStartAt("");
    setLastAttemptId("");
    setSendStatus("idle");
    setPending(pendingPayloads().map((p) => p.payload));
    window.scrollTo(0, 0);
  }

  async function doSubmit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const g = gradeAll(answers);
      const submitDate = new Date();
      const attemptId = newAttemptId();
      const attempt: Attempt = {
        id: attemptId,
        name: name.trim(),
        answers,
        scores: g.scores,
        total: g.total,
        geo: g.geo,
        alg: g.alg,
        startAt: startAt || submitDate.toISOString(),
        submitAt: submitDate.toISOString(),
      };
      const list = upsertAttempt(attempt);
      setRows(list);
      const res: Result = {
        name: attempt.name,
        answers,
        scores: g.scores,
        total: g.total,
        geo: g.geo,
        alg: g.alg,
      };
      const keyRec = publicRecord();
      setKeys(keyRec);
      setResult(res);
      setLastAttemptId(attemptId);
      saveState({ name: "", answers: {}, idx: 0, startAt: "", lastAttemptId: attemptId });
      setStartAt("");
      setView("result");
      sound(muted, true);
      window.scrollTo(0, 0);

      const payload = buildPayload({
        attemptId,
        studentName: attempt.name,
        startAt: new Date(attempt.startAt),
        submitAt: submitDate,
        answers,
        scores: g.scores,
        reportText: reportText(res, keyRec, sectionTotals),
      });
      setSendStatus("sending");
      const ok = await sendWithRetry(payload);
      setSendStatus(ok ? "success" : "failed");
      setPending(pendingPayloads().map((p) => p.payload));
    } catch {
      setError("تعذّر حفظ النتيجة، حاول مجدداً");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setResending(true);
    let ok = true;
    for (const { payload } of pendingPayloads()) {
      ok = (await resendPending(payload)) && ok;
    }
    setPending(pendingPayloads().map((p) => p.payload));
    setResending(false);
    setSendStatus(ok ? "success" : "failed");
  }

  function teacherLogin() {
    if (pass !== TEACHER_PASSWORD) {
      setError("كلمة المرور غير صحيحة");
      return;
    }
    setError("");
    setRows(loadAttempts());
    setAuthed(true);
    setTab("list");
    setCurId("");
    window.scrollTo(0, 0);
  }

  const emptyScores = Object.fromEntries(questions.flatMap((q) => q.parts.map((p) => [p.id, 0])));
  const cur = rows.find((r) => r.id === curId) ?? null;
  const tSums = totals(teacherScores);

  function saveTeacherReview() {
    if (!cur) return;
    const t = totals(teacherScores);
    const updated: Attempt = { ...cur, scores: teacherScores, total: t.total, geo: t.geo, alg: t.alg };
    setRows(upsertAttempt(updated));
    setSavedReview(true);
  }

  const go = (i: number) => {
    setIdx(i);
    setOpenPad(null);
    setView("exam");
    window.scrollTo(0, 0);
  };
  const q = questions[idx];
  const qDone = questions.map((x) => x.parts.every((p) => isAnswered(p, answers[p.id])));
  const answered = questions.reduce((s, x) => s + x.parts.filter((p) => isAnswered(p, answers[p.id])).length, 0);

  const exam = view === "exam";
  const home_ = view === "home";
  const review = view === "review";
  const teacher = view === "teacher";

  let summary: React.ReactNode = null;
  if (result && view === "result") {
    const parts = questions.flatMap((x) => x.parts);
    const correct = parts.filter((p) => (result.scores[p.id] ?? 0) === p.marks).length;
    const empty = parts.filter((p) => !isAnswered(p, result.answers[p.id])).length;
    summary = (
      <div className="paper">
        <h1>نتيجة الاختبار</h1>
        <h2>{result.name}</h2>
        <h2 dir="ltr">
          {result.total} / 100 · {result.total}%
        </h2>
        <div className="result-grid">
          <div>
            <small>{SECTIONS[0]}</small>
            <b dir="ltr">
              {result.geo} / {sectionTotals[0]}
            </b>
          </div>
          <div>
            <small>{SECTIONS[1]}</small>
            <b dir="ltr">
              {result.alg} / {sectionTotals[1]}
            </b>
          </div>
          <div>
            <small>الفروع الصحيحة</small>
            <b>{correct}</b>
          </div>
          <div>
            <small>الفروع الخاطئة أو الجزئية</small>
            <b>{PART_COUNT - empty - correct}</b>
          </div>
          <div>
            <small>الفروع غير المجابة</small>
            <b>{empty}</b>
          </div>
        </div>
        <small>التصحيح آلي. يمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.</small>
        {sendStatus === "sending" && <p>جارٍ إرسال النتيجة…</p>}
        {sendStatus === "success" && <p>تم إرسال النتيجة بنجاح</p>}
        {sendStatus === "failed" && <p>تعذّر إرسال النتيجة وستُحفظ محلياً لإعادة الإرسال لاحقاً</p>}
        <div className="tools" style={{ marginTop: 14 }}>
          <button onClick={() => download(result.name, reportText(result, keys, sectionTotals))}>
            <Download />
            تنزيل التقرير TXT
          </button>
          <button onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
          {(sendStatus === "failed" || pending.length > 0) && (
            <button disabled={resending || busy} onClick={() => void resend()}>
              <Send />
              {resending ? "جارٍ إعادة الإرسال…" : "إعادة إرسال المحاولة"}
            </button>
          )}
        </div>
      </div>
    );
  }

  const teacherLoginForm = (
    <main className="landing">
      <div className="cover" style={{ gridTemplateColumns: "1fr", maxWidth: 520 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            teacherLogin();
          }}
        >
          <div className="badge">
            <LockKeyhole size={21} />
            منطقة المعلم
          </div>
          <h1>دخول المعلم</h1>
          <label htmlFor="pw">كلمة المرور</label>
          <div className="input">
            <LockKeyhole />
            <input id="pw" required type="password" maxLength={90} placeholder="أدخل كلمة المرور" value={pass} onChange={(e) => setPass(e.target.value)} />
          </div>
          <button className="primary" disabled={busy}>
            تسجيل الدخول
            <ArrowLeft />
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
    </main>
  );

  const teacherArea = !authed ? (
    teacherLoginForm
  ) : (
    <main className="workspace">
      <div className="paper">
        <h2>منطقة المعلم</h2>
        <div className="tools">
          {(
            [
              ["list", "المحاولات"],
              ["paper", "الاختبار والإجابات النموذجية"],
              ["key", "معايير التصحيح والمصادر"],
            ] as [Tab, string][]
          ).map(([k, s]) => (
            <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>
              {s}
            </button>
          ))}
          <button onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
        </div>
      </div>

      {tab === "list" && (
        <div className="paper">
          <h3>نتائج الطلاب</h3>
          {!rows.length
            ? "لا توجد محاولات بعد"
            : rows.map((row) => (
                <button
                  key={row.id}
                  className="record"
                  onClick={() => {
                    setCurId(row.id);
                    setTeacherScores({ ...emptyScores, ...row.scores });
                    setSavedReview(false);
                    setTab("review");
                  }}
                >
                  {row.name}
                  <span dir="ltr">
                    {SECTIONS[0]} {row.geo} · {SECTIONS[1]} {row.alg}
                  </span>
                  <b dir="ltr">{row.total} / 100</b>
                </button>
              ))}
        </div>
      )}

      {tab === "review" && cur && (
        <>
          <div className="paper">
            <h2>{cur.name}</h2>
            <h2>
              <bdi dir="ltr">{tSums.total} / 100</bdi> · {SECTIONS[0]} <bdi dir="ltr">{tSums.geo}/{sectionTotals[0]}</bdi> · {SECTIONS[1]} <bdi dir="ltr">{tSums.alg}/{sectionTotals[1]}</bdi>
            </h2>
            <small>يمكن تعديل علامة أي فرع كتابي (البراهين) ثم حفظ المراجعة. التصحيح الآلي للبراهين يعتمد على معايير الكلمات المفتاحية، فراجعها يدوياً.</small>
            <div className="teacher-actions">
              <button onClick={() => setTab("list")}>
                <ArrowLeft />
                رجوع
              </button>
              <button className="primary" disabled={busy} onClick={saveTeacherReview}>
                <Save />
                حفظ المراجعة
              </button>
              {savedReview && <span className="state-tag ok">تم الحفظ</span>}
            </div>
            {error && <p role="alert">{error}</p>}
          </div>
          {questions.map((qq) => (
            <ReviewQuestion
              key={qq.id}
              q={qq}
              answers={cur.answers}
              scores={teacherScores}
              keys={publicRecord()}
              hits={hitsFor(cur.answers)}
              source={publicSources()[qq.id]}
              edit={(id, v) => {
                setSavedReview(false);
                setTeacherScores((s) => ({ ...s, [id]: v }));
              }}
            />
          ))}
        </>
      )}

      {(tab === "paper" || tab === "key") && (
        <>
          <div className="paper">
            <h2>اختبار الرياضيات — الصف الثامن</h2>
            جميع الأسئلة إلزامية · المجموع: {sectionTotals[0]} + {sectionTotals[1]} = 100 درجة
            {tab === "key" && (
              <p>
                يُصحَّح كل فرع آلياً: الأعداد والعبارات بالمكافئ الرياضي (القيمة والصيغة المطلوبة)، والاختيار بمطابقة الخيار، والبراهين بمعايير محددة لكل خطوة وتعليل مع قبول صياغات بديلة. تُمنح العلامة الجزئية لكل معيار متحقق. راجع البراهين يدوياً قبل اعتماد النتيجة.
              </p>
            )}
          </div>
          {questions.map((qq) => (
            <ReviewQuestion key={qq.id} q={qq} answers={{} as Answers} scores={{}} keys={publicRecord()} source={publicSources()[qq.id]} bare />
          ))}
        </>
      )}
    </main>
  );

  return (
    <>
      <header>
        <div>
          <div className="brand">
            <span>{teacher ? <LockKeyhole size={24} /> : <Calculator size={26} />}</span>
            {teacher ? "منطقة المعلم" : "الرياضيات"}
          </div>
          <div className="tools">
            {teacher ? (
              <button onClick={home}>
                <House size={18} />
                واجهة الطالب
              </button>
            ) : home_ ? (
              <button
                onClick={() => {
                  setError("");
                  setView("teacher");
                  window.scrollTo(0, 0);
                }}
              >
                <LockKeyhole size={18} />
                منطقة المعلم
              </button>
            ) : (
              !exam && (
                <button onClick={home}>
                  <House size={18} />
                  الرئيسية
                </button>
              )
            )}
            <button
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                setMuted(!muted, undefined);
                setMutedState(!muted);
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
          </div>
        </div>
      </header>

      {teacher ? (
        teacherArea
      ) : home_ ? (
        <main className="landing">
          <div className="cover">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim()) {
                  setError("أدخل اسم الطالب");
                  return;
                }
                setName(name.trim());
                setStartAt((prev) => prev || new Date().toISOString());
                sound(muted);
                setView("exam");
                setError("");
                window.scrollTo(0, 0);
              }}
            >
              <div className="badge">
                <GraduationCap size={21} />
                الصف الثامن
              </div>
              <h1>
                اختبار <em>الرياضيات</em>
              </h1>
              <div className="facts">
                <span>
                  <ClipboardList />
                  {questions.length} سؤالاً رئيسياً
                </span>
                <i />
                <span>
                  <Layers />
                  {PART_COUNT} فرعًا
                </span>
                <i />
                <span>
                  <Award />
                  100 درجة
                </span>
              </div>
              <label htmlFor="name">اسم الطالب</label>
              <div className="input">
                <UserRound />
                <input id="name" required maxLength={90} type="text" placeholder="أدخل اسمك الكامل" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <button className="primary">
                ابدأ الاختبار
                <ArrowLeft />
              </button>
              <p className="hint">
                <Info size={17} />
                جميع الأسئلة والفروع إلزامية
              </p>
              {pending.length > 0 && (
                <button type="button" disabled={resending} onClick={() => void resend()}>
                  <Send size={17} />
                  {resending ? "جارٍ إعادة الإرسال…" : "إعادة إرسال المحاولة المعلّقة"}
                </button>
              )}
              {error && <p role="alert">{error}</p>}
            </form>
            <CoverArt />
          </div>
        </main>
      ) : (
        <main className="workspace">
          {exam && (
            <div className="paper navigation">
              <div className="line">
                <strong>{name}</strong>
                <span>
                  <Save size={14} style={{ verticalAlign: "-2px" }} /> حفظ تلقائي · تمت الإجابة عن {answered} من {PART_COUNT} فرعًا
                </span>
              </div>
              <nav>
                {SECTIONS.map((s, j) => (
                  <button key={s} aria-pressed={q.section === j} onClick={() => go(questions.findIndex((x) => x.section === j))}>
                    {s} · {sectionTotals[j]} درجة
                  </button>
                ))}
              </nav>
              <div className="numbers">
                {questions.map(
                  (x, i) =>
                    x.section === q.section && (
                      <button key={x.id} className={qDone[i] ? "done" : ""} aria-pressed={idx === i} aria-label={`${qLabel(x)}${qDone[i] ? " — مكتمل" : ""}`} onClick={() => go(i)}>
                        {qDone[i] && <Check size={13} />}
                        {qLabel(x).split(" · ")[1]}
                      </button>
                    ),
                )}
              </div>
            </div>
          )}

          {summary}

          {exam && (
            <article className="paper" key={q.id}>
              <div className="line">
                <b>{qLabel(q)}</b>
                <span>
                  {questionMarks(q)} {markWord(questionMarks(q))} · {qDone[idx] ? "مجاب" : "غير مكتمل"}
                </span>
              </div>
              <div className="intro">
                <div>
                  <Text s={q.intro} />
                </div>
                {q.fig && <Figure id={q.fig} />}
              </div>
              {q.parts.map((p, i) => (
                <section key={p.id} className="part">
                  <div className="part-head">
                    <div>
                      <b className="lt">{letters[i]}</b>
                      <span>
                        <Text s={p.prompt} />
                      </span>
                    </div>
                    <small>
                      {p.marks} {markWord(p.marks)}
                    </small>
                  </div>
                  <PartInput
                    part={p}
                    value={answers[p.id] ?? ""}
                    onChange={(v) => setAnswers((a) => ({ ...a, [p.id]: v }))}
                    openPad={openPad}
                    setOpenPad={setOpenPad}
                  />
                </section>
              ))}
            </article>
          )}

          {review && (
            <>
              <div className="paper">
                <h2>مراجعة الإجابات قبل التسليم</h2>
                <p>
                  تمت الإجابة عن {answered} من {PART_COUNT} فرعًا.
                  {answered < PART_COUNT
                    ? ` باقي ${PART_COUNT - answered} فرعًا دون إجابة؛ يمكنك التسليم كما هو أو العودة لإكمالها.`
                    : " جميع الفروع مكتملة."}
                </p>
                <div className="tools">
                  {questions.map(
                    (x, i) =>
                      !qDone[i] && (
                        <button key={x.id} onClick={() => go(i)}>
                          {qLabel(x)} — غير مكتمل
                        </button>
                      ),
                  )}
                </div>
                <div className="actions">
                  <button
                    disabled={busy}
                    onClick={() => {
                      const firstOpen = qDone.findIndex((d) => !d);
                      go(firstOpen >= 0 ? firstOpen : idx);
                    }}
                  >
                    <ArrowRight />
                    العودة لإكمال الإجابات
                  </button>
                  <button className="dark" disabled={busy} onClick={() => void doSubmit()}>
                    تسليم الاختبار
                  </button>
                </div>
              </div>
              {questions.map((x) => (
                <ReviewQuestion key={x.id} q={x} answers={answers} scores={{}} keys={{}} bare />
              ))}
            </>
          )}

          {result &&
            view === "result" &&
            questions.map((x, i) => (
              <div key={x.id}>
                {(i === 0 || questions[i - 1].section !== x.section) && (
                  <div className="paper">
                    <h2>
                      {SECTIONS[x.section]} · {questions.filter((y) => y.section === x.section).reduce((s, y) => s + y.parts.reduce((t, p) => t + (result.scores[p.id] ?? 0), 0), 0)} من {sectionTotals[x.section]} درجة
                    </h2>
                  </div>
                )}
                <ReviewQuestion q={x} answers={result.answers} scores={result.scores} keys={keys} />
              </div>
            ))}

          {exam && (
            <div className="actions">
              <button disabled={!idx || busy} onClick={() => go(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
              {idx < questions.length - 1 && (
                <button className="primary" disabled={busy} onClick={() => go(idx + 1)}>
                  التالي
                  <ArrowLeft />
                </button>
              )}
              <button
                disabled={busy}
                className="dark"
                onClick={() => {
                  setView("review");
                  window.scrollTo(0, 0);
                }}
              >
                مراجعة الإجابات
              </button>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
        </main>
      )}
      <Footer />
    </>
  );
}
