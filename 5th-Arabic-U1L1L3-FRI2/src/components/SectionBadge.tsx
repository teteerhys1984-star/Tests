import { BookOpenIcon, LayersIcon, PenNibIcon } from "@/components/Icons";
import type { ExamSection } from "@/lib/types";

interface SectionBadgeProps {
  section: ExamSection;
  label?: string;
}

export function SectionBadge({ section, label }: SectionBadgeProps) {
  if (section === "reading") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#315C50]/20 bg-[#315C50]/10 px-3 py-1 text-xs font-semibold text-[#315C50]">
        <BookOpenIcon className="h-3.5 w-3.5" />
        <span>{label ?? "الفهم القرائي"}</span>
      </span>
    );
  }

  if (section === "grammar") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C99A55]/40 bg-[#F1E5CB] px-3 py-1 text-xs font-semibold text-[#6E4F1D]">
        <LayersIcon className="h-3.5 w-3.5 text-[#9B7232]" />
        <span>{label ?? "قواعد اللغة"}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#759B82]/40 bg-[#F0EFE7] px-3 py-1 text-xs font-semibold text-[#2E5242]">
      <PenNibIcon className="h-3.5 w-3.5 text-[#517962]" />
      <span>{label ?? "الإملاء"}</span>
    </span>
  );
}
