import type { Metadata } from "next";
import TeacherApp from "@/components/TeacherApp";

export const metadata: Metadata = {
  title: "Teacher Area | English Exam – Grade 4",
  description: "Question bank, answer key, marking guide and student attempts for the Grade 4 English exam.",
};

export default function TeacherPage() {
  return <TeacherApp />;
}
