/**
 * دوال فيزيائية نقية مستخرجة من دروس الوحدة الأولى (1–3).
 * كل دالة هنا مطابقة لما يعلّمه الكتاب، وتُستخدم في بناء أسئلة الاختبار
 * وفي التصحيح الآلي وفي اختبارات الوحدة.
 */

/** تسارع الجاذبية الأرضية المبسّط كما في الكتاب: g = 10 N·kg⁻¹ (وقيته الحقيقية ≈ 9.796 في سوريا). */
export const G_EARTH = 10;
/** تسارع جاذبية القمر كما ورد في الدرس الثاني. */
export const G_MOON = 1.62;

/** w = m·g — شدة ثقل الجسم (نيوتن). */
export function weight(massKg: number, g: number = G_EARTH): number {
  return massKg * g;
}

/** m = w/g — استخراج الكتلة من الثقل (كيلوغرام). */
export function massFromWeight(weightN: number, g: number = G_EARTH): number {
  return weightN / g;
}

/** محصلة قوتين على حامل واحد وبجهة واحدة: F = F₁ + F₂. */
export function sameDirectionResultant(f1: number, f2: number): number {
  return f1 + f2;
}

export interface OppositeResult {
  /** مقدار المحصلة = القيمة المطلقة للفرق. */
  magnitude: number;
  /**
   * جهة المحصلة:
   *  - "first"  → جهة القوة الأولى (الف1 الأكبر)
   *  - "second" → جهة القوة الثانية (الف2 الأكبر)
   *  - "none"   → القوتان متساويتان فالمحصلة صفر (لا جهة)
   */
  direction: "first" | "second" | "none";
}

/** محصلة قوتين على حامل واحد وبجهتين متعاكستين: F = |F₂ − F₁| وجهة القوة الأكبر. */
export function oppositeResultant(f1: number, f2: number): OppositeResult {
  const magnitude = Math.abs(f2 - f1);
  if (magnitude === 0) return { magnitude: 0, direction: "none" };
  return { magnitude, direction: f2 > f1 ? "second" : "first" };
}

/** السرعة الوسطية v = d / t (بالوحدة المتسقة). */
export function averageSpeed(distance: number, time: number): number {
  if (time === 0) throw new Error("الزمن لا يمكن أن يساوي صفراً");
  return distance / time;
}

/** من km/h إلى m/s: القسمة على 3.6 (القاعدة الذهبية للدرس الأول). */
export function kmhToMs(kmh: number): number {
  return kmh / 3.6;
}

/** من m/s إلى km/h: الضرب في 3.6. */
export function msToKmh(ms: number): number {
  return ms * 3.6;
}

/** زمن قطع مسافة بسرعة ثابتة (بالوحدة المتسقة نفسها). */
export function travelTime(distance: number, speed: number): number {
  if (speed === 0) throw new Error("السرعة لا يمكن أن تساوي صفراً");
  return distance / speed;
}

/** طول سهم القوة بالسنتيمتر عند مقياس رسم معيّن (مثلاً 1 cm = 10 N). */
export function arrowLengthCm(forceN: number, nPerCm: number): number {
  if (nPerCm <= 0) throw new Error("مقياس الرسم يجب أن يكون موجباً");
  return forceN / nPerCm;
}

/** طول سهم مرسوم بالسنتيمتر إلى قيمته بالنيوتن (للكتابة على الرسم). */
export function forceFromArrowLength(lengthCm: number, nPerCm: number): number {
  return lengthCm * nPerCm;
}

/** تطبيع النص العربي للمقارنة النصية في التصحيح. */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "") // التشكيل والتطويل
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627") // آ أ إ ٱ ← ا
    .replace(/\u0649/g, "\u064A") // ى ← ي
    .replace(/\u0626/g, "\u064A") // ئ ← ي
    .replace(/\u0624/g, "\u0648") // ؤ ← و
    .replace(/\u0629/g, "\u0647") // ة ← ه
    .replace(/[^\p{L}\p{N}\s]/gu, " ") // علامات الترقيم
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** تحويل الأرقام العربية الهندية والفاصلة العربية إلى صيغة قياسية قابلة للتحليل. */
export function parseNumber(raw: string): number | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/,/g, ".")
    .replace(/\s/g, "")
    .replace(/[^\d.\-]/g, "");
  if (cleaned === "" || cleaned === "." || cleaned === "-") return null;
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** تنسيق عدد ليظهر بلا أصفاد زائدة: 5 → "5" ، 9.72 → "9.72" */
export function formatNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toFixed(4)));
}

/** تنسيق مدة بالمللي ثانية إلى HH:MM:SS. */
export function formatHMS(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
