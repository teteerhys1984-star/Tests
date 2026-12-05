/**
 * التخزين المحلي المعزول لهذا الاختبار (حفظ واستعادة تقدم الطالب).
 *
 * المفاتيح كلها مبنية على EXAM_ID فلا تتشارك مع أي اختبار آخر على المنصة:
 *   exam:<EXAM_ID>:v1            المحاولة الجارية (تُحفظ مع كل إجابة)
 *   exam:<EXAM_ID>:attempts:v1   أرشيف المحاولات المسلّمة (واجهة المعلم)
 *   exam:<EXAM_ID>:settings:v1   تفضيلات الواجهة (كتم الصوت)
 *
 * كل عملية داخل try/catch: الاختبار يعمل طبيعيًا إن تعذّر التخزين.
 */
import { STORAGE_KEYS } from "../config";

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* التخزين غير متاح */
  }
}

export const storage = {
  loadCurrent: <T>() => loadJSON<T | null>(STORAGE_KEYS.current, null),
  saveCurrent: (value: unknown) => saveJSON(STORAGE_KEYS.current, value),
  clearCurrent: () => removeKey(STORAGE_KEYS.current),
  loadArchive: <T>() => loadJSON<T[]>(STORAGE_KEYS.archive, []),
  saveArchive: (value: unknown) => saveJSON(STORAGE_KEYS.archive, value),
  loadSettings: <T>(fallback: T) => loadJSON<T>(STORAGE_KEYS.settings, fallback),
  saveSettings: (value: unknown) => saveJSON(STORAGE_KEYS.settings, value),
};
