/**
 * شاشة الاختبار — بنية المصدر نفسها (view-exam): شريط HUD لاصق، شريط تقدم،
 * لوحة تنقل، وبطاقة السؤال مع المقطع المعروض والفروع. الأنماط كلها من
 * exam.css الأصلي، ولا يُعرض أي جواب أو تلميح أثناء الحل (كما في المصدر).
 */
import { SECTIONS, BRANCH_LETTERS, OPT_LETTERS, type AnswerValue, type Answers, type Branch, type Question, type TfAnswer } from "../exam/types";
import { fmt, mmss, questionState, stripTags } from "../exam/grading";
import { QUESTIONS } from "../exam/questions";
import {
  IconBookOpen,
  IconCheck,
  IconClock,
  IconCross,
  IconNext,
  IconPenNib,
  IconPrev,
  IconSend,
} from "../components/icons";

const TOTAL_Q = QUESTIONS.length;

/* ---------------- عرض المقطع المعروض (renderStimulus في المصدر) ---------------- */

function StimulusView({ q }: { q: Question }) {
  const st = q.stimulus;
  if (!st) return null;
  return (
    <div className="stimulus">
      <div className="st-label">
        <IconBookOpen />
        {st.label}
      </div>
      {st.blocks.map((bl, i) =>
        bl.kind === "passage" ? (
          <div className="poem-block" key={i}>
            {bl.title && (
              <div className="st-label">
                <IconBookOpen />
                {bl.title}
              </div>
            )}
            {bl.paragraphs.map((p, pi) => (
              <p key={pi}>{p}</p>
            ))}
          </div>
        ) : (
          <div className="poem-block poem" key={i}>
            {bl.title && (
              <div className="st-label" style={{ justifyContent: "center" }}>
                <IconPenNib />
                {bl.title}
              </div>
            )}
            {bl.verses.map((v, vi) => (
              <div className="verse" key={vi}>
                <span>{v[0]}</span>
                <span className="sep">✦</span>
                <span>{v[1]}</span>
              </div>
            ))}
            {bl.poet && <div className="poet">{bl.poet}</div>}
          </div>
        ),
      )}
    </div>
  );
}

/* ---------------- عرض فرع واحد (renderBranch في المصدر) ---------------- */

function BranchView({
  b,
  bi,
  value,
  onAnswer,
}: {
  b: Branch;
  bi: number;
  value: AnswerValue;
  onAnswer: (id: string, v: AnswerValue) => void;
}) {
  let body: React.ReactNode = null;
  switch (b.type) {
    case "mcq":
      body = (
        <div className="opts">
          {b.options.map((op, i) => (
            <button
              type="button"
              key={i}
              className={"opt" + (value === i ? " selected" : "")}
              onClick={() => onAnswer(b.id, i)}
              aria-pressed={value === i}
            >
              <span className="opt-letter">{OPT_LETTERS[i]}</span>
              <span>{op}</span>
            </button>
          ))}
        </div>
      );
      break;
    case "wordpick":
      body = (
        <div className="word-chips">
          {b.words.map((w, i) => (
            <button
              type="button"
              key={i}
              className={"word-chip" + (value === i ? " selected" : "")}
              onClick={() => onAnswer(b.id, i)}
              aria-pressed={value === i}
            >
              {w}
            </button>
          ))}
        </div>
      );
      break;
    case "fill":
      body = (
        <input
          type="text"
          className="fill-input"
          value={typeof value === "string" ? value : ""}
          placeholder="اكتب الإجابة هنا"
          autoComplete="off"
          aria-label={stripTags(b.prompt)}
          onChange={(e) => onAnswer(b.id, e.target.value)}
        />
      );
      break;
    case "open":
      body = (
        <textarea
          className="fill-input"
          placeholder="اكتب إجابتك هنا..."
          aria-label={stripTags(b.prompt)}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onAnswer(b.id, e.target.value)}
        />
      );
      break;
    case "tf": {
      const tf: TfAnswer = value && typeof value === "object" ? (value as TfAnswer) : {};
      body = (
        <>
          <div className="tf-row">
            <button
              type="button"
              className={"tf-btn" + (tf.judge === "صح" ? " selected" : "")}
              onClick={() =>
                onAnswer(b.id, { judge: "صح", fix: tf.judge === "صح" ? tf.fix : undefined })
              }
              aria-pressed={tf.judge === "صح"}
            >
              <IconCheck />
              صح
            </button>
            <button
              type="button"
              className={"tf-btn" + (tf.judge === "خطأ" ? " selected" : "")}
              onClick={() =>
                onAnswer(b.id, { judge: "خطأ", fix: tf.judge === "خطأ" ? tf.fix : undefined })
              }
              aria-pressed={tf.judge === "خطأ"}
            >
              <IconCross />
              خطأ
            </button>
          </div>
          {!b.isTrue && tf.judge === "خطأ" && (
            <div className="fix-area">
              <div className="fix-label">اختر التصحيح المناسب للعبارة:</div>
              <div className="opts">
                {b.fixes.map((f, i) => (
                  <button
                    type="button"
                    key={i}
                    className={"opt" + (tf.fix === i ? " selected" : "")}
                    onClick={() => onAnswer(b.id, { judge: "خطأ", fix: i })}
                    aria-pressed={tf.fix === i}
                  >
                    <span className="opt-letter">{OPT_LETTERS[i]}</span>
                    <span>{f}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      );
      break;
    }
    case "classify": {
      const map = (value && typeof value === "object" ? value : {}) as Record<number, number>;
      body = (
        <div className="classify-grid">
          {b.items.map((it, i) => (
            <div className="classify-row" key={i}>
              <span className="classify-item">{it.text}</span>
              <span className="cat-btns">
                {b.categories.map((c, ci) => (
                  <button
                    type="button"
                    key={ci}
                    className={"cat-btn" + (map[i] === ci ? " selected" : "")}
                    onClick={() => {
                      const next = { ...map };
                      if (next[i] === ci) delete next[i];
                      else next[i] = ci;
                      onAnswer(b.id, next);
                    }}
                    aria-pressed={map[i] === ci}
                  >
                    {c}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </div>
      );
      break;
    }
    case "slots": {
      const map = (value && typeof value === "object" ? value : {}) as Record<number, number>;
      body = (
        <div className="slots-grid">
          {b.slots.map((sl, i) => (
            <div className="slot-row" key={i}>
              <span className="slot-label">{sl.label}</span>
              <select
                value={map[i] !== undefined ? String(map[i]) : ""}
                aria-label={sl.label}
                onChange={(e) => {
                  const next = { ...map };
                  if (e.target.value === "") delete next[i];
                  else next[i] = Number(e.target.value);
                  onAnswer(b.id, next);
                }}
              >
                <option value="">اختر من كلمات الجملة…</option>
                {b.bank.map((w, wi) => (
                  <option value={wi} key={wi}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      );
      break;
    }
  }

  return (
    <div className="branch">
      <div className="branch-head">
        <span className="branch-letter">{BRANCH_LETTERS[bi]}</span>
        <span className="branch-marks">
          <span className="num">{fmt(b.marks)}</span> علامة
        </span>
      </div>
      <p className="branch-prompt">{b.prompt}</p>
      {body}
    </div>
  );
}

/* ---------------- بطاقة السؤال ---------------- */

function QuestionCard({ q, answers, onAnswer }: { q: Question; answers: Answers; onAnswer: (id: string, v: AnswerValue) => void }) {
  return (
    <>
      <div className="q-head">
        <h3 className="q-title">{q.title}</h3>
      </div>
      <div className="q-ref">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        {q.studentRef}
      </div>
      <StimulusView q={q} />
      {q.branches.map((b, i) => (
        <BranchView key={b.id} b={b} bi={i} value={answers[b.id]} onAnswer={onAnswer} />
      ))}
    </>
  );
}

/* ---------------- الشاشة ---------------- */

export function Exam({
  answers,
  qIndex,
  remain,
  saving,
  onGo,
  onAnswer,
  onSubmit,
}: {
  answers: Answers;
  qIndex: number;
  remain: number;
  saving: boolean;
  onGo: (i: number) => void;
  onAnswer: (id: string, v: AnswerValue) => void;
  onSubmit: () => void;
}) {
  const q = QUESTIONS[Math.min(Math.max(qIndex, 0), TOTAL_Q - 1)];
  const sec = SECTIONS[q.section];
  const states = QUESTIONS.map((x) => questionState(x, answers));
  const fullCount = states.filter((s) => s === "full").length;

  return (
    <section className="view active" id="view-exam">
      <div className="card exam-hud">
        <div className="hud-top">
          <span className="hud-q">
            السؤال <span className="num" id="hudNum">{qIndex + 1}</span> من <span className="num">{TOTAL_Q}</span>
          </span>
          <span className={"chip " + sec.cls} id="hudSection">
            <span className="dot" style={{ background: sec.color }} />
            {sec.label}
          </span>
          <span className={"timer-chip" + (remain <= 300 ? " low" : "")} id="timerChip">
            <IconClock />
            <span className="num" id="timerText">
              {mmss(remain)}
            </span>
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" id="progressFill" style={{ width: `${(fullCount / TOTAL_Q) * 100}%` }} />
        </div>
        <div className="hud-sub">
          <span>
            أجبت عن <b className="num" id="answeredCount">{fullCount}</b> من <span className="num">{TOTAL_Q}</span>
          </span>
          <span className={"save-dot" + (saving ? " flash" : "")} id="saveDot">
            <i />
            حفظ تلقائي
          </span>
          <div className="palette" id="palette" role="navigation" aria-label="التنقل بين الأسئلة">
            {states.map((s, i) => (
              <button
                type="button"
                key={i}
                className={"pal-btn " + s + (i === qIndex ? " current" : "")}
                onClick={() => onGo(i)}
                aria-label={"السؤال " + (i + 1)}
                aria-current={i === qIndex ? "step" : undefined}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card q-card" id="qCard">
        <QuestionCard q={q} answers={answers} onAnswer={onAnswer} />
      </div>

      <div className="exam-nav">
        <button type="button" className="btn btn-ghost" id="prevBtn" disabled={qIndex === 0} onClick={() => onGo(qIndex - 1)}>
          <IconPrev />
          السابق
        </button>
        <button
          type="button"
          className="btn btn-soft"
          id="nextBtn"
          disabled={qIndex === TOTAL_Q - 1}
          onClick={() => onGo(qIndex + 1)}
        >
          التالي
          <IconNext />
        </button>
        <span className="spacer" />
        <button type="button" className="btn submit-btn" id="submitBtn" onClick={onSubmit}>
          <IconSend />
          تسليم الاختبار
        </button>
      </div>
    </section>
  );
}
