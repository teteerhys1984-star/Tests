#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""توليد صفحة الفهرس (_site/index.html) لمنصة الاختبارات.

السكربت يقرأ المجلدات المنشورة داخل _site (مجلد لكل اختبار، وفيه index.html)
ويبني صفحة عربية واحدة تعرض الاختبارات في أربع خطوات:

    الصف ← الفصل الدراسي ← المادة ← الاختبار

لكل اختبار فصل دراسي (semester) صريح في بياناته، ويُشتق كالتالي:

    1) حقل "semester" في landing/exams.json إن وُجد (أعلى أولوية).
    2) كلمات صريحة في العنوان أو اسم المجلد، مثل «الفصل الثاني» أو
       «semester 2» أو «s2» أو «term 2».
    3) وإلا يُسند الاختبار إلى الفصل الأول (SEMESTER_DEFAULT = 1) — وهو ما
       ينطبق على كل اختبارات المنصة الحالية، لأنها كلها من الفصل الأول.
       تُطبع في سجل التوليد عبارة توضّح عدد الاختبارات التي أُسندت افتراضيًا.

قواعد ظهور المواد مضبوطة في SUBJECTS أدناه، ويمكن تعديلها من مكان واحد:

    · اللغة العربية، الرياضيات، اللغة الإنجليزية ← الصفوف 1 – 9
    · الفيزياء، الكيمياء                        ← الصفوف 7 – 9 فقط

السكربت يستخدم مكتبة بايثون القياسية فقط، ولا يعدّل أي ملف اختبار:
يقرأ <title> من كل صفحة منشورة ليصنّفها، تمامًا كما كان يفعل سكربت النشر
القديم، ويبني الروابط نفسها (./<اسم المجلد>/) من دون أي تغيير.

وفي كل مادة منطقة Pro Zone للشروح الإضافية: كل شرح مسجّل في landing/pro-zone.json
يُنشر كما رُفع تحت _site/pro-zone/ وتظهر بطاقته في مادته.

الاستخدام:
    python3 landing/generate.py _site
"""

import html
import json
import os
import re
import shutil
import subprocess
import sys
from urllib.parse import quote

# ---------------------------------------------------------------------------
# 1. قاعدة المواد: أي مادة تظهر لأي صف؟ (تعديل هذه القاعدة يتم من هنا فقط)
# ---------------------------------------------------------------------------
GRADES = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع"]
GRADE_MIN, GRADE_MAX = 1, 9

# ---------------------------------------------------------------------------
# 1-ب. الفصل الدراسي: طبقة بين الصف والمادة (تعديل القاعدة من هنا فقط)
# ---------------------------------------------------------------------------
# key, الرقم, الاسم المعروض, رمز الأيقونة, درجة اللون (hue)
SEMESTERS = [
    ("s1", 1, "الفصل الأول",  "#s-sun",  210),
    ("s2", 2, "الفصل الثاني", "#s-leaf", 278),
]

# الفصل الافتراضي لأي اختبار لا يحمل معلومة فصل صريحة.
# كل اختبارات المنصة الحالية تخص الفصل الأول، لذا تُسند إليه تلقائيًا.
SEMESTER_DEFAULT = 1

# أنماط استخراج الفصل من العنوان أو اسم المجلد (بعد التطبيع إلى أحرف صغيرة)
SEMESTER_PATTERNS = [
    (2, re.compile(
        r"الفصل\s+الثاني|الفصل\s+الثانى|الفصل\s+الثانوي|الترم\s+الثاني|الترم\s+الثانى"
        r"|semester\s*[-_ ]?\s*(?:2|ii)\b|term\s*[-_ ]?\s*2\b"
        r"|(?<![a-z0-9])s2(?![0-9])|(?<![a-z0-9])sem2(?![0-9])"
    )),
    (1, re.compile(
        r"الفصل\s+الأول|الفصل\s+الاول|الترم\s+الأول|الترم\s+الاول"
        r"|semester\s*[-_ ]?\s*(?:1|i)\b|term\s*[-_ ]?\s*1\b"
        r"|(?<![a-z0-9])s1(?![0-9])|(?<![a-z0-9])sem1(?![0-9])"
    )),
]

# key, الاسم المعروض, رمز الأيقونة, درجة اللون (hue), الصفوف التي تظهر فيها
SUBJECTS = [
    ("arabic",    "اللغة العربية",    "#s-arabic",    158, (1, 2, 3, 4, 5, 6, 7, 8, 9)),
    ("math",      "الرياضيات",        "#s-math",      258, (1, 2, 3, 4, 5, 6, 7, 8, 9)),
    ("geometry",  "الهندسة",           "#s-math",      238, (8,)),
    ("english",   "اللغة الإنجليزية", "#s-english",   32,  (1, 2, 3, 4, 5, 6, 7, 8, 9)),
    ("physics",   "الفيزياء",         "#s-physics",   199, (7, 8, 9)),
    ("chemistry", "الكيمياء",         "#s-chemistry", 330, (7, 8, 9)),
]

# لون كل صف (درجة اللون) — يمنح كل بطاقة صف شخصية بصرية خاصة
GRADE_HUES = {1: 14, 2: 38, 3: 96, 4: 152, 5: 190, 6: 222, 7: 258, 8: 292, 9: 338}

# أنماط التصنيف التلقائي: العنوان أولًا، ثم اسم المجلد
GRADE_WORDS = "|".join(GRADES)
GRADE_RE = re.compile(
    r"(?:الصف\s*)?(?:الصف\s*)?(" + GRADE_WORDS + r")\b|grade[-_ ]?([1-9])\b"
)
SUBJECT_PATTERNS = [
    ("arabic", re.compile(r"العربية|اللغه العربيه|arabic")),
    ("geometry", re.compile(r"الهندسة|geometry")),
    ("math", re.compile(r"الرياضيات|رياضيات|ماث|math")),
    ("physics", re.compile(r"الفيزياء|فيزياء|physics")),
    ("chemistry", re.compile(r"الكيمياء|كيمياء|chemistry")),
    ("english", re.compile(r"الإنجليزية|الانجليزية|الإنجليزي|الانجليزي|english")),
]

OVERRIDES_FILE = os.path.join("landing", "exams.json")
PRO_ZONE_FILE = os.path.join("landing", "pro-zone.json")
TEMPLATE_FILE = os.path.join("landing", "template.html")
FONTS_DIR = os.path.join("landing", "fonts")

# الأرقام الظاهرة في الواجهة إنجليزية دائمًا (0-9)؛ أي رقم عربي-هندي أو فارسي
# يرد في عنوان اختبار يُحوَّل عند العرض فقط — البيانات والروابط لا تتغيّر.
_EASTERN_DIGITS = {}
for _i in range(10):
    _EASTERN_DIGITS[0x0660 + _i] = str(_i)  # ٠-٩
    _EASTERN_DIGITS[0x06F0 + _i] = str(_i)  # ۰-۹
DATE_RE = re.compile(r"^\d{2}-\d{2}-\d{4}$")
META_ADDED_AT_RE = re.compile(
    r'<meta\b[^>]*name=["\']exam-added-at["\'][^>]*content=["\'](\d{2}-\d{2}-\d{4})["\']',
    re.IGNORECASE,
)
EMPTY_EXAM_TEXT = "لا توجد اختبارات بعد"
PRO_ZONE_NAME = "Pro Zone"
PRO_ZONE_DIR = "pro-zone"
EMPTY_GRADE_TEXT = "لم يُنشر أي اختبار لهذا الصف بعد"


# ---------------------------------------------------------------------------
# 2. أدوات مساعدة
# ---------------------------------------------------------------------------
def num(value):
    """أرقام إنجليزية للعرض: 7 ← 7 ، ٧ ← 7"""
    return str(value).translate(_EASTERN_DIGITS)


def count_exams(n):
    if n == 0:
        return EMPTY_EXAM_TEXT
    if n == 1:
        return "اختبار واحد"
    if n == 2:
        return "اختباران"
    if n <= 10:
        return "%s اختبارات" % num(n)
    return "%s اختبارًا" % num(n)


def count_explanations(n):
    if n == 0:
        return "لا توجد شروح بعد"
    if n == 1:
        return "شرح واحد"
    if n == 2:
        return "شرحان"
    if n <= 10:
        return "%s شروح" % num(n)
    return "%s شرحًا" % num(n)


def count_content(exams, explanations):
    """محتوى المادة على بطاقتها: «8 اختبارات · 3 شروح»، أو عبارة الفراغ."""
    counts = []
    if exams:
        counts.append(count_exams(exams))
    if explanations:
        counts.append(count_explanations(explanations))
    return " · ".join(counts) or EMPTY_EXAM_TEXT


def count_subjects(n):
    if n == 0:
        return "لا مواد بعد"
    if n == 1:
        return "مادة واحدة"
    if n == 2:
        return "مادتان"
    if n <= 10:
        return "%s مواد" % num(n)
    return "%s مادة" % num(n)


def normalize(text):
    """تطبيع النص للبحث: إزالة التشكيل وتوحيد الألف والياء والتاء والأرقام."""
    text = re.sub("[\u064b-\u065f\u0670\u0640]", "", text or "")
    text = re.sub("[\u0622\u0623\u0625\u0627\u0671]", "\u0627", text)
    text = re.sub(r"[ىي]", "ي", text)
    text = text.replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    text = num(text)
    text = re.sub(r"\s+", " ", text)
    return text.strip().lower()


def icon(name, cls=""):
    return '<svg viewBox="0 0 24 24" aria-hidden="true"%s><use href="%s" /></svg>' % (
        ' class="%s"' % cls if cls else "",
        name,
    )


def e(text):
    return html.escape(str(text), quote=True)


# ---------------------------------------------------------------------------
# 3. قراءة الاختبارات المنشورة وتصنيفها
# ---------------------------------------------------------------------------
def load_section(path, section):
    """يقرأ قسمًا من ملف JSON اختياري داخل landing/ (فارغ إن لم يوجد الملف)."""
    if not os.path.isfile(path):
        return {}
    try:
        with open(path, "r", encoding="utf-8") as fh:
            data = json.load(fh)
    except (ValueError, OSError) as error:
        sys.stderr.write("::warning:: Could not read %s (%s)\n" % (path, error))
        return {}
    values = data.get(section) if isinstance(data, dict) else None
    if values is None:
        return {}
    if not isinstance(values, dict):
        sys.stderr.write("::warning:: %s: القسم %s يجب أن يكون كائن JSON\n" % (path, section))
        return {}
    return values


def load_overrides():
    """تصنيف يدوي اختياري من landing/exams.json — يُستخدم عند الحاجة فقط."""
    return load_section(OVERRIDES_FILE, "overrides")


def detect_grade(evidence):
    match = GRADE_RE.search(evidence)
    if not match:
        return 0
    if match.group(2):
        return int(match.group(2))
    return GRADES.index(match.group(1)) + 1


def detect_subject(evidence):
    for key, pattern in SUBJECT_PATTERNS:
        if pattern.search(evidence):
            return key
    return ""


def detect_semester(evidence):
    """يعيد (رقم الفصل, مصدره) أو (0, "") إن لم توجد معلومة صريحة."""
    for number, pattern in SEMESTER_PATTERNS:
        if pattern.search(evidence):
            return number, "detected"
    return 0, ""


def as_semester(value):
    """يحوّل قيمة يدوية (1 / 2 / "1" / "2" / "s1" / "s2") إلى رقم فصل."""
    if isinstance(value, bool):
        return 0
    if isinstance(value, int):
        return value if value in (1, 2) else 0
    text = normalize(str(value or ""))
    if text in ("1", "s1", "sem1", "الفصل الاول", "الاول"):
        return 1
    if text in ("2", "s2", "sem2", "الفصل الثاني", "الثاني"):
        return 2
    return 0


def valid_date(value):
    text = num(str(value or "")).strip()
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
        try:
            from datetime import date
            return date.fromisoformat(text).strftime("%d-%m-%Y")
        except ValueError:
            return ""
    return text if DATE_RE.match(text) else ""


def git_added_date(folder):
    """يستخرج تاريخ أول إضافة للمجلد من Git إن وُجد سجل غير مبتور (بدون تخمين)."""
    if not os.path.isdir(folder):
        return ""
    try:
        proc = subprocess.run(
            [
                "git",
                "log",
                "--diff-filter=A",
                "--follow",
                "--reverse",
                "--format=%H\t%cd",
                "--date=format:%d-%m-%Y",
                "--",
                folder,
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode != 0 or not proc.stdout.strip():
            return ""
        first_line = proc.stdout.strip().splitlines()[0]
        if "\t" not in first_line:
            return ""
        sha, date_str = first_line.split("\t", 1)
        # تأكد أن الـ commit ليس جذر نسخة shallow مبتورة
        parent = subprocess.run(
            ["git", "rev-parse", "--verify", "--quiet", sha + "^"],
            capture_output=True,
            text=True,
            check=False,
        )
        if parent.returncode != 0:
            return ""
        return valid_date(date_str)
    except OSError:
        return ""


def resolve_added_at(folder, content, override):
    """يحدّد تاريخ إضافة الاختبار الثابت:
    1) الحقل addedAt في landing/exams.json (ثابت عبر إعادة البناء).
    2) وسم <meta name="exam-added-at" content="DD-MM-YYYY"> في صفحة الاختبار.
    3) تاريخ أول إضافة للمجلد في سجل Git الكامل (إن لم يكن shallow root).
    4) وإلا فارغ "" (لا اختراع لتواريخ الاختبارات القديمة).
    """
    from_override = valid_date(override.get("addedAt"))
    if from_override:
        return from_override
    meta_match = META_ADDED_AT_RE.search(content)
    if meta_match:
        from_meta = valid_date(meta_match.group(1))
        if from_meta:
            return from_meta
    return git_added_date(folder)


def collect_exams(site_dir):
    """يقرأ المجلدات المنشورة ويعيد قائمة الاختبارات المصنّفة."""
    exams = []
    if not os.path.isdir(site_dir):
        return exams
    overrides = load_overrides()
    for name in sorted(os.listdir(site_dir)):
        folder = os.path.join(site_dir, name)
        page = os.path.join(folder, "index.html")
        if not os.path.isdir(folder) or not os.path.isfile(page):
            continue
        with open(page, "r", encoding="utf-8", errors="ignore") as fh:
            content = fh.read()
        match = re.search(r"<title>(.*?)</title>", content, re.IGNORECASE | re.DOTALL)
        title = html.unescape(match.group(1)).strip() if match else name
        # العنوان هو المرجع الأول للتصنيف، واسم المجلد احتياط (كما في السكربت القديم).
        evidence = title + " " + name
        plain = evidence.lower()   # العربية لا تتغيّر، والأنماط اللاتينية صغيرة
        grade = detect_grade(plain)
        subject = detect_subject(plain)
        semester, semester_source = detect_semester(plain + " " + normalize(evidence))

        override = overrides.get(name) or {}
        grade = int(override.get("grade", grade) or 0)
        subject = override.get("subject", subject) or subject
        title = override.get("title", title) or title
        if "semester" in override:
            manual = as_semester(override.get("semester"))
            if manual:
                semester, semester_source = manual, "override"
        # قاعدة الأمان: أي اختبار بلا معلومة فصل صريحة يُسند إلى الفصل الأول.
        if not semester:
            semester, semester_source = SEMESTER_DEFAULT, "default"
        if not grade or not subject:
            continue
        added_at = resolve_added_at(name, content, override)
        exams.append(
            {
                "folder": name,
                "title": title,
                "grade": grade,
                "subject": subject,
                "semester": semester,
                "semester_key": semester_key(semester),
                "semester_label": semester_name(semester),
                "semester_source": semester_source,
                "added_at": added_at,
                "url": "./%s/" % quote(name),
            }
        )
    return exams


def subjects_for_grade(grade):
    return [row for row in SUBJECTS if grade in row[4]]


def subject_label(key):
    for row in SUBJECTS:
        if row[0] == key:
            return row[1]
    return key


def subject_icon(key):
    for row in SUBJECTS:
        if row[0] == key:
            return row[2]
    return "#s-arabic"


def subject_hue(key):
    for row in SUBJECTS:
        if row[0] == key:
            return row[3]
    return 222


def semester_row(number):
    for row in SEMESTERS:
        if row[1] == number:
            return row
    return SEMESTERS[0]


def semester_key(number):
    return semester_row(number)[0]


def semester_name(number):
    return semester_row(number)[2]


def semester_icon(number):
    return semester_row(number)[3]


def semester_hue(number):
    return semester_row(number)[4]


# ---------------------------------------------------------------------------
# 3-ب. شروح Pro Zone: تُسجَّل في landing/pro-zone.json وتُنشر ملفاتها كما رُفعت
# ---------------------------------------------------------------------------
PRO_ZONE_KEY_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")


def explanation_grade(item):
    """يعيد رقم الصف من تسجيل الشرح، أو None إن لم يكن رقمًا صالحًا."""
    grade = item.get("grade") if isinstance(item, dict) else None
    if isinstance(grade, str) and grade.isdigit():
        grade = int(grade)
    if isinstance(grade, bool) or not isinstance(grade, int):
        return None
    return grade if GRADE_MIN <= grade <= GRADE_MAX else None


def explanation_problem(item):
    """يصف الخلل في تسجيل شرح، أو يعيد "" إن كان صالحًا."""
    if not isinstance(item, dict):
        return "التسجيل يجب أن يكون كائن JSON"
    missing = [name for name in ("title", "source") if not item.get(name)]
    if missing:
        return "حقل ناقص: %s" % "، ".join(missing)
    if not as_semester(item.get("semester", SEMESTER_DEFAULT)):
        return "الحقل semester يقبل 1 أو 2 فقط"
    grade = explanation_grade(item)
    if grade is None:
        return "الحقل grade يجب أن يكون رقمًا بين 1 و9"
    if item.get("subject") not in [row[0] for row in subjects_for_grade(grade)]:
        return "المادة «%s» لا تُعرض في الصف «%s»" % (item.get("subject"), item.get("grade"))
    return ""


def publish_explanation(site_dir, key, source):
    """ينشر الشرح دون أي تعديل عليه، ويعيد رابطه أو "" إن لم يوجد ما يُنشر.

    source ملف مفرد (HTML أو PDF…)، أو مجلد فيه index.html، أو مشروع فيه
    package.json تبنيه خطوة النشر مع الاختبارات فيُنشر ناتجه (dist) كاملًا.
    """
    target = os.path.join(site_dir, PRO_ZONE_DIR, key)
    url = "./%s/%s" % (PRO_ZONE_DIR, key)
    if os.path.isfile(source):
        extension = os.path.splitext(source)[1].lower()
        os.makedirs(os.path.dirname(target), exist_ok=True)
        shutil.copyfile(source, target + extension)
        return url + extension
    if os.path.isfile(os.path.join(source, "package.json")):
        # خطوة النشر وضعت صفحته بين الاختبارات: مكانها هنا لا هناك.
        shutil.rmtree(os.path.join(site_dir, source), ignore_errors=True)
        source = os.path.join(source, "dist")
    if not os.path.isfile(os.path.join(source, "index.html")):
        return ""
    shutil.copytree(source, target, dirs_exist_ok=True)
    return url + "/"


def collect_explanations(site_dir):
    """ينشر الشروح المسجّلة ويعيدها بترتيب تسجيلها.

    الخلل في شرح يُخفيه وحده مع تنبيه في سجل النشر، ولا يوقف نشر المنصة.
    """
    explanations = []
    for key, item in load_section(PRO_ZONE_FILE, "explanations").items():
        problem = (
            "مفتاح الشرح يجب أن يبدأ بحرف أو رقم ويتكوّن من أحرف صغيرة وأرقام وشرطات فقط"
            if not PRO_ZONE_KEY_RE.fullmatch(str(key))
            else explanation_problem(item)
        )
        url = "" if problem else publish_explanation(site_dir, key, item["source"])
        if not url:
            sys.stderr.write(
                "::warning:: Pro Zone: %s — %s. لن يظهر هذا الشرح.\n"
                % (key, problem or "لا يوجد ما يُنشر في «%s»" % item["source"])
            )
            continue
        explanations.append(
            {
                "folder": key,
                "title": item["title"],
                "grade": explanation_grade(item),
                "subject": item["subject"],
                "semester_key": semester_key(as_semester(item.get("semester", SEMESTER_DEFAULT))),
                "added_at": valid_date(item.get("addedAt")),
                "url": url,
            }
        )
    return explanations


# ---------------------------------------------------------------------------
# 4. بناء الواجهة
# ---------------------------------------------------------------------------
def grade_name(grade):
    return "الصف %s" % GRADES[grade - 1]


def build_home(exams_by_cell):
    """مشهد الصفوف: يبقى كما هو، وتُحسب فيه اختبارات الفصلين معًا."""
    cards = []
    for grade in range(GRADE_MIN, GRADE_MAX + 1):
        rows = subjects_for_grade(grade)
        total = sum(
            len(exams_by_cell.get((grade, row[0], subject[0]), []))
            for row in SEMESTERS
            for subject in rows
        )
        active = [
            subject for subject in rows
            if any(exams_by_cell.get((grade, row[0], subject[0])) for row in SEMESTERS)
        ]
        dots = []
        for subject in rows:
            on = any(
                exams_by_cell.get((grade, row[0], subject[0])) for row in SEMESTERS
            )
            dots.append(
                '<i style="--h2:%d" class="%s"></i>'
                % (subject[3], "is-on" if on else "is-off")
            )
        meta = (
            "%s · %s" % (count_subjects(len(active)), count_exams(total))
            if total
            else EMPTY_EXAM_TEXT
        )
        cards.append(
"""      <a class="grade-card%s stagger" style="--h:%d;--i:%d" href="#g%d">
        <span class="go" aria-hidden="true">%s</span>
        <span class="grade-card__num" aria-hidden="true">%s</span>
        <span class="grade-card__name">%s</span>
        <span class="grade-card__meta">%s</span>
        <span class="grade-card__dots" aria-hidden="true">%s</span>
      </a>
"""
            % (
                " is-empty" if not total else "",
                GRADE_HUES[grade],
                grade - 1,
                grade,
                icon("#s-chev", "ic-fwd"),
                num(grade),
                grade_name(grade),
                meta,
                "".join(dots),
            )
        )
    return """  <section class="view" id="view-home" data-label="" hidden>
    <h2 class="sect-title">اختر الصف <span>%s صفًّا دراسيًا</span></h2>
    <div class="grid grid--grades">
%s    </div>
  </section>
""" % (
        num(GRADE_MAX),
        "".join(cards),
    )


def build_grade_view(grade, exams_by_cell, pro_by_cell):
    """مشهد الصف: بطاقتان واضحتان فقط — الفصل الأول والفصل الثاني."""
    cards = []
    total_all = 0
    for index, (sem_key, sem_number, sem_label, sem_icon, sem_hue) in enumerate(SEMESTERS):
        pairs = [
            (subject, exams_by_cell.get((grade, sem_key, subject[0]), []))
            for subject in subjects_for_grade(grade)
        ]
        total = sum(len(items) for _, items in pairs)
        total_all += total
        active = [subject for subject, items in pairs if items]
        explanations = sum(
            len(pro_by_cell.get((grade, sem_key, subject[0]), [])) for subject, _ in pairs
        )
        meta = (
            "%s · %s" % (count_subjects(len(active)), count_exams(total))
            if total
            else count_content(0, explanations)
        )
        cards.append(
"""      <a class="sem-card%s stagger" style="--h:%d;--i:%d" data-semester="%s" href="#g%d/%s">
        <span class="go" aria-hidden="true">%s</span>
        <span class="sem-card__icon" aria-hidden="true">%s<b class="sem-card__badge">%s</b></span>
        <span class="sem-card__name">%s</span>
        <span class="sem-card__meta">%s</span>
      </a>
"""
            % (
                " is-empty" if not total and not explanations else "",
                sem_hue,
                index,
                sem_key,
                grade,
                sem_key,
                icon("#s-chev", "ic-fwd"),
                icon(sem_icon),
                num(sem_number),
                sem_label,
                meta,
            )
        )
    return """  <section class="view" id="view-grade-%d" data-label="%s" style="--h:%d" hidden>
    <div class="view-head">
      <button type="button" class="back" data-go="">%s كل الصفوف</button>
      <span class="view-head__icon" aria-hidden="true">%s</span>
      <div class="view-head__text">
        <h2>%s</h2>
        <p>اختر الفصل الدراسي — %s</p>
      </div>
    </div>
    <h2 class="sect-title">الفصل الدراسي <span>%s</span></h2>
    <div class="grid grid--semesters">
%s    </div>
  </section>
""" % (
        grade,
        e(grade_name(grade)),
        GRADE_HUES[grade],
        icon("#s-chev", "ic-back"),
        icon("#s-grades"),
        grade_name(grade),
        count_exams(total_all),
        count_semesters(len(SEMESTERS)),
        "".join(cards),
    )


def build_semester_view(grade, sem_row, exams_by_cell, pro_by_cell):
    """مشهد الفصل: مواد الصف، وكلها قابلة للفتح لأن في كل مادة Pro Zone."""
    sem_key, sem_number, sem_label, sem_icon, sem_hue = sem_row
    cards = []
    total = 0
    for index, (key, label, subject_icon_name, hue, _) in enumerate(subjects_for_grade(grade)):
        items = exams_by_cell.get((grade, sem_key, key), [])
        explanations = pro_by_cell.get((grade, sem_key, key), [])
        total += len(items)
        cards.append(
            """      <a class="subject-card%s stagger" style="--h:%d;--i:%d" data-subject="%s" data-semester="%s" href="#g%d/%s/%s">
        <span class="subject-card__icon">%s</span>
        <span class="subject-card__name">%s</span>
        <span class="subject-card__meta">%s</span>
        <span class="go" aria-hidden="true">%s</span>
      </a>
"""
            % (
                " is-empty" if not items and not explanations else "",
                hue,
                index,
                key,
                sem_key,
                grade,
                sem_key,
                key,
                icon(subject_icon_name),
                label,
                count_content(len(items), len(explanations)),
                icon("#s-chev", "ic-fwd"),
            )
        )
    return """  <section class="view" id="view-sem-%d-%s" data-label="%s · %s"
           data-grade-label="%s" data-semester-label="%s" data-semester="%s"
           style="--h:%d" hidden>
    <div class="view-head">
      <button type="button" class="back" data-go="#g%d">%s كل الفصول</button>
      <span class="view-head__icon" aria-hidden="true">%s</span>
      <div class="view-head__text">
        <h2>%s — %s</h2>
        <p>اختر المادة — %s</p>
      </div>
    </div>
    <div class="grid grid--subjects">
%s    </div>
  </section>
""" % (
        grade,
        sem_key,
        e(grade_name(grade)),
        e(sem_label),
        e(grade_name(grade)),
        e(sem_label),
        sem_key,
        sem_hue,
        grade,
        icon("#s-chev", "ic-back"),
        icon(sem_icon),
        sem_label,
        grade_name(grade),
        count_exams(total),
        "".join(cards),
    )


def build_card(index, item, grade, sem_row, key, cta="ابدأ", zone=""):
    """بطاقة اختبار أو شرح: التصميم نفسه، وللشرح نص زر مختلف واسم منطقته في المسار."""
    sem_key, _, sem_label, _, _ = sem_row
    added_at = item.get("added_at", "")
    folder = item.get("folder", "")
    searchable = "%s %s %s %s %s %d %s %s %s" % (
        item["title"],
        subject_label(key),
        sem_label,
        grade_name(grade),
        GRADES[grade - 1],
        grade,
        folder,
        added_at,
        zone,
    )
    path = [grade_name(grade), sem_label, subject_label(key)]
    if zone:
        path.insert(0, zone)
    added_attr = ' data-added-at="%s"' % e(added_at) if added_at else ""
    date_badge = (
        '\n            <span class="exam-card__date" dir="ltr">%s</span>' % e(added_at)
        if added_at
        else ""
    )
    tracker_html = ""
    if not zone:
        tracker_html = """
        <span class="exam-card__tracker" data-exam="%s">
          <label class="exam-tracker__toggle" title="تحديد كـ تم الحل">
            <input type="checkbox" class="exam-tracker__check" aria-label="تم حل الاختبار" />
            <span class="exam-tracker__box" aria-hidden="true">
              <svg viewBox="0 0 24 24" class="exam-tracker__tick"><polyline points="20 6 9 17 4 12" /></svg>
            </span>
            <span class="exam-tracker__lbl">تم الحل</span>
          </label>
          <span class="exam-tracker__field" hidden>
            <svg viewBox="0 0 24 24" class="exam-tracker__icon" aria-hidden="true"><use href="#s-user" /></svg>
            <input type="text" class="exam-tracker__input" placeholder="اسم الطالب الذي حلّه..." aria-label="اسم الطالب الذي حل الاختبار" maxlength="80" autocomplete="off" spellcheck="false" />
            <button type="button" class="exam-tracker__clear" title="مسح الاسم" aria-label="مسح اسم الطالب" hidden>✕</button>
          </span>
        </span>""" % e(folder or item["url"])

    return """      <a class="exam-card stagger" style="--i:%d" href="%s"
         data-grade="%d" data-semester="%s" data-subject="%s" data-hue="%d" data-search="%s"%s data-folder="%s">
        <span class="exam-card__idx" aria-hidden="true">%s</span>
        <span>
          <span class="exam-card__title">%s</span>
          <span class="exam-card__meta">
            <span class="exam-card__path">%s</span>%s
          </span>
        </span>
        <span class="exam-card__cta">%s %s</span>%s
      </a>
""" % (
        index,
        e(item["url"]),
        grade,
        sem_key,
        key,
        subject_hue(key),
        e(normalize(searchable)),
        added_attr,
        e(folder),
        num(index + 1),
        e(num(item["title"])),
        " · ".join(path),
        date_badge,
        cta,
        icon("#s-arrow", "ic-fwd"),
        tracker_html,
    )


def build_exams_view(grade, sem_row, key, items, explanations):
    """مشهد المادة: بطاقة Pro Zone أولًا، ثم الاختبارات إن وُجدت."""
    sem_key, _, sem_label, _, _ = sem_row
    pro_card = """      <a class="sem-card%s stagger" style="--i:0" href="#g%d/%s/%s/pro">
        <span class="go" aria-hidden="true">%s</span>
        <span class="sem-card__icon" aria-hidden="true">%s</span>
        <span class="sem-card__name">%s</span>
        <span class="sem-card__meta">شروح إضافية لدروس محددة · %s</span>
      </a>
""" % (
        " is-empty" if not explanations else "",
        grade,
        sem_key,
        key,
        icon("#s-chev", "ic-fwd"),
        icon("#s-pro"),
        PRO_ZONE_NAME,
        count_explanations(len(explanations)),
    )
    cards = [build_card(index, exam, grade, sem_row, key) for index, exam in enumerate(items)]
    return """  <section class="view" id="view-exams-%d-%s-%s" data-label="%s · %s · %s"
           data-grade-label="%s" data-semester-label="%s" data-subject-label="%s"
           data-semester="%s" style="--h:%d" hidden>
    <div class="view-head">
      <button type="button" class="back" data-go="#g%d/%s">%s كل المواد</button>
      <span class="view-head__icon" aria-hidden="true">%s</span>
      <div class="view-head__text">
        <h2>%s — %s</h2>
        <p>%s · %s</p>
      </div>
    </div>
    <div class="grid grid--exams">
%s    </div>
  </section>
""" % (
        grade,
        sem_key,
        key,
        e(grade_name(grade)),
        e(sem_label),
        e(subject_label(key)),
        e(grade_name(grade)),
        e(sem_label),
        e(subject_label(key)),
        sem_key,
        subject_hue(key),
        grade,
        sem_key,
        icon("#s-chev", "ic-back"),
        icon(subject_icon(key)),
        subject_label(key),
        grade_name(grade),
        sem_label,
        count_exams(len(items)),
        pro_card + "".join(cards),
    )


def build_pro_view(grade, sem_row, key, explanations):
    """مشهد Pro Zone: الشروح الإضافية لدروس محددة من مادة واحدة."""
    sem_key, _, sem_label, _, _ = sem_row
    if explanations:
        body = '    <div class="grid grid--exams">\n%s    </div>\n' % "".join(
            build_card(index, item, grade, sem_row, key, "افتح", PRO_ZONE_NAME)
            for index, item in enumerate(explanations)
        )
    else:
        body = """    <div class="note">
      %s
      <b>شروح إضافية لدروس محددة من المادة</b>
      <span>تظهر هنا فور إضافتها.</span>
    </div>
""" % icon("#s-pro")
    return """  <section class="view" id="view-pro-%d-%s-%s" data-label="%s · %s · %s · %s"
           data-grade-label="%s" data-semester-label="%s" data-subject-label="%s"
           data-semester="%s" style="--h:%d" hidden>
    <div class="view-head">
      <button type="button" class="back" data-go="#g%d/%s/%s">%s صفحة المادة</button>
      <span class="view-head__icon" aria-hidden="true">%s</span>
      <div class="view-head__text">
        <h2>%s — %s</h2>
        <p>%s · %s · %s</p>
      </div>
    </div>
%s  </section>
""" % (
        grade,
        sem_key,
        key,
        e(grade_name(grade)),
        e(sem_label),
        e(subject_label(key)),
        PRO_ZONE_NAME,
        e(grade_name(grade)),
        e(sem_label),
        e(subject_label(key)),
        sem_key,
        subject_hue(key),
        grade,
        sem_key,
        key,
        icon("#s-chev", "ic-back"),
        icon("#s-pro"),
        PRO_ZONE_NAME,
        subject_label(key),
        grade_name(grade),
        sem_label,
        count_explanations(len(explanations)),
        body,
    )


def count_semesters(n):
    if n == 1:
        return "فصل واحد"
    if n == 2:
        return "فصلان دراسيان"
    return "%s فصول دراسية" % num(n)


def build_stats(exams):
    subjects_used = len({exam["subject"] for exam in exams})
    grades_used = len({exam["grade"] for exam in exams})
    return (
        '<li><b>%s</b> صفًّا دراسيًا</li>'
        '<li><b>%s</b> مادة</li>'
        '<li><b>%s</b> اختبارًا منشورًا</li>'
        % (num(grades_used), num(subjects_used), num(len(exams)))
    )


def group_by_cell(items):
    """يوزّع الاختبارات أو الشروح على خلايا (الصف، الفصل، المادة)."""
    cells = {}
    for item in items:
        cells.setdefault((item["grade"], item["semester_key"], item["subject"]), []).append(item)
    return cells


def build_content(exams, explanations):
    exams_by_cell = group_by_cell(exams)
    pro_by_cell = group_by_cell(explanations)

    parts = [build_home(exams_by_cell)]
    for grade in range(GRADE_MIN, GRADE_MAX + 1):
        parts.append(build_grade_view(grade, exams_by_cell, pro_by_cell))
        for sem_row in SEMESTERS:
            parts.append(build_semester_view(grade, sem_row, exams_by_cell, pro_by_cell))
            for key, _, _, _, _ in subjects_for_grade(grade):
                items = exams_by_cell.get((grade, sem_row[0], key), [])
                lessons = pro_by_cell.get((grade, sem_row[0], key), [])
                parts.append(build_exams_view(grade, sem_row, key, items, lessons))
                parts.append(build_pro_view(grade, sem_row, key, lessons))
    return "".join(parts)


def warn_hidden_exams(exams):
    """تنبيه في سجل النشر إن كان اختبار منشور في صف لا تُعرض مادته فيه."""
    for exam in sorted(exams, key=lambda item: item["folder"]):
        allowed = False
        for row in SUBJECTS:
            if row[0] == exam["subject"] and exam["grade"] in row[4]:
                allowed = True
                break
        if not allowed:
            sys.stderr.write(
                "::warning:: %s: مادة «%s» لا تُعرض في %s — لن يظهر هذا الاختبار في الفهرس.\n"
                % (exam["folder"], subject_label(exam["subject"]), grade_name(exam["grade"]))
            )
        elif not (GRADE_MIN <= exam["grade"] <= GRADE_MAX):
            sys.stderr.write(
                "::warning:: %s: الصف %s خارج نطاق الفهرس (1 – 9).\n"
                % (exam["folder"], exam["grade"])
            )


def copy_fonts(site_dir):
    """ينسخ ملفات خط Cairo المحلية إلى _site/fonts/ لتعمل المنصة بلا طلبات خارجية."""
    fonts_src = FONTS_DIR
    if not os.path.isdir(fonts_src):
        fonts_src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")
    if not os.path.isdir(fonts_src):
        raise SystemExit("مجلد الخطوط غير موجود: %s" % fonts_src)
    fonts_dst = os.path.join(site_dir, "fonts")
    os.makedirs(fonts_dst, exist_ok=True)
    for name in sorted(os.listdir(fonts_src)):
        src = os.path.join(fonts_src, name)
        if os.path.isfile(src):
            shutil.copyfile(src, os.path.join(fonts_dst, name))


def main(argv):
    site_dir = argv[1] if len(argv) > 1 else "_site"
    os.makedirs(site_dir, exist_ok=True)
    template_path = TEMPLATE_FILE
    if not os.path.isfile(template_path):
        template_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "template.html")
    with open(template_path, "r", encoding="utf-8") as fh:
        template = fh.read()

    # الشروح أولًا: صفحات مشاريعها تغادر جذر _site قبل حصر الاختبارات فيه.
    explanations = collect_explanations(site_dir)
    exams = collect_exams(site_dir)
    warn_hidden_exams(exams)
    copy_fonts(site_dir)

    page = template.replace("__STATS__", build_stats(exams)).replace(
        "__CONTENT__", build_content(exams, explanations)
    )
    for token in ("__STATS__", "__CONTENT__"):
        if token in page:
            raise SystemExit("لم يتم استبدال %s في القالب" % token)

    out = os.path.join(site_dir, "index.html")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write(page)

    print(
        "Generated %s — %d exam(s) across %d grade(s): %s"
        % (
            out,
            len(exams),
            len({exam["grade"] for exam in exams}),
            ", ".join(exam["folder"] for exam in exams),
        )
    )
    # شفافية الفصل الدراسي: كم اختبارًا في كل فصل، وكم أُسند افتراضيًا للفصل الأول.
    if exams:
        by_semester = []
        for sem_row in SEMESTERS:
            count = len([exam for exam in exams if exam["semester"] == sem_row[1]])
            by_semester.append("%s: %d" % (sem_row[2], count))
        print("Semesters — %s" % ", ".join(by_semester))
        defaulted = len([exam for exam in exams if exam["semester_source"] == "default"])
        if defaulted:
            print(
                "Semester default — %d exam(s) had no explicit semester, "
                "assigned to %s (SEMESTER_DEFAULT)." % (defaulted, semester_name(SEMESTER_DEFAULT))
            )
    print("Pro Zone — %d explanation(s)" % len(explanations))
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
