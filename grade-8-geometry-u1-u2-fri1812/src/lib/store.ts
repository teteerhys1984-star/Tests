import { EXAM_ID } from '../config';
import { EXAM, TOTAL_MARKS, partLabel } from '../data/exam';
import { FIGS } from '../geo/figures';
import type { FigSpec } from '../geo/engine';
import { gradePart, parsePart, tokText, type Part, type PartAns, type PartGrade, type Question, type Shape } from './template';

export interface Sub {
  id: number;
  name: string;
  answers: Record<string, PartAns>;
  board: Record<string, Shape[]>;
  override: Record<string, number>;
  attemptId?: string;
  startAt?: number;
  submitAt?: number;
  elapsedSec?: number;
  sendStatus?: 'idle' | 'sending' | 'success' | 'failed';
}
export interface AppState {
  name: string;
  answers: Record<string, PartAns>;
  board: Record<string, Shape[]>;
  q: number;
  subId: number | null;
  started: boolean;
  attemptId: string | null;
  startedAt: number | null;
  submittedAt: number | null;
  review: boolean;
}
const KS = `${EXAM_ID}.state.v1`, KB = `${EXAM_ID}.subs.v1`, KM = `${EXAM_ID}.mute`;
export const emptyState = (): AppState => ({ name: '', answers: {}, board: {}, q: 1, subId: null, started: false, attemptId: null, startedAt: null, submittedAt: null, review: false });
export function loadState(): AppState {
  try { return { ...emptyState(), ...JSON.parse(localStorage.getItem(KS) || '{}') }; } catch { return emptyState(); }
}
export const saveState = (s: AppState) => { try { localStorage.setItem(KS, JSON.stringify(s)); } catch { /* التخزين ممتلئ */ } };
export function loadSubs(): Sub[] { try { return JSON.parse(localStorage.getItem(KB) || '[]'); } catch { return []; } }
export const saveSubs = (s: Sub[]) => { try { localStorage.setItem(KB, JSON.stringify(s)); } catch { /* */ } };
export const isMuted = () => { try { return localStorage.getItem(KM) === '1'; } catch { return false; } };
export const setMuted = (m: boolean) => { try { localStorage.setItem(KM, m ? '1' : '0'); } catch { /* storage unavailable */ } };

export function beep(kind: 'start' | 'submit') {
  if (isMuted()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const notes = kind === 'start' ? [523, 659, 784] : [784, 659, 523, 659];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.13;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.17);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch { /* لا صوت */ }
}

export const boardSpec = (q: Question): FigSpec | null => (q.board && q.board !== 'blank' ? FIGS[q.board] : null);

/* ================= التقييم ================= */
export type Status = 'correct' | 'partial' | 'wrong' | 'empty';
export interface PartRes { q: Question; p: Part; label: string; g: PartGrade; final: number; status: Status; review: boolean }
export interface Result {
  parts: PartRes[]; qTotals: Record<number, number>; total: number; pct: number;
  counts: { correct: number; partial: number; wrong: number; empty: number }; reviewCount: number;
}
export const r2 = (n: number) => Math.round(n * 100) / 100;

export function evaluate(sub: Pick<Sub, 'answers' | 'board' | 'override'>): Result {
  const parts: PartRes[] = [];
  for (const q of EXAM) {
    for (const p of q.parts) {
      const shapes = sub.board[String(q.id)] ?? [];
      const g = gradePart(p, sub.answers[p.id], shapes, boardSpec(q) ?? undefined);
      const ov = sub.override[p.id];
      const final = r2(Math.max(0, Math.min(p.marks, ov ?? g.auto)));
      let status: Status;
      if (!g.answered && ov === undefined) status = 'empty';
      else if (final >= p.marks - 1e-6) status = 'correct';
      else if (final <= 0) status = 'wrong';
      else status = 'partial';
      parts.push({ q, p, label: partLabel(p), g, final, status, review: g.answered && !g.allOk && ov === undefined });
    }
  }
  const qTotals: Record<number, number> = {};
  for (const x of parts) qTotals[x.q.id] = r2((qTotals[x.q.id] ?? 0) + x.final);
  const total = r2(parts.reduce((s, x) => s + x.final, 0));
  const counts = { correct: 0, partial: 0, wrong: 0, empty: 0 };
  parts.forEach((x) => counts[x.status]++);
  return { parts, qTotals, total, pct: r2((total * 100) / TOTAL_MARKS), counts, reviewCount: parts.filter((x) => x.review).length };
}

export const answeredPart = (st: AppState, q: Question, p: Part) => {
  const g = gradePart(p, st.answers[p.id], st.board[String(q.id)] ?? [], boardSpec(q) ?? undefined);
  return g.answered;
};

export const STATUS_AR: Record<Status, string> = { correct: 'صحيح', partial: 'علامة جزئية', wrong: 'غير صحيح', empty: 'غير مجاب' };

export function gradeLabel(pct: number): string {
  if (pct >= 95) return 'Excellent — ممتاز';
  if (pct >= 85) return 'Very Good — جيد جداً';
  if (pct >= 75) return 'Good — جيد';
  if (pct >= 65) return 'Acceptable — مقبول';
  if (pct >= 50) return 'Weak — ضعيف';
  return 'Needs Support — يحتاج إلى دعم';
}

/* ================= تقرير TXT ================= */
function lines(part: Part, ans: PartAns, model: boolean): string[] {
  const p = parsePart(part);
  const fill = (id: string) => {
    const it = p.byId[id];
    if (!it) return '';
    if (model) return it.ans[0] ?? '';
    return (ans[id] ?? '').trim();
  };
  const out: string[] = [];
  for (const b of p.blocks) {
    if (b.k === 'p' || b.k === 'l') out.push('   ' + tokText(b.toks, fill));
    else if (b.k === 'proof') b.rows.forEach((r, i) => out.push(`   ${i + 1}) ${tokText(r.s, fill)}   |   ${tokText(r.r, fill)}`));
    else if (b.k === 'choice') {
      const it = p.byId[b.id];
      const idx = model ? Number(it.correct) : ans[b.id] === undefined || ans[b.id] === '' ? -1 : Number(ans[b.id]);
      out.push(`   ${tokText(b.q, fill)} → ${idx >= 0 ? tokText(b.opts[idx], fill) : '(لم يُجب)'}`);
    } else b.rows.forEach((r) => {
      const it = p.byId[r.id];
      const v = model ? (it.correct ? 't' : 'f') : ans[r.id];
      out.push(`   ${tokText(r.toks, fill)} → ${v === 't' ? 'صح' : v === 'f' ? 'خطأ' : '(لم يُجب)'}`);
    });
  }
  return out;
}

export function buildReport(sub: Pick<Sub, 'name' | 'answers' | 'board' | 'override'>): string {
  const res = evaluate(sub);
  const o: string[] = [];
  o.push('اختبار الهندسة – الصف الثامن – الوحدتان الأولى والثانية');
  o.push('='.repeat(60));
  o.push(`اسم الطالب: ${sub.name}`);
  o.push(`العلامة: ${res.total} من ${TOTAL_MARKS}   (${res.pct}%)`);
  o.push(`فروع صحيحة: ${res.counts.correct} | بعلامة جزئية: ${res.counts.partial} | غير صحيحة: ${res.counts.wrong} | غير مجابة: ${res.counts.empty}`);
  if (res.reviewCount) o.push(`ملاحظة: ${res.reviewCount} فرعاً ينتظر مراجعة المعلم، والعلامة المعروضة مبدئية وقد تزداد بعد المراجعة.`);
  o.push('');
  for (const q of EXAM) {
    o.push('-'.repeat(60));
    o.push(`السؤال ${q.id} (${q.unit === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'}) — ${q.title} — ${res.qTotals[q.id]} / ${q.marks}`);
    for (const x of res.parts.filter((y) => y.q.id === q.id)) {
      o.push(`  الفرع (${x.label}) — ${x.final} / ${x.p.marks} — ${STATUS_AR[x.status]}${x.review ? ' — بانتظار مراجعة المعلم' : ''}`);
      o.push('  إجابة الطالب:');
      o.push(...lines(x.p, sub.answers[x.p.id] ?? {}, false));
      const nShapes = (sub.board[String(q.id)] ?? []).length;
      if (x.p.draw) o.push(`   (رسم الطالب: ${nShapes} شكلاً/نقطة مضافة على ورقة الرسم)`);
      const note = sub.answers[x.p.id]?.__note;
      if (note) o.push(`   ملاحظة الطالب: ${note}`);
      if (x.status !== 'correct') {
        o.push('  الحل النموذجي:');
        o.push(...lines(x.p, {}, true));
        if (x.p.alt.length) { o.push('  طرق بديلة مقبولة:'); x.p.alt.forEach((a) => o.push('   - ' + a)); }
        o.push('  عناصر التقييم:'); x.p.rub.forEach((a) => o.push('   - ' + a));
      }
    }
  }
  o.push('');
  o.push('تنبيه: التصحيح الآلي يطابق الفراغات بمرونة، وكل إجابة لم تطابق النموذج تُحال إلى مراجعة المعلم قبل اعتماد العلامة النهائية.');
  return o.join('\n');
}

export function downloadText(name: string, text: string, mime = 'text/plain') {
  const blob = new Blob(['\ufeff' + text], { type: `${mime};charset=utf-8` });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** إجابات نموذجية كاملة لكل الفروع (للاختبار الذاتي في منطقة المعلم) */
export function modelSub(): Pick<Sub, 'answers' | 'board' | 'override'> {
  const answers: Record<string, PartAns> = {}, board: Record<string, Shape[]> = {};
  for (const q of EXAM) {
    const spec = boardSpec(q);
    for (const p of q.parts) {
      const a: PartAns = {};
      for (const it of parsePart(p).items) {
        if (it.kind === 'draw') continue;
        a[it.id] = it.kind === 'choice' ? String(it.correct) : it.kind === 'tf' ? (it.correct ? 't' : 'f') : it.ans[0];
      }
      answers[p.id] = a;
      if (p.draw && spec) {
        const sh = (board[String(q.id)] ??= []);
        const loc = (n: string) => (spec.pts[n] ?? spec.extra![n]);
        for (const n of p.draw.pts ?? []) sh.push({ t: 'pt', p: [{ x: loc(n)[0], y: loc(n)[1] }], name: n });
        for (const [x, y] of p.draw.segs ?? []) sh.push({ t: 'seg', p: [{ x: loc(x)[0], y: loc(x)[1] }, { x: loc(y)[0], y: loc(y)[1] }] });
      }
    }
  }
  return { answers, board, override: {} };
}
