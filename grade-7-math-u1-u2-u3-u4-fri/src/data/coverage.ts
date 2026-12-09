import { LESSONS, UNITS } from "./lessons";
import { QUESTIONS, getOrderedQuestions } from "./questions";
import type { Part, Question } from "../types";

export interface CoverageRef {
  questionId: string;
  questionNumber: number;
  partId: string;
  partLabel: string;
  skill: string;
  sourcePage: number;
}

export interface LessonCoverage {
  lessonId: number;
  unitId: number;
  title: string;
  sourcePage: number;
  contentRef: string;
  assessmentRef: string;
  practiceRef: string;
  refs: CoverageRef[];
}

export function buildCoverage(order: string[] = QUESTIONS.map((q) => q.id)): LessonCoverage[] {
  const ordered = getOrderedQuestions(order);
  return LESSONS.map((lesson) => {
    const refs: CoverageRef[] = [];
    ordered.forEach((q: Question, qi) => {
      q.parts.forEach((p: Part, pi) => {
        if (p.lessonId === lesson.id) {
          refs.push({
            questionId: q.id,
            questionNumber: qi + 1,
            partId: p.id,
            partLabel: `${qi + 1}-${pi + 1}`,
            skill: p.skill,
            sourcePage: p.sourcePage,
          });
        }
      });
    });
    return { ...lesson, lessonId: lesson.id, refs };
  });
}

export function buildUnitCoverage(order?: string[]) {
  const coverage = buildCoverage(order);
  return UNITS.map((unit) => {
    const lessons = coverage.filter((l) => l.unitId === unit.id);
    return {
      ...unit,
      lessons,
      lessonCount: lessons.length,
      refCount: lessons.reduce((s, l) => s + l.refs.length, 0),
      covered: lessons.every((l) => l.refs.length > 0),
    };
  });
}