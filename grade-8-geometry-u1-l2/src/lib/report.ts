import type { Attempt, ExamQuestion, Part } from '../data/types';
import { describeAnswer, modelAnswer } from './grading';
import { formatDateTime, formatDuration, formatMark, plainMathText } from './format';
import { gradeLabel, lessonTotals, normalizeToHundred } from './scoring';

/** تحويل نص يحتوي مقاطع رياضية إلى نص عادي مقروء داخل ملف TXT. */
function plain(text: string): string {
  return plainMathText(text);
}

function partPrompt(part: Part): string {
  return plain(part.prompt);
}

export function buildReport(attempt: Attempt, questions: ExamQuestion[]): string {
  const lines: string[] = [];
  const push = (line = '') => lines.push(line);
  const rule = '='.repeat(64);

  push(rule);
  push('اختبار الهندسة – الصف الثامن');
  push('تقرير نتيجة');
  push(rule);
  push(`اسم الطالب: ${attempt.studentName}`);
  push(`الشعبة: ${attempt.section || 'غير محددة'}`);
  push(`تاريخ ووقت الإكمال: ${formatDateTime(attempt.submittedAt)}`);
  push(`الوقت المستغرق: ${formatDuration(attempt.elapsedSeconds)}`);
  push(`العلامة: ${formatMark(attempt.score)} من ${attempt.total}`);
  push(`النسبة المئوية: ${Math.round((attempt.score / attempt.total) * 1000) / 10}%`);
  push(`الدرجة من 100: ${formatMark(normalizeToHundred(attempt.score, attempt.total))}`);
  push(`التقدير: ${gradeLabel(Math.round((attempt.score / attempt.total) * 1000) / 10)}`);
  push(`الفروع الصحيحة: ${attempt.correctParts} | الخاطئة: ${attempt.wrongParts} | غير المجابة: ${attempt.unansweredParts}`);
  push('');
  push('توزيع العلامات حسب الدروس:');
  lessonTotals(questions, attempt.questions).forEach((lesson) => {
    push(`  ${lesson.title} — ${formatMark(lesson.awarded)} / ${formatMark(lesson.max)}`);
  });
  push('');

  questions.forEach((question, index) => {
    const score = attempt.questions.find((q) => q.questionId === question.id);
    push(rule);
    push(`السؤال ${index + 1}: ${question.title}`);
    push(`العلامة: ${formatMark(score?.earned ?? 0)} / ${question.marks}`);
    push(`المرجع: ${question.syllabus.unit} — ${question.syllabus.lesson} — الصفحات ${question.syllabus.pages}`);
    push(`المهارة: ${question.syllabus.skill}`);
    push('');
    push(`نص السؤال: ${plain(question.prompt)}`);
    push('');

    question.parts.forEach((part, pi) => {
      const ps = score?.parts.find((p) => p.partId === part.id);
      push(`  الفرع (${pi + 1}): ${partPrompt(part)}`);
      push(`  علامة الفرع: ${formatMark(ps?.earned ?? 0)} / ${part.marks}`);
      push(`  إجابة الطالب: ${plain(describeAnswer(part, attempt.answers[part.id]))}`);
      push(`  الإجابة الصحيحة: ${plain(modelAnswer(part))}`);
      push('');
    });

    push('خطوات الحل:');
    question.solution.steps.forEach((step, si) => push(`  ${si + 1}. ${plain(step)}`));
    push('');
    push(`النظرية/الخاصية: ${plain(question.solution.theory)}`);
    push('معايير العلامات:');
    question.solution.marking.forEach((m) => push(`  • ${plain(m.label)} — ${m.marks} علامة`));
    push(`الأخطاء الشائعة: ${question.solution.errors.map(plain).join(' | ')}`);
    push('');
  });

  push(rule);
  push('ملاحظة: التصحيح يتم آلياً في المتصفح، والعلامات الجزئية ممنوحة وفق معايير موضحة لكل فرع.');
  push(`المهندس سومر شاهين — 0930215022`);
  push(rule);

  return lines.join('\r\n');
}

export function downloadReport(attempt: Attempt, questions: ExamQuestion[]): void {
  const content = `\uFEFF${buildReport(attempt, questions)}`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = attempt.studentName.trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '_');
  link.href = url;
  link.download = `تقرير-الهندسة-${safeName || 'طالب'}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
