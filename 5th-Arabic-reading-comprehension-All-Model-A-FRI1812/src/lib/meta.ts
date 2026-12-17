import cur from "../content/curriculum.json";
import { QUESTIONS } from "../data/questions";
import type { Branch } from "./types";

type Unit = { title: string; orderIndex: number };
const units = [...(cur.units as Unit[])].sort((a, b) => a.orderIndex - b.orderIndex);
export const UNIT_TITLES: Record<number, string> = { 1: units[0].title, 2: units[1].title, 3: units[2].title };

export interface Lesson {
  slug: string;
  title: string;
  unitTitle: string;
  orderIndex: number;
  isPoem: boolean;
  lessonType: string;
  intro: string;
  blocks: { kind: string; title?: string; body?: string }[];
  vocab: { word: string; meaning: string; example: string }[];
  verses: { order: number; verseText: string; explanation: string; glossary: string }[];
  readingExercises: { title: string; section: string; prompt?: string; items: { question: string; answer: string }[] }[];
}
export const LESSONS = cur.lessons as unknown as Lesson[];
export const lessonOf = (slug: string) => LESSONS.find((l) => l.slug === slug)!;
export const SOURCE_FILE = "src/content/curriculum.json";
export const SOURCE_REPO = (cur.meta as { sourceRepository: string }).sourceRepository;

export const EXAM_TITLE = "اختبار اللغة العربية – الصف الخامس – الوحدات الأولى والثانية والثالثة – الفهم القرائي";

export function sourceOf(b: Branch) {
  const l = lessonOf(b.slug);
  const q = QUESTIONS[b.qid - 1];
  return {
    grade: "الصف الخامس",
    semester: "الفصل الأول",
    unit: l.unitTitle,
    text: l.title,
    kind: l.isPoem ? "قصيدة" : "نص نثري",
    section: b.sec,
    lessonId: l.slug,
    file: SOURCE_FILE,
    unitNo: q.unit,
  };
}
