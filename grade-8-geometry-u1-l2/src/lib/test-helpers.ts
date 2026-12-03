/**
 * مساعدات الاختبارات: إجابات نموذجية، محاولات جاهزة، تخزين الذاكرة، وmock fetch.
 * كل الإرسال في الاختبارات يمر عبر Mock Fetch — لا اتصال حقيقي إطلاقًا.
 */
import type { AnswerMap, AnswerValue, Attempt, ExamQuestion } from '../data/types';
import { examQuestions, TOTAL_MARKS } from '../data/exam';
import { gradeExam, summarize } from './grading';
import type { FetchLike, StorageLike } from './submit';

/** إجابات صحيحة كاملة مبنية من بيانات الاختبار نفسها (للاختبارات فقط). */
export function perfectAnswers(questions: ExamQuestion[] = examQuestions): AnswerMap {
  const answers: AnswerMap = {};
  questions.forEach((q) =>
    q.parts.forEach((part) => {
      let value: AnswerValue;
      switch (part.kind) {
        case 'mcq':
          value = { kind: 'choice', value: part.correct };
          break;
        case 'multi':
          value = { kind: 'multi', values: [...part.correct] };
          break;
        case 'numeric':
          value = {
            kind: 'numeric',
            values: Object.fromEntries(part.fields.map((f) => [f.id, String(f.answer)])),
          };
          break;
        case 'boolean':
          value = { kind: 'boolean', value: part.correct ? 'true' : 'false', justification: part.model };
          break;
        case 'matching':
          value = { kind: 'matching', values: { ...part.correct } };
          break;
        case 'proof':
          value = { kind: 'proof', values: Object.fromEntries(part.rows.map((r) => [r.id, r.correct])) };
          break;
        case 'text':
          value = { kind: 'text', value: part.model };
          break;
      }
      answers[part.id] = value;
    }),
  );
  return answers;
}

/** محاولة جاهزة بحالة إجابات معطاة (تصحيح حقيقي عبر دوال المصدر). */
export function makeAttempt(answers: AnswerMap, name = 'طالب اختبار'): Attempt {
  const scores = gradeExam(examQuestions, answers);
  const summary = summarize(examQuestions, scores);
  return {
    id: 'attempt-test-1',
    studentName: name,
    section: 'الثامن أ',
    startedAt: Date.parse('2026-12-03T08:00:00.000Z'),
    submittedAt: Date.parse('2026-12-03T08:30:00.000Z'),
    elapsedSeconds: 1800,
    answers,
    score: summary.score,
    total: summary.total,
    questions: scores,
    correctParts: summary.correctParts,
    wrongParts: summary.wrongParts,
    unansweredParts: summary.unansweredParts,
  };
}

/** التخزين في الذاكرة — بديل localStorage في الاختبارات. */
export class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  has(key: string): boolean {
    return this.map.has(key);
  }

  keys(): string[] {
    return [...this.map.keys()];
  }
}

export interface FetchCall {
  url: string;
  init: RequestInit;
}

/** mock fetch يسجّل الاستدعاءات ويردّ حسب الدالة المعطاة (ترتيب الاستدعاءات). */
export function makeMockFetch(
  reply: (callIndex: number, init: RequestInit) => Pick<Response, 'text'> | Promise<Pick<Response, 'text'>>,
): { fn: FetchLike; calls: FetchCall[] } {
  const calls: FetchCall[] = [];
  const fn: FetchLike = (url, init) => {
    calls.push({ url, init });
    const index = calls.length - 1;
    return Promise.resolve().then(() => reply(index, init));
  };
  return { fn, calls };
}

export const okReply = { text: async () => JSON.stringify({ ok: true }) } as Pick<Response, 'text'>;

/**sleep فوري يسجّل التأخيرات المطلوبة (لبديل 2s/5s في الاختبارات). */
export function recordingSleep(): { fn: (ms: number) => Promise<void>; delays: number[] } {
  const delays: number[] = [];
  return {
    delays,
    fn: async (ms: number) => {
      delays.push(ms);
    },
  };
}

export { examQuestions, TOTAL_MARKS };