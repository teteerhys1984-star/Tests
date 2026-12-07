/** توحيد النص العربي لأغراض التصحيح المرن: إزالة التشكيل وتوحيد صور الحروف */
export function normalizeAr(input: string): string {
  return (input ?? "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "") // الحركات والسكون والشدة والهمزة الصغيرة والتطويل
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\u0600-\u06FFa-zA-Z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
