export interface Theme {
  id: string;
  letter: string;
  name: string;
  nameAr: string;
  swatch: string[];
  vars: Record<string, string>;
}

const mk = (v: Record<string, string>) => v;

export const THEMES: Theme[] = [
  {
    id: "A",
    letter: "A",
    name: "Calm Earth & Teal",
    nameAr: "أرض هادئة وتركواز",
    swatch: ["#1f8a8a", "#e0b27a", "#c4673c", "#f7ead6"],
    vars: mk({
      "--ink": "#1d3c3f", "--accent": "#e0b27a", "--accent-h": "#ebc08f", "--accent2": "#1f8a8a",
      "--soft": "#f7ead6", "--bg": "#f7f3ea", "--dot": "#e3dccb", "--border": "#e2dccd",
      "--pad": "#17484b", "--pad-b": "#245d60", "--pad-i": "#7fe0d6",
      "--fig1": "#1d5f63", "--fig2": "#c4673c", "--fig3": "#7fc4be", "--muted": "#4d6567",
    }),
  },
  {
    id: "B",
    letter: "B",
    name: "Luxury Triad",
    nameAr: "الثلاثية الفاخرة",
    swatch: ["#241938", "#c9a24b", "#7a2450", "#f4ead0"],
    vars: mk({
      "--ink": "#241938", "--accent": "#c9a24b", "--accent-h": "#d8b45e", "--accent2": "#7a2450",
      "--soft": "#f4ead0", "--bg": "#f8f5ef", "--dot": "#e6dfd0", "--border": "#e2dbcc",
      "--pad": "#2b1f47", "--pad-b": "#3d2d63", "--pad-i": "#e6c36a",
      "--fig1": "#3a2a63", "--fig2": "#b8862d", "--fig3": "#d9b5c9", "--muted": "#5d5270",
    }),
  },
  {
    id: "C",
    letter: "C",
    name: "Retro Sports",
    nameAr: "الرياضة الكلاسيكية",
    swatch: ["#003049", "#fcbf49", "#d62828", "#f77f00"],
    vars: mk({
      "--ink": "#003049", "--accent": "#fcbf49", "--accent-h": "#ffcd6b", "--accent2": "#d62828",
      "--soft": "#fde9b8", "--bg": "#fbf6e6", "--dot": "#eadfbd", "--border": "#e6dcc0",
      "--pad": "#003049", "--pad-b": "#124560", "--pad-i": "#fcbf49",
      "--fig1": "#003049", "--fig2": "#d62828", "--fig3": "#f77f00", "--muted": "#456174",
    }),
  },
  {
    id: "D",
    letter: "D",
    name: "Warm Trust",
    nameAr: "الثقة الدافئة",
    swatch: ["#23364d", "#f2a65a", "#2f6690", "#fde4c8"],
    vars: mk({
      "--ink": "#23364d", "--accent": "#f2a65a", "--accent-h": "#f6b676", "--accent2": "#2f6690",
      "--soft": "#fde4c8", "--bg": "#fdf7ef", "--dot": "#eadfce", "--border": "#eadfcf",
      "--pad": "#23364d", "--pad-b": "#34506d", "--pad-i": "#f6b676",
      "--fig1": "#2f6690", "--fig2": "#d9822b", "--fig3": "#9cc3e0", "--muted": "#566a80",
    }),
  },
  {
    id: "E",
    letter: "E",
    name: "Quiet Outfits",
    nameAr: "الأناقة الهادئة",
    swatch: ["#3d3b4f", "#d9bfb4", "#6b7a8f", "#a9bb98"],
    vars: mk({
      "--ink": "#3d3b4f", "--accent": "#d9bfb4", "--accent-h": "#e3cdc3", "--accent2": "#6b7a8f",
      "--soft": "#f1e6e2", "--bg": "#f6f3f0", "--dot": "#e4dfda", "--border": "#e3ddd8",
      "--pad": "#3d3b4f", "--pad-b": "#55536b", "--pad-i": "#c9dbb7",
      "--fig1": "#5b6b80", "--fig2": "#b68a7d", "--fig3": "#a9bb98", "--muted": "#6a687a",
    }),
  },
];

export const HUB_THEME = THEMES[0];
