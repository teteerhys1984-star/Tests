import type { FigSpec } from '../geo/engine';

/* ================= الأنواع ================= */
export type Block =
  | { k: 'p'; s: string }
  | { k: 'l'; s: string }
  | { k: 'proof'; head?: [string, string]; rows: [string, string][] }
  | { k: 'choice'; q: string; opts: string[]; ans: number; w?: number }
  | { k: 'tf'; head?: string; rows: [string, boolean][] };

export interface DrawSpec { pts?: string[]; segs?: [string, string][]; tol?: number }

export interface Part {
  id: string;
  marks: number;
  prompt: string;
  blocks: Block[];
  draw?: DrawSpec;
  alt: string[]; // طرق بديلة صحيحة
  rub: string[]; // عناصر السلم (توزَّع العلامة عليها)
  err: string[]; // أخطاء شائعة وطريقة التعامل
  nc: string; // ما لا يستحق علامة
}
export interface Question {
  id: number;
  unit: 1 | 2;
  marks: number;
  title: string;
  stem: string;
  figs: string[];
  board?: string; // مفتاح الشكل المستعمل خلفية لورقة الرسم، أو 'blank'
  src: { unit: string; lesson: string; topic: string; ref: string };
  kind: string;
  parts: [Part, Part, Part];
}

export type Tok = { t: 'x'; s: string } | { t: 'm'; s: string } | { t: 'b'; id: string } | { t: 'f'; n: Tok[]; d: Tok[] };
export type Kind = 'n' | 's' | 't' | 'k' | 'choice' | 'tf' | 'draw';
export interface Item {
  id: string; kind: Kind; wrap?: '[' | '('; group?: string; ans: string[]; w: number; correct?: number | boolean;
}
export type PBlock =
  | { k: 'p'; toks: Tok[] }
  | { k: 'l'; toks: Tok[] }
  | { k: 'proof'; head?: [string, string]; rows: { s: Tok[]; r: Tok[]; sRtl: boolean; rRtl: boolean }[] }
  | { k: 'choice'; id: string; q: Tok[]; opts: Tok[][] }
  | { k: 'tf'; head?: Tok[]; rows: { id: string; toks: Tok[] }[] };
export interface Parsed { items: Item[]; byId: Record<string, Item>; blocks: PBlock[] }

export interface Pt { x: number; y: number; n?: string }
export interface Shape { t: 'seg' | 'tri' | 'sq' | 'par' | 'pt'; p: Pt[]; name?: string }

/* ================= التحليل ================= */
function tokenizeStr(s: string): Tok[] {
  const out: Tok[] = [];
  // Also mark bare Latin/math runs in Arabic sentences (for example "MN = {{n|6.5}} cm")
  // so the renderer can isolate the complete expression instead of bidi-reordering pieces.
  const re = /@f\(([^|()]*)\|([^()]*)\)|\$([^$]+)\$|\uE000([^\uE001]+)\uE001|((?:∠)?[A-Za-z0-9][A-Za-z0-9'′]*(?:\s*(?:=|∥|⊥|⟂|≅|∠|[+−×÷])\s*(?:(?:∠)?[A-Za-z0-9'′°]+)?)?)/g;
  let m: RegExpExecArray | null, last = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: 'x', s: s.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: 'f', n: tokenizeStr(m[1]), d: tokenizeStr(m[2]) });
    else if (m[3] !== undefined) out.push({ t: 'm', s: m[3] });
    else if (m[4] !== undefined) out.push({ t: 'b', id: m[4] });
    else out.push({ t: 'm', s: m[5] });
    last = re.lastIndex;
  }
  if (last < s.length) out.push({ t: 'x', s: s.slice(last) });
  return out;
}
const hasAr = (s: string) => /[\u0600-\u06FF]/.test(s.replace(/\uE000[^\uE001]*\uE001/g, '').replace(/\$[^$]*\$/g, ''));

const cache = new Map<string, Parsed>();
export function parsePart(part: Part): Parsed {
  const hit = cache.get(part.id);
  if (hit) return hit;
  const items: Item[] = [];
  let n = 0;
  const blankRe = /\{\{([a-z]+)(?:@(\w+))?\|([^}]*?)(?:\|(\d+(?:\.\d+)?))?\}\}/g;
  const prep = (s: string) =>
    s.replace(blankRe, (_m, kd: string, grp: string | undefined, ans: string, w: string | undefined) => {
      const id = `${part.id}.b${++n}`;
      const kind = (kd[0] as Kind);
      const wrap = kd === 'sb' ? '[' : kd === 'sp' ? '(' : undefined;
      items.push({ id, kind, wrap, group: grp, ans: ans.split(';').map((x) => x.trim()).filter(Boolean), w: w ? Number(w) : 1 });
      return `\uE000${id}\uE001`;
    });
  const blocks: PBlock[] = part.blocks.map((b): PBlock => {
    if (b.k === 'p') return { k: 'p', toks: tokenizeStr(prep(b.s)) };
    if (b.k === 'l') return { k: 'l', toks: tokenizeStr(prep(b.s)) };
    if (b.k === 'proof') {
      return {
        k: 'proof', head: b.head,
        rows: b.rows.map(([s, r]) => { const ps = prep(s), pr = prep(r); return { s: tokenizeStr(ps), r: tokenizeStr(pr), sRtl: hasAr(ps), rRtl: hasAr(pr) }; }),
      };
    }
    if (b.k === 'choice') {
      const id = `${part.id}.c${++n}`;
      items.push({ id, kind: 'choice', ans: [], w: b.w ?? 1, correct: b.ans });
      return { k: 'choice', id, q: tokenizeStr(prep(b.q)), opts: b.opts.map((o) => tokenizeStr(o)) };
    }
    return {
      k: 'tf', head: b.head ? tokenizeStr(b.head) : undefined,
      rows: b.rows.map(([s, a]) => {
        const id = `${part.id}.t${++n}`;
        items.push({ id, kind: 'tf', ans: [], w: 1, correct: a });
        return { id, toks: tokenizeStr(prep(s)) };
      }),
    };
  });
  if (part.draw) {
    for (const p of part.draw.pts ?? []) items.push({ id: `${part.id}.dp.${p}`, kind: 'draw', ans: [], w: 1 });
    for (const [a, b] of part.draw.segs ?? []) items.push({ id: `${part.id}.ds.${a}-${b}`, kind: 'draw', ans: [], w: 1 });
  }
  const byId: Record<string, Item> = {};
  items.forEach((i) => (byId[i.id] = i));
  const res = { items, byId, blocks };
  cache.set(part.id, res);
  return res;
}

/* ================= التطبيع ================= */
const AR_NUM = (d: string) => String(d.charCodeAt(0) - (d.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660));
export function normAr(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ئ/g, 'ي').replace(/ؤ/g, 'و')
    .replace(/[٠-٩۰-۹]/g, AR_NUM)
    .toLowerCase()
    .replace(/\/\/|\|\||∥/g, '∥').replace(/_\|_|⟂/g, '⊥')
    .trim();
}
function words(s: string): string {
  return normAr(s)
    .replace(/[^\p{L}\p{N}∥⊥½/.]/gu, ' ')
    .split(/\s+/).filter(Boolean)
    .map((w) => (w.startsWith('ال') && w.length > 3 ? w.slice(2) : w))
    .join('');
}
function toNum(s: string): number | null {
  let t = normAr(s).replace(/[٫,]/g, '.').replace(/[−–]/g, '-').replace(/cm|سم|°|درجه|\s/g, '').replace(/½/g, '0.5');
  if (!t) return null;
  const fr = t.match(/^(-?[\d.]+)\/([\d.]+)$/);
  if (fr) return Number(fr[1]) / Number(fr[2]);
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}
const sortLetters = (s: string) => s.replace(/[^A-Za-z0-9'′]/g, '').toUpperCase().split('').sort().join('');

export function matchItem(it: Item, raw: string): boolean {
  const v = raw.trim();
  if (!v) return false;
  switch (it.kind) {
    case 'n': { const x = toNum(v); return x !== null && it.ans.some((a) => { const y = toNum(a); return y !== null && Math.abs(x - y) <= 0.011; }); }
    case 's': return it.ans.some((a) => sortLetters(a) === sortLetters(v));
    case 't': return it.ans.some((a) => words(a) === words(v));
    case 'k': {
      const h = words(v);
      return it.ans.some((alt) => alt.split('+').every((kw) => h.includes(words(kw))));
    }
    case 'choice': return String(it.correct) === v;
    case 'tf': return (it.correct ? 't' : 'f') === v;
    default: return false;
  }
}

/* ================= الرسم ================= */
export const edgesOf = (sh: Shape): [Pt, Pt][] => {
  if (sh.t === 'seg') return [[sh.p[0], sh.p[1]]];
  if (sh.t === 'pt') return [];
  return sh.p.map((q, i) => [q, sh.p[(i + 1) % sh.p.length]] as [Pt, Pt]);
};
const near = (p: Pt, q: [number, number], tol: number) => Math.hypot(p.x - q[0], p.y - q[1]) <= tol;

function drawStatus(spec: FigSpec | undefined, part: Part, shapes: Shape[], id: string): 'ok' | 'bad' | 'empty' {
  if (!spec || !part.draw) return 'empty';
  if (!shapes.length) return 'empty';
  const tol = part.draw.tol ?? 16;
  const loc = (n: string) => spec.pts[n] ?? spec.extra?.[n];
  const parts = id.split('.');
  if (parts[1] === 'dp') {
    const e = loc(parts.slice(2).join('.'));
    return e && shapes.some((s) => s.t === 'pt' && near(s.p[0], e, tol)) ? 'ok' : 'bad';
  }
  const [a, b] = parts.slice(2).join('.').split('-');
  const ea = loc(a), eb = loc(b);
  if (!ea || !eb) return 'bad';
  const ok = shapes.some((s) => edgesOf(s).some(([p, q]) => (near(p, ea, tol) && near(q, eb, tol)) || (near(p, eb, tol) && near(q, ea, tol))));
  return ok ? 'ok' : 'bad';
}

/* ================= التصحيح ================= */
export type St = 'ok' | 'bad' | 'empty';
export interface PartGrade {
  st: Record<string, St>;
  earned: number; total: number; auto: number; answered: boolean; allOk: boolean; hasNote: boolean;
}
export type PartAns = Record<string, string>;

export function gradePart(part: Part, ans: PartAns | undefined, shapes: Shape[], spec: FigSpec | undefined): PartGrade {
  const parsed = parsePart(part);
  const a = ans ?? {};
  const st: Record<string, St> = {};
  const groups = new Map<string, Item[]>();
  for (const it of parsed.items) {
    if (it.kind === 'draw') { st[it.id] = drawStatus(spec, part, shapes, it.id); continue; }
    if (it.group) { groups.set(it.group, [...(groups.get(it.group) ?? []), it]); continue; }
    const v = a[it.id];
    st[it.id] = !v || !v.trim() ? 'empty' : matchItem(it, v) ? 'ok' : 'bad';
  }
  for (const its of groups.values()) {
    const pool = its.map((x) => x.ans);
    const used = new Set<number>();
    for (const it of its) {
      const v = a[it.id];
      if (!v || !v.trim()) { st[it.id] = 'empty'; continue; }
      let hit = -1;
      pool.forEach((alts, j) => { if (hit < 0 && !used.has(j) && matchItem({ ...it, ans: alts }, v)) hit = j; });
      if (hit >= 0) { used.add(hit); st[it.id] = 'ok'; } else st[it.id] = 'bad';
    }
  }
  let earned = 0, total = 0;
  for (const it of parsed.items) { total += it.w; if (st[it.id] === 'ok') earned += it.w; }
  const answered = Object.values(st).some((x) => x !== 'empty') || !!a.__note?.trim();
  const allOk = total > 0 && earned === total;
  const auto = Math.round((part.marks * earned * 100) / (total || 1)) / 100;
  return { st, earned, total, auto, answered, allOk, hasNote: !!a.__note?.trim() };
}

/* ============ نص النموذج الصحيح (للتقرير TXT) ============ */
export function tokText(toks: Tok[], fill: (id: string) => string): string {
  return toks
    .map((t) => (t.t === 'x' ? t.s : t.t === 'm' ? t.s.replace(/\\parallel/g, '∥').replace(/\\perp/g, '⊥').replace(/\\dfrac|\\frac/g, '').replace(/\\mathrm\{([^}]*)\}/g, '$1').replace(/\\[,;]/g, ' ').replace(/\\widehat\{([^}]*)\}/g, '∠$1').replace(/[\\{}]/g, '') : t.t === 'b' ? `[${fill(t.id) || '…'}]` : `(${tokText(t.n, fill)})/(${tokText(t.d, fill)})`))
    .join('');
}
export function plainMath(s: string) { return tokText([{ t: 'm', s }], () => ''); }
export function plainRich(s: string) { return tokText(tokenizeStr(s.replace(/\{\{[^}]*\}\}/g, '…')), () => ''); }
export function modelLines(part: Part): string[] {
  const p = parsePart(part);
  const model = (id: string) => {
    const it = p.byId[id];
    if (!it) return '';
    if (it.kind === 'choice') return String(it.correct);
    return it.ans[0] ?? '';
  };
  const out: string[] = [];
  for (const b of p.blocks) {
    if (b.k === 'p' || b.k === 'l') out.push(tokText(b.toks, model));
    else if (b.k === 'proof') b.rows.forEach((r, i) => out.push(`${i + 1}) ${tokText(r.s, model)}  —  ${tokText(r.r, model)}`));
    else if (b.k === 'choice') out.push(`${tokText(b.q, model)} → ${tokText(b.opts[p.byId[b.id].correct as number], model)}`);
    else b.rows.forEach((r) => out.push(`${tokText(r.toks, model)} → ${p.byId[r.id].correct ? 'صح' : 'خطأ'}`));
  }
  return out;
}
