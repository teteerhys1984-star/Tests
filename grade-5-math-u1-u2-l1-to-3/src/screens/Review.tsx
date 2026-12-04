import type { AnswerValue } from "../data/types";
import { QUESTIONS } from "../data/exam";
import { K, timeTex } from "../lib/math";
import { QuestionView } from "../components/QuestionView";
import { ContactBar, Logo } from "../components/Shared";
import { IconClock, IconSend, IconUser } from "../components/Icons";

function branchAnswered(b: (typeof QUESTIONS)[number]["branches"][number], ans: AnswerValue | undefined): boolean {
  if (ans === undefined || ans === null) return false;
  if (b.kind === "fill") return Array.isArray(ans) && (ans as string[]).some((s) => String(s).trim() !== "");
  if (b.kind === "order") return Array.isArray(ans);
  return true;
}

export function Review({
  name,
  elapsed,
  answers,
  onBack,
  onConfirm,
}: {
  name: string;
  elapsed: number;
  answers: Record<string, AnswerValue>;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const totalBranches = QUESTIONS.reduce((s, x) => s + x.branches.length, 0);
  let answered = 0;
  const unanswered: string[] = [];
  for (const q of QUESTIONS) {
    for (const b of q.branches) {
      if (branchAnswered(b, answers[b.id])) answered++;
      else unanswered.push(`السؤال ${q.n} (${b.label})`);
    }
  }
  const remaining = totalBranches - answered;
  return (
    <div className="screen results-screen">
      <header className="results-head">
        <Logo />
        <span className="head-chip name-chip">
          <IconUser size={15} /> <span className="name-text">{name}</span>
        </span>
        <span className="head-chip timer-chip" title="الوقت المنقضي">
          <IconClock size={15} /> <K t={timeTex(elapsed)} />
        </span>
      </header>

      <section className="card summary-card reveal">
        <div className="summary-info">
          <span className="eyebrow">مراجعة قبل التسليم</span>
          <h1 className="summary-name">راجعي إجاباتك قبل التسليم</h1>
          <p className="summary-time">
            أجبت عن <K t={String(answered)} /> من <K t={String(totalBranches)} /> فرعاً.
            {remaining > 0 ? (
              <>
                {" "}
                تبقّى <K t={String(remaining)} /> فرع بلا إجابة: {unanswered.join("، ")} — يمكنك التسليم كما هي،
                وستُحتسب غير المجابة صفراً.
              </>
            ) : (
              " أجبت عن جميع الفروع."
            )}
          </p>
          <p className="summary-time">لن تظهر العلامة ولا الحلول إلا بعد تأكيد التسليم.</p>
        </div>
        <div className="summary-actions">
          <button type="button" className="primary-btn" onClick={onConfirm}>
            <IconSend size={17} /> تأكيد التسليم
          </button>
          <button type="button" className="ghost-btn" onClick={onBack}>
            العودة إلى الأسئلة
          </button>
        </div>
      </section>

      <div className="review-list">
        <h2 className="review-heading">إجاباتك الحالية</h2>
        {QUESTIONS.map((q, i) => (
          <div key={q.id} className="reveal" style={{ animationDelay: `${Math.min(i * 60, 400)}ms` }}>
            <QuestionView q={q} mode="exam" answers={answers} />
          </div>
        ))}
      </div>

      <ContactBar />
    </div>
  );
}
