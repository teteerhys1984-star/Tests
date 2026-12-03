import { describe, expect, it } from 'vitest';
import { examQuestions, TOTAL_MARKS } from '../data/exam';
import type { AnswerMap, Attempt } from '../data/types';
import { gradeExam, summarize } from './grading';
import { buildReport } from './report';

function buildAttempt(name: string): Attempt {
  const answers: AnswerMap = {};
  const scores = gradeExam(examQuestions, answers);
  const summary = summarize(examQuestions, scores);
  return {
    id: 'test-attempt',
    studentName: name,
    section: 'الثامن ب',
    startedAt: Date.now() - 90_000,
    submittedAt: Date.now(),
    elapsedSeconds: 90,
    answers,
    score: summary.score,
    total: summary.total,
    questions: scores,
    correctParts: summary.correctParts,
    wrongParts: summary.wrongParts,
    unansweredParts: summary.unansweredParts,
  };
}

describe('تقرير النتيجة النصي', () => {
  it('يحتوي اسم الطالب والعلامة والمراجع دون رموز خام', () => {
    const attempt = buildAttempt('سومر شاهين');
    const report = buildReport(attempt, examQuestions);
    expect(report).toContain('سومر شاهين');
    expect(report).toContain('الثامن ب');
    expect(report).toContain(`من ${TOTAL_MARKS}`);
    expect(report).toContain('00:01:30');
    expect(report).toContain('مرجع');
    expect(report).toContain('خطوات الحل');
    expect(report).toContain('نظرية المنتصف الأولى');
    expect(report).not.toContain('$');
    expect(report).not.toContain('\\frac');
    expect(report).not.toContain('undefined');
    expect(report).not.toContain('NaN');
  });

  it('يذكر كل سؤال من أسئلة الاختبار', () => {
    const report = buildReport(buildAttempt('طالب'), examQuestions);
    examQuestions.forEach((q, i) => {
      expect(report).toContain(`السؤال ${i + 1}: ${q.title}`);
    });
  });

  it('يصدّر علامة الصفر والفروع غير المجابة بصدق', () => {
    const report = buildReport(buildAttempt('طالب'), examQuestions);
    expect(report).toContain(`العلامة: 0 من ${TOTAL_MARKS}`);
    expect(report).toContain('غير المجابة');
    expect(report).toMatch(/الفروع الصحيحة: 0/);
  });
});
