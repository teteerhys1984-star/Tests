#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""التحقق من نتيجة النشر قبل رفعها: كل اختبار منشور، وكل رابط يعمل،
وقاعدة ظهور المواد مطبّقة، والبنية الجديدة (الصف ← الفصل ← المادة ← الاختبار)
سليمة مع منطقة Pro Zone في كل مادة، وبوابة الدخول لا تحجب الصفحات المباشرة.

    python3 landing/scripts/verify-site.py _site

يخرج بقيمة 0 إن كانت كل الفحوص ناجحة، و1 إن فشل أحدها.
"""

import os
import re
import sys

GRADE_WORDS = {
    1: "الأول", 2: "الثاني", 3: "الثالث", 4: "الرابع", 5: "الخامس",
    6: "السادس", 7: "السابع", 8: "الثامن", 9: "التاسع",
}
SUBJECT_GRADES = {
    "arabic": range(1, 10), "math": range(1, 10), "geometry": [8],
    "english": range(1, 10),
    "physics": [7, 8, 9], "chemistry": [7, 8, 9],
}
SUBJECT_NAMES = {
    "arabic": "اللغة العربية", "math": "الرياضيات", "geometry": "الهندسة",
    "english": "اللغة الإنجليزية",
    "physics": "الفيزياء", "chemistry": "الكيمياء",
}

ENGINEER = "المهندس سومر شاهين"
PHONE = "0930215022"
WHATSAPP_URL = "https://wa.me/963930215022"

failures = []
checks = 0


def check(ok, message):
    global checks
    checks += 1
    print(("  ✓ " if ok else "  ✗ ") + message)
    if not ok:
        failures.append(message)


def main(argv):
    site = argv[1] if len(argv) > 1 else "_site"
    index_path = os.path.join(site, "index.html")
    if not os.path.isfile(index_path):
        print("✗ %s غير موجود — شغّل المولّد أولًا" % index_path)
        return 1
    page = open(index_path, "r", encoding="utf-8").read()

    print("1) كل مجلد منشور له رابط في الصفحة الرئيسية")
    folders = sorted(
        name for name in os.listdir(site)
        if os.path.isfile(os.path.join(site, name, "index.html"))
    )
    for folder in folders:
        check('href="./%s/"' % folder in page, "%s ← له رابط" % folder)

    print("2) كل رابط في الصفحة الرئيسية يؤدي إلى صفحة منشورة")
    for href in sorted(set(re.findall(r'href="\./([^"/]+)/"', page))):
        target = os.path.join(site, href, "index.html")
        check(os.path.isfile(target), "./%s/ ← الصفحة موجودة" % href)

    print("3) سلامة الاختبارات (EXAM_ID مطابق لاسم المجلد)")
    for folder in folders:
        content = open(os.path.join(site, folder, "index.html"), "r", encoding="utf-8",
                       errors="ignore").read()
        ids = set(re.findall(r'EXAM_ID\s*=\s*"([^"]+)"', content))
        if ids:
            # صفحة غير مضغوطة (build.mjs): يُقرأ المعرّف باسمه
            check(ids == {folder}, "%s ← EXAM_ID = %s" % (folder, ", ".join(sorted(ids))))
        else:
            # بناء مضغوط (vite): يُتحقق من وجود قيمة المعرّف نفسها في الصفحة
            check('"%s"' % folder in content, "%s ← قيمة EXAM_ID موجودة (بناء مضغوط)" % folder)

    print("4) البنية: الصف ← الفصل الدراسي ← المادة ← الاختبار")
    for grade in range(1, 10):
        grade_view = re.search(r'id="view-grade-%d".*?</section>' % grade, page, re.S)
        semesters = re.findall(r'data-semester="(s[12])"', grade_view.group(0)) if grade_view else []
        check(semesters == ["s1", "s2"],
              "الصف %s: بطاقتا الفصل الأول والثاني أولًا" % GRADE_WORDS[grade])
        check(grade_view is not None and "data-subject=" not in grade_view.group(0),
              "الصف %s: لا مواد قبل اختيار الفصل" % GRADE_WORDS[grade])
        for semester, label in (("s1", "الأول"), ("s2", "الثاني")):
            link = 'href="#g%d/%s"' % (grade, semester)
            check(link in grade_view.group(0), "الصف %s: رابط الفصل %s" % (GRADE_WORDS[grade], label))
            check('id="view-sem-%d-%s"' % (grade, semester) in page,
                  "الصف %s: مشهد الفصل %s موجود" % (GRADE_WORDS[grade], label))

    print("5) قاعدة ظهور المواد داخل كل فصل")
    for grade in range(1, 10):
        for semester in ("s1", "s2"):
            view = re.search(r'id="view-sem-%d-%s".*?</section>' % (grade, semester), page, re.S)
            shown = re.findall(r'data-subject="([a-z]+)"', view.group(0)) if view else []
            for subject, allowed in SUBJECT_GRADES.items():
                should = grade in allowed
                check((subject in shown) == should,
                      "الصف %s · الفصل %s: %s %s" % (
                          GRADE_WORDS[grade], "الأول" if semester == "s1" else "الثاني",
                          SUBJECT_NAMES[subject], "تظهر" if should else "لا تظهر"))
                if should:
                    # كل مادة قابلة للفتح الآن لأن داخلها منطقة Pro Zone
                    check(view is not None and 'href="#g%d/%s/%s"' % (grade, semester, subject) in view.group(0),
                          "الصف %s · الفصل %s: %s لها رابط مشهد" % (
                              GRADE_WORDS[grade], "الأول" if semester == "s1" else "الثاني",
                              SUBJECT_NAMES[subject]))

    print("6) كل اختبار يظهر مرة واحدة فقط، وفي فصله الصحيح")
    links = re.findall(r'href="\./([^"/]+)/"', page)
    for folder in folders:
        check(links.count(folder) == 1, "%s ← بطاقة واحدة (%d)" % (folder, links.count(folder)))
    check(len(links) == len(folders),
          "عدد بطاقات الاختبار (%d) يساوي عدد المجلدات المنشورة (%d)" % (len(links), len(folders)))
    placements = {}
    for view in re.finditer(
            r'<section class="view" id="view-exams-(\d+)-(s[12])-([a-z]+)".*?</section>', page, re.S):
        grade, semester, subject = view.group(1), view.group(2), view.group(3)
        for href, card_semester in re.findall(
                r'href="\./([^"/]+)/"[^>]*data-semester="(s[12])"', view.group(0), re.S):
            placements.setdefault(href, []).append((grade, semester, subject, card_semester))
    for folder in folders:
        places = placements.get(folder, [])
        check(len(places) == 1, "%s ← مشهد اختبارات واحد (%d)" % (folder, len(places)))
        if places:
            grade, semester, subject, card_semester = places[0]
            check(semester == card_semester,
                  "%s ← الفصل على البطاقة يطابق مشهده (%s)" % (folder, semester))
            check('data-grade="%s"' % grade in page and 'data-subject="%s"' % subject in page,
                  "%s ← الصف %s والمادة %s معلنان في البيانات" % (folder, grade, subject))
    semester_counts = {}
    for folder in folders:
        if placements.get(folder):
            semester = placements[folder][0][1]
            semester_counts[semester] = semester_counts.get(semester, 0) + 1
    check(set(semester_counts) <= {"s1", "s2"},
          "كل الاختبارات موزعة على الفصلين المعروفين (%s)" % (
              " · ".join("%s: %d" % (key, semester_counts[key])
                         for key in sorted(semester_counts)) or "لا اختبارات"))
    print("     الفصل الأول: %d اختبار · الفصل الثاني: %d اختبار"
          % (semester_counts.get("s1", 0), semester_counts.get("s2", 0)))

    print("6-ب) تواريخ الإضافة (addedAt) على بطاقات الاختبارات")
    card_blocks = re.findall(r'<a class="exam-card\b.*?</a>', page, re.S)
    for card in card_blocks:
        check(">Date<" not in card and "exam-card__date\">Date" not in card,
              "بطاقة اختبار خالية من كلمة Date النصية")
    if "grade-7-physics-l1-l2-problems" in folders:
        g7_card = next((c for c in card_blocks if 'href="./grade-7-physics-l1-l2-problems/"' in c), "")
        check(
            'data-added-at="23-11-2026"' in g7_card and ">23-11-2026<" in g7_card,
            "grade-7-physics-l1-l2-problems ← يعرض تاريخ 23-11-2026 على البطاقة",
        )

    print("6-ج) Pro Zone في كل مادة معروضة")
    check('id="s-pro"' in page and 'href="#s-pro"' in page,
          "أيقونة Pro Zone مضمّنة محليًا ومستخدَمة")
    explanation_links = []
    for grade in range(1, 10):
        for semester in ("s1", "s2"):
            sem_label = "الأول" if semester == "s1" else "الثاني"
            for subject, allowed in SUBJECT_GRADES.items():
                if grade not in allowed:
                    continue
                exams_view = re.search(
                    r'id="view-exams-%d-%s-%s".*?</section>' % (grade, semester, subject),
                    page, re.S)
                pro_view = re.search(
                    r'id="view-pro-%d-%s-%s".*?</section>' % (grade, semester, subject),
                    page, re.S)
                check(exams_view is not None,
                      "الصف %s · الفصل %s · %s: مشهد المادة موجود" % (
                          GRADE_WORDS[grade], sem_label, SUBJECT_NAMES[subject]))
                check(pro_view is not None,
                      "الصف %s · الفصل %s · %s: مشهد Pro Zone موجود" % (
                          GRADE_WORDS[grade], sem_label, SUBJECT_NAMES[subject]))
                if exams_view:
                    check('href="#g%d/%s/%s/pro"' % (grade, semester, subject) in exams_view.group(0),
                          "الصف %s · الفصل %s · %s: بطاقة Pro Zone تفتح منطقتها" % (
                              GRADE_WORDS[grade], sem_label, SUBJECT_NAMES[subject]))
                if pro_view:
                    check('Pro Zone' in pro_view.group(0),
                          "الصف %s · الفصل %s · %s: عنوان Pro Zone ظاهر" % (
                              GRADE_WORDS[grade], sem_label, SUBJECT_NAMES[subject]))
                    check('data-go="#g%d/%s/%s"' % (grade, semester, subject) in pro_view.group(0),
                          "الصف %s · الفصل %s · %s: زر رجوع Pro Zone إلى المادة" % (
                              GRADE_WORDS[grade], sem_label, SUBJECT_NAMES[subject]))
                    explanation_links.extend(
                        re.findall(r'href="(\./pro-zone/[^"]+)"', pro_view.group(0)))
    for href in sorted(set(explanation_links)):
        target = os.path.join(site, href[2:])
        exists = (os.path.isfile(os.path.join(target, "index.html"))
                  if href.endswith("/") else os.path.isfile(target))
        check(exists, "%s ← ملف الشرح منشور" % href)
    check('id="crumb-pro"' in page and 'id="crumb-sep-4"' in page,
          "فتات الخبز فيه مستوى Pro Zone رابع")

    print("7) بوابة الدخول: الفهرس محجوب والاختبارات المباشرة غير محجوبة")
    app_start = page.index('<div id="app" hidden>') if '<div id="app" hidden>' in page else -1
    check(app_start > 0, "المنصة كاملة داخل #app مع hidden قبل الدخول")
    check(page.index('id="gate"') < app_start, "البوابة تظهر قبل المنصة")
    check('id="gate-password"' in page and 'type="password"' in page,
          "حقل كلمة المرور موجود")
    check('id="gate-error" role="alert" hidden' in page,
          "رسالة الخطأ مخفية قبل أي محاولة")
    gate_block = page[page.index('<section class="gate"'):app_start]
    check('href="./' not in gate_block, "لا روابط اختبارات داخل البوابة")
    check("sessionStorage" in page and "tests-platform-gate-v1" in page,
          "حالة الدخول تُحفظ في sessionStorage")
    check("CloseYourEyes173" not in page, "كلمة المرور غير مكتوبة صريحة في الصفحة (بصمة فقط)")
    check(
        "بوابة عرض فقط" not in page
        and "لا تمنع الوصول التقني" not in page
        and 'id="gate-note"' not in page,
        "العبارة التوضيحية لبوابة الدخول غير معروضة في واجهة المستخدم",
    )
    for folder in folders:
        content = open(os.path.join(site, folder, "index.html"), "r", encoding="utf-8",
                       errors="ignore").read()
        check("tests-platform-gate-v1" not in content and 'id="gate-form"' not in content,
              "%s ← صفحة الاختبار تفتح مباشرة بلا بوابة" % folder)

    print("8) استقلالية الصفحة (لا موارد خارجية)")
    externals = [u for u in re.findall(r'(?:src|href)="(https?://[^"]+)"', page)
                 if u != WHATSAPP_URL]  # رابط واتساب رابط تنقّل، لا مورد يُحمَّل
    check(not externals, "لا طلبات خارجية (%d)" % len(externals))
    resources = re.findall(r'<(?:script|img|link|iframe)\b[^>]*(?:src|href)="https?://', page)
    check(not resources and "@import" not in page and "url(http" not in page,
          "لا سكربتات أو صور أو خطوط من الإنترنت")
    check('dir="rtl"' in page and 'lang="ar"' in page, "اتجاه RTL ولغة عربية")
    check("<details" not in page and "<select" not in page,
          "لا قوائم منسدلة ولا أكورديون")

    print("9) الأرقام إنجليزية في كل الواجهة")
    eastern = sorted(set(re.findall("[\u0660-\u0669\u06f0-\u06f9]", page)))
    check(not eastern, "لا أرقام عربية-هندية في الصفحة (%s)" % ("".join(eastern) or "0"))
    for grade in range(1, 10):
        check(re.search(r'class="grade-card__num"[^>]*>%d<' % grade, page) is not None,
              "بطاقة الصف تعرض الرقم %d" % grade)

    print("10) بيانات المهندس ورابط واتساب")
    check(page.count(ENGINEER) == 2, "«%s» يظهر مرتين: أعلى الصفحة وأسفلها" % ENGINEER)
    links = re.findall(r'<a\b[^>]*href="(https://wa\.me/[^"]*)"', page)
    check(links == [WHATSAPP_URL, WHATSAPP_URL], "رابطا واتساب يفتحان %s" % WHATSAPP_URL)
    check(len(re.findall(r'class="wa__num">%s<' % PHONE, page)) == 2,
          "الرقم المعروض %s في الموضعين" % PHONE)
    check(page.count('href="#s-whatsapp"') == 2 and 'id="s-whatsapp"' in page,
          "شعار واتساب SVG محلي في الموضعين")
    check(page.index("</main>") < page.index('class="credit"'), "التذييل بعد المحتوى (غير عائم)")

    print("11) الطائرة المتحركة")
    check('class="sky" aria-hidden="true"' in page and 'class="flight"' in page,
          "طبقة السماء والطائرة موجودتان ومخفيّتان عن قارئ الشاشة")
    check(re.search(r"\.sky \{[^}]*pointer-events: none", page) is not None,
          "الطائرة لا تستقبل النقر ولا تحجب المحتوى")
    check(re.search(r"prefers-reduced-motion: reduce.*?\.sky \*[^{]*\{ animation: none !important",
                    page, re.S) is not None, "الحركة تتوقف مع prefers-reduced-motion")

    print("12) خط Cairo الموحّد في جميع عناصر المنصة")
    for font_name in (
        "cairo-arabic-wght-normal.woff2",
        "cairo-latin-wght-normal.woff2",
        "cairo-latin-ext-wght-normal.woff2",
    ):
        font_path = os.path.join(site, "fonts", font_name)
        valid_woff2 = os.path.isfile(font_path) and open(font_path, "rb").read(4) == b"wOF2"
        check(valid_woff2, "ملف الخط المحلي موجود وصالح: fonts/%s" % font_name)
    check(len(re.findall(r'@font-face\s*\{[^}]*font-family:\s*"Cairo"', page)) == 3,
          "تعريفات @font-face لخط Cairo متوفرة (العربية واللاتينية)")
    check(re.search(r'--font:\s*"Cairo",', page) is not None,
          "خط Cairo هو الخط الأساسي الأول في المتغير --font")
    check(
        re.search(
            r"button,\s*input,\s*select,\s*textarea,\s*optgroup,\s*kbd,\s*code,\s*pre,\s*samp\s*\{\s*font-family:\s*var\(--font\);\s*\}",
            page,
        ) is not None
        and re.search(
            r"input::placeholder,\s*textarea::placeholder\s*\{\s*font-family:\s*var\(--font\);\s*\}",
            page,
        ) is not None,
        "تطبيق خط Cairo صراحةً على الأزرار والحقول وعناصر الإدخال والاختصارات",
    )

    print()
    if failures:
        print("فشل %d من %d فحصًا:" % (len(failures), checks))
        for item in failures:
            print("  - " + item)
        return 1
    print("كل الفحوص ناجحة (%d) — الصفوف: %d، الاختبارات: %d"
          % (checks, 9, len(folders)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
