import { useEffect, useState } from "react";
import {
  Calculator,
  Volume2,
  VolumeX,
  LockKeyhole,
  UserRound,
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  Phone,
  ClipboardList,
  Award,
  Info,
  Printer,
  Download,
  Check,
  CloudCheck,
} from "lucide-react";
import {
  groups,
  grade,
  questions as qs,
  titles,
  score,
  intro,
  done,
  sum,
  id,
  lessons,
  criterion,
  partialRule,
  isChoice,
  type Work,
} from "./exam";
import { M, T, B, Panel, Figure } from "./Tools";
import { STORAGE_KEYS } from "./config";
import { buildReportText, type Attempt } from "./lib/report";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendSubmission,
  type SendStatus,
} from "./lib/submit";

const fresh: Attempt = { name: "", w: {}, i: 0 };
const read = (k: string) => JSON.parse(localStorage.getItem(k) || "null");
const save = (k: string, x: unknown) =>
  localStorage.setItem(k, JSON.stringify(x));
const total = (g: number) => sum(groups[g].map((n) => qs[n].max));
const possible = sum(groups.map((_, g) => total(g)));
const earned = (i: number, w: Work) => sum(grade(i, w));
const branch = (i: number) => groups[qs[i].g].indexOf(i) + 1;
const LET = "أبجدهوزحط";
function status(i: number, w: Work) {
  return earned(i, w) === qs[i].max
    ? "صحيح"
    : qs[i].fields.some((_, j) => w[id(i, j)]?.trim()) || w[id(i, 9)]?.trim()
      ? "غير صحيح"
      : "دون إجابة";
}
function Answer({ s }: { s: string }) {
  return (
    <>
      {s.split("\n").map((l, n) => (
        <div key={n}>{l === "—" ? l : <M s={l} />}</div>
      ))}
    </>
  );
}
function Review({
  attempt,
  blank = false,
  teacher = false,
  adjust,
  sendStatus,
  onResend,
}: {
  attempt?: Attempt;
  blank?: boolean;
  teacher?: boolean;
  adjust?: (key: string, v: string) => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const w = attempt?.w || {},
    mark = score(w);
  const counts = ["صحيح", "غير صحيح", "دون إجابة"].map(
    (t) => qs.filter((_, i) => status(i, w) === t).length,
  );
  function download() {
    const txt = buildReportText(attempt!);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([txt], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const latin = Array.from(attempt!.name)
      .map(
        (c) =>
          "a b t th j h kh d dh r z s sh s d t z a gh f q k l m n h w y a a e h a".split(
            " ",
          )["ابتثجحخدذرزسشصضطظعغفقكلمنهويأآإةى".indexOf(c)] || c,
      )
      .join("")
      .replace(/[^a-z0-9]+/gi, "-");
    a.download = `result-${latin}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  }
  const showKey = !blank;
  return (
    <>
      <section className="box summary">
        <h1>
          {attempt
            ? "نتيجة الاختبار"
            : blank
              ? "اختبار الرياضيات — الصف الخامس"
              : "سلم التصحيح"}{" "}
          {attempt && "— " + attempt.name}
        </h1>
        {attempt ? (
          <>
            <h2 dir="ltr">
              {mark} / 100 · {mark}%
            </h2>
            <div className="row wrap">
              {["صحيح", "غير صحيح", "دون إجابة"].map((t, n) => (
                <strong key={t}>
                  {t}: {counts[n]}
                </strong>
              ))}
            </div>
            <p>
              العدّ حسب الفروع (29 فرعاً). التصحيح الآلي للتعليلات وطرق الحل
              البديلة قابل لمراجعة المعلّم. الفرع غير المكتمل الدرجة قد يحصل على
              درجات جزئية.
            </p>
          </>
        ) : (
          <p>
            جميع الأسئلة إلزامية · 9 أسئلة رئيسية · 29 فرعاً · المجموع{" "}
            {possible} درجة
          </p>
        )}
        {!attempt && !blank && (
          <p>
            <B s={partialRule} /> للقيم العشرية والكسور تُقبل الصيغ المكافئة مع مراعاة
            الصيغة المطلوبة في نص الفرع. راجع التعليل الحر وطرق الحل الأخرى
            يدوياً، فالتصحيح الآلي محدود بالصيغ المدعومة.
          </p>
        )}
        <div className="row wrap screen">
          {attempt && (
            <button className="active" onClick={download}>
              <Download /> تنزيل تقرير TXT
            </button>
          )}
          <button onClick={() => print()}>
            <Printer /> طباعة
          </button>
        </div>
        {attempt && sendStatus && sendStatus !== "idle" && (
          <p className="send-status" role="status">
            {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
            {sendStatus === "success" && "تم إرسال النتيجة إلى المعلّم بنجاح."}
            {sendStatus === "failed" &&
              "تعذّر إرسال النتيجة إلى المعلّم. ستتم إعادة المحاولة تلقائياً عند فتح الاختبار."}
            {sendStatus === "failed" && onResend && (
              <button onClick={onResend}>إعادة إرسال النتيجة</button>
            )}
          </p>
        )}
      </section>
      {groups.map((group, g) => (
        <section key={g} className="box review">
          <h2>
            السؤال {titles[g]} ·{" "}
            {attempt && `${sum(group.map((n) => earned(n, w)))} من `}
            {total(g)} درجة
          </h2>
          <p>
            <T s={intro[g]} />
          </p>
          {group.map((i, pos) => {
            const q = qs[i];
            const showFig = q.fig && q.fig !== qs[group[pos - 1]]?.fig;
            return (
              <article key={i}>
                <h3>
                  {branch(i)}. <T s={q.text} /> —{" "}
                  {attempt && `${earned(i, w)} من `}
                  {q.max} د
                </h3>
                {showFig && <Figure i={i} w={w} />}
                {q.fields.length === 1 && isChoice(q.fields[0].kind) && (
                  <div className="row wrap">
                    {q.fields[0].options.map((o) => (
                      <span key={o} className="opt">
                        <M s={o} />
                      </span>
                    ))}
                  </div>
                )}
                {w[id(i, 9)] && (
                  <div>
                    مساحة الحساب: <Answer s={w[id(i, 9)]} />
                  </div>
                )}
                {q.fields.map((f, j) => (
                  <div key={j} className="criterion">
                    <strong>
                      ({LET[j]}) <T s={f.label} />
                    </strong>{" "}
                    ({attempt && `${grade(i, w)[j]} من `}
                    {f.marks} د)
                    {blank && f.kind !== "choice" && f.kind !== "tf" && (
                      <div className="blankline" />
                    )}
                    {blank && isChoice(f.kind) && f.options.length > 2 && (
                      <div className="row wrap">
                        {f.options.map((o) => (
                          <span key={o} className="opt">
                            <M s={o} />
                          </span>
                        ))}
                      </div>
                    )}
                    {attempt && (
                      <>
                        {" "}
                        · إجابتك: <Answer s={w[id(i, j)] || "—"} />
                      </>
                    )}
                    {adjust &&
                      ["reason", "step"].includes(f.kind) &&
                      w[id(i, j)]?.trim() && (
                        <label className="screen">
                          مراجعة الدرجة{" "}
                          <select
                            value={w["review:" + id(i, j)] ?? ""}
                            onChange={(e) =>
                              adjust("review:" + id(i, j), e.target.value)
                            }
                          >
                            <option value="">تلقائي</option>
                            {Array.from({ length: f.marks + 1 }, (_, m) => (
                              <option key={m}>{m}</option>
                            ))}
                          </select>
                        </label>
                      )}
                    {showKey && (
                      <div className="model">
                        {f.kind === "step" ? "خطوات مقبولة" : "الإجابة النموذجية"}
                        :{" "}
                        {f.key
                          .split("|")
                          .slice(0, attempt ? 1 : f.kind === "step" ? 6 : undefined)
                          .map((a, n) => (
                            <span key={n}>
                              {n ? " أو " : ""}
                              <M s={a} />
                            </span>
                          ))}
                      </div>
                    )}
                    {teacher && (
                      <div className="rule">
                        <b>معيار التصحيح:</b> <B s={criterion(f)} />
                      </div>
                    )}
                  </div>
                ))}
                {showKey && (
                  <p>
                    <b>الحل والشرح: </b>
                    <T s={q.solution} />
                  </p>
                )}
                {teacher && (
                  <div className="source">
                    <div>
                      <b>المصدر المنهجي:</b> <B s={q.src} />
                    </div>
                    <div>
                      <b>نوع السؤال:</b> {q.origin}
                    </div>
                    <div>
                      <b>سجل التدقيق (عدم التكرار):</b> <B s={q.audit} />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}
function Sources() {
  return (
    <>
      <section className="box review">
        <h2>تغطية دروس الوحدة الثانية</h2>
        <div className="scroll">
          <table className="audit">
            <tbody>
              <tr>
                <th>الدرس</th>
                <th>الصفحات</th>
                <th>الأسئلة (الرقم التسلسلي)</th>
                <th>الدرجات</th>
              </tr>
              {lessons.map((l) => {
                const idx = qs
                  .map((q, i) => (q.lesson === l.n ? i : -1))
                  .filter((i) => i >= 0);
                return (
                  <tr key={l.n}>
                    <td>
                      {l.n}. {l.title}
                    </td>
                    <td>
                      <bdi dir="ltr">{l.pages}</bdi>
                    </td>
                    <td>{idx.map((i) => i + 1).join("، ")}</td>
                    <td>
                      <M s={String(sum(idx.map((i) => qs[i].max)))} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p>
          جميع الأسئلة الـ 29 مؤلَّفة حديثاً لهذا الاختبار اعتماداً على مهارات
          دروس الوحدة الثانية في المنهج التفاعلي؛ لا يوجد سؤال منقول من نموذج
          المقارنة المرجعي ولا من تمارين الكتاب نصاً. المرجع (نموذج الأسئلة
          التسعة السابق) استُخدم للتصميم والبنية فقط.
        </p>
      </section>
      <section className="box review">
        <h2>سجل المصدر والتدقيق لكل سؤال</h2>
        <div className="scroll">
          <table className="audit">
            <tbody>
              <tr>
                <th>#</th>
                <th>السؤال/الفرع</th>
                <th>الدرجة</th>
                <th>المصدر المنهجي</th>
                <th>سجل التدقيق مقابل المرجع</th>
              </tr>
              {qs.map((q, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>
                    {titles[q.g]} / {branch(i)}
                  </td>
                  <td>
                    <M s={String(q.max)} />
                  </td>
                  <td>
                    <B s={q.src} />
                  </td>
                  <td>
                    <B s={q.audit} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
function Footer() {
  return (
    <footer>
      <div className="row">
        <strong>المهندس سومر شاهين</strong>
        <i />
        <a href="tel:0930215022" dir="ltr">
          0930215022 <Phone size={16} />
        </a>
        <a
          aria-label="واتساب"
          href="https://wa.me/963930215022"
          target="_blank"
          rel="noreferrer"
        >
          <svg width="25" height="25" viewBox="0 0 24 24" fill="#12b76a">
            <path d="M12.04 2a9.83 9.83 0 0 0-8.51 14.76L2 22.2l5.58-1.46A9.83 9.83 0 1 0 12.04 2Zm0 1.66a8.18 8.18 0 1 1-4.18 15.2l-.3-.18-3.3.87.89-3.22-.2-.32a8.18 8.18 0 0 1 7.09-12.35Zm-3.45 3.6c-.19 0-.5.07-.76.36-.26.28-1 1-1 2.4s1.03 2.76 1.17 2.95c.15.19 2.02 3.08 4.9 4.31 2.41 1.04 2.9.83 3.43.78.52-.05 1.69-.7 1.93-1.37.24-.67.24-1.24.17-1.36-.07-.12-.26-.2-.55-.34l-1.98-.95c-.27-.1-.46-.15-.65.14-.2.29-.74.94-.91 1.13-.17.19-.34.22-.63.07-1.71-.85-2.83-1.53-3.97-3.46-.3-.51.3-.48.86-1.59.1-.19.05-.36-.02-.5l-.89-2.16c-.23-.56-.47-.4-.65-.41Z" />
          </svg>
        </a>
      </div>
    </footer>
  );
}
function audio(end: boolean) {
  try {
    const c = new AudioContext();
    (end ? [523, 659, 784] : [523, 784]).forEach((hz, n) => {
      const o = c.createOscillator(),
        a = c.createGain(),
        t = c.currentTime + n * 0.13;
      o.frequency.value = hz;
      o.connect(a);
      a.connect(c.destination);
      a.gain.setValueAtTime(0.1, t);
      a.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
    });
  } catch {
    /* الصوت غير متاح */
  }
}
const TABS: [string, string][] = [
  ["attempts", "المحاولات"],
  ["key", "سلم التصحيح"],
  ["blank", "ورقة الاختبار"],
  ["sources", "المصادر والتدقيق"],
];
export default function App() {
  const [draft, setDraft] = useState<Attempt>(
    () => read(STORAGE_KEYS.draft) || fresh,
  ),
    [page, pageSet] = useState(() =>
      read(STORAGE_KEYS.draft) ? "exam" : "home",
    ),
    [muted, mute] = useState(!!read(STORAGE_KEYS.mute)),
    [name, setName] = useState(""),
    [error, fail] = useState(""),
    [records, setRecords] = useState<Attempt[]>(
      () => read(STORAGE_KEYS.attempts) || [],
    ),
    [selected, pick] = useState(0),
    [tab, open] = useState("attempts"),
    [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  useEffect(() => {
    void retryPending();
  }, []);
  const { w, i } = draft,
    q = qs[i],
    g = q.g,
    login = page === "login",
    teacher = page === "teacher",
    review = page === "review";
  function go(p: string) {
    pageSet(p);
    fail("");
    setName("");
    window.scrollTo(0, 0);
  }
  function update(x: Attempt) {
    setDraft(x);
    save(STORAGE_KEYS.draft, x);
  }
  function jump(n: number) {
    update({ ...draft, i: n });
    window.scrollTo(0, 0);
  }
  function edit(k: string, v: string) {
    update({ ...draft, w: { ...w, [k]: v } });
  }
  function submit() {
    if (!muted) audio(true);
    const now = new Date();
    const startAt = draft.meta?.startAt ?? now.toISOString();
    const frozen: Attempt = {
      ...draft,
      meta: {
        attemptId: draft.meta?.attemptId ?? newAttemptId(),
        startAt,
        submitAt: now.toISOString(),
        elapsedMs: Math.max(
          0,
          now.getTime() - (new Date(startAt).getTime() || now.getTime()),
        ),
      },
    };
    const all = [frozen, ...records];
    save(STORAGE_KEYS.attempts, all);
    setRecords(all);
    localStorage.removeItem(STORAGE_KEYS.draft);
    setDraft(fresh);
    pick(0);
    setSendStatus("sending");
    void sendSubmission(
      buildPayload(frozen, buildReportText(frozen)),
    ).then(setSendStatus);
    go("result");
  }
  function resend() {
    const last = records[0];
    if (!last?.meta?.attemptId) return;
    setSendStatus("sending");
    void sendSubmission(
      buildPayload(last, buildReportText(last)),
    ).then(setSendStatus);
  }
  const answered = qs.filter((_, n) => done(n, w)).length;
  return (
    <>
      <header>
        <div className="bar row">
          <div className="brand row">
            <span>
              <Calculator size={28} />
            </span>
            الرياضيات
          </div>
          <div className="row">
            <button
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                mute(!muted);
                save(STORAGE_KEYS.mute, !muted);
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            {page === "home" ? (
              <button onClick={() => go("login")}>
                <LockKeyhole size={18} />
                منطقة المعلّم
              </button>
            ) : page !== "exam" && !review ? (
              <button
                onClick={() => {
                  open("attempts");
                  go("home");
                }}
              >
                <ArrowRight size={18} /> الرئيسية
              </button>
            ) : (
              <strong>{draft.name}</strong>
            )}
          </div>
        </div>
      </header>
      {page === "home" || login ? (
        <main className="welcome">
          <div className="landing">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (login) {
                  if (name === "somer173") go("teacher");
                  else fail("كلمة المرور غير صحيحة");
                } else if (/[\p{L}\p{N}]/u.test(name)) {
                  update({
                    ...fresh,
                    name: name.trim(),
                    meta: { startAt: new Date().toISOString() },
                  });
                  if (!muted) audio(false);
                  go("exam");
                } else fail("يرجى كتابة اسم الطالب");
              }}
            >
              <div className="grade">
                <GraduationCap size={21} /> الوحدة الثانية
              </div>
              <h1>
                {login ? (
                  "منطقة المعلّم"
                ) : (
                  <>
                    اختبار <em>الرياضيات</em> — الصف الخامس
                  </>
                )}
              </h1>
              {!login && (
                <div className="stats row">
                  <ClipboardList size={20} /> 9 أسئلة <i />
                  <Award size={21} /> 100 درجة
                </div>
              )}
              <label htmlFor="student">
                {login ? "كلمة المرور" : "اسم الطالب"}
              </label>
              <div className="input">
                {login ? <LockKeyhole /> : <UserRound />}
                <input
                  id="student"
                  type={login ? "password" : "text"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  autoComplete="off"
                  placeholder={login ? "أدخل كلمة المرور" : "اكتب اسمك هنا"}
                />
              </div>
              {error && <div role="alert">{error}</div>}
              <button className="start">
                {login ? "دخول" : "ابدأ الاختبار"}
                <ArrowLeft />
              </button>
              {!login && (
                <small className="row">
                  <Info size={17} /> جميع الأسئلة إلزامية
                </small>
              )}
            </form>
            <div className="art" />
          </div>
        </main>
      ) : (
        <main className="container">
          {page === "exam" ? (
            <>
              <div className="box nav">
                <div className="row wrap">
                  <b>الأسئلة</b>
                  {groups.map((a, n) => (
                    <button
                      key={n}
                      onClick={() => jump(a[0])}
                      aria-label={`السؤال ${titles[n]} — ${a.every((t) => done(t, w)) ? "مجاب" : "غير مكتمل"}`}
                      className={
                        g === n
                          ? "active"
                          : a.every((t) => done(t, w))
                            ? "filled"
                            : ""
                      }
                    >
                      {n + 1}
                    </button>
                  ))}
                  <small className="legend">
                    <u className="sw f" /> مجاب <u className="sw" /> غير مجاب
                  </small>
                  <span className="row">
                    <CloudCheck size={19} /> محفوظ تلقائيًا
                  </span>
                </div>
              </div>
              <div className="box sheet" key={i}>
                <div className="row wrap heading">
                  <h2>السؤال {titles[g]}</h2>
                  <span>{total(g)} درجة</span>
                  <div className="row wrap">
                    الفروع{" "}
                    {groups[g].map((n) => (
                      <button
                        key={n}
                        onClick={() => jump(n)}
                        aria-label={`الفرع ${branch(n)} — ${done(n, w) ? "مجاب" : "غير مجاب"}`}
                        className={
                          i === n ? "active" : done(n, w) ? "filled" : ""
                        }
                      >
                        {branch(n)}
                        {done(n, w) && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  className={
                    "examgrid" +
                    (q.fields.length === 1 && isChoice(q.fields[0].kind)
                      ? " single"
                      : "")
                  }
                >
                  <div className="prompt">
                    <p>
                      <T s={intro[g]} />
                    </p>
                    <h3>
                      <T s={q.text} /> <small>({q.max} د)</small>
                    </h3>
                    <Figure i={i} w={w} edit={edit} />
                    {q.fields.length === 1 && isChoice(q.fields[0].kind) && (
                      <div className="choices">
                        {q.fields[0].options.map((v, j) => (
                          <button
                            key={v}
                            onClick={() => edit(id(i, 0), v)}
                            aria-pressed={w[id(i, 0)] === v}
                            className={w[id(i, 0)] === v ? "filled" : ""}
                          >
                            <span>{"أبجد"[j]}</span>
                            <M s={v} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {!(q.fields.length === 1 && isChoice(q.fields[0].kind)) && (
                    <Panel i={i} w={w} edit={edit} />
                  )}
                </div>
                <div className="bottom row wrap">
                  <button disabled={!i} onClick={() => jump(i - 1)}>
                    <ArrowRight />
                    السابق
                  </button>
                  {i < qs.length - 1 && (
                    <button className="active" onClick={() => jump(i + 1)}>
                      التالي
                      <ArrowLeft />
                    </button>
                  )}
                  <small>
                    أُجيب عن {answered} من 29 فرعًا · جميع الفروع إلزامية
                  </small>
                  <button className="submit" onClick={() => go("review")}>
                    مراجعة الإجابات
                  </button>
                </div>
              </div>
            </>
          ) : review ? (
            <section className="box review">
              <h2>مراجعة الإجابات قبل التسليم</h2>
              <p>
                تحقق من اكتمال كل سؤال قبل التسليم النهائي. يمكنك فتح أي سؤال
                للمراجعة أو الإكمال ثم العودة إلى هذه الصفحة.
              </p>
              {groups.map((group, gi) => {
                const doneCount = group.filter((n) => done(n, w)).length;
                return (
                  <div className="row wrap review-row" key={gi}>
                    <span>
                      السؤال {titles[gi]} — {doneCount} من {group.length} مكتمل
                    </span>
                    <button
                      onClick={() => {
                        jump(group[0]);
                        go("exam");
                      }}
                    >
                      فتح الأسئلة
                    </button>
                  </div>
                );
              })}
              <p>
                الفروع المُجابة: {answered} من {qs.length}
                {answered < qs.length &&
                  " — توجد فروع غير مكتملة؛ يمكنك التسليم أيضاً وستُحسب كما هي في النتيجة والتقرير."}
              </p>
              <div className="row wrap">
                <button onClick={() => go("exam")}>العودة إلى الاختبار</button>
                <button className="submit" onClick={submit}>
                  تسليم الاختبار
                </button>
              </div>
            </section>
          ) : teacher ? (
            <>
              <section className="box screen">
                <h2>منطقة المعلّم</h2>
                <div className="row wrap">
                  {TABS.map(([k, t]) => (
                    <button
                      key={k}
                      className={tab === k ? "active" : ""}
                      onClick={() => open(k)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {tab === "attempts" && (
                  <>
                    <p>المحاولات المحفوظة على هذا الجهاز</p>
                    {!records.length ? (
                      "لا توجد محاولات بعد"
                    ) : (
                      <select
                        value={selected}
                        onChange={(e) => pick(+e.target.value)}
                      >
                        {records.map((a, j) => (
                          <option key={j} value={j}>
                            {j + 1} · {a.name} — {score(a.w)} / 100
                          </option>
                        ))}
                      </select>
                    )}
                  </>
                )}
              </section>
              {tab === "attempts" ? (
                records[selected] && (
                  <Review
                    teacher
                    attempt={records[selected]}
                    adjust={(k, v) => {
                      const all = records.slice(),
                        w2 = { ...all[selected].w };
                      if (v === "") delete w2[k];
                      else w2[k] = v;
                      all[selected] = { ...all[selected], w: w2 };
                      save(STORAGE_KEYS.attempts, all);
                      setRecords(all);
                    }}
                  />
                )
              ) : tab === "sources" ? (
                <Sources />
              ) : (
                <Review teacher={tab === "key"} blank={tab === "blank"} />
              )}
            </>
          ) : (
            <Review
              attempt={records[0]}
              sendStatus={sendStatus}
              onResend={resend}
            />
          )}
        </main>
      )}
      <Footer />
    </>
  );
}
