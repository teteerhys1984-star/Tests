import { branches, LABELS, questions, qTitle, qTotal, TOTAL } from './exam';
import { gradeAll, keyLines, num, studentLines, type BranchResult } from './exam/grade';
import { lessonOf } from './exam/lessons';
import type { Attempt } from './Results';
import type { Branch, Question } from './exam/types';

/* ------------------------------------------------------------------ */
/* المجموع والتجميع — منطق تصحيح محض (لا اعتماديات على React)             */
/* ------------------------------------------------------------------ */

export function summarize(a: Attempt) {
  const results = gradeAll(branches, a.answers);
  const byId: Record<string, BranchResult> = {};
  results.forEach((r) => (byId[r.id] = r));
  const score = results.reduce((t, r) => t + r.score, 0);
  const right = results.filter((r) => r.status === 'full').length;
  const none = results.filter((r) => r.status === 'none').length;
  const qScore = (q: Question) => q.branches.reduce((t, b) => t + byId[b.id].score, 0);
  const qFull = questions.filter((q) => qScore(q) >= qTotal(q) - 1e-9).length;
  const qNone = questions.filter((q) => q.branches.every((b) => byId[b.id].status === 'none')).length;
  return { results, byId, score, right, none, wrong: branches.length - right - none, qScore, qFull, qNone };
}

const sc = (x: number) => num(x);

/** إزالة علامات الـ |math| من نص لعرضه ك نص عادي (في التقرير والحمولة). */
export const plainText = (s: string) => s.replace(/\|/g, '');

/** مرجع كل مصادر الفرع في المنهج (سطر واحد لكل مصدر). */
export function srcText(b: Branch) {
  return b.src
    .map((s) => {
      const l = lessonOf(s.l);
      const pg = s.pg.length ? `ص ${s.pg.join('، ')}` : 'تمارين الوحدة (دون ترقيم صفحات)';
      return `الوحدة ${l.unit} • الدرس ${l.num}: ${l.title} • ${pg} • ${l.file} • ${plainText(s.ref)}`;
    })
    .join('\n');
}

/* ------------------------------------------------------------------ */
/* التقرير النصي TXT (مطابق تماماً لما يظهر في صفحة النتيجة)          */
/* ------------------------------------------------------------------ */

export function makeReport(a: Attempt): string {
  const m = summarize(a);
  const out: string[] = [];
  out.push(`اختبار الجبر - الصف الثامن`);
  out.push(`اسم الطالب: ${a.name}`);
  out.push(`الدرجة النهائية: ${sc(m.score)} / 100  •  النسبة المئوية: ${Math.round(m.score)}%`);
  out.push(
    `الأسئلة — كاملة: ${m.qFull} • غير كاملة: ${questions.length - m.qFull - m.qNone} • بلا إجابة: ${m.qNone}`,
  );
  out.push(
    `الفروع — صحيحة: ${m.right} • غير صحيحة أو جزئية: ${m.wrong} • بلا إجابة: ${m.none}`,
  );
  questions.forEach((q) => {
    out.push('\n' + '='.repeat(48));
    out.push(`${qTitle(q.n)}   (${sc(m.qScore(q))} / ${sc(qTotal(q))})`);
    out.push(plainText(q.stem));
    q.branches.forEach((b, i) => {
      const r = m.byId[b.id];
      out.push('\n' + `(${LABELS[i]}) [${sc(r.score)} / ${sc(b.marks)}] ${plainText(b.prompt)}`);
      out.push('إجابة الطالب:');
      studentLines(b, a.answers[b.id]).forEach((l) => out.push('   ' + plainText(l)));
      out.push('الإجابة الصحيحة:');
      keyLines(b).forEach((l) => out.push('   ' + plainText(l)));
      out.push('الشرح: ' + plainText(b.sol));
      out.push(
        'توزيع الدرجة: ' +
          r.parts.map((p) => `${sc(p.earned)}/${sc(p.max)}`).join('  |  '),
      );
    });
  });
  return '\ufeff' + out.join('\n');
}

export function downloadReport(a: Attempt) {
  const blob = new Blob([makeReport(a)], { type: 'text/plain;charset=utf-8' });
  const el = document.createElement('a');
  el.href = URL.createObjectURL(blob);
  el.download = `${a.name.replace(/[^\p{L}\d _-]/gu, '_').trim() || 'طالب'}-الجبر-الصف-الثامن.txt`;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(el.href), 1500);
}

export { TOTAL };
