"use client";

import { CheckIcon } from "@/components/Icons";
import { PassageBox } from "@/components/PassageBox";
import { formatMarksLabel } from "@/lib/arabic-normalize";
import { getBranchCompletion } from "@/lib/progress";
import type { BranchAnswerValue, PublicBranch } from "@/lib/types";

interface BranchInputProps {
  branch: PublicBranch;
  value: BranchAnswerValue | undefined;
  onChange: (nextValue: BranchAnswerValue) => void;
}

export function BranchInput({ branch, value, onChange }: BranchInputProps) {
  const completion = getBranchCompletion(branch, value);

  return (
    <section
      className="rounded-xl border border-[#E6E4D9] bg-[#FDFCF9] p-4 sm:p-5"
      aria-label={`الفرع ${branch.letter}`}
    >
      {/* Branch header */}
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <span
            className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
              completion === "complete"
                ? "bg-[#315C50] text-white"
                : completion === "partial"
                ? "bg-[#F1E5CB] text-[#6E4F1D] border border-[#C99A55]/50"
                : "bg-[#F0EFE7] text-[#28352F] border border-[#E6E4D9]"
            }`}
          >
            {branch.letter}
          </span>
          <h3 className="min-w-0 flex-1 text-[15px] font-semibold leading-relaxed text-[#28352F] sm:text-base">
            {branch.prompt}
          </h3>
        </div>

        <span className="num-en shrink-0 whitespace-nowrap rounded-full border border-[#E6E4D9] bg-white px-2.5 py-0.5 text-xs font-medium text-[#778078]">
          {formatMarksLabel(branch.points)}
        </span>
      </div>

      {/* Optional sub-passage inside branch */}
      {branch.subPassage && (
        <div className="mb-4">
          <PassageBox passage={branch.subPassage} compact />
        </div>
      )}

      {/* 1. MCQ (أ، ب، ج، د) */}
      {branch.kind === "mcq" && branch.mcqOptions && (
        <div className="space-y-2.5" role="radiogroup" aria-label={branch.prompt}>
          {branch.mcqOptions.map((opt) => {
            const selected = value === opt.letter;
            return (
              <button
                key={opt.letter}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(opt.letter)}
                className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-right transition-colors cursor-pointer ${
                  selected
                    ? "border-[#315C50] bg-[#315C50]/[0.06] text-[#28352F]"
                    : "border-[#E6E4D9] bg-white text-[#28352F] hover:border-[#759B82] hover:bg-[#F8F7F2]"
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    selected
                      ? "bg-[#315C50] text-white"
                      : "border border-[#E6E4D9] bg-[#F0EFE7] text-[#28352F]"
                  }`}
                >
                  {opt.letter}
                </span>
                <span className="text-sm leading-relaxed sm:text-[15px]">
                  {opt.text}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. Multi-select */}
      {branch.kind === "multi_select" && branch.multiOptions && (
        <div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {branch.multiOptions.map((opt) => {
              const current = Array.isArray(value) ? value : [];
              const checked = current.includes(opt.id);
              const toggle = () => {
                if (checked) {
                  onChange(current.filter((id) => id !== opt.id));
                } else {
                  onChange([...current, opt.id]);
                }
              };
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={toggle}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-right transition-colors cursor-pointer ${
                    checked
                      ? "border-[#315C50] bg-[#315C50]/[0.07] text-[#28352F]"
                      : "border-[#E6E4D9] bg-white text-[#28352F] hover:border-[#759B82] hover:bg-[#F8F7F2]"
                  }`}
                >
                  <span className="literary-text text-lg font-bold leading-none">
                    {opt.label}
                  </span>
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? "border-[#315C50] bg-[#315C50] text-white"
                        : "border-[#C9C7BC] bg-white"
                    }`}
                  >
                    {checked && <CheckIcon className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
          {branch.multiSelectHintCount && (
            <p className="num-en mt-2.5 text-xs text-[#778078]">
              عدد الكلمات المختارة:{" "}
              <span className="font-semibold text-[#28352F]">
                {Array.isArray(value) ? value.length : 0}
              </span>{" "}
              من {branch.multiSelectHintCount}
            </p>
          )}
        </div>
      )}

      {/* 3. Classify */}
      {branch.kind === "classify" &&
        branch.classifyItems &&
        branch.classifyCategories && (
          <div className="space-y-3">
            {branch.classifyItems.map((item) => {
              const map =
                value && typeof value === "object" && !Array.isArray(value)
                  ? (value as Record<string, string>)
                  : {};
              const selected = map[item.id] ?? "";
              const useButtons = branch.classifyCategories!.length <= 3;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-2.5 rounded-xl border border-[#E6E4D9] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#C99A55]" />
                    <span className="text-[15px] font-medium text-[#28352F]">
                      {item.prompt}
                    </span>
                    <span className="num-en text-[11px] text-[#778078]">
                      ({formatMarksLabel(item.points)})
                    </span>
                  </div>

                  {useButtons ? (
                    <div className="flex flex-wrap gap-2">
                      {branch.classifyCategories!.map((cat) => {
                        const isActive = selected === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              onChange({ ...map, [item.id]: cat })
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm cursor-pointer ${
                              isActive
                                ? "border-[#315C50] bg-[#315C50] text-white"
                                : "border-[#E6E4D9] bg-[#F8F7F2] text-[#28352F] hover:border-[#759B82]"
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <select
                      value={selected}
                      onChange={(e) =>
                        onChange({ ...map, [item.id]: e.target.value })
                      }
                      aria-label={`تصنيف ${item.prompt}`}
                      className="w-full rounded-lg border border-[#E6E4D9] bg-[#F8F7F2] px-3 py-2 text-sm text-[#28352F] focus:border-[#315C50] focus:bg-white focus:outline-none sm:w-64"
                    >
                      <option value="">اختر التصنيف المناسب...</option>
                      {branch.classifyCategories!.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
        )}

      {/* 4. Order Sequence */}
      {branch.kind === "order_sequence" && branch.sequenceItems && (
        <div className="space-y-2.5">
          {branch.sequenceItems.map((item) => {
            const map =
              value && typeof value === "object" && !Array.isArray(value)
                ? (value as Record<string, string>)
                : {};
            const currentVal = map[item.id] ?? "";
            const total = branch.sequenceItems!.length;
            const numbers = Array.from({ length: total }, (_, i) => String(i + 1));

            const pickNumber = (num: string) => {
              const next: Record<string, string> = { ...map };
              // Clear duplicate assignment cleanly so each rank 1..4 stays unique
              for (const k of Object.keys(next)) {
                if (k !== item.id && next[k] === num) {
                  next[k] = currentVal;
                }
              }
              next[item.id] = currentVal === num ? "" : num;
              onChange(next);
            };

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-xl border border-[#E6E4D9] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-sm leading-relaxed text-[#28352F] sm:text-[15px]">
                  {item.text}
                </p>
                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <span className="ml-1 text-xs text-[#778078]">الترتيب:</span>
                  {numbers.map((num) => {
                    const active = currentVal === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => pickNumber(num)}
                        aria-label={`تعيين الترتيب ${num}`}
                        aria-pressed={active}
                        className={`num-en h-8 w-8 rounded-lg border text-sm font-bold transition-colors cursor-pointer ${
                          active
                            ? "border-[#315C50] bg-[#315C50] text-white"
                            : "border-[#E6E4D9] bg-[#F8F7F2] text-[#28352F] hover:border-[#759B82]"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. True / False + Correction */}
      {branch.kind === "true_false_correct" && (
        <div className="space-y-4">
          {branch.tfStatement && (
            <div className="rounded-xl border border-[#E6E4D9] bg-white px-4 py-3 text-[15px] font-medium text-[#28352F]">
              «{branch.tfStatement}»
            </div>
          )}

          {(() => {
            const map =
              value && typeof value === "object" && !Array.isArray(value)
                ? (value as Record<string, string>)
                : {};
            const verdict = map.verdict ?? "";
            const correction = map.correction ?? "";

            return (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-medium text-[#778078]">
                    الحكم:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ ...map, verdict: "true", correction: "" })
                    }
                    className={`rounded-xl border px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      verdict === "true"
                        ? "border-[#315C50] bg-[#315C50] text-white"
                        : "border-[#E6E4D9] bg-white text-[#28352F] hover:border-[#759B82]"
                    }`}
                  >
                    صح
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ ...map, verdict: "false" })}
                    className={`rounded-xl border px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      verdict === "false"
                        ? "border-[#315C50] bg-[#315C50] text-white"
                        : "border-[#E6E4D9] bg-white text-[#28352F] hover:border-[#759B82]"
                    }`}
                  >
                    خطأ
                  </button>
                </div>

                {verdict === "false" && branch.tfCorrectionOptions && (
                  <div className="space-y-2 rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] p-3.5">
                    <p className="text-xs font-semibold text-[#315C50]">
                      {branch.tfCorrectionPrompt ?? "اختر التصحيح المناسب:"}
                    </p>
                    <div className="space-y-2">
                      {branch.tfCorrectionOptions.map((opt) => {
                        const active = correction === opt.letter;
                        return (
                          <button
                            key={opt.letter}
                            type="button"
                            onClick={() =>
                              onChange({ ...map, correction: opt.letter })
                            }
                            className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-right text-sm transition-colors cursor-pointer ${
                              active
                                ? "border-[#315C50] bg-white font-medium text-[#28352F]"
                                : "border-[#E6E4D9] bg-white/80 text-[#28352F] hover:border-[#759B82]"
                            }`}
                          >
                            <span
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                active
                                  ? "bg-[#315C50] text-white"
                                  : "bg-[#F0EFE7] text-[#28352F]"
                              }`}
                            >
                              {opt.letter}
                            </span>
                            <span>{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* 6. Structured Justification (non-open-ended partial-credit rule selection) */}
      {branch.kind === "justify_structured" && branch.justifyGroups && (
        <div className="space-y-3.5">
          {branch.justifyGroups.map((group) => {
            const rootMap =
              value && typeof value === "object" && !Array.isArray(value)
                ? (value as Record<string, Record<string, string>>)
                : {};
            const groupMap =
              rootMap[group.id] && typeof rootMap[group.id] === "object"
                ? rootMap[group.id]
                : {};

            return (
              <div
                key={group.id}
                className="rounded-xl border border-[#E6E4D9] bg-white p-4"
              >
                <div className="mb-3 flex items-center gap-2 border-b border-[#E6E4D9]/80 pb-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#C99A55]" />
                  <span className="text-[15px] font-bold text-[#315C50]">
                    {group.targetWord}
                  </span>
                </div>

                <div className="space-y-3">
                  {group.steps.map((step) => {
                    const selected = groupMap[step.id] ?? "";
                    const shortOptions = step.options.every(
                      (o) => o.length <= 24
                    );
                    return (
                      <div key={step.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#778078] sm:text-sm">
                            {step.label}:
                          </span>
                          <span className="num-en text-[11px] text-[#778078]">
                            {formatMarksLabel(step.points)}
                          </span>
                        </div>

                        <div
                          className={
                            shortOptions
                              ? "flex flex-wrap gap-2"
                              : "grid grid-cols-1 gap-2"
                          }
                        >
                          {step.options.map((opt) => {
                            const active = selected === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  onChange({
                                    ...rootMap,
                                    [group.id]: {
                                      ...groupMap,
                                      [step.id]: opt,
                                    },
                                  })
                                }
                                className={`rounded-lg border px-3.5 py-2 text-right text-sm transition-colors cursor-pointer ${
                                  active
                                    ? "border-[#315C50] bg-[#315C50] font-medium text-white"
                                    : "border-[#E6E4D9] bg-[#F8F7F2] text-[#28352F] hover:border-[#759B82]"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. Short Exact Blanks */}
      {branch.kind === "short_blanks" && branch.blanks && (
        <div
          className={`grid grid-cols-1 gap-3 ${
            branch.blanks.length === 1
              ? ""
              : branch.blanks.length === 3
              ? "sm:grid-cols-3"
              : "sm:grid-cols-2"
          }`}
        >
          {branch.blanks.map((field) => {
            const map =
              value && typeof value === "object" && !Array.isArray(value)
                ? (value as Record<string, string>)
                : {};
            const current = map[field.id] ?? "";
            return (
              <div
                key={field.id}
                className="flex flex-col gap-1.5 rounded-xl border border-[#E6E4D9] bg-white p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`${branch.id}_${field.id}`}
                    className="text-xs font-semibold text-[#28352F] sm:text-sm"
                  >
                    {field.label}
                  </label>
                  <span className="num-en shrink-0 text-[11px] text-[#778078]">
                    {formatMarksLabel(field.points)}
                  </span>
                </div>
                <input
                  id={`${branch.id}_${field.id}`}
                  type="text"
                  dir="rtl"
                  value={current}
                  onChange={(e) =>
                    onChange({ ...map, [field.id]: e.target.value })
                  }
                  placeholder={field.placeholder ?? "اكتب الإجابة هنا"}
                  autoComplete="off"
                  className="w-full rounded-lg border border-[#E6E4D9] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#28352F] placeholder:text-[#778078]/75 focus:border-[#315C50] focus:bg-white focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* 8. Word-by-word Irab Blanks (every word in its own independent blank) */}
      {branch.kind === "irab_blanks" && branch.irabGroups && (
        <div className="space-y-4">
          {branch.irabGroups.map((group, gIdx) => {
            const map =
              value && typeof value === "object" && !Array.isArray(value)
                ? (value as Record<string, string>)
                : {};
            return (
              <div
                key={gIdx}
                className="rounded-xl border border-[#E6E4D9] bg-white p-4"
              >
                <div className="mb-3 rounded-lg bg-[#F8F7F2] px-3.5 py-2.5 border border-[#E6E4D9]/80">
                  <p className="text-sm font-bold text-[#315C50] sm:text-base">
                    العبارة {gIdx + 1}: «{group.phrase}»
                  </p>
                  <p className="mt-0.5 text-xs text-[#778078]">
                    {group.context}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {group.fields.map((field) => {
                    const current = map[field.id] ?? "";
                    return (
                      <div
                        key={field.id}
                        className="flex flex-col gap-2 rounded-lg border border-[#E6E4D9]/90 bg-[#FDFCF9] p-3 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center justify-between gap-2 sm:w-52 sm:shrink-0">
                          <label
                            htmlFor={`${branch.id}_${field.id}`}
                            className="inline-flex items-center whitespace-nowrap rounded-md bg-[#F1E5CB] px-2.5 py-1 text-sm font-bold text-[#28352F]"
                          >
                            {field.label}
                          </label>
                          <span className="num-en shrink-0 whitespace-nowrap text-[11px] text-[#778078]">
                            {formatMarksLabel(field.points)}
                          </span>
                        </div>
                        <input
                          id={`${branch.id}_${field.id}`}
                          type="text"
                          dir="rtl"
                          value={current}
                          onChange={(e) =>
                            onChange({ ...map, [field.id]: e.target.value })
                          }
                          placeholder={field.placeholder ?? "اكتب الإعراب هنا"}
                          autoComplete="off"
                          className="w-full rounded-lg border border-[#E6E4D9] bg-white px-3.5 py-2 text-sm text-[#28352F] placeholder:text-[#778078]/75 focus:border-[#315C50] focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
