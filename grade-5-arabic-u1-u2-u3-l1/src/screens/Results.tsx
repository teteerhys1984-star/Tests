/**
 * صفحة النتيجة — نسخة من نتائج المصدر (res-hero + review-q + rb) بنفس
 * الأصناف والألوان والنصوص، مع:
 *   · حالة الإرسال إلى Google Sheets وزر إعادة إرسال المحاولة نفسها.
 *   · توزيع العلامات على الوحدات والدروس (درس واحد لكل فرع، بلا احتساب مزدوج).
 *   · تنزيل تقرير TXT وطباعة النتيجة كما في المصدر.
 */
import { useMemo } from "react";
import { ANSWER_STATUS_AR, LESSONS, UNIT_LABELS } from "../exam/units";
import {
  BRANCH_LETTERS,
  KEY_STATUS,
  SECTIONS,
  type Answers,
  type Branch,
  type Question,
} from "../exam/types";
import {
  answerText,
  computeResults,
  fmt,
  keyText,
  mmss,
  stripTags,
  type ManualScores,
} from "../exam/grading";
import { QUESTIONS } from "../exam/questions";
import { buildReport, formatDuration, gradeLabel, lessonTotals, type LessonTotal } from "../exam/report";
import type { Attempt } from "../exam/session";
import { storage } from "../exam/storage";
import { KeyStatusIcon, IconChevron, IconClock, IconDownload, IconPrint, IconRestart, IconSend, IconWarn } from "../components/icons";

export type SendStatus = "idle" | "sending" | "success" | "failed";

const STATUS_BADGE: Record<string, { cls: string; label: string }> = {
  correct: { cls: "b-correct", label: "صحيحة" },
  partial: { cls: "b-partial", label: "جزئية" },
  wrong: { cls: "b-wrong", label: "خاطئة" },
  blank: { cls: "b-blank", label: "غير مجابة" },
};

function StatusBadge({ status, manual, graded }: { status: string; manual?: boolean; graded?: boolean }) {
  if (status === "pending") {
    return (
      <span className="badge b-manual">
        <KeyStatusIcon kind="pen" />
        بانتظار التصحيح اليدوي
      </span>
    );
  }
  const m = STATUS_BADGE[status] ?? STATUS_BADGE.blank;
  return (
    <span className={"badge " + m.cls}>
      {m.label}
      {manual && graded ? " (تصحيح يدوي)" : ""}
    </span>
  );
}

function KeyBadge({ b }: { b: Branch }) {
  const k = KEY_STATUS[b.keyStatus];
  return (
    <span className={"badge " + k.cls}>
      <KeyStatusIcon kind={k.icon} />
      {k.label}
    </span>
  );
}

export function Results({
  attempt,
  answers,
  manualScores,
  sendStatus,
  sendPending,
  onResend,
  onNewAttempt,
  onDownload,
  onPrint,
}: {
  attempt: Attempt;
  answers: Answers;
  manualScores: ManualScores;
  sendStatus: SendStatus;
  sendPending: boolean;
  onResend: () => void;
  onNewAttempt: () => void;
  onDownload: () => void;
  onPrint: () => void;
}) {
  const res = useMemo(() => computeResults(QUESTIONS, answers, manualScores), [answers, manualScores]);
  const lessons = useMemo(() => lessonTotals(res), [res]);

  const timeUsed = attempt.timeUsed || Math.round(((attempt.submittedAt ?? Date.now()) - attempt.startedAt) / 1000);
  const pct = Math.min(100, res.percent);

  return (
    <section className="view active" id="view-results">
      <div className="card res-hero">
        <div className="ring-wrap">
          <svg width="132" height="132" viewBox="0 0 132 132">
            <circle className="ring-bg" cx="66" cy="66" r="54" fill="none" strokeWidth="10" />
            <circle
              className="ring-fg"
              cx="66"
              cy="66"
              r="54"
              fill="none"
              strokeWidth="10"
              style={{
                stroke: res.finalized ? "var(--primary)" : "var(--warm)",
                strokeDasharray: 2 * Math.PI * 54,
                strokeDashoffset: 2 * Math.PI * 54 * (1 - pct / 100),
              }}
            />
          </svg>
          <div className="ring-center">
            <div>
              <div className="pct num">{fmt(res.percent)}%</div>
              <small>{res.finalized ? "النتيجة النهائية" : "نتيجة أولية"}</small>
            </div>
          </div>
        </div>
        <div className="res-info">
          <h2>{res.finalized ? "نتيجة الاختبار" : "نتيجة أولية – بانتظار التصحيح اليدوي"}</h2>
          <div className="res-name">الطالب: {attempt.name}</div>
          <div className="res-counts">
            <span className="count-chip c-correct">
              صحيحة <b className="num">{res.counts.correct}</b>
            </span>
            <span className="count-chip c-wrong">
              خاطئة <b className="num">{res.counts.wrong}</b>
            </span>
            {res.counts.partial > 0 && (
              <span className="count-chip c-partial">
                جزئية <b className="num">{res.counts.partial}</b>
              </span>
            )}
            <span className="count-chip c-blank">
              غير مجابة <b className="num">{res.counts.blank}</b>
            </span>
            {res.counts.pending > 0 && (
              <span className="count-chip c-pending">
                بانتظار التصحيح <b className="num">{res.counts.pending}</b>
              </span>
            )}
          </div>
          <div className="res-score-line">
            العلامة:{" "}
            <span className="num">
              {fmt(res.finalized ? res.totalEarned : res.autoEarned)} / {fmt(res.finalized ? res.totalMax : res.autoMax)}
            </span>
            {!res.finalized && (
              <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
                {" "}
                (تصحيح آلي) + <span className="num">{fmt(res.manualMax)}</span> علامة بانتظار التصحيح اليدوي
              </span>
            )}
            {res.finalized && (
              <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
                {" "}
                — التقدير: <b>{gradeLabel(res.percent)}</b>
              </span>
            )}
          </div>
          <div className="res-time">
            <IconClock />
            الوقت المستغرق: <span className="num">{mmss(timeUsed)}</span> من <span className="num">40:00</span>
            {attempt.submitReason === "time" ? " — سُلّم تلقائيًا لانتهاء الوقت" : ""}
          </div>
          {!res.finalized && (
            <div className="pending-banner">
              <IconWarn />
              <span>
                يتضمن الاختبار فرعًا من درس «العلماء الصغار» (الوحدة الثالثة) لا يتوفر له مفتاح إجابة رسمي معتمد في
                المصدر؛ لذلك لن تُحتسب علامة نهائية آلية له، ويُصحّح يدويًا من المعلم. تظهر العلامة النهائية هنا بعد
                اعتماد تصحيح المعلم في منطقة المعلم.
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="res-actions">
        <button type="button" className="btn btn-primary" id="downloadReport" onClick={onDownload}>
          <IconDownload />
          تنزيل التقرير (TXT)
        </button>
        <button type="button" className="btn btn-ghost" id="printResult" onClick={onPrint}>
          <IconPrint />
          طباعة النتيجة
        </button>
        <button type="button" className="btn btn-soft" id="newAttempt" onClick={onNewAttempt}>
          <IconRestart />
          محاولة جديدة
        </button>
      </div>

      <div
        className={"result-send-card " + sendStatus}
        id="sendCard"
        role="status"
        aria-live="polite"
      >
        <span className="send-dot" aria-hidden="true" />
        <span className="send-text">
          {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
          {sendStatus === "success" && <b>تم إرسال النتيجة إلى المعلّم بنجاح.</b>}
          {sendStatus === "failed" && (
            <>
              <b>تعذّر إرسال النتيجة الآن.</b> حُفظت المحاولة على هذا الجهاز، وستُعاد محاولة إرسالها تلقائيًا عند فتح
              الاختبار أو بزر الإرسال الآن.
            </>
          )}
          {sendStatus === "idle" && (sendPending ? "النتيجة محفوظة بانتظار إعادة الإرسال." : "النتيجة محفوظة على هذا الجهاز.")}
        </span>
        {(sendStatus === "failed" || sendPending) && (
          <button type="button" className="btn btn-ghost btn-sm" id="resendBtn" onClick={onResend} disabled={sendStatus === "sending"}>
            <IconSend />
            إعادة الإرسال الآن
          </button>
        )}
      </div>

      <LessonTable totals={lessons} />

      {res.per.map((p, qi) => {
        const sec = SECTIONS[p.q.section];
        const pendingHere = p.branches.some((x) => x.branch.keyStatus === "manual" && !x.grade.graded);
        return (
          <details className="card review-q" key={p.q.id} open={qi === 0}>
            <summary>
              <span className="rq-num num">{qi + 1}</span>
              <span className={"chip " + sec.cls} style={{ fontSize: 11, padding: "2px 10px" }}>
                {sec.label}
              </span>
              <span className="rq-title">{p.q.title}</span>
              <span className="rq-score num">
                {fmt(p.earned)} / {fmt(p.max)}
                {pendingHere ? " + يدوي" : ""}
              </span>
              <IconChevron className="chev" />
            </summary>
            <div className="review-body">
              {p.branches.map(({ branch: b, grade: g }, bi) => {
                const keyLbl =
                  b.keyStatus === "official"
                    ? "الإجابة المعتمدة"
                    : b.keyStatus === "proposed"
                      ? "الإجابة المقترحة"
                      : "إجابة استرشادية مقترحة";
                return (
                  <div className="rb" key={b.id}>
                    <div className="rb-head">
                      <span className="branch-letter">{BRANCH_LETTERS[bi]}</span>
                      <StatusBadge status={g.status} manual={g.manual} graded={g.graded} />
                      <KeyBadge b={b} />
                      <span className="branch-marks">
                        العلامة:{" "}
                        <span className="num">
                          {g.status === "pending" ? "—" : fmt(g.earned)} / {fmt(b.marks)}
                        </span>
                      </span>
                    </div>
                    <div className="rb-prompt">{b.prompt}</div>
                    <div className="rb-lines">
                      <div className="rb-line">
                        <span className="lbl lbl-you">إجابتك</span>
                        <span>
                          {b.keyStatus === "manual" && manualScores[b.id] !== undefined
                            ? `${answerText(b, answers[b.id])} (تصحيح المعلم: ${fmt(manualScores[b.id])} / ${fmt(b.marks)})`
                            : answerText(b, answers[b.id])}
                        </span>
                      </div>
                      <div className="rb-line">
                        <span className={"lbl lbl-key " + b.keyStatus}>{keyLbl}</span>
                        <span>{keyText(b)}</span>
                      </div>
                    </div>
                    <div className="rb-explain">
                      <span className="rule-tag">القاعدة</span>
                      <b>{b.rule}</b>
                      <br />
                      {b.explain}
                      {b.keyNote ? (
                        <>
                          <br />
                          <span style={{ fontSize: 12, color: "var(--secondary)" }}>{b.keyNote}</span>
                        </>
                      ) : null}
                      {b.whyWrong ? (
                        <>
                          <br />
                          <span style={{ fontSize: 12 }}>البدائل: {stripTags(b.whyWrong)}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
      <p className="p-note" style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 12 }}>
        إعداد: المهندس سومر شاهين — هاتف: 0930215022 · تصنيف الحالة:{" "}
        {Object.values(ANSWER_STATUS_AR).join(" · ")} · النتيجة محسوبة من {QUESTIONS.length} سؤالًا و
        {QUESTIONS.reduce((s, q) => s + q.branches.length, 0)} فرعًا.
      </p>
    </section>
  );
}

/* ---------------- جدول توزيع العلامات ---------------- */

export function LessonTable({ totals }: { totals: LessonTotal[] }) {
  return (
    <div className="card lesson-table" id="lessonTable">
      <div className="t-q-head">
        <h3>توزيع العلامات على الوحدات والدروس</h3>
        <span className="chip sec-grammar">درس واحد لكل فرع</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>الوحدة</th>
            <th>الدرس</th>
            <th>العلامة</th>
          </tr>
        </thead>
        <tbody>
          {totals.map((t) => (
            <tr key={t.id}>
              <td>{t.unit}</td>
              <td>{t.title}</td>
              <td className="num cell-score">
                {fmt(t.awarded)} / {fmt(t.max)}
              </td>
            </tr>
          ))}
          <tr className="lesson-total">
            <td colSpan={2}>المجموع النهائي (بلا احتساب مزدوج)</td>
            <td className="num cell-score">
              {fmt(totals.reduce((s, t) => s + t.awarded, 0))} / {fmt(totals.reduce((s, t) => s + t.max, 0))}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="lesson-note">
        كل فرع يُنسب إلى درس واحد فقط من دروس المصدر ({Object.keys(UNIT_LABELS).length} وحدات و{LESSONS.length} دروس)،
        فمجموع هذا الجدول يساوي العلامة النهائية الفعلية للاختبار ولا يُحتسب أي سؤال مشترك مرتين.
      </p>
    </div>
  );
}

/* ---------------- أدوات التقرير والطباعة (منطق المصدر) ---------------- */

export function downloadTxt(attempt: Attempt, answers: Answers, manualScores: ManualScores): string {
  const res = computeResults(QUESTIONS, answers, manualScores);
  const meta = {
    studentName: attempt.name,
    startAt: new Date(attempt.startedAt),
    submitAt: new Date(attempt.submittedAt ?? Date.now()),
    elapsedMs: (attempt.timeUsed || 0) * 1000,
  };
  const content = "\uFEFF" + buildReport(answers, res, meta);
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const safe = attempt.name.replace(/[\\/:*?"<>|]/g, "").trim().replace(/\s+/g, "-") || "طالب";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "تقرير-اختبار-العربية-الخامس-" + safe + ".txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return content;
}

/** ملاحظة الزمن المنسّق للاستخدام في الواجهة/الطباعة. */
export { formatDuration };

/** تحديث سجل المحاولة في أرشيف المعلم بعد أي تغيير (تصحيح يدوي). */
export function syncHistory(attempt: Attempt): void {
  const list = storage.loadArchive<Attempt>();
  const i = list.findIndex((a) => a.id === attempt.id);
  if (i >= 0) list[i] = attempt;
  else list.unshift(attempt);
  storage.saveArchive(list.slice(0, 40));
}

/** تصدير مساعد لأسئلة التقرير (يُستخدم في App.tsx أيضًا). */
export type { Question };
