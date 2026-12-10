import type { AccentKey } from "../data/questions";

export interface AccentSet {
  top: string; // شريط علوي للبطاقة
  badge: string; // رقم السؤال
  soft: string; // خلفية فاتحة
  text: string; // نص بلون المحور
  border: string; // حدود ملونة
  chip: string; // شارة المهارة
}

export const ACCENTS: Record<AccentKey, AccentSet> = {
  primary: {
    top: "bg-primary",
    badge: "bg-primary text-white",
    soft: "bg-primary/10",
    text: "text-deep",
    border: "border-primary/40",
    chip: "bg-primary/10 text-deep border-primary/30",
  },
  blush: {
    top: "bg-blush",
    badge: "bg-blush text-ink",
    soft: "bg-blush/25",
    text: "text-[#a85f83]",
    border: "border-blush/70",
    chip: "bg-blush/25 text-[#8d4a6b] border-blush/70",
  },
  teal: {
    top: "bg-teal",
    badge: "bg-teal text-ink",
    soft: "bg-teal/20",
    text: "text-[#38877c]",
    border: "border-teal/70",
    chip: "bg-teal/20 text-[#2c6f66] border-teal/70",
  },
  sun: {
    top: "bg-sun",
    badge: "bg-sun text-ink",
    soft: "bg-sun/25",
    text: "text-[#96751f]",
    border: "border-sun/80",
    chip: "bg-sun/25 text-[#7c601a] border-sun/80",
  },
};
