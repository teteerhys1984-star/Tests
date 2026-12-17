import cur from "../content/curriculum.json";
import type { Blank, Branch, Line, Question, Seg } from "./types";

/** معرّفات الدروس في curriculum.json */
export const SLUG = {
  fish: "grade-5-semester-1-the-golden-fish",
  opinion: "grade-5-s1-opinion-and-other",
  lang: "grade-5-s1-my-language",
  inventor: "grade-5-s1-inventor",
  ilm: "grade-5-s1-with-knowledge-we-rise",
  sci: "grade-5-s1-little-scientists",
  dream: "grade-5-s1-my-dream-true",
  cal: "grade-5-s1-arabic-calligraphy",
} as const;

type Lesson = {
  slug: string;
  title: string;
  verses: { order: number; verseText: string }[];
};
const lessons = cur.lessons as unknown as Lesson[];

export function rawVerse(slug: string, order: number): string {
  const l = lessons.find((x) => x.slug === slug);
  const v = l?.verses.find((x) => x.order === order);
  if (!v) throw new Error(`verse not found ${slug}#${order}`);
  return v.verseText;
}

/** تقسيم البيت إلى شطرين حرفياً كما في المصدر */
export function hemis(slug: string, order: number): [string, string] {
  const parts = rawVerse(slug, order)
    .split(/\s{3,}|\s[—–]\s/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length !== 2) throw new Error(`verse ${slug}#${order} has ${parts.length} hemistichs`);
  return [parts[0], parts[1]];
}

const CORE = /^([^\u0621-\u063A\u0641-\u0652\u0670\u0671]*)([\u0621-\u063A\u0641-\u0652\u0670\u0671]+)([^\u0621-\u063A\u0641-\u0652\u0670\u0671]*)$/;

export function vtokens(slug: string, order: number): string[] {
  const [a, b] = hemis(slug, order);
  return [...a.split(/\s+/), ...b.split(/\s+/)];
}

/** الكلمة (بحركاتها) ذات الترتيب idx في البيت */
export function vword(slug: string, order: number, idx: number): string {
  const t = vtokens(slug, order)[idx];
  const m = CORE.exec(t ?? "");
  if (!m) throw new Error(`bad token ${slug}#${order}[${idx}] = ${t}`);
  return m[2];
}

/** نص البيت كاملاً بشطريه (للخيارات) */
export function vtext(slug: string, order: number): string {
  const [a, b] = hemis(slug, order);
  return `${a} … ${b}`;
}

export interface VerseSpec {
  v: [string, number, Record<number, string>];
}
export type LineSpec = string | VerseSpec;

/** بيت من القصيدة مع فراغات: spec = { رقم الكلمة: "T" | "S:خيار|*|خيار" } */
export function V(slug: string, order: number, spec: Record<number, string> = {}): VerseSpec {
  return { v: [slug, order, spec] };
}

export interface BranchDraft {
  marks: number;
  skill: string;
  sec: string;
  slug?: string;
  alt?: string;
  lines: LineSpec[];
}
export interface QuestionDraft {
  unit: 1 | 2 | 3;
  slug: string;
  stem: LineSpec[];
  branches: [BranchDraft, BranchDraft, BranchDraft];
}

export function Qd(
  unit: 1 | 2 | 3,
  slug: string,
  stem: LineSpec[],
  branches: [BranchDraft, BranchDraft, BranchDraft],
): QuestionDraft {
  return { unit, slug, stem, branches };
}

/* ---------- المولّد العشوائي الثابت لترتيب الخيارات ---------- */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle<T>(arr: T[], key: string): T[] {
  const r = rng(hash(key));
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const HEAD = /^(S|R|T)(?:@([A-Za-z0-9]+))?(?:#([A-Za-z0-9]+))?\s*:\s*([\s\S]*)$/;

function parseText(text: string, blanks: Blank[], branchId: number): Seg[] {
  const segs: Seg[] = [];
  const re = /\[\[([\s\S]+?)\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) segs.push(text.slice(last, m.index));
    const h = HEAD.exec(m[1].trim());
    if (!h) throw new Error(`bad blank spec: ${m[1]}`);
    const [, kind, group, tag, body] = h;
    const idx = blanks.length;
    if (kind === "T") {
      blanks.push({ kind: "text", answers: body.split("/").map((s) => s.trim()).filter(Boolean) });
    } else {
      const items = body.split("|").map((s) => s.trim()).filter(Boolean);
      const answers = items.filter((s) => s.startsWith("*")).map((s) => s.slice(1).trim());
      const opts = items.map((s) => (s.startsWith("*") ? s.slice(1).trim() : s));
      if (!answers.length) throw new Error(`no correct option: ${m[1]}`);
      const key = tag ?? group ?? `${branchId}-${idx}`;
      blanks.push({
        kind: kind === "S" ? "select" : "radio",
        options: shuffle(opts, `opt-${key}`),
        answers,
        group,
      });
    }
    segs.push({ b: idx });
    last = m.index + m[0].length;
  }
  if (last < text.length) segs.push(text.slice(last));
  return segs;
}

function parseLine(spec: LineSpec, blanks: Blank[], branchId: number): Line {
  if (typeof spec === "string") return { t: "p", segs: parseText(spec, blanks, branchId) };
  const [slug, order, blankSpec] = spec.v;
  const [h1, h2] = hemis(slug, order);
  const nTok1 = h1.split(/\s+/).length;
  const build = (h: string, offset: number) =>
    h
      .split(/\s+/)
      .map((tok, i) => {
        const gi = offset + i;
        const s = blankSpec[gi];
        if (!s) return tok;
        const m = CORE.exec(tok);
        if (!m) throw new Error(`bad token ${tok}`);
        const [, pre, core, suf] = m;
        let ph: string;
        if (s.startsWith("T")) ph = `[[T: ${core}]]`;
        else if (s.startsWith("S:")) {
          const items = s
            .slice(2)
            .split("|")
            .map((x) => (x.trim() === "*" ? `*${core}` : x.trim()));
          ph = `[[S: ${items.join(" | ")}]]`;
        } else throw new Error(`bad verse spec ${s}`);
        return `${pre}${ph}${suf}`;
      })
      .join(" ");
  const t1 = build(h1, 0);
  const t2 = build(h2, nTok1);
  return { t: "v", h: [parseText(t1, blanks, branchId), parseText(t2, blanks, branchId)] };
}

const LABELS = ["أ", "ب", "ج"];

/** يحوّل المسودات إلى أسئلة نهائية حسب ترتيب العرض */
export function finalize(drafts: QuestionDraft[]): Question[] {
  return drafts.map((d, qi) => {
    const qid = qi + 1;
    const stemBlanks: Blank[] = [];
    const stem = d.stem.map((s) => parseLine(s, stemBlanks, 0));
    if (stemBlanks.length) throw new Error("stem must not contain blanks");
    const branches: Branch[] = d.branches.map((b, bi) => {
      const id = qi * 3 + bi + 1;
      const blanks: Blank[] = [];
      const lines = b.lines.map((l) => parseLine(l, blanks, id));
      return {
        id,
        qid,
        label: LABELS[bi],
        marks: b.marks,
        skill: b.skill,
        sec: b.sec,
        slug: b.slug ?? d.slug,
        alt: b.alt,
        blanks,
        lines,
        memo: blanks.some((x) => x.kind === "text"),
      };
    });
    return { id: qid, unit: d.unit, slug: d.slug, stem, branches };
  });
}

export function lessonTitle(slug: string): string {
  return lessons.find((l) => l.slug === slug)?.title ?? slug;
}
