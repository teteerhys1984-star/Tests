/**
 * Removes Arabic diacritics (tashkeel) and tatweel.
 */
export function stripTashkeel(input: string): string {
  return input.replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
}

/**
 * Strips punctuation and normalizes whitespace while PRESERVING hamza shapes
 * (أ، إ، آ، ا، ؤ، ئ، ء) so spelling/dictation grading distinguishes hamza errors.
 */
export function normalizeArabicPreserveHamza(input: string): string {
  return stripTashkeel(input)
    .replace(/[.,،؛:؟!?"'«»()[\]{}\-–—_/\\•]/g, " ")
    .replace(/\u200F|\u200E|\u061C/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Loose Arabic normalization for reading comprehension & grammar parsing,
 * allowing minor variations in alef forms, alef maqsura, and taa marbuta.
 */
export function normalizeArabicLoose(input: string): string {
  return normalizeArabicPreserveHamza(input)
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Medium normalization for grammar/morphology words: normalizes alef forms and
 * alef maqsura while keeping hamza-on-yaa distinguishable when needed.
 */
export function normalizeArabicMedium(input: string): string {
  return normalizeArabicPreserveHamza(input)
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Rounds floating-point score values cleanly to 2 decimals and formats with
 * Western (English) digits 0-9, omitting unnecessary trailing zeroes.
 */
export function roundScore(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatScore(value: number): string {
  const rounded = roundScore(value);
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  return String(Number(rounded.toFixed(2)));
}

export function formatMarksLabel(points: number): string {
  const p = roundScore(points);
  if (p === 1) return "علامة (1)";
  if (p === 2) return "علامتان (2)";
  if (p >= 3 && p <= 10 && Number.isInteger(p)) return `${formatScore(p)} علامات`;
  return `${formatScore(p)} علامة`;
}
