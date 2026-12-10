import { ExamWorkspace } from "@/components/ExamWorkspace";
import { getPublicQuestions } from "@/lib/exam-data";

export const dynamic = "force-dynamic";

export default function ExamPage() {
  const publicQuestions = getPublicQuestions();
  return <ExamWorkspace questions={publicQuestions} />;
}
