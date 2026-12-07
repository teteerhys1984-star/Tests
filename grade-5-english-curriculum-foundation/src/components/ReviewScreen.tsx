import { QUESTIONS, QuestionPart } from "../data/quiz";
import { PartAnswer, countAnsweredParts, isPartAnswered, keyOf, totalPartsCount } from "../lib/scoring";
import { ExamState } from "../lib/storage";
import ContactBar from "./ContactBar";
import { ArrowBackIcon, CheckIcon, LogoMark, MinusIcon, PencilIcon, VolumeOffIcon, VolumeOnIcon } from "./icons";

const LETTERS = ["A", "B", "C", "D"];

interface Props {
  state: ExamState;
  muted: boolean;
  onToggleMute: () => void;
  onEditQuestion: (index: number) => void;
  onBackToTest: () => void;
  onConfirmSubmit: () => void;
}

function previewAnswer(part: QuestionPart, answer: PartAnswer | undefined): string {
  if (!answer || !isPartAnswered(answer)) return "— لم تتم الإجابة بعد —";
  const t = part.type;
  switch (t.kind) {
    case "mcq": {
      const v = answer.kind === "mcq" ? answer.value : null;
      return v === null ? "—" : `${LETTERS[v]}. ${t.options[v]}`;
    }
    case "fill": {
      const vals = answer.kind === "fill" ? answer.values : [];
      return t.items
        .map((it, i) => `${i + 1}) ${it.before}[${(vals[i] ?? "").trim() || "___"}]${it.after}`)
        .join("  ·  ");
    }
    case "match": {
      const sels = answer.kind === "match" ? answer.selections : [];
      return t.left
        .map((l, i) => {
          const sel = sels[i];
          return `${l} → ${sel === null || sel === undefined ? "___" : t.rightOptions[sel]}`;
        })
        .join("  ·  ");
    }
    case "order": {
      const ord = answer.kind === "order" ? answer.order : [];
      return ord.map((i) => t.tokens[i]).join(" ") || "—";
    }
    case "write": {
      return answer.kind === "write" ? answer.value.trim() || "—" : "—";
    }
    case "choiceGroup": {
      const vals = answer.kind === "choiceGroup" ? answer.values : [];
      return t.items
        .map((_, i) => {
          const v = vals[i];
          return `${i + 1}) ${v === null || v === undefined ? "___" : `${LETTERS[v]}. ${t.items[i].options[v]}`}`;
        })
        .join("   ");
    }
  }
}

export default function ReviewScreen({
  state,
  muted,
  onToggleMute,
  onEditQuestion,
  onBackToTest,
  onConfirmSubmit,
}: Props) {
  const totalParts = totalPartsCount();
  const answeredParts = countAnsweredParts(state.answers);
  const unansweredParts = totalParts - answeredParts;

  return (
    <div className="app-bg flex min-h-screen flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-[#E6EAF1] bg-white/92 shadow-[0_2px_12px_-8px_rgba(32,40,58,0.25)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <button
            type="button"
            onClick={onBackToTest}
            className="flex items-center gap-2.5 text-right"
          >
            <LogoMark className="h-9 w-9" />
            <span>
              <span className="block font-ar text-sm font-extrabold leading-tight text-[#20283A]">
                مراجعة الإجابات قبل التسليم
              </span>
              <span className="en-display block text-[10px] font-bold text-[#778196]">
                Review Before Submit
              </span>
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? "تفعيل الصوت" : "كتم الصوت"}
              className="btn-ghost flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6EAF1] bg-white text-[#355C9A]"
            >
              {muted ? <VolumeOffIcon className="h-4.5 w-4.5" /> : <VolumeOnIcon className="h-4.5 w-4.5" />}
            </button>
            <button
              type="button"
              onClick={onBackToTest}
              className="btn-ghost flex items-center gap-1.5 rounded-lg border border-[#E6EAF1] bg-white px-3.5 py-2 text-sm font-extrabold text-[#20283A]"
            >
              <ArrowBackIcon className="h-4 w-4" />
              العودة للأسئلة
            </button>
            <button
              type="button"
              onClick={onConfirmSubmit}
              className="btn-primary rounded-lg px-4 py-2 text-sm font-extrabold"
            >
              تأكيد التسليم النهائي
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-5">
        <section className="card anim-fade-up p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-ar text-xl font-extrabold text-[#20283A]">
                مراجعة إجابات الطالب: <span className="text-[#355C9A]">{state.studentName}</span>
              </h1>
              <p className="mt-1 text-xs font-semibold text-[#778196]">
                تحقّق من جميع إجاباتك قبل التسليم النهائي. يمكنك الضغط على «تعديل» للعودة لأي سؤال. لا تظهر الحلول الصحيحة إلا بعد التسليم.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="flex items-center gap-1.5 rounded-full bg-[#E2EFEC] px-3 py-1.5 text-[#3d6b64]">
                <CheckIcon className="h-3.5 w-3.5" /> مجابة:{" "}
                <b dir="ltr" className="en font-display">
                  {answeredParts} / {totalParts}
                </b>
              </span>
              {unansweredParts > 0 && (
                <span className="flex items-center gap-1.5 rounded-full bg-[#F6E7D2] px-3 py-1.5 text-[#9a6b24]">
                  <MinusIcon className="h-3.5 w-3.5" /> غير مجابة:{" "}
                  <b dir="ltr" className="en font-display">
                    {unansweredParts}
                  </b>
                </span>
              )}
            </div>
          </div>
        </section>

        <div className="space-y-4">
          {QUESTIONS.map((q, qi) => {
            const isA = q.section === "A";
            return (
              <section key={q.id} className="card overflow-hidden">
                <div className={`h-1 w-full ${isA ? "bg-[#E5A85B]" : "bg-[#70AAA3]"}`} />
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EAF1] bg-[#F7F8FC] px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display flex h-8 w-8 items-center justify-center rounded-lg bg-[#20283A] text-xs font-extrabold text-white">
                      {q.id}
                    </span>
                    <div>
                      <p className="en-display text-sm font-extrabold text-[#20283A]">{q.title}</p>
                      <p className="text-[10px] font-bold text-[#778196]">
                        <span dir="ltr" className="en">{q.lesson}</span> · {isA ? "المنهاج" : "التأسيسي"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditQuestion(qi)}
                    className="btn-ghost flex items-center gap-1.5 rounded-lg border border-[#E6EAF1] bg-white px-3 py-1.5 text-xs font-extrabold text-[#355C9A]"
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    تعديل السؤال
                  </button>
                </div>

                <div className="divide-y divide-dashed divide-[#E6EAF1]">
                  {q.parts.map((part) => {
                    const ans = state.answers[keyOf(q.id, part.id)];
                    const done = isPartAnswered(ans);
                    return (
                      <div key={part.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3 sm:px-5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`font-display flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-extrabold text-white ${
                                done ? "bg-[#355C9A]" : "bg-[#b6bfce]"
                              }`}
                            >
                              {part.id}
                            </span>
                            <span className="en text-xs font-bold text-[#20283A]">{part.instruction}</span>
                            <span className="rounded-full bg-[#F6E7D2] px-2 py-0.5 text-[10px] font-bold text-[#9a6b24]" dir="ltr">
                              {part.points} {part.points === 1 ? "mark" : "marks"}
                            </span>
                          </div>
                          <p
                            dir="ltr"
                            className={`en rounded-lg border px-3 py-2 text-xs font-bold ${
                              done
                                ? "border-[#E6EAF1] bg-[#F7F8FC] text-[#20283A]"
                                : "border-[#E5A85B]/40 bg-[#F6E7D2]/40 text-[#9a6b24]"
                            }`}
                          >
                            {previewAnswer(part, ans)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <button
            type="button"
            onClick={onBackToTest}
            className="btn-ghost flex items-center gap-2 rounded-xl border border-[#E6EAF1] bg-white px-4 py-2.5 text-sm font-extrabold text-[#20283A]"
          >
            <ArrowBackIcon className="h-4 w-4" />
            العودة لتعديل الإجابات
          </button>
          <button
            type="button"
            onClick={onConfirmSubmit}
            className="btn-primary rounded-xl px-6 py-3 text-sm font-extrabold shadow-lg"
          >
            تأكيد التسليم النهائي وإظهار النتيجة
          </button>
        </div>
      </main>

      <ContactBar />
    </div>
  );
}
