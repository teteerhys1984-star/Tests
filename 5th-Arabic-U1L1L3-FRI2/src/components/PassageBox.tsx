import type { PassageBlock } from "@/lib/types";

interface PassageBoxProps {
  passage: PassageBlock;
  compact?: boolean;
}

export function PassageBox({ passage, compact = false }: PassageBoxProps) {
  if (passage.type === "poem" && passage.verses) {
    return (
      <div
        className={`rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] ${
          compact ? "px-4 py-3.5" : "px-5 py-5 sm:px-8"
        }`}
      >
        {passage.label && (
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#315C50]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C99A55]" />
            <span>{passage.label}</span>
          </div>
        )}
        <div className="space-y-3">
          {passage.verses.map((verse, idx) => (
            <div
              key={idx}
              className="literary-text grid grid-cols-1 gap-1 border-b border-[#E6E4D9]/70 pb-2.5 text-center text-lg font-bold text-[#28352F] last:border-b-0 last:pb-0 sm:grid-cols-[1fr_auto_1fr] sm:gap-5 sm:text-[21px]"
            >
              <span className="sm:text-left">{verse.sadr}</span>
              <span
                className="hidden text-[#C99A55] sm:inline-block"
                aria-hidden="true"
              >
                ✦
              </span>
              <span className="sm:text-right">{verse.ajuz}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-[#E6E4D9] border-r-[3px] border-r-[#315C50] bg-[#F8F7F2] ${
        compact ? "px-4 py-3.5" : "px-5 py-4 sm:px-6"
      }`}
    >
      {passage.label && (
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#315C50]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C99A55]" />
          <span>{passage.label}</span>
        </div>
      )}
      <p className="literary-text text-justify text-lg text-[#28352F] sm:text-[20px]">
        {passage.text}
      </p>
    </div>
  );
}
