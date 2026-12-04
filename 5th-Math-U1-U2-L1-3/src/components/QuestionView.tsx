import { cn } from "../utils/cn";
import type { AnswerValue, Branch, BranchResult, Question, QuestionResult } from "../data/types";
import { K, MathText, fmt } from "../lib/math";
import { OPTION_LETTERS } from "../data/exam";
import { Fig } from "./figures";
import { IconCheck, IconX, IconUp, IconDown, IconBook, IconSparkle } from "./Icons";

type Mode = "exam" | "review" | "teacher";

interface BranchProps {
  b: Branch;
  mode: Mode;
  answer: AnswerValue | undefined;
  onAnswer?: (id: string, v: AnswerValue) => void;
  br?: BranchResult;
}

/* ---------- ترويسة الفرع ---------- */
function BranchHeader({ b }: { b: Branch }) {
  return (
    <div className="branch-head">
      <span className="branch-label">({b.label})</span>
      <span className="branch-marks">
        العلامات: <K t={String(b.marks)} />
      </span>
      <p className="branch-prompt">
        <MathText text={b.prompt} />
      </p>
      {b.figures?.map((f) => (
        <Fig key={f} id={f} compact className="branch-figure" />
      ))}
    </div>
  );
}

/* ---------- عرض الإجابة الصحيحة ---------- */
function CorrectDisplay({ b }: { b: Branch }) {
  if (b.kind === "mcq") {
    const o = b.options[b.correct];
    if (o.figure) return <Fig id={o.figure} compact className="inline-fig" />;
    if (o.tex) return <K t={o.tex} />;
    return <MathText text={o.text ?? ""} />;
  }
  if (b.kind === "tf") return <span className="word-ans">{b.correct ? "صح" : "خطأ"}</span>;
  if (b.kind === "fill")
    return (
      <span className="fill-ans">
        {b.blanks.map((bl, i) => (
          <span key={i} className="fill-ans-item">
            <K t={fmt(bl.answer)} />
            {bl.unitTex && <K t={bl.unitTex} className="unit" />}
          </span>
        ))}
      </span>
    );
  return <K t={b.correct.map((i) => b.items[i]).join(" < ")} />;
}

function StudentDisplay({ b, br }: { b: Branch; br?: BranchResult }) {
  if (!br || br.status === "blank") return <span className="word-ans muted">لم تُجب</span>;
  if (b.kind === "mcq") {
    if (br.studentWord) return <MathText text={br.studentWord} />;
    if (br.studentTex) return <K t={br.studentTex} />;
  }
  if (br.studentWord) return <span className="word-ans">{br.studentWord}</span>;
  if (br.studentTex) return <K t={br.studentTex} />;
  return <span className="word-ans muted">لم تُجب</span>;
}

const STATUS_META: Record<string, { label: string; cls: string }> = {
  correct: { label: "صحيحة", cls: "st-correct" },
  partial: { label: "جزئية", cls: "st-partial" },
  wrong: { label: "خاطئة", cls: "st-wrong" },
  blank: { label: "غير مجابة", cls: "st-blank" },
};

/* ---------- كتلة المراجعة والحل ---------- */
function ReviewBlock({ b, br, mode }: { b: Branch; br?: BranchResult; mode: Mode }) {
  const meta = STATUS_META[br?.status ?? "blank"];
  return (
    <div className="branch-review">
      <div className="ans-grid">
        {mode !== "teacher" && (
          <div className="ans-cell">
            <span className="ans-key">إجابتك</span>
            <span className="ans-val">
              <StudentDisplay b={b} br={br} />
            </span>
          </div>
        )}
        <div className="ans-cell ans-correct">
          <span className="ans-key">الإجابة الصحيحة</span>
          <span className="ans-val">
            <CorrectDisplay b={b} />
          </span>
        </div>
        <div className={cn("ans-cell ans-score", br ? meta.cls : "st-info")}>
          {br ? (
            <>
              <span className="ans-key">
                <span className={cn("status-chip", meta.cls)}>{meta.label}</span>
              </span>
              <span className="ans-val">
                <K t={String(br.earned)} /> <span className="score-sep">/</span> <K t={String(b.marks)} />
              </span>
            </>
          ) : (
            <>
              <span className="ans-key">العلامات</span>
              <span className="ans-val">
                <K t={String(b.marks)} />
              </span>
            </>
          )}
        </div>
      </div>
      {br?.note && <p className="partial-note">علامة جزئية: {br.note}</p>}
      {mode === "teacher" && !br && b.kind === "fill" && b.blanks.length > 1 && (
        <p className="partial-note">
          توزيع العلامات: <K t={String(b.perBlank?.[0] ?? b.marks / b.blanks.length)} /> لكل فراغ صحيح.
        </p>
      )}
      {mode === "teacher" && !br && b.kind === "order" && (
        <p className="partial-note">
          العلامات الجزئية: <K t={String(b.perPosition)} /> لكل عدد في موضعه الصحيح.
        </p>
      )}
      {mode === "teacher" && !br && b.kind === "fill" && b.partial && (
        <p className="partial-note">
          العلامات الجزئية: <K t={String(b.partial.marks)} /> — {b.partial.note}.
        </p>
      )}
      <div className="solution-box">
        <h4 className="solution-title">
          <IconSparkle size={15} /> الحل خطوة بخطوة
        </h4>
        <ol className="solution-steps">
          {b.solution.map((s, i) => (
            <li key={i}>
              <MathText text={s} />
            </li>
          ))}
        </ol>
        <p className="rule-line">
          <IconBook size={14} /> <span className="rule-key">القاعدة:</span> <MathText text={b.rule} />
        </p>
        {mode === "teacher" && b.mistakes.length > 0 && (
          <div className="mistakes-box">
            <span className="mistakes-key">أخطاء شائعة متوقعة:</span>
            <ul>
              {b.mistakes.map((m, i) => (
                <li key={i}>
                  <MathText text={m} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- اختيار من متعدد ---------- */
function McqInput({ b, mode, answer, onAnswer }: BranchProps & { b: Extract<Branch, { kind: "mcq" }> }) {
  const picked = typeof answer === "number" ? answer : undefined;
  const isReview = mode !== "exam";
  return (
    <div className={cn("opt-grid", b.options.some((o) => o.figure) && "opt-grid-fig")}>
      {b.options.map((o, i) => {
        const selected = picked === i;
        const isCorrect = i === b.correct;
        const showWrong = isReview && selected && !isCorrect;
        const showCorrect = isReview && isCorrect;
        return (
          <button
            key={i}
            type="button"
            disabled={isReview}
            onClick={() => onAnswer?.(b.id, i)}
            className={cn("opt", selected && !isReview && "opt-selected", showCorrect && "opt-correct", showWrong && "opt-wrong")}
            aria-pressed={selected}
          >
            <span className="opt-letter">{OPTION_LETTERS[i]}</span>
            <span className="opt-content">
              {o.figure ? <Fig id={o.figure} compact /> : o.tex ? <K t={o.tex} /> : <MathText text={o.text ?? ""} />}
            </span>
            {showCorrect && <IconCheck size={17} className="opt-mark ok" />}
            {showWrong && <IconX size={17} className="opt-mark bad" />}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- صح أو خطأ ---------- */
function TfInput({ b, mode, answer, onAnswer }: BranchProps & { b: Extract<Branch, { kind: "tf" }> }) {
  const picked = typeof answer === "boolean" ? answer : undefined;
  const isReview = mode !== "exam";
  const btn = (val: boolean, label: string) => {
    const selected = picked === val;
    const isCorrect = val === b.correct;
    return (
      <button
        type="button"
        disabled={isReview}
        onClick={() => onAnswer?.(b.id, val)}
        className={cn(
          "tf-btn",
          selected && !isReview && "opt-selected",
          isReview && isCorrect && "opt-correct",
          isReview && selected && !isCorrect && "opt-wrong"
        )}
        aria-pressed={selected}
      >
        {val ? <IconCheck size={18} /> : <IconX size={18} />}
        {label}
      </button>
    );
  };
  return (
    <div className="tf-grid">
      {btn(true, "صح")}
      {btn(false, "خطأ")}
    </div>
  );
}

/* ---------- أدخل قيمة في فراغ ---------- */
function sanitize(v: string): string {
  return v
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^0-9,\s]/g, "");
}

function BlankInput({ b, i, value, onChange, disabled }: { b: Extract<Branch, { kind: "fill" }>; i: number; value: string; onChange: (v: string) => void; disabled: boolean }) {
  const unit = b.blanks[i]?.unitTex;
  return (
    <span className="blank-wrap">
      <input
        className="blank-input"
        dir="ltr"
        inputMode="numeric"
        autoComplete="off"
        placeholder="…"
        aria-label={`الفراغ ${i + 1}`}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(sanitize(e.target.value))}
      />
      {unit && <K t={unit} className="unit" />}
    </span>
  );
}

function FillInput({ b, mode, answer, onAnswer }: BranchProps & { b: Extract<Branch, { kind: "fill" }> }) {
  const arr = Array.isArray(answer) ? (answer as string[]) : [];
  const disabled = mode !== "exam";
  const set = (i: number, v: string) => {
    const next = b.blanks.map((_, j) => (j === i ? v : arr[j] ?? ""));
    onAnswer?.(b.id, next);
  };
  if (b.layout) {
    return (
      <div className="fill-layout" dir="ltr">
        {b.layout.map((seg, k) =>
          seg.t === "blank" ? (
            <BlankInput key={k} b={b} i={seg.i} value={arr[seg.i] ?? ""} onChange={(v) => set(seg.i, v)} disabled={disabled} />
          ) : seg.t === "math" ? (
            <K key={k} t={seg.v} />
          ) : (
            <span key={k} dir="rtl" className="layout-text">
              {seg.v}
            </span>
          )
        )}
      </div>
    );
  }
  return (
    <div className="fill-rows">
      {b.blanks.map((_, i) => (
        <div key={i} className="fill-row">
          {b.blanks.length > 1 && <span className="fill-index"><K t={String(i + 1)} /></span>}
          <BlankInput b={b} i={i} value={arr[i] ?? ""} onChange={(v) => set(i, v)} disabled={disabled} />
        </div>
      ))}
    </div>
  );
}

/* ---------- ترتيب ---------- */
function OrderInput({ b, mode, answer, onAnswer }: BranchProps & { b: Extract<Branch, { kind: "order" }> }) {
  const perm = Array.isArray(answer) ? (answer as number[]) : b.initial;
  const disabled = mode !== "exam";
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= perm.length) return;
    const next = [...perm];
    [next[i], next[j]] = [next[j], next[i]];
    onAnswer?.(b.id, next);
  };
  return (
    <div className="order-box">
      {!disabled && <p className="order-hint">استخدمي السهمين لتحريك كل عدد إلى موضعه الصحيح (من الأصغر في الأعلى إلى الأكبر في الأسفل).</p>}
      <ol className="order-list">
        {perm.map((itemIdx, pos) => (
          <li key={pos} className="order-item">
            <span className="order-pos">
              <K t={String(pos + 1)} />
            </span>
            <span className="order-val">
              <K t={b.items[itemIdx]} />
            </span>
            {!disabled && (
              <span className="order-ctrl">
                <button type="button" className="order-btn" disabled={pos === 0} onClick={() => move(pos, -1)} aria-label="تحريك لأعلى">
                  <IconUp size={16} />
                </button>
                <button type="button" className="order-btn" disabled={pos === perm.length - 1} onClick={() => move(pos, 1)} aria-label="تحريك لأسفل">
                  <IconDown size={16} />
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- الفرع ---------- */
function BranchView(props: BranchProps) {
  const { b, mode, br } = props;
  return (
    <div className={cn("branch", mode !== "exam" && "branch-review-mode")}>
      <BranchHeader b={b} />
      {b.kind === "mcq" && <McqInput {...props} b={b} />}
      {b.kind === "tf" && <TfInput {...props} b={b} />}
      {b.kind === "fill" && <FillInput {...props} b={b} />}
      {b.kind === "order" && <OrderInput {...props} b={b} />}
      {mode !== "exam" && <ReviewBlock b={b} br={br} mode={mode} />}
    </div>
  );
}

/* ---------- السؤال ---------- */
export function QuestionView({
  q,
  mode,
  answers,
  onAnswer,
  result,
}: {
  q: Question;
  mode: Mode;
  answers?: Record<string, AnswerValue>;
  onAnswer?: (id: string, v: AnswerValue) => void;
  result?: QuestionResult;
}) {
  const total = q.branches.reduce((s, b) => s + b.marks, 0);
  const diffCls = q.difficulty === "سهل" ? "diff-easy" : q.difficulty === "متوسط" ? "diff-mid" : "diff-adv";
  return (
    <article className={cn("question-card card", mode === "exam" && "question-enter")}>
      <header className="question-top">
        <span className="question-num">
          <K t={String(q.n)} />
        </span>
        <div className="question-titles">
          <h2 className="question-title">{q.title}</h2>
          <p className="question-topic">{q.topic}</p>
        </div>
        <div className="question-meta">
          <span className={cn("diff-chip", diffCls)}>{q.difficulty}</span>
          <span className="marks-chip">
            <K t={String(total)} /> علامة
          </span>
          {mode !== "exam" && result && (
            <span className="earned-chip">
              <K t={String(result.earned)} /> / <K t={String(result.max)} />
            </span>
          )}
        </div>
      </header>

      <p className="question-stem">
        <MathText text={q.stem} />
      </p>

      {q.figures && q.figures.length > 0 && (
        <div className={cn("question-figures", q.figures.length > 1 && "figures-pair")}>
          {q.figures.map((f) => (
            <Fig key={f.id} id={f.id} caption={f.caption} />
          ))}
        </div>
      )}

      <div className="branches">
        {q.branches.map((b) => (
          <BranchView
            key={b.id}
            b={b}
            mode={mode}
            answer={answers?.[b.id]}
            onAnswer={onAnswer}
            br={result?.branches.find((x) => x.branchId === b.id)}
          />
        ))}
      </div>

      {mode === "teacher" && (
        <footer className="question-ref">
          <IconBook size={15} />
          <div>
            <span className="ref-line">
              <strong>المرجع:</strong> {q.ref.unit} — {q.ref.lesson} — صفحات <K t={q.ref.pages} />
            </span>
            <span className="ref-line ref-files">
              <strong>ملف المصدر في المستودع:</strong> <span dir="ltr">{q.ref.files.join("  •  ")}</span>
            </span>
          </div>
        </footer>
      )}
    </article>
  );
}
