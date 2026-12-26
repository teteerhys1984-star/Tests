import { convertLatexToAsciiMath } from 'mathlive/ssr';
import { branchLetters, questionTitles, questions } from './data/exam';
import { gradeAttempt, rubricText } from './grading';
import { resolveSource } from './data/sources';
import type { Attempt, Branch, Field, Response } from './types';

export function plainMath(latex: string): string {
  try { return convertLatexToAsciiMath(latex).replace(/\\/g, ''); }
  catch { return latex.replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, ''); }
}
const isolate = (text: string) => `\u2066${text}\u2069`;
export const plainText = (text: string) => text.split('|').map((part, i) => i % 2 ? isolate(plainMath(part)) : part).join('');
export function fieldAnswer(field: Field, response: Response): string {
  const value = response[field.id];
  if (field.kind === 'order') return Array.isArray(value) && value.length ? value.map((k, i) => `${i + 1}. ${plainText(field.options?.[Number(k)] ?? '')}`).join('\n') : 'دون إجابة';
  if (typeof value !== 'string' || !value.trim()) return 'دون إجابة';
  if (['choice', 'boolean', 'select'].includes(field.kind)) return plainText(field.options?.[Number(value)] ?? 'دون إجابة');
  return isolate(plainMath(value));
}
export function branchAnswer(branch: Branch, response: Response = {}): string {
  return [...branch.fields.map(f => {
    const value = response[f.id];
    const selected = f.kind === 'select' && branch.legend && typeof value === 'string' && value !== '' ? ` (${plainText(branch.legend[Number(value)] ?? '')})` : '';
    return `${plainText(f.label)}: ${fieldAnswer(f, response)}${selected}`;
  }), ...(response._notes ? [`ملاحظات الطالب: ${String(response._notes)}`] : [])].join('\n');
}
export function makeReport(attempt: Attempt): string {
  const result = gradeAttempt(attempt);
  const sections = [
    'اختبار الجبر | الصف الثامن',
    `اسم الطالب: ${attempt.name}`,
    `النتيجة: ${isolate(`${result.total} / 100`)}\nالنسبة المئوية: ${isolate(`${result.percentage}%`)}`,
    `الفروع الصحيحة: ${result.correct}\nالفروع غير الصحيحة أو الجزئية: ${result.partial}\nالفروع دون إجابة: ${result.unanswered}`,
    'التوزيع: 20 سؤالاً، لكل سؤال 3 فروع (1 + 2 + 2)، المجموع 100 درجة.',
  ];
  for (const [q, question] of questions.entries()) {
    sections.push(`\n${'='.repeat(45)}\nالسؤال ${questionTitles[q]}: ${result.questionScores[q]} / 5`);
    for (const [j, branch] of question.branches.entries()) {
      const score = result.scores.find(s => s.id === branch.id)!;
      const sources = branch.sources.map(ref => {
        const s = resolveSource(ref);
        return `الوحدة ${s.unit}، الدرس ${s.lesson} (${s.title})، ${s.pageText}، ${s.section}${!s.page ? '، ' + s.blockTitle : ''}${ref.item ? '، ' + ref.item : ''}\n${s.url}${s.supportUrl ? '\nالملف الداعم: ' + s.supportUrl : ''}`;
      }).join('\n');
      sections.push([
        `الفرع (${branchLetters[j]}) | ${score.earned} / ${score.max}`,
        plainText(branch.prompt),
        'إجابة الطالب:\n' + branchAnswer(branch, attempt.answers[branch.id]),
        'الإجابة الصحيحة:\n' + plainText(branch.answer),
        'الحل والتفسير:\n' + branch.solution.map((s, n) => `${n + 1}. ${plainText(s)}`).join('\n'),
        'تفصيل العلامة:\n' + score.breakdown.map(s => `${plainText(s.description)}: ${s.earned}/${s.max}${s.note ? '؛ ' + s.note : ''}`).join('\n'),
        'قواعد التصحيح والدرجات الجزئية:\n' + branch.criteria.map(c => plainText(rubricText(c))).join('\n'),
        score.adjusted ? `مراجعة المعلّم: ${score.earned}/${score.max} (التقدير الآلي ${score.automatic})` : '',
        attempt.reviewNotes?.[branch.id] ? 'تعليق المعلّم: ' + attempt.reviewNotes[branch.id] : '',
        'المصدر:\n' + sources,
      ].filter(Boolean).join('\n\n'));
    }
  }
  return '\ufeff' + sections.join('\n\n');
}
export function downloadReport(attempt: Attempt) {
  const blob = new Blob([makeReport(attempt)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${attempt.name.replace(/[^\p{L}\p{N} _-]/gu, '_') || 'طالب'}-الجبر-الصف-الثامن.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  requestAnimationFrame(() => URL.revokeObjectURL(url));
}