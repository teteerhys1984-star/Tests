import type { ReactNode } from "react";

export type Work = Record<string, string>;
export type FieldKind = "choice" | "text" | "reason" | "order" | "pick";

export interface Field {
  label: string;
  kind: FieldKind;
  marks: number;
  options?: string[];
  answer?: string[];
  kw?: string[][];
  check?: (v: string) => boolean;
  /** الإجابة النموذجية كما تُعرض في منطقة المعلّم */
  shown: string;
}

export interface FigCtx {
  pick: string;
  setPick?: (v: string) => void;
}

export interface Branch {
  text: string;
  fields: Field[];
  solution: string[];
  figure?: (c: FigCtx) => ReactNode;
  hint?: string;
}

export interface Group {
  title: string;
  intro: string;
  /** عدد الفروع التي تُحتسب (الأفضل) */
  choose?: number;
  /** مسائل: تُحتسب أفضل مسألتين من ثلاث */
  pool?: boolean;
  branches: Branch[];
  figure?: ReactNode;
  challenge?: { q: string; a: string[]; tip: string };
}

export interface ModelDef {
  id: string;
  letter: string;
  palette: string;
  tagline: string;
  art: string;
  groups: Group[];
}
