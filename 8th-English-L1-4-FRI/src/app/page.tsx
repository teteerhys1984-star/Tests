import { ExamApp } from "@/components/exam-app";
import { getPublicQuestions } from "@/exam";

export default function HomePage() {
  return <ExamApp questions={getPublicQuestions()} />;
}
