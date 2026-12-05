/**
 * منطقة المعلم — نسخة من شاشة المصدر (view-teacher) بتبويباتها الثلاثة:
 *   · الأسئلة والإجابات النموذجية (مع تنبيه النزاهة المصدرية كما هو)
 *   · المحاولات والنتائج (تصحيح يدوي للفرع الحرّ + تنزيل TXT + إعادة إرسال)
 *   · الطباعة (نسخة الاختبار الفارغة والإجابات النموذجية)
 * مع بوابة كلمة المرور المعتمدة (somer173) نفسها.
 */
import { useEffect, useMemo, useState } from "react";
import { TEACHER_PASS } from "../config";
import { QUESTIONS } from "../exam/questions";
import { BRANCH_LETTERS, KEY_STATUS, OPT_LETTERS, SECTIONS, type Answers, type Branch } from "../exam/types";
import {
  computeResults,
  fmt,
  keyText,
  mmss,
  stripTags,
  totalMarks,
  type ManualScores,
} from "../exam/grading";
import { storage } from "../exam/storage";
import type { Attempt } from "../exam/session";
import { KeyStatusIcon, IconChevron, IconDownload, IconLock, IconPrint, IconSend, IconWarn } from "../components/icons";
import { downloadTxt } from "./Results";
import { buildReport } from "../exam/report";
import { printAttemptDoc, printExamDoc, printKeysDoc } from "../exam/print";

const TOTAL = totalMarks(QUESTIONS);

/* ---------------- بوابة كلمة المرور ---------------- */

export function TeacherGate({ onUnlock, onCancel }: { onUnlock: () => void; onCancel: () => void }) {
  const [pass, setPass] = useState("");
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => document.getElementById("teacherPass")?.focus(), 60);
    return () => window.clearTimeout(t);
  }, []);

  const submit = () => {
    if (pass === TEACHER_PASS) {
      onUnlock();
    } else {
      setInvalid(true);
    }
  };

  return (
    <div className="modal-overlay open" id="teacherModal" role="dialog" aria-modal="true" aria-label="دخول منطقة المعلم">
      <div className={"modal" + (invalid ? " invalid" : "")} id="teacherModalCard">
        <h3>
          <IconLock />
          منطقة المعلم
        </h3>
        <p>أدخل كلمة المرور لعرض الأسئلة والإجابات النموذجية ومراجعة محاولات الطلاب.</p>
        <div className="field">
          <label htmlFor="teacherPass">كلمة المرور</label>
          <input
            type="password"
            id="teacherPass"
            autoComplete="off"
            value={pass}
            onChange={(e) => {
              setPass(e.target.value);
              setInvalid(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
            }}
          />
          <div className="err">كلمة المرور غير صحيحة.</div>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-primary btn-sm" id="teacherLogin" onClick={submit}>
            دخول
          </button>
          <button type="button" className="btn btn-ghost btn-sm" id="teacherCancel" onClick={onCancel}>
            إلغاء
          </button>
        </div>
        <div className="tech-note">
          ملاحظة تقنية: كلمة المرور في ملف HTML ثابت هي حاجز واجهة فقط، وليست حماية خادمية حقيقية ولا تشفيرًا آمنًا.
        </div>
      </div>
    </div>
  );
}

/* ---------------- منطقة المعلم ---------------- */

type Tab = "keys" | "attempts" | "print";

export function Teacher({
  history,
  onHistoryChange,
  onExit,
  onToast,
}: {
  history: Attempt[];
  onHistoryChange: (list: Attempt[]) => void;
  onExit: () => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("keys");
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="view active" id="view-teacher">
      <div className="teacher-head">
        <h2>منطقة المعلم</h2>
        <span className="chip sec-grammar">مستقلة عن واجهة الطالب</span>
        <button type="button" className="btn btn-ghost btn-sm" id="teacherExit" style={{ marginInlineStart: "auto" }} onClick={onExit}>
          عودة إلى واجهة الطالب
        </button>
      </div>
      <div className="tabs">
        <button type="button" className={"tab-btn" + (tab === "keys" ? " active" : "")} data-tab="keys" onClick={() => setTab("keys")}>
          الأسئلة والإجابات النموذجية
        </button>
        <button
          type="button"
          className={"tab-btn" + (tab === "attempts" ? " active" : "")}
          data-tab="attempts"
          onClick={() => setTab("attempts")}
        >
          المحاولات والنتائج
        </button>
        <button type="button" className={"tab-btn" + (tab === "print" ? " active" : "")} data-tab="print" onClick={() => setTab("print")}>
          الطباعة
        </button>
      </div>

      <div className={"t-panel" + (tab === "keys" ? " active" : "")} id="tPanel-keys">
        <KeysPanel />
      </div>
      <div className={"t-panel" + (tab === "attempts" ? " active" : "")} id="tPanel-attempts">
        <AttemptsPanel
          history={history}
          onHistoryChange={onHistoryChange}
          openId={openId}
          setOpenId={setOpenId}
          onToast={onToast}
        />
      </div>
      <div className={"t-panel" + (tab === "print" ? " active" : "")} id="tPanel-print">
        <PrintPanel />
      </div>
    </section>
  );
}

/* ---------------- تبويب المفاتيح ---------------- */

function KeysPanel() {
  const split = useMemo(() => {
    let auto = 0;
    let manual = 0;
    QUESTIONS.forEach((q) =>
      q.branches.forEach((b) => {
        if (b.keyStatus === "manual") manual += b.marks;
        else auto += b.marks;
      }),
    );
    return { auto, manual };
  }, []);

  return (
    <>
      <div className="alert-box">
        <h3>
          <IconWarn />
          تنبيه إلزامي: دروس بلا مفتاح إجابة رسمي معتمد
        </h3>
        <b>الوحدة الثالثة – الدرس الأول «العلماء الصغار»:</b> يصرّح الملف{" "}
        <code>src/data/unit3Lesson1/solutions.ts</code> بأن المنهاج المتاح لا يتضمن مفتاح إجابة معتمدًا لهذا الدرس
        (سجل غياب معلن <code>declared_absence</code>، 57 نشاطًا). لذلك: مفاتيح فروعه في هذا الاختبار <b>مقترحة من
        إعداد المنصة وغير معتمدة رسميًا</b>، والفرع التفسيري (السؤال 4/ب) <b>يُحال إلى التصحيح اليدوي</b> ولا تُمنح له
        علامة آلية. لا يُنسب أي مفتاح هنا إلى الكتاب أو دليل المعلم.
        <br />
        <b>الوحدة الثانية – الدرس الثالث «بالعلم ترقى»:</b> لا مفتاح إجابة معتمد في المصدر أيضًا (تقرير التغطية{" "}
        <code>docs/coverage/unit2-lesson-03-coverage.md</code>)؛ فروع هذا الدرس موسومة «مقترحة» استنادًا إلى القاعدة
        والمعجم المطبوعين في قفل المصدر.
        <br />
        <b>بقية الدروس:</b> حيث وُسم المفتاح «معتمد رسميًا» فهو منقول من نص مطبوع في قفل المصدر (معجم، مثال معرب، زوج
        مصدر/فعل، رسم إملائي مطبوع) أو من مفتاح سؤال في اختبارات المستودع (<code>src/data/lesson1/lessonTest.ts</code>).
        وحيث وُسم «مقترحًا» فهو تطبيق مباشر لقاعدة مطبوعة على جملة جديدة، وهو قابل للتصحيح الآلي بثقة. اختبارات الدروس
        في المستودع نفسه مُعدّة من المنصة بإفصاح معلن كما يوثق README المستودع.
      </div>

      <div className="card t-q">
        <div className="t-q-head">
          <h3>معايير توزيع العلامات</h3>
        </div>
        <table className="dist-table">
          <thead>
            <tr>
              <th>السؤال</th>
              <th>القسم</th>
              <th>الفروع</th>
              <th>العلامات</th>
              <th>حالة المفاتيح</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q, i) => {
              const m = q.branches.reduce((s, b) => s + b.marks, 0);
              const statuses = [...new Set(q.branches.map((b) => b.keyStatus))]
                .map((s) => KEY_STATUS[s].label.split(" — ")[0])
                .join(" + ");
              return (
                <tr key={q.id}>
                  <td className="num">{i + 1}</td>
                  <td>{SECTIONS[q.section].label}</td>
                  <td className="num">{q.branches.length}</td>
                  <td className="num">{fmt(m)}</td>
                  <td style={{ fontSize: 11.5 }}>{statuses}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3}>المجموع</td>
              <td className="num">{fmt(TOTAL)}</td>
              <td>
                {fmt(split.auto)} آلية + {fmt(split.manual)} يدوي
              </td>
            </tr>
          </tfoot>
        </table>
        <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "10px 0 0" }}>
          العلامات الجزئية: أسئلة التصنيف وأركان الجملة تُوزَّع علاماتها بالتساوي على العناصر (كل عنصر صحيح يمنح نصيبه).
          صح/خطأ مع التصحيح: نصف العلامة للحكم ونصفها للتصحيح. لا تُخصم علامات.
        </p>
      </div>

      {QUESTIONS.map((q, qi) => {
        const sec = SECTIONS[q.section];
        return (
          <div className="card t-q" key={q.id}>
            <div className="t-q-head">
              <span className="rq-num num">{qi + 1}</span>
              <h3>{q.title}</h3>
              <span className={"chip " + sec.cls}>{sec.label}</span>
              <span className="branch-marks">
                <span className="num">{fmt(q.branches.reduce((s, b) => s + b.marks, 0))}</span> علامة
              </span>
            </div>
            <div className="t-ref">
              <b>المرجع:</b> {q.refText}
              <br />
              <b>الملفات:</b> {q.refFiles.map((f) => <code key={f}>{f}</code>)}
            </div>
            {q.branches.map((b, bi) => (
              <div className="t-branch" key={b.id}>
                <div className="tb-head">
                  <span className="branch-letter">{BRANCH_LETTERS[bi]}</span>
                  <span className={"badge " + KEY_STATUS[b.keyStatus].cls}>
                    <KeyStatusIcon kind={KEY_STATUS[b.keyStatus].icon} />
                    {KEY_STATUS[b.keyStatus].label}
                  </span>
                  <span className="badge b-blank">{b.difficulty}</span>
                  <span className="branch-marks">
                    <span className="num">{fmt(b.marks)}</span> علامة
                    {b.type === "tf" && !b.isTrue ? ` (حكم ${fmt(b.judgeMarks)} + تصحيح ${fmt(b.fixMarks)})` : ""}
                    {b.type === "classify" ? ` (${fmt(Math.round((b.marks / b.items.length) * 100) / 100)} لكل عنصر)` : ""}
                    {b.type === "slots" ? ` (${fmt(Math.round((b.marks / b.slots.length) * 100) / 100)} لكل ركن)` : ""}
                  </span>
                </div>
                <div className="tb-prompt">{b.prompt}</div>
                {b.type === "mcq" && (
                  <div className="kv" style={{ marginBottom: 8 }}>
                    {b.options.map((o, i) => (
                      <div className="row" key={i}>
                        <span className="k">{OPT_LETTERS[i]}</span>
                        <span style={i === b.correct ? { fontWeight: 800, color: "#3E7268" } : undefined}>
                          {o}
                          {i === b.correct ? " ✓" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="kv">
                  <div className="row">
                    <span className="k">الإجابة النموذجية</span>
                    <span style={{ fontWeight: 700 }}>{keyText(b)}</span>
                  </div>
                  <div className="row">
                    <span className="k">القاعدة</span>
                    <span>{b.rule}</span>
                  </div>
                  <div className="row">
                    <span className="k">التفسير</span>
                    <span>{b.explain}</span>
                  </div>
                  {b.whyWrong && (
                    <div className="row">
                      <span className="k">البدائل</span>
                      <span>{b.whyWrong}</span>
                    </div>
                  )}
                  {b.keyNote && (
                    <div className="row">
                      <span className="k">توثيق المفتاح</span>
                      <span>{b.keyNote}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}

/* ---------------- تبويب المحاولات ---------------- */

function AttemptsPanel({
  history,
  onHistoryChange,
  openId,
  setOpenId,
  onToast,
}: {
  history: Attempt[];
  onHistoryChange: (l: Attempt[]) => void;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  onToast: (m: string) => void;
}) {
  if (!history.length) {
    return (
      <div className="card">
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <br />
          لا توجد محاولات مسلّمة بعد على هذا الجهاز.
          <br />
          تظهر هنا محاولة الطالب فور تسليمه الاختبار.
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card" style={{ overflow: "hidden", marginBottom: 14 }}>
        {history.map((a) => {
          const res = computeResults(QUESTIONS, a.answers, a.manualScores);
          return (
            <div className="attempt-row" data-att={a.id} key={a.id} onClick={() => setOpenId(a.id)}>
              <div>
                <div className="a-name">{a.name}</div>
                <div className="a-meta">
                  <span className="num">{new Date(a.startedAt).toLocaleString("en-GB")}</span> ·{" "}
                  <span className="num">{mmss(a.timeUsed || 0)}</span>
                </div>
              </div>
              <span className={"badge " + (res.finalized ? "b-official" : "b-manual")}>
                {res.finalized ? "نهائية" : "أولية – يدوي معلّق"}
              </span>
              <span className="a-score num">
                {fmt(res.finalized ? res.totalEarned : res.autoEarned)} / {fmt(res.finalized ? res.totalMax : res.autoMax)}
              </span>
            </div>
          );
        })}
      </div>
      <div id="attemptDetail">
        {openId && history.some((a) => a.id === openId) && (
          <AttemptDetail
            attempt={history.find((a) => a.id === openId)!}
            onHistoryChange={onHistoryChange}
            onToast={onToast}
          />
        )}
      </div>
    </>
  );
}

function AttemptDetail({
  attempt,
  onHistoryChange,
  onToast,
}: {
  attempt: Attempt;
  onHistoryChange: (l: Attempt[]) => void;
  onToast: (m: string) => void;
}) {
  const [scores, setScores] = useState<ManualScores>(attempt.manualScores ?? {});
  const res = computeResults(QUESTIONS, attempt.answers, scores);
  const manualBranches: { b: Branch; qi: number; bi: number }[] = [];
  QUESTIONS.forEach((q, qi) =>
    q.branches.forEach((b, bi) => {
      if (b.keyStatus === "manual") manualBranches.push({ b, qi, bi });
    }),
  );

  const saveManual = () => {
    const next: Attempt = {
      ...attempt,
      manualScores: Object.fromEntries(Object.entries(scores).filter(([, v]) => Number.isFinite(v))),
    };
    const rr = computeResults(QUESTIONS, next.answers, next.manualScores);
    next.finalized = rr.finalized;
    const list = storage.loadArchive<Attempt>();
    const i = list.findIndex((a) => a.id === attempt.id);
    if (i >= 0) list[i] = next;
    storage.saveArchive(list);
    onHistoryChange(list);
    onToast(rr.finalized ? "اكتمل التصحيح — النتيجة نهائية الآن" : "حُفظت العلامات الجزئية");
  };

  const answerOf = (b: Branch) => attempt.answers[b.id];
  const answerLabel = (b: Branch) =>
    answerOf(b) === undefined || (typeof answerOf(b) === "object" && Object.keys(answerOf(b) as object).length === 0)
      ? "لم يُجب"
      : stripTags(String((answerOf(b) as { judge?: string })?.judge ?? "")) || "—";

  const endTime = attempt.submittedAt ?? attempt.startedAt;
  const meta = {
    studentName: attempt.name,
    startAt: new Date(attempt.startedAt),
    submitAt: new Date(endTime),
    elapsedMs: (attempt.timeUsed || Math.max(0, Math.floor((endTime - attempt.startedAt) / 1000))) * 1000,
  };

  return (
    <div className="card t-q">
      <div className="t-q-head">
        <h3>محاولة: {attempt.name}</h3>
        <span className={"badge " + (res.finalized ? "b-official" : "b-manual")}>
          {res.finalized ? "مكتملة التصحيح" : "بانتظار التصحيح اليدوي"}
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          id="printThisAttempt"
          onClick={() => printAttemptDoc(QUESTIONS, attempt.answers, scores, meta)}
        >
          طباعة تقرير المحاولة
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          id="downloadThisAttempt"
          onClick={() => downloadTxt(attempt, attempt.answers, scores)}
        >
          تنزيل TXT
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          id="previewReport"
          onClick={() => {
            const txt = buildReport(attempt.answers, computeResults(QUESTIONS, attempt.answers, scores), meta);
            onToast("طول التقرير: " + txt.length + " حرفًا — يمكن تنزيله بنسخة TXT");
          }}
        >
          التحقق من التقرير
        </button>
      </div>
      <div className="res-score-line" style={{ marginBottom: 6 }}>
        الآلي:{" "}
        <span className="num">
          {fmt(res.autoEarned)} / {fmt(res.autoMax)}
        </span>
        {res.manualMax ? (
          <>
            {" "}
            · اليدوي: <span className="num">{res.pending ? "معلّق" : `${fmt(res.manualEarned)} / ${fmt(res.manualMax)}`}</span>
          </>
        ) : null}
        {res.finalized ? (
          <>
            {" "}
            · النهائية:{" "}
            <span className="num">
              {fmt(res.totalEarned)} / {fmt(res.totalMax)}
            </span>{" "}
            (<span className="num">{fmt(res.percent)}%</span>)
          </>
        ) : null}
      </div>

      {manualBranches.length > 0 && (
        <>
          <div className="alert-box" style={{ margin: "10px 0" }}>
            <h3>التصحيح اليدوي (لا مفتاح رسمي معتمد)</h3>
            ضع علامة كل فرع يدوي وفق الإجابة الاسترشادية المقترحة وحكمك المهني. تُحفظ العلامة وتظهر للطالب في صفحة
            نتيجته، وتصبح النتيجة نهائية عند تصحيح جميع الفروع اليدوية.
          </div>
          {manualBranches.map(({ b, qi, bi }) => {
            const val = scores[b.id];
            return (
              <div className="grade-row" key={b.id}>
                <span className="g-prompt">
                  س{qi + 1}/{BRANCH_LETTERS[bi]}: {stripTags(b.prompt)}
                  <br />
                  <span style={{ fontWeight: 500, color: "var(--muted)" }}>إجابة الطالب: «{answerLabel(b)}»</span>
                  <br />
                  <span style={{ fontWeight: 500, color: "#9A6F33" }}>
                    الاسترشاد المقترح: {b.type === "open" ? b.guidance : keyText(b)}
                  </span>
                </span>
                <input
                  type="number"
                  min={0}
                  max={b.marks}
                  step={0.5}
                  value={val ?? ""}
                  data-grade={b.id}
                  aria-label="علامة الفرع"
                  onChange={(e) => {
                    const v = e.target.value === "" ? undefined : Number(e.target.value);
                    setScores((prev) => {
                      const next = { ...prev };
                      if (v === undefined || Number.isNaN(v) || v < 0 || v > b.marks) delete next[b.id];
                      else next[b.id] = v;
                      return next;
                    });
                  }}
                />
                <span className="g-max">
                  من <span className="num">{fmt(b.marks)}</span>
                </span>
              </div>
            );
          })}
          <button type="button" className="btn btn-primary btn-sm" id="saveManual" onClick={saveManual}>
            حفظ التصحيح اليدوي واعتماده
          </button>
        </>
      )}

      <div style={{ marginTop: 14 }}>
        {res.per.map((p, qi) => (
          <details className="review-q" style={{ border: "1px solid var(--line)", borderRadius: 12, marginBottom: 8 }} key={p.q.id}>
            <summary>
              <span className="rq-num num">{qi + 1}</span>
              <span className="rq-title">{p.q.title}</span>
              <span className="rq-score num">
                {fmt(p.earned)} / {fmt(p.max)}
              </span>
              <IconChevron className="chev" />
            </summary>
            <div className="review-body">
              {p.branches.map(({ branch: b, grade: g }, bi) => (
                <div className="rb" key={b.id}>
                  <div className="rb-head">
                    <span className="branch-letter">{BRANCH_LETTERS[bi]}</span>
                    <span className={"badge " + (g.status === "pending" ? "b-manual" : g.status === "correct" ? "b-correct" : g.status === "partial" ? "b-partial" : "b-wrong")}>
                      {g.status === "pending" ? "بانتظار التصحيح اليدوي" : g.status === "correct" ? "صحيحة" : g.status === "partial" ? "جزئية" : "خاطئة"}
                    </span>
                    <span className="branch-marks">
                      <span className="num">{g.status === "pending" ? "—" : fmt(g.earned)} / {fmt(b.marks)}</span>
                    </span>
                  </div>
                  <div className="rb-lines">
                    <div className="rb-line">
                      <span className="lbl lbl-you">إجابة الطالب</span>
                      <span>{branchAnswerLine(b, attempt.answers)}</span>
                    </div>
                    <div className="rb-line">
                      <span className={"lbl lbl-key " + b.keyStatus}>{b.keyStatus === "official" ? "المعتمدة" : "المقترحة"}</span>
                      <span>{keyText(b)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

function branchAnswerLine(b: Branch, answers: Answers): string {
  const a = answers[b.id];
  if (a === undefined || a === null || a === "") return "لم يُجب";
  switch (b.type) {
    case "mcq":
      return `${OPT_LETTERS[a as number]} — ${b.options[a as number]}`;
    case "wordpick":
      return b.words[a as number];
    case "tf": {
      const tf = a as { judge?: string; fix?: number };
      let t = tf.judge ?? "";
      if (!b.isTrue && tf.judge === "خطأ" && tf.fix !== undefined) t += "؛ التصحيح: " + b.fixes[tf.fix];
      return t;
    }
    case "classify": {
      const map = a as Record<number, number>;
      return b.items.map((it, i) => `${it.text} ← ${map[i] !== undefined ? b.categories[map[i]] : "—"}`).join(" | ");
    }
    case "slots": {
      const map = a as Record<number, number>;
      return b.slots.map((sl, i) => `${sl.label}: ${map[i] !== undefined ? b.bank[map[i]] : "—"}`).join(" | ");
    }
    default:
      return String(a);
  }
}

/* ---------------- تبويب الطباعة ---------------- */

function PrintPanel() {
  return (
    <div className="card t-q">
      <div className="t-q-head">
        <h3>طباعة وثائق الاختبار</h3>
      </div>
      <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "4px 0 14px" }}>
        تُفتح نافذة الطباعة الخاصة بالمتصفح مباشرة. تقارير المحاولات تُطبع من تبويب «المحاولات والنتائج» بعد اختيار
        المحاولة.
      </p>
      <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
        <button type="button" className="btn btn-primary" id="printExamBtn" onClick={() => printExamDoc(QUESTIONS)}>
          <IconPrint />
          طباعة نسخة الاختبار (فارغة)
        </button>
        <button type="button" className="btn btn-warm" id="printKeysBtn" onClick={() => printKeysDoc(QUESTIONS)}>
          <IconPrint />
          طباعة الإجابات النموذجية
        </button>
      </div>
      <p className="tech-note" style={{ marginTop: 14 }}>
        نسخة الاختبار الفارغة لا تتضمن أي إجابة أو تلميح. نسخة الإجابات النموذجية للمعلم فقط وتتضمن حالة كل مفتاح
        (معتمد/مقترح) وتوثيقه.
      </p>
      <span hidden>
        <IconSend />
        <IconDownload />
      </span>
    </div>
  );
}
