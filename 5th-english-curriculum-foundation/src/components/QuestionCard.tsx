import { Question, QuestionPart } from "../data/quiz";
import { AnswerMap, PartAnswer, emptyAnswer, keyOf } from "../lib/scoring";
import { CheckIcon, XIcon } from "./icons";

const LETTERS = ["A", "B", "C", "D"];

interface Props {
  question: Question;
  answers: AnswerMap;
  onChange: (qid: string, pid: string, answer: PartAnswer) => void;
}

export default function QuestionCard({ question, answers, onChange }: Props) {
  return (
    <div className="anim-fade-up space-y-5">
      {question.parts.map((part, idx) => (
        <PartBlock
          key={part.id}
          qid={question.id}
          part={part}
          index={idx}
          answer={answers[keyOf(question.id, part.id)]}
          onChange={onChange}
        />
      ))}
    </div>
  );
}

function PartBlock({
  qid,
  part,
  index,
  answer,
  onChange,
}: {
  qid: string;
  part: QuestionPart;
  index: number;
  answer: PartAnswer | undefined;
  onChange: Props["onChange"];
}) {
  const value = answer ?? emptyAnswer(part);
  const set = (a: PartAnswer) => onChange(qid, part.id, a);

  return (
    <div className="card anim-fade-up overflow-hidden" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EAF1] bg-[#F7F8FC] px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="font-display en flex h-7 w-7 items-center justify-center rounded-lg bg-[#355C9A] text-sm font-bold text-white">
            {part.id}
          </span>
          <p className="en text-[13px] font-semibold text-[#20283A] sm:text-sm">{part.instruction}</p>
        </div>
        <span className="rounded-full border border-[#E5A85B]/50 bg-[#F6E7D2] px-2.5 py-0.5 text-xs font-bold text-[#9a6b24]">
          {part.points} {part.points === 1 ? "mark" : "marks"}
        </span>
      </div>

      <div className="px-4 py-4 sm:px-5">
        {part.type.kind === "mcq" && <McqPart type={part.type} value={value} set={set} />}
        {part.type.kind === "fill" && <FillPart type={part.type} value={value} set={set} />}
        {part.type.kind === "match" && <MatchPart type={part.type} value={value} set={set} />}
        {part.type.kind === "order" && <OrderPart type={part.type} value={value} set={set} />}
        {part.type.kind === "write" && <WritePart type={part.type} value={value} set={set} />}
        {part.type.kind === "choiceGroup" && <ChoiceGroupPart type={part.type} value={value} set={set} />}
      </div>
    </div>
  );
}

/* ---------------- MCQ ---------------- */
function McqPart({
  type,
  value,
  set,
}: {
  type: Extract<QuestionPart["type"], { kind: "mcq" }>;
  value: PartAnswer;
  set: (a: PartAnswer) => void;
}) {
  const sel = value.kind === "mcq" ? value.value : null;
  return (
    <div className="en space-y-3">
      <p className="text-[15px] font-semibold leading-relaxed text-[#20283A]">{type.stem}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {type.options.map((opt, i) => {
          const active = sel === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => set({ kind: "mcq", value: active ? null : i })}
              className={`opt flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left ${
                active
                  ? "border-[#355C9A] bg-[#355C9A]/[0.07] shadow-sm"
                  : "border-[#E6EAF1] bg-white hover:border-[#6D83B8]"
              }`}
            >
              <span
                className={`font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                  active ? "bg-[#355C9A] text-white" : "bg-[#F7F8FC] text-[#6D83B8]"
                }`}
              >
                {LETTERS[i]}
              </span>
              <span className={`text-sm ${active ? "font-bold text-[#20283A]" : "text-[#20283A]/90"}`}>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Fill in the blanks ---------------- */
function FillPart({
  type,
  value,
  set,
}: {
  type: Extract<QuestionPart["type"], { kind: "fill" }>;
  value: PartAnswer;
  set: (a: PartAnswer) => void;
}) {
  const values = value.kind === "fill" ? value.values : type.items.map(() => "");
  const update = (i: number, v: string) => {
    const next = [...values];
    next[i] = v;
    set({ kind: "fill", values: next });
  };
  return (
    <div className="en space-y-3">
      {type.items.map((item, i) => (
        <div key={i} className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 rounded-lg bg-[#F7F8FC] px-3.5 py-2.5 text-[15px] leading-loose text-[#20283A]">
          <span className="font-display w-6 shrink-0 text-xs font-bold text-[#778196]">{i + 1}.</span>
          <span className="font-semibold">{item.before}</span>
          <input
            dir="ltr"
            value={values[i] ?? ""}
            onChange={(e) => update(i, e.target.value)}
            placeholder="…"
            autoComplete="off"
            spellCheck={false}
            className="input en mx-0.5 inline-block w-36 rounded-lg border-b-2 px-2.5 py-1 text-center text-sm font-bold text-[#355C9A]"
          />
          <span className="font-semibold">{item.after}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Matching ---------------- */
function MatchPart({
  type,
  value,
  set,
}: {
  type: Extract<QuestionPart["type"], { kind: "match" }>;
  value: PartAnswer;
  set: (a: PartAnswer) => void;
}) {
  const sels = value.kind === "match" ? value.selections : type.left.map(() => null);
  const update = (i: number, v: string) => {
    const next = [...sels];
    next[i] = v === "" ? null : Number(v);
    set({ kind: "match", selections: next });
  };
  return (
    <div className="en space-y-2.5">
      {type.left.map((l, i) => (
        <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F7F8FC] px-3.5 py-2.5">
          <span className="font-display rounded-lg bg-white px-3 py-1 text-sm font-bold text-[#20283A] shadow-sm ring-1 ring-[#E6EAF1]">
            {l}
          </span>
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#778196]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
          <select
            dir="ltr"
            value={sels[i] === null || sels[i] === undefined ? "" : String(sels[i])}
            onChange={(e) => update(i, e.target.value)}
            className="input en min-w-[180px] flex-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#20283A] sm:flex-none sm:basis-56"
          >
            <option value="">— Choose —</option>
            {type.rightOptions.map((r, ri) => (
              <option key={ri} value={ri}>
                {r}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Sentence ordering ---------------- */
function OrderPart({
  type,
  value,
  set,
}: {
  type: Extract<QuestionPart["type"], { kind: "order" }>;
  value: PartAnswer;
  set: (a: PartAnswer) => void;
}) {
  const order = value.kind === "order" ? value.order : [];
  const chosen = new Set(order);
  const add = (i: number) => set({ kind: "order", order: [...order, i] });
  const remove = (pos: number) => set({ kind: "order", order: order.filter((_, p) => p !== pos) });

  return (
    <div className="en space-y-3">
      {/* answer strip */}
      <div
        className="flex min-h-[52px] flex-wrap items-center gap-1.5 rounded-xl border-2 border-dashed border-[#6D83B8]/50 bg-[#F7F8FC] px-3 py-2.5"
        dir="ltr"
      >
        {order.length === 0 && <span className="text-sm italic text-[#778196]">Tap the words below to build the sentence…</span>}
        {order.map((tokIdx, pos) => (
          <button
            key={pos}
            type="button"
            onClick={() => remove(pos)}
            title="Remove"
            className="word-chip anim-pop rounded-lg bg-[#355C9A] px-3 py-1.5 text-sm font-bold text-white shadow-sm"
          >
            {type.tokens[tokIdx]}
          </button>
        ))}
        {order.length > 0 && (
          <button
            type="button"
            onClick={() => set({ kind: "order", order: [] })}
            className="btn-ghost ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#778196]"
          >
            <XIcon className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>
      {/* pool */}
      <div className="flex flex-wrap items-center gap-2" dir="ltr">
        {type.tokens.map((tok, i) => (
          <button
            key={i}
            type="button"
            disabled={chosen.has(i)}
            onClick={() => add(i)}
            className={`word-chip rounded-lg border px-3.5 py-2 text-sm font-bold ${
              chosen.has(i)
                ? "cursor-default border-[#E6EAF1] bg-white text-[#E6EAF1] opacity-40"
                : "border-[#6D83B8]/40 bg-white text-[#20283A] hover:border-[#355C9A] hover:bg-[#355C9A]/5"
            }`}
          >
            {tok}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Written answer ---------------- */
function WritePart({
  type,
  value,
  set,
}: {
  type: Extract<QuestionPart["type"], { kind: "write" }>;
  value: PartAnswer;
  set: (a: PartAnswer) => void;
}) {
  const v = value.kind === "write" ? value.value : "";
  return (
    <div className="en space-y-2">
      <input
        dir="ltr"
        value={v}
        onChange={(e) => set({ kind: "write", value: e.target.value })}
        placeholder={type.placeholder ?? "Type your answer here…"}
        autoComplete="off"
        spellCheck={false}
        className="input en w-full rounded-xl px-4 py-3 text-[15px] font-semibold text-[#20283A]"
      />
      <p className="flex items-center gap-1.5 text-xs text-[#778196]">
        <CheckIcon className="h-3.5 w-3.5 text-[#70AAA3]" />
        Write the full correct sentence. Small spelling slips in non-key words may still earn partial credit.
      </p>
    </div>
  );
}

/* ---------------- Choice group (several 1-answer items) ---------------- */
function ChoiceGroupPart({
  type,
  value,
  set,
}: {
  type: Extract<QuestionPart["type"], { kind: "choiceGroup" }>;
  value: PartAnswer;
  set: (a: PartAnswer) => void;
}) {
  const values = value.kind === "choiceGroup" ? value.values : type.items.map(() => null);
  const update = (i: number, v: number) => {
    const next = [...values];
    next[i] = next[i] === v ? null : v;
    set({ kind: "choiceGroup", values: next });
  };
  return (
    <div className="en space-y-4">
      {type.items.map((item, i) => (
        <div key={i} className="space-y-2">
          <p className="text-[15px] font-semibold text-[#20283A]">
            <span className="font-display mr-1.5 text-xs font-bold text-[#778196]">{i + 1}.</span>
            {item.stem}
          </p>
          <div className="flex flex-wrap gap-2">
            {item.options.map((opt, oi) => {
              const active = values[i] === oi;
              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => update(i, oi)}
                  className={`opt flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm ${
                    active
                      ? "border-[#355C9A] bg-[#355C9A]/[0.07] font-bold text-[#20283A]"
                      : "border-[#E6EAF1] bg-white text-[#20283A]/90 hover:border-[#6D83B8]"
                  }`}
                >
                  <span
                    className={`font-display flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                      active ? "bg-[#355C9A] text-white" : "bg-[#F7F8FC] text-[#6D83B8]"
                    }`}
                  >
                    {LETTERS[oi]}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
