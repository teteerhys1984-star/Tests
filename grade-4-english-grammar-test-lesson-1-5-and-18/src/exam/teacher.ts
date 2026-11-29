/**
 * Teacher area gate. IMPORTANT: this is client-side protection only.
 * It hides the answer key from casual viewing but it is NOT real authentication
 * or encryption. Anyone who can read the page code can find the password.
 */
export const TEACHER_PASSWORD = "somer173";

export function checkTeacherPassword(input: string): boolean {
  return input.trim() === TEACHER_PASSWORD;
}
