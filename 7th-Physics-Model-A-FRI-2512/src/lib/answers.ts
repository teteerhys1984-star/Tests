import type { AnswerKey } from "../data/types";
import { ENC, KEY } from "../data/answers.enc";

let cache: Record<string, AnswerKey> | null = null;

/** مفاتيح الإجابات مشفّرة داخل الحزمة ولا تُفكّ إلا عند التسليم أو عند دخول المعلم. */
export function loadAnswers(): Record<string, AnswerKey> {
  if (cache) return cache;
  const bin = atob(ENC);
  const k = new TextEncoder().encode(KEY);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) ^ k[i % k.length] ^ ((i * 31) & 255);
  cache = JSON.parse(new TextDecoder().decode(out));
  return cache!;
}
