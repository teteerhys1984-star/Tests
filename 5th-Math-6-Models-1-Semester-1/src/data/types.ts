export type Fig = { k: string; [p: string]: any };
export type Wid = { k: string; [p: string]: any };

/** حقل إجابة: ans يقبل بدائل مفصولة بـ | ؛ والأنواع: text / shade (عدد المربعات المظلّلة) / tick (نقطة على مستقيم الأعداد) */
export type Inp = { label: string; ans: string; kind?: "text" | "shade" | "tick" | "word" };

export type Br = {
  t: string; // نص الفرع
  o?: string[]; // خيارات (اختيار من متعدد)
  c?: number; // رقم الخيار الصحيح
  inp?: Inp[];
  sol: string[]; // خطوات الحل
  why?: string; // لماذا؟ (شرح المفهوم)
  plus?: string; // إثراء
  w?: Wid; // أداة تفاعلية للمعلّم
  fig?: Fig; // شكل خاص بالفرع (يُستبدل به شكل السؤال)
};
export type Qn = { intro: string; fig?: Fig; br: Br[] };

export type Model = {
  id: string; // A..F
  palette: string; // اسم لوحة الألوان
  tagline: string;
  art: string;
  q: Qn[];
};
