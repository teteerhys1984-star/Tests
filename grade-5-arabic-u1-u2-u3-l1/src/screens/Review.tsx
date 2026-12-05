/**
 * مراجعة الإجابات قبل التسليم.
 *
 * لا تعرض هذه الشاشة أي إجابة صحيحة ولا أي شرح (لا تسريب للمفاتيح قبل التسليم)،
 * وإنما: عدد الأسئلة المجابة، وكل سؤال مع فروعه وما اختاره الطالب، وتنبيه
 * بالأسئلة غير المكتملة، وزر انتقال إلى السؤال مباشرة.
 */
import { QUESTIONS } from "../exam/questions";
import { SECTIONS, BRANCH_LETTERS, type Answers, type Branch } from "../exam/types";
import { answerText, questionState } from "../exam/grading";
import { IconCheck, IconCross, IconInfo, IconWarn } from "../components/icons";

const QUESTION_COUNT = QUESTIONS.length;

export function Review({
  answers,
  remain,
  onClose,
  onGo,
  onConfirm,
}: {
  answers: Answers;
  remain: string;
  onClose: () => void;
  onGo: (i: number) => void;
  onConfirm: () => void;
}) {
  const states = QUESTIONS.map((q) => questionState(q, answers));
  const full = states.filter((s) => s === "full").length;
  const partial = states.filter((s) => s === "partial").length;
  const none = states.filter((s) => s === "none").length;

  return (
    <div className="modal-overlay open" id="reviewModal" role="dialog" aria-modal="true" aria-label="مراجعة الإجابات قبل التسليم">
      <div className="review-modal">
        <div className="rv-head">
          <h3>
            <IconInfo />
            مراجعة الإجابات قبل التسليم
          </h3>
          <span className="chip sec-grammar">
            الوقت المتبقي <span className="num">{remain}</span>
          </span>
        </div>
        <div className="rv-counts">
          <span className="count-chip c-correct">
            مكتملة <b className="num">{full}</b>
          </span>
          <span className="count-chip c-partial">
            ناقصة <b className="num">{partial}</b>
          </span>
          <span className="count-chip c-blank">
            غير مجابة <b className="num">{none}</b>
          </span>
        </div>
        {none + partial > 0 && (
          <div className="rv-warn">
            <IconWarn />
            <span>
              {none > 0 && `لم تُجب عن ${none} سؤال؛ `}
              {partial > 0 && `وهناك ${partial} سؤال ناقص بعض فروعه. `}
              يمكنك الرجوع وإكمالها قبل التسليم.
            </span>
          </div>
        )}
        <div className="rv-list">
          {QUESTIONS.map((q, i) => {
            const st = states[i];
            const sec = SECTIONS[q.section];
            return (
              <div className="rv-item" key={q.id}>
                <div className="rv-item-head">
                  <span className="rq-num num">{i + 1}</span>
                  <span className={"chip " + sec.cls} style={{ fontSize: 11, padding: "2px 10px" }}>
                    {sec.label}
                  </span>
                  <span className="rq-title">{q.title}</span>
                  <span className={"rv-state rv-" + st}>
                    {st === "full" ? (
                      <>
                        <IconCheck /> مكتمل
                      </>
                    ) : st === "partial" ? (
                      <>
                        <IconInfo /> ناقص
                      </>
                    ) : (
                      <>
                        <IconCross /> غير مجابة
                      </>
                    )}
                  </span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => onGo(i)}>
                    فتح السؤال
                  </button>
                </div>
                <div className="rv-branches">
                  {q.branches.map((b: Branch, bi: number) => (
                    <div className="rv-branch" key={b.id}>
                      <span className="branch-letter">{BRANCH_LETTERS[bi]}</span>
                      <span className="rv-branch-text">{answerText(b, answers[b.id])}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" id="confirmSubmit" onClick={onConfirm}>
            تأكيد التسليم
          </button>
          <button type="button" className="btn btn-ghost" id="backToExam" onClick={onClose}>
            العودة إلى الاختبار
          </button>
        </div>
        <div className="tech-note">
          بعد التسليم تُعرض النتيجة والتقرير ولا يمكن تعديل الإجابات. السؤال اليدوي في الاختبار (حرّ التعبير) يُصحح
          من المعلم، وتظهر النتيجة النهائية بعد اعتماد تصحيحه.
        </div>
      </div>
      <span hidden>{QUESTION_COUNT}</span>
    </div>
  );
}
