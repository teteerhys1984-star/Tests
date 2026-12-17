// مولَّد من src/content/lesson-registry.json في مستودع المنهاج (calesteer-create/Math_7th_Grade)
export interface LessonInfo { unit: number; no: number; title: string; pages: string; file: string; assessment: string; practice: string }
export const UNIT_TITLES: Record<number, string> = {
  "1": "الأعداد والعمليات",
  "2": "العبارات الجبرية والمعادلات",
  "3": "متوازيات الأضلاع",
  "4": "التناظر",
  "5": "النسبة والتناسب"
};
export const LESSONS: Record<number, LessonInfo> = {
  "1": {
    "unit": 1,
    "no": 1,
    "title": "الأعداد الطبيعية",
    "pages": "ص 3–4",
    "file": "src/content/lesson-1.json",
    "assessment": "src/content/assessments/natural-numbers.json",
    "practice": "src/content/practice/natural-numbers.json"
  },
  "2": {
    "unit": 1,
    "no": 2,
    "title": "الأعداد الصحيحة (الجمع والطرح)",
    "pages": "ص 5–9",
    "file": "src/content/lesson-2.json",
    "assessment": "src/content/assessments/integers-add-sub.json",
    "practice": "src/content/practice/integers-add-sub.json"
  },
  "3": {
    "unit": 1,
    "no": 3,
    "title": "الأعداد الصحيحة (الضرب والقسمة)",
    "pages": "ص 10–12",
    "file": "src/content/lesson-3.json",
    "assessment": "src/content/assessments/integers-mul-div.json",
    "practice": "src/content/practice/integers-mul-div.json"
  },
  "4": {
    "unit": 1,
    "no": 4,
    "title": "الأعداد العادية",
    "pages": "ص 13–14",
    "file": "src/content/lesson-4.json",
    "assessment": "src/content/assessments/rational-numbers.json",
    "practice": "src/content/practice/rational-numbers.json"
  },
  "5": {
    "unit": 1,
    "no": 5,
    "title": "العمليات على الأعداد العادية",
    "pages": "ص 15–19",
    "file": "src/content/lesson-5.json",
    "assessment": "src/content/assessments/operations-rational.json",
    "practice": "src/content/practice/operations-rational.json"
  },
  "6": {
    "unit": 1,
    "no": 6,
    "title": "الأعداد العادية ومعلّم المستوي",
    "pages": "ص 20–22",
    "file": "src/content/lesson-6.json",
    "assessment": "src/content/assessments/coordinate-plane.json",
    "practice": "src/content/practice/coordinate-plane.json"
  },
  "7": {
    "unit": 2,
    "no": 1,
    "title": "العبارات الجبرية",
    "pages": "ص 28–35",
    "file": "src/content/lesson-7.json",
    "assessment": "src/content/assessments/algebraic-expressions.json",
    "practice": "src/content/practice/algebraic-expressions.json"
  },
  "8": {
    "unit": 2,
    "no": 2,
    "title": "حل المعادلات",
    "pages": "ص 36–37",
    "file": "src/content/lesson-8.json",
    "assessment": "src/content/assessments/solving-equations.json",
    "practice": "src/content/practice/solving-equations.json"
  },
  "9": {
    "unit": 3,
    "no": 1,
    "title": "متوازي الأضلاع ومركز التناظر",
    "pages": "ص 41–45",
    "file": "src/content/lesson-9.json",
    "assessment": "src/content/assessments/parallelogram-symmetry.json",
    "practice": "src/content/practice/parallelogram-symmetry.json"
  },
  "10": {
    "unit": 3,
    "no": 2,
    "title": "مساحة متوازي الأضلاع",
    "pages": "ص 46–48",
    "file": "src/content/lesson-10.json",
    "assessment": "src/content/assessments/parallelogram-area.json",
    "practice": "src/content/practice/parallelogram-area.json"
  },
  "11": {
    "unit": 3,
    "no": 3,
    "title": "مستقيمان متوازيان وثالث قاطع",
    "pages": "ص 49–54",
    "file": "src/content/lesson-11.json",
    "assessment": "src/content/assessments/parallel-lines-transversal.json",
    "practice": "src/content/practice/parallel-lines-transversal.json"
  },
  "12": {
    "unit": 3,
    "no": 4,
    "title": "الانتقال من الشكل الرباعي إلى متوازي الأضلاع",
    "pages": "ص 55–58",
    "file": "src/content/lesson-12.json",
    "assessment": "src/content/assessments/parallelogram-tests.json",
    "practice": "src/content/practice/parallelogram-tests.json"
  },
  "13": {
    "unit": 3,
    "no": 5,
    "title": "حالات خاصة: مستطيل، معين، مربع",
    "pages": "ص 59–62",
    "file": "src/content/lesson-13.json",
    "assessment": "src/content/assessments/special-parallelograms.json",
    "practice": "src/content/practice/special-parallelograms.json"
  },
  "14": {
    "unit": 4,
    "no": 1,
    "title": "التناظر المركزي",
    "pages": "ص 68–70",
    "file": "src/content/lesson-14.json",
    "assessment": "src/content/assessments/central-symmetry.json",
    "practice": "src/content/practice/central-symmetry.json"
  },
  "15": {
    "unit": 4,
    "no": 2,
    "title": "إيجاد النظير بالنسبة إلى نقطة",
    "pages": "ص 71–74",
    "file": "src/content/lesson-15.json",
    "assessment": "src/content/assessments/point-image.json",
    "practice": "src/content/practice/point-image.json"
  },
  "16": {
    "unit": 4,
    "no": 3,
    "title": "مركز ومحور التناظر",
    "pages": "ص 75–77",
    "file": "src/content/lesson-16.json",
    "assessment": "src/content/assessments/center-axis.json",
    "practice": "src/content/practice/center-axis.json"
  },
  "17": {
    "unit": 5,
    "no": 1,
    "title": "التناسب",
    "pages": "ص 84–89",
    "file": "src/content/lesson-17.json",
    "assessment": "src/content/assessments/proportion.json",
    "practice": "src/content/practice/proportion.json"
  },
  "18": {
    "unit": 5,
    "no": 2,
    "title": "النسبة المئوية",
    "pages": "ص 90–93",
    "file": "src/content/lesson-18.json",
    "assessment": "src/content/assessments/percent.json",
    "practice": "src/content/practice/percent.json"
  }
};
