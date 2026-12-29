export type Pts = Record<string, [number, number]>;

export type Fig =
  | {
      t: "geo";
      w: number;
      h: number;
      pts: Pts;
      polys: string[];
      fills?: string[];
      lines?: string[];
      dashed?: string[];
      right?: string[]; // "A:DB" زاوية قائمة رأسها A بين D و B
      dims?: [string, string][]; // ["AB","9\\,cm"]
      hide?: string;
    }
  | { t: "picto" | "bars" | "donut" | "race" | "bubbles" | "waffle"; unit: string; data: [string, number | null][]; full: number[] };

export type Act =
  | { t: "line"; from: number; step: number; count: number; major: number; points: string[] }
  | { t: "grid" }
  | { t: "strips"; parts: number[] }
  | { t: "pies"; parts: number; n: number }
  | { t: "dots"; cols: number; rows: number; given: [string, number, number][]; names: string[] };

export type Field = {
  a: string; // البدائل المقبولة مفصولة بـ |
  label?: string;
  k?: "text" | "order" | "fig";
  fig?: Act;
};

export type Branch = {
  q: string;
  choices?: string[];
  correct?: number;
  fields?: Field[];
  sol: string[];
  tip?: string;
};

export type Question = {
  intro: string;
  fig?: Fig;
  branches: Branch[];
};

export type Model = {
  id: "A" | "B" | "C" | "D" | "E" | "F";
  theme: string;
  themeAr: string;
  img: string;
  vars: Record<string, string>;
  questions: Question[];
};
