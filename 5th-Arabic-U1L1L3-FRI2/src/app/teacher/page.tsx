import { TeacherPortal } from "@/components/TeacherPortal";
import { isTeacherAuthenticated } from "@/lib/teacher-auth";

export const dynamic = "force-dynamic";

export default async function TeacherPage() {
  const authed = await isTeacherAuthenticated();
  return <TeacherPortal initiallyAuthenticated={authed} />;
}
