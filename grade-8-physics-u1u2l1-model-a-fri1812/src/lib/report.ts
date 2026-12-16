import { EXAM_TITLE, KEYS, QUESTIONS } from '../data/exam';
import type { Answers } from '../data/types';
import { correctAnswerPlain, statusLabel, studentAnswerPlain } from './display';
import { fmt, gradeLabelAr, type Graded } from './grade';
import { toPlain } from './math';

const LETTERS = ['أ', 'ب', 'ج'];

export function buildReport(name: string, answers: Answers, g: Graded): string {
  const L: string[] = [];
  const line = '─'.repeat(48);
  L.push(EXAM_TITLE, 'تقرير نتيجة الطالب', '═'.repeat(48));
  L.push(`اسم الطالب: ${name}`);
  L.push(`العلامة: ${fmt(g.total)} / ${g.max}`);
  L.push(`النسبة المئوية: ${fmt(g.percent)}%`);
  L.push(`التقدير: ${gradeLabelAr(g.percent)}`);
  L.push(`الفروع الصحيحة: ${g.counts.correct} | صحيحة جزئياً: ${g.counts.partial} | خاطئة: ${g.counts.wrong} | غير مجابة: ${g.counts.blank} (من ${QUESTIONS.reduce((a, q) => a + q.parts.length, 0)} فرعاً)`);
  L.push('', 'ملخص علامات الأسئلة:');
  g.questions.forEach((q, i) => L.push(`  السؤال ${i + 1}: ${fmt(q.earned)} / ${q.max}`));
  QUESTIONS.forEach((q, qi) => {
    L.push('', line, `السؤال ${q.no} — العلامة ${fmt(g.questions[qi].earned)} / ${q.marks}`, line);
    if (q.stem) L.push(toPlain(q.stem));
    q.parts.forEach((p, pi) => {
      const pr = g.questions[qi].parts[pi];
      const key = KEYS[p.id];
      L.push('', `(${LETTERS[pi]}) ${toPlain(p.prompt)}`);
      if (p.table) {
        L.push('   الجدول: ' + p.table.head.map(toPlain).join(' | '));
        p.table.rows.forEach((r) => L.push('            ' + r.map(toPlain).join(' | ')));
      }
      L.push(`   علامة الفرع: ${fmt(pr.earned)} / ${pr.max} — ${statusLabel[pr.status]}`);
      p.fields.forEach((f, fi) => {
        const fr = pr.fields[fi];
        L.push(`   • ${f.label ? toPlain(f.label) : 'المطلوب'}  [${fmt(fr.earned)} / ${fr.max}]`);
        L.push(`       إجابتك: ${studentAnswerPlain(f, answers[f.id])}`);
        L.push(`       الإجابة الصحيحة: ${correctAnswerPlain(f, key.fields[f.id])}`);
        if (fr.note) L.push(`       ملاحظة: ${toPlain(fr.note)}`);
      });
      L.push('   خطوات الحل والتفسير:');
      key.solution.forEach((s, i) => L.push(`     ${i + 1}. ${toPlain(s)}`));
      L.push('   القانون/المبدأ: ' + key.law.map(toPlain).join(' ؛ '));
    });
  });
  L.push('', line, 'انتهى التقرير.');
  return L.join('\n');
}

export function downloadReport(name: string, answers: Answers, g: Graded) {
  const text = '\uFEFF' + buildReport(name, answers, g).replace(/\n/g, '\r\n');
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const safe = name.trim().replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/\s+/g, '_').slice(0, 60) || 'student';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `تقرير_اختبار_الفيزياء_${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
