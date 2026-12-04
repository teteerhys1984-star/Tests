import { cn } from "../utils/cn";
import type { AnswerValue, Branch } from "../data/types";
import { QUESTIONS } from "../data/exam";
import { K, timeTex } from "../lib/math";
import { QuestionView } from "../components/QuestionView";
import { Logo, SoundButton } from "../components/Shared";
import { IconClock, IconNext, IconPrev, IconSend, IconUser } from "../components/Icons";

function branchAnswered(b: Branch, ans: AnswerValue | undefined): boolean {
  if (ans === undefined || ans === null) return false;
  if (b.kind === "fill") return Array.isArray(ans) && (ans as string[]).some((s) => String(s).trim() !== "");
  if (b.kind === "order") return Array.isArray(ans);
  return true;
}

export function Exam({
  name,
  elapsed,
  idx,
  answers,
  onAnswer,
  onNav,
  onSubmit,
  muted,
  onToggleSound,
}: {
  name: string;
  elapsed: number;
  idx: number;
  answers: Record<string, AnswerValue>;
  onAnswer: (id: string, v: AnswerValue) => void;
  onNav: (i: number) => void;
  onSubmit: () => void;
  muted: boolean;
  onToggleSound: () => void;
}) {
  const q = QUESTIONS[idx];
  const totalBranches = QUESTIONS.reduce((s, x) => s + x.branches.length, 0);
  let answeredBranches = 0;
  const qStatus = QUESTIONS.map((x) => {
    const done = x.branches.filter((b) => branchAnswered(b, answers[b.id])).length;
    answeredBranches += done;
    return done === x.branches.length ? "full" : done > 0 ? "partial" : "empty";
  });
  const fullCount = qStatus.filter((s) => s === "full").length;
  const pct = Math.round((answeredBranches / totalBranches) * 100);

  return (
    <div className="screen exam-screen">
      <header className="exam-head">
        <div className="exam-head-inner">
          <Logo small />
          <div className="exam-head-chips">
            <span className="head-chip name-chip">
              <IconUser size={15} /> <span className="name-text">{name}</span>
            </span>
            <span className="head-chip timer-chip" title="الوقت المنقضي">
              <IconClock size={15} /> <K t={timeTex(elapsed)} />
            </span>
            <SoundButton muted={muted} onToggle={onToggleSound} />
          </div>
        </div>
        <div className="progress-row">
          <div className="progress-info">
            <span>الأسئلة المكتملة</span>
            <span className="progress-count">
              <K t={String(fullCount)} /> / <K t="10" />
            </span>
          </div>
          <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-fill" style={{ width: pct + "%" }} />
          </div>
          <span className="autosave">
            <span className="save-dot" /> حفظ تلقائي
          </span>
        </div>
      </header>

      <div className="exam-body">
        <nav className="qpills" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((x, i) => (
            <button
              key={x.id}
              type="button"
              onClick={() => onNav(i)}
              className={cn("qpill", i === idx && "qpill-current", qStatus[i] === "full" && "qpill-full", qStatus[i] === "partial" && "qpill-partial")}
              aria-label={`السؤال ${x.n}`}
              aria-current={i === idx ? "true" : undefined}
            >
              <K t={String(x.n)} />
            </button>
          ))}
        </nav>

        <main className="exam-main">
          <QuestionView key={q.id} q={q} mode="exam" answers={answers} onAnswer={onAnswer} />
        </main>
      </div>

      <footer className="exam-foot">
        <div className="exam-foot-inner">
          <button type="button" className="ghost-btn nav-btn" disabled={idx === 0} onClick={() => onNav(idx - 1)}>
            <IconPrev size={17} /> السابق
          </button>
          <button type="button" className="primary-btn submit-btn" onClick={onSubmit}>
            <IconSend size={17} /> تسليم الاختبار
          </button>
          <button type="button" className="ghost-btn nav-btn" disabled={idx === QUESTIONS.length - 1} onClick={() => onNav(idx + 1)}>
            التالي <IconNext size={17} />
          </button>
        </div>
      </footer>
    </div>
  );
}
