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
  started,
  status,
  earned,
  sum,
  id,
  lessons,
  groupFig,
  criteria,
  TOTAL,
} from "./exam";
import { M, T, Lines, Panel, Figure } from "./Tools";
import { STORAGE_KEYS, TEACHER_PASSWORD } from "./config";
import { buildReportText, type Attempt } from "./lib/report";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendSubmission,
  type SendStatus,
} from "./lib/submit";

const fresh: Attempt = { name: "", w: {}, i: 0 };
const KD = STORAGE_KEYS.draft,
  KA = STORAGE_KEYS.attempts,
  KM = STORAGE_KEYS.mute;
const read = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
};
const save = (k: string, x: unknown) =>
  localStorage.setItem(k, JSON.stringify(x));
const total = (g: number) => sum(groups[g].map((n) => qs[n].max));
const branch = (i: number) => groups[qs[i].g].indexOf(i) + 1;
const plain = (s: string) => s.split("$").join("");
const ORIGIN = {
  new: "سؤال مؤلَّف جديد (ليس من تمارين الكتاب)",
  adapted: "سؤال مؤلَّف جديد مبنيّ على فكرة نشاط في الكتاب (بأرقام وصياغة جديدة)",
};

function Answer({ s }: { s: string }) {
  return (
    <>
      {s.split("\n").map((l, n) => (
        <div key={n}>
          <M s={l} />
        </div>
      ))}
    </>
  );
}

type Mode = "result" | "attempt" | "key" | "blank";
function Review({
  attempt,
  mode,
  adjust,
  sendStatus,
  onResend,
}: {
  attempt?: Attempt;
  mode: Mode;
  adjust?: (key: string, v: string) => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const w = attempt?.w || {},
    mark = score(w),
    teacher = mode !== "result";
  const blank = mode === "blank";
  const counts = ["صحيح", "غير صحيح", "دون إجابة"].map(
    (t) => [t, qs.filter((_, i) => status(i, w) === t).length] as const,
  );
  function download() {
    const lines: string[] = [
      `اختبار الرياضيات — الصف الخامس (الوحدة الثانية)`,
      `اسم الطالب: ${attempt!.name}`,
      `الدرجة النهائية: ${mark} / ${TOTAL}`,
      `النسبة المئوية: ${Math.round((mark / TOTAL) * 100)}%`,
      ...counts.map(([t, n]) => `أسئلة ${t}: ${n}`),
    ];
    qs.forEach((q, i) => {
      if (branch(i) === 1)
        lines.push(
          `\n══ المجموعة ${titles[q.g]}: ${sum(groups[q.g].map((n) => earned(n, w)))} من ${total(q.g)} ══`,
          plain(intro[q.g]),
        );
      const gr = grade(i, w);
      lines.push(
        `\nالسؤال ${i + 1}: ${plain(q.text)} — ${earned(i, w)}/${q.max} (${status(i, w)})`,
        `الدرس ${q.lesson}: ${lessons[q.lesson - 1].t} — ${q.pages}`,
        ...q.fields.map(
          (f, j) =>
            `  • ${plain(f.label)}: إجابة الطالب: ${(w[id(i, j)] || "—").replace(/\n/g, " ؛ ")} | الإجابة الصحيحة: ${f.key.split("|")[0]} | الدرجة: ${gr[j]}/${f.marks}`,
        ),
        ...(w[id(i, 9)] ? [`  • مساحة الحساب: ${w[id(i, 9)].replace(/\n/g, " ؛ ")}`] : []),
        `  الشرح والحل:`,
        ...q.solution.split("\n").map((l, n) => `   ${n + 1}) ${plain(l)}`),
      );
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\uFEFF" + lines.join("\n").replace(/\n/g, "\r\n")], {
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
  return (
    <>
      <section className="box summary">
        <h1>
          {mode === "result" || mode === "attempt"
            ? "نتيجة الاختبار"
            : blank
              ? "اختبار الرياضيات — الصف الخامس"
              : "سلم التصحيح"}{" "}
          {attempt && "— " + attempt.name}
        </h1>
        {attempt ? (
          <>
            <h2 dir="ltr">
              {mark} / {TOTAL} · {Math.round((mark / TOTAL) * 100)}%
            </h2>
            <div className="row wrap">
              {counts.map(([t, n]) => (
                <strong key={t}>
                  {t}: {n}
                </strong>
              ))}
            </div>
            <p>
              الدرجات مفصّلة لكل سؤال ولكل فرع. الفرع غير المكتمل الدرجة قد
              يحصل على درجات جزئية. التصحيح الآلي للتعليلات وطرق الحل البديلة
              محدود بالصيغ المدعومة.
            </p>
          </>
        ) : (
          <p>
            جميع الأسئلة إلزامية · {qs.length} سؤالاً في {groups.length} مجموعات
            · المجموع {TOTAL} درجة
          </p>
        )}
        {mode === "key" && (
          <p>
            تُجمع درجات البنود الصحيحة فقط، ولكل فرع درجته المستقلة. يكفي أحد
            البدائل المدرجة في الخطوات. تُقبل الكسور المكافئة مع مراعاة الصيغة
            المطلوبة (عادي/مركب). للتعليلات الحرّة عناصر مطلوبة محددة (انظر
            معايير كل فرع)، وتُراجَع الصياغات غير المتوقعة يدوياً من تبويب
            المحاولات.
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
            {sendStatus === "success" && "استلم الخادم النتيجة بنجاح."}
            {sendStatus === "failed" &&
              "تعذّر تأكيد إرسال النتيجة. ستُعاد المحاولة تلقائياً عند فتح الاختبار."}
            {sendStatus === "failed" && onResend && (
              <button onClick={onResend}>إعادة إرسال النتيجة</button>
            )}
          </p>
        )}
      </section>
      {groups.map((group, g) => (
        <section key={g} className="box review">
          <h2>
            المجموعة {titles[g]} ·{" "}
            {attempt && `${sum(group.map((n) => earned(n, w)))} من `}
            {total(g)} درجة
          </h2>
          <p>
            <T s={intro[g]} />
          </p>
          {groupFig[g] && <Figure fig={groupFig[g]} />}
          {group.map((i) => {
            const q = qs[i];
            const gr = grade(i, w);
            return (
              <article key={i}>
                <h3>
                  {i + 1}. <T s={q.text} /> —{" "}
                  {attempt && `${earned(i, w)} من `}
                  {q.max} د
                </h3>
                {q.fig && !groupFig[g] && <Figure fig={q.fig} />}
                {q.g === 0 && (
                  <div className="row wrap">
                    {q.fields[0].options.map((o, n) => (
                      <span key={o}>
                        {"أبجد"[n]}) <M s={o} />
                      </span>
                    ))}
                  </div>
                )}
                {attempt && w[id(i, 9)] && (
                  <div>
                    مساحة الحساب: <Answer s={w[id(i, 9)]} />
                  </div>
                )}
                {teacher && (
                  <div className="meta">
                    <div>
                      <span className={"tag " + (q.origin === "new" ? "new" : "adapt")}>
                        {ORIGIN[q.origin]}
                      </span>
                    </div>
                    <div>
                      <b>الدرس {q.lesson}:</b> {lessons[q.lesson - 1].t} · الصفحات{" "}
                      {q.pages} (مدى الدرس: ص {lessons[q.lesson - 1].p})
                    </div>
                    <div>
                      <b>المصدر المنهجي:</b> {q.src}
                    </div>
                    {!blank && (
                      <div>
                        <b>سجل التدقيق (عدم التكرار مع المرجع):</b> {q.audit}
                      </div>
                    )}
                  </div>
                )}
                {blank &&
                  q.fields.map((f, j) =>
                    q.g === 0 ? null : (
                      <div key={j} className="criterion">
                        <T s={f.label} /> ({f.marks} د):{" "}
                        {f.kind === "choice" || f.kind === "multi"
                          ? f.options.map((o, n) => (
                              <span key={o}>
                                {n ? " ○ " : "○ "}
                                <M s={o} />
                              </span>
                            ))
                          : "………………………………"}
                      </div>
                    ),
                  )}
                {!blank && (
                  <>
                    {q.fields.map((f, j) => (
                      <div key={j} className="criterion">
                        <strong>
                          <T s={f.label} />
                        </strong>{" "}
                        ({attempt && `${gr[j]} من `}
                        {f.marks} د){" "}
                        {attempt && (
                          <>
                            {" "}
                            · إجابتك: <Answer s={w[id(i, j)] || "—"} />
                          </>
                        )}
                        {adjust &&
                          ["reason", "step", "order", "mixed", "frac"].includes(f.kind) &&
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
                        <div className="model">
                          {f.kind === "step" ? "خطوة مقبولة" : "الإجابة النموذجية"}:{" "}
                          {f.key
                            .split("|")
                            .slice(0, mode === "key" ? undefined : 1)
                            .map((a, n) => (
                              <span key={n}>
                                {n ? " أو " : ""}
                                <M s={a} />
                              </span>
                            ))}
                        </div>
                        {teacher && (
                          <small>
                            معيار التصحيح: {criteria(f)}
                          </small>
                        )}
                      </div>
                    ))}
                    <div>
                      <b>الحل خطوة بخطوة:</b>
                      <Lines s={q.solution} />
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}

function AuditRegister() {
  const per = lessons.map((l) => ({
    ...l,
    qs: qs.map((q, i) => ({ q, i })).filter((x) => x.q.lesson === l.n),
  }));
  return (
    <section className="box review">
      <h2>سجل المصادر والتدقيق</h2>
      <p>
        مرجع المنهج: مستودع «Interactive-Mathematics-Grade5» (بيانات دروس الوحدة
        الثانية وسجلات تدقيق المصدر). مرجع التصميم والبنية: امتحان الرياضيات
        «5th-Math-Model-A-FRI2512» (لا تُستعمل أسئلته). أسئلة هذا الاختبار جميعها
        مؤلَّفة حديثاً؛ ويُبيَّن لكل سؤال هل هو جديد كلياً أم مبنيّ على فكرة نشاط
        في الكتاب بأرقام وصياغة جديدة. لا يوجد أي سؤال من الوحدة الأولى أو من وحدة
        أخرى.
      </p>
      <div className="criterion">
        <b>التحقق الإجمالي:</b> {qs.length} سؤالاً · {groups.length} مجموعات ·
        المجموع {TOTAL} درجة · كل الدروس العشرة مغطاة.
      </div>
      <h3>تغطية الدروس</h3>
      <div className="table-scroll">
        <table className="dtable">
          <tbody>
            <tr>
              <th>الدرس</th>
              <th>الصفحات</th>
              <th>الأسئلة</th>
              <th>الدرجات</th>
            </tr>
            {per.map((l) => (
              <tr key={l.n}>
                <td>
                  {l.n}. {l.t}
                </td>
                <td>
                  <M s={l.p.replace("–", "-")} />
                </td>
                <td>
                  <M s={l.qs.map((x) => x.i + 1).join(", ")} />
                </td>
                <td>
                  <M s={String(sum(l.qs.map((x) => x.q.max)))} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>سجل الأسئلة</h3>
      {qs.map((q, i) => (
        <article key={i}>
          <b>
            السؤال {i + 1} · المجموعة {titles[q.g]} · الدرس {q.lesson} ({q.pages}) · {q.max} د
          </b>
          <div className="meta">
            <div>
              <span className={"tag " + (q.origin === "new" ? "new" : "adapt")}>
                {ORIGIN[q.origin]}
              </span>
            </div>
            <div>
              <b>المصدر المنهجي:</b> {q.src}
            </div>
            <div>
              <b>تدقيق عدم التكرار:</b> {q.audit}
            </div>
          </div>
        </article>
      ))}
    </section>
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

export default function App() {
  const [draft, setDraft] = useState<Attempt>(() => read(KD) || fresh),
    [page, pageSet] = useState(() => (read(KD) ? "exam" : "home")),
    [muted, mute] = useState(!!read(KM)),
    [name, setName] = useState(""),
    [error, fail] = useState(""),
    [records, setRecords] = useState<Attempt[]>(() => read(KA) || []),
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
    save(KD, x);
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
    const startMs = Date.parse(startAt);
    const frozen: Attempt = {
      ...draft,
      meta: {
        attemptId: draft.meta?.attemptId ?? newAttemptId(),
        startAt,
        submitAt: now.toISOString(),
        elapsedMs: Math.max(
          0,
          now.getTime() - (Number.isFinite(startMs) ? startMs : now.getTime()),
        ),
      },
    };
    const all = [frozen, ...records];
    save(KA, all);
    setRecords(all);
    localStorage.removeItem(KD);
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
  const answeredFields = qs.reduce(
    (n, question, i) =>
      n + question.fields.filter((_, j) => w[id(i, j)]?.trim()).length,
    0,
  );
  const fieldTotal = qs.reduce((n, question) => n + question.fields.length, 0);
  const tabs: [string, string][] = [
    ["attempts", "المحاولات والنتائج"],
    ["key", "سلم التصحيح"],
    ["blank", "ورقة الاختبار"],
    ["audit", "سجل المصادر والتدقيق"],
  ];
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
                save(KM, !muted);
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
                  if (name === TEACHER_PASSWORD) go("teacher");
                  else fail("كلمة المرور غير صحيحة");
                } else if (name.trim()) {
                  update({
                    ...fresh,
                    name: name.trim(),
                    meta: {
                      attemptId: newAttemptId(),
                      startAt: new Date().toISOString(),
                    },
                  });
                  if (!muted) audio(false);
                  go("exam");
                } else fail("يرجى كتابة اسم الطالب");
              }}
            >
              <div className="grade">
                <GraduationCap size={21} />{" "}
                {login ? "الصف الخامس" : "الصف الخامس · الوحدة الثانية"}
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
                <div className="stats row wrap">
                  <ClipboardList size={20} /> {qs.length} سؤالاً في {groups.length}{" "}
                  مجموعات <i />
                  <Award size={21} /> {TOTAL} درجة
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
                  <b>المجموعات</b>
                  {groups.map((a, n) => (
                    <button
                      key={n}
                      aria-label={`المجموعة ${titles[n]}`}
                      onClick={() => jump(a[0])}
                      className={
                        g === n
                          ? "active"
                          : a.every((t) => done(t, w))
                            ? "filled"
                            : a.some((t) => started(t, w))
                              ? "partial"
                              : ""
                      }
                    >
                      {n + 1}
                    </button>
                  ))}
                  <span className="row">
                    <CloudCheck size={19} /> محفوظ تلقائيًا
                  </span>
                </div>
              </div>
              <div className="box sheet" key={i}>
                <div className="row wrap heading">
                  <h2>المجموعة {titles[g]}</h2>
                  <span>{total(g)} درجة</span>
                  <div className="row wrap">
                    الأسئلة{" "}
                    {groups[g].map((n) => (
                      <button
                        key={n}
                        aria-label={`السؤال ${n + 1}`}
                        onClick={() => jump(n)}
                        className={
                          i === n
                            ? "active"
                            : done(n, w)
                              ? "filled"
                              : started(n, w)
                                ? "partial"
                                : ""
                        }
                      >
                        {n + 1}
                        {done(n, w) && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="legend" style={{ marginTop: 10 }}>
                  <span>
                    <b />
                    تمت الإجابة
                  </span>
                  <span>
                    <b className="p" />
                    إجابة جزئية
                  </span>
                  <span>
                    <b className="n" />
                    دون إجابة
                  </span>
                </div>
                <div className={"examgrid" + (g === 0 ? " single" : "")}>
                  <div className="prompt">
                    <p>
                      <T s={intro[g]} />
                    </p>
                    {groupFig[g] && <Figure fig={groupFig[g]} />}
                    <h3>
                      <span className="qno">{i + 1}</span>
                      <T s={q.text} /> <small>({q.max} د)</small>
                    </h3>
                    {q.fig && !groupFig[g] && <Figure fig={q.fig} />}
                    {g === 0 && (
                      <div className="choices">
                        {q.fields[0].options.map((v, j) => (
                          <button
                            key={v}
                            aria-pressed={w[id(i, 0)] === v}
                            onClick={() => edit(id(i, 0), v)}
                            className={w[id(i, 0)] === v ? "filled" : ""}
                          >
                            <span>{"أبجد"[j]}</span>
                            <M s={v} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {g !== 0 && <Panel i={i} w={w} edit={edit} />}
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
                    أُجيب عن {qs.filter((_, n) => done(n, w)).length} من{" "}
                    {qs.length} سؤالاً · جميع الأسئلة إلزامية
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
                تحقق من اكتمال أسئلتك قبل التسليم النهائي. يمكنك فتح أي مجموعة
                للمراجعة أو الإكمال ثم العودة إلى هذه الصفحة.
              </p>
              {groups.map((group, gi) => {
                const doneCount = group.filter((n) => done(n, w)).length;
                return (
                  <div className="row wrap review-row" key={gi}>
                    <span>
                      المجموعة {titles[gi]} — {doneCount} من {group.length} مكتملة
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
                الحقول المُجابة: {answeredFields} من {fieldTotal}
                {answeredFields < fieldTotal &&
                  " — توجد حقول غير مكتملة؛ يمكنك التسليم أيضاً وستُحسب كما هي في النتيجة والتقرير."}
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
              <section className="box screen tabs">
                <h2>منطقة المعلّم</h2>
                <div className="row wrap">
                  {tabs.map(([k, t]) => (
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
                      <>
                        <div className="table-scroll">
                          <table className="dtable">
                            <tbody>
                              <tr>
                                <th>#</th>
                                <th>اسم الطالب</th>
                                <th>الدرجة</th>
                                <th>النسبة</th>
                              </tr>
                              {records.map((a, j) => (
                                <tr key={j}>
                                  <td>{j + 1}</td>
                                  <td>{a.name}</td>
                                  <td dir="ltr">
                                    {score(a.w)} / {TOTAL}
                                  </td>
                                  <td dir="ltr">
                                    {Math.round((score(a.w) / TOTAL) * 100)}%
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p>اختر المحاولة لعرض التصحيح التفصيلي:</p>
                        <select
                          aria-label="اختيار المحاولة"
                          value={selected}
                          onChange={(e) => pick(+e.target.value)}
                        >
                          {records.map((a, j) => (
                            <option key={j} value={j}>
                              {j + 1} · {a.name} — {score(a.w)} / {TOTAL}
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                  </>
                )}
              </section>
              {tab === "attempts" ? (
                records[selected] && (
                  <Review
                    mode="attempt"
                    attempt={records[selected]}
                    adjust={(k, v) => {
                      const all = records.slice(),
                        nw = { ...all[selected].w };
                      if (v === "") delete nw[k];
                      else nw[k] = v;
                      all[selected] = { ...all[selected], w: nw };
                      save(KA, all);
                      setRecords(all);
                    }}
                  />
                )
              ) : tab === "audit" ? (
                <AuditRegister />
              ) : (
                <Review mode={tab === "blank" ? "blank" : "key"} />
              )}
            </>
          ) : (
            <Review
              mode="result"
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
