export type Kind =
  | "num"
  | "expr"
  | "pt"
  | "sci"
  | "rad"
  | "choice"
  | "select"
  | "proof";

export type PubField = {
  l: string;
  k: Kind;
  o?: string[];
  pad?: "alg" | "geo";
  p?: string[];
};

export type PubQ = {
  id: string;
  sec: 0 | 1;
  m: number;
  intro?: string;
  fig?: string;
  L?: string;
  fields: PubField[];
};

export type Key = { ans: string; sol: string; crit: string; w: number };
export type QKey = {
  origin: "book" | "authored";
  src: string;
  keys: Key[];
};

export type Result = {
  name: string;
  answers: string[][];
  scores: number[][];
  total: number;
};

export const SEP = "\u241E";
export const titles = ["الهندسة", "الجبر"];
