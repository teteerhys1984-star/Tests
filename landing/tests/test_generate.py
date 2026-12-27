#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""اختبارات مولّد صفحة الفهرس (landing/generate.py).

تشغيل:
    python3 landing/tests/test_generate.py

تتحقق الاختبارات من:
  · الفيزياء والكيمياء لا تظهران إلا في الصفوف 7 و 8 و 9؛
  · الهندسة تظهر كتصنيف مستقل للصف الثامن عند وجود اختبار هندسة؛
  · العربية والرياضيات والإنجليزية تظهر من الصف 1 إلى 9؛
  · كل اختبار منشور يظهر تحت صفّه ومادته ورابطه كما هو;
  · الواجهة لا تستخدم قوائم منسدلة ولا أكورديون تقليدي.
"""

import contextlib
import io
import json
import os
import re
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.dirname(HERE))

import generate  # noqa: E402  (landing/generate.py)

ENGINEER = "المهندس سومر شاهين"
PHONE = "0930215022"
WHATSAPP_URL = "https://wa.me/963930215022"

PAGE = """<!doctype html><html lang="ar" dir="rtl"><head><title>%s</title></head>
<body>exam</body></html>"""


def make_site(root, exams):
    """ينشئ مجلد _site وهميًا: مجلد لكل اختبار، وفيه index.html."""
    site = os.path.join(root, "_site")
    os.makedirs(site, exist_ok=True)
    for folder, title in exams:
        os.makedirs(os.path.join(site, folder), exist_ok=True)
        with open(os.path.join(site, folder, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(PAGE % title)
    return site


class Landing(unittest.TestCase):
    """أساس مشترك: يبني موقعًا وهميًا ويولّد صفحته الرئيسية."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="landing-test-")
        self.cwd = os.getcwd()
        os.chdir(ROOT)

    def tearDown(self):
        os.chdir(self.cwd)
        shutil.rmtree(self.tmp, ignore_errors=True)

    def build(self, exams):
        site = make_site(self.tmp, exams)
        generate.main(["generate.py", site])
        with open(os.path.join(site, "index.html"), "r", encoding="utf-8") as fh:
            return fh.read()

    def semester_cards(self, page, grade):
        """بطاقات الفصل الدراسي داخل مشهد الصف."""
        view = re.search(
            r'<section class="view" id="view-grade-%d".*?</section>' % grade, page, re.S
        )
        self.assertTrue(view, "no view for grade %d" % grade)
        return re.findall(r'data-semester="(s[12])"', view.group(0))

    def subject_cards(self, page, grade, semester="s1"):
        """المواد المعروضة في مشهد الفصل (سواء كانت فيها اختبارات أم لا)."""
        view = re.search(
            r'<section class="view" id="view-sem-%d-%s".*?</section>'
            % (grade, semester), page, re.S
        )
        self.assertTrue(view, "no semester view %s for grade %d" % (semester, grade))
        return re.findall(r'data-subject="([a-z]+)"', view.group(0))

    def exam_cards(self, page, grade, semester="s1", subject="arabic"):
        view = re.search(
            r'<section class="view" id="view-exams-%d-%s-%s".*?</section>'
            % (grade, semester, subject), page, re.S
        )
        if not view:
            return []
        return re.findall(r'href="\./([^"/]+)/"', view.group(0))

    def view_block(self, page, view_id):
        view = re.search(
            r'<section class="view" id="%s".*?</section>' % re.escape(view_id),
            page, re.S,
        )
        return view.group(0) if view else ""

    def pro_cards(self, page, grade, semester="s1", subject="arabic"):
        view = self.view_block(page, "view-pro-%d-%s-%s" % (grade, semester, subject))
        return re.findall(r'href="(\./pro-zone/[^"]+)"', view)


class Grade5MathU1U2(Landing):
    def test_registration_and_stable_date(self):
        folder = "grade-5-math-u1-u2-l1-to-3"
        page = self.build([(folder, "Grade 5 Math U1-U2-L1-3")])
        self.assertIn(folder, self.exam_cards(page, 5, "s1", "math"))
        with open(os.path.join(ROOT, "landing/exams.json"), encoding="utf-8") as f:
            self.assertEqual(json.load(f)["overrides"][folder]["addedAt"], "04-12-2026")


class Grade5MathU1U2FriIndex(Landing):
    FOLDER = "grade-5-math-u1u2-fri"
    TITLE = "Grade 5 Math U1U2-FRI"

    def test_exact_title_grade_semester_and_route(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "math"), [self.FOLDER])
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "math"))
        card = next(block for block in re.findall(r'<a class="exam-card\b.*?</a>', page, re.S) if f'href="./{self.FOLDER}/"' in block)
        self.assertIn(self.TITLE, card)
        self.assertIn('href="./grade-5-math-u1u2-fri/"', card)

    def test_source_folder_is_not_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), encoding="utf-8") as f:
            overrides = json.load(f)["overrides"]
        self.assertEqual(overrides[self.FOLDER]["grade"], 5)
        self.assertEqual(overrides[self.FOLDER]["semester"], 1)
        self.assertEqual(overrides[self.FOLDER]["subject"], "math")
        self.assertEqual(overrides[self.FOLDER]["title"], self.TITLE)
        self.assertNotIn("5th-Math-U1U2-FRI", overrides)


class Grade5MathU1U2ModelAFri1812Index(Landing):
    """الصف الخامس ← الفصل الأول ← الرياضيات — Model A FRI1812."""

    FOLDER = "grade-5-math-u1u2-model-a-fri1812"
    SOURCE = "5th-Math-U1U2-Model-A-FRI1812"
    TITLE = "Grade 5 Math-U1U2-Model-A-FRI1812"
    ADDED_AT = "18-12-2026"

    def test_exact_category_title_route_and_fixed_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "math"), [self.FOLDER])
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "math"))
        card = next(block for block in re.findall(r'<a class="exam-card\b.*?</a>', page, re.S) if f'href="./{self.FOLDER}/"' in block)
        self.assertIn(self.TITLE, card)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', card)
        self.assertIn(f'>{self.ADDED_AT}<', card)

    def test_registry_is_exact_and_source_folder_is_not_a_listing(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "math",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)


class Grade8ChemL1To3Index(Landing):
    """اختبار كيمياء الصف الثامن L1-3 — الصف الثامن ← الفصل الأول ← الكيمياء."""

    FOLDER = "grade-8-chem-l1-to-3"
    TITLE = "Grade 8 Chem L1-3"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 8, "s1", "chemistry"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="04-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">04-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "chemistry"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "chemistry"))

    def test_card_is_placed_by_the_repository_override(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 8)
        self.assertEqual(entry["subject"], "chemistry")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "04-12-2026")


class Grade8ChemistryL1To3NewIndex(Landing):
    """اختبار كيمياء الصف الثامن L1-3 (النسخة المستقلة الجديدة)."""

    FOLDER = "grade-8-chemistry-l1-3"
    TITLE = "Grade 8 ChemistryL1-3"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertIn(self.FOLDER, self.exam_cards(page, 8, "s1", "chemistry"))
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="08-12-2026"', card)

    def test_card_is_placed_by_the_repository_override(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 8)
        self.assertEqual(entry["subject"], "chemistry")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "08-12-2026")

    def test_source_folder_is_not_registered_as_an_exam(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertNotIn("8th-Chemistry-L1-3", overrides)


class Grade8ChemistryL1To3FriIndex(Landing):
    """الاختبار المستقل Grade 8 Chemistry L1-3-FRI."""

    FOLDER = "grade-8-chemistry-l1-3-fri"
    SOURCE = "8th-Chem-L1-3-FRI"
    TITLE = "Grade 8 Chemistry L1-3-FRI"
    ADDED_AT = "09-12-2026"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 8, "s1", "chemistry"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', card)
        self.assertIn(f'class="exam-card__date" dir="ltr">{self.ADDED_AT}<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "chemistry"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "chemistry"))

    def test_registration_is_explicit_stable_and_unique(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        entry = overrides[self.FOLDER]
        self.assertEqual(entry, {
            "grade": 8,
            "semester": 1,
            "subject": "chemistry",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        self.assertNotEqual(self.FOLDER, self.SOURCE)


class Grade7PhysicsU1L1To4FriIndex(Landing):
    """الاختبار المستقل Grade 7 Physics U1 L1-4-FRI."""

    FOLDER = "grade-7-physics-u1-l1-4-fri"
    SOURCE = "7th-Physics-U1-L1-4"
    TITLE = "Grade 7 Physics U1 L1-4-FRI"
    ADDED_AT = "09-12-2026"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 7, "s1", "physics"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', card)
        self.assertIn(f'class="exam-card__date" dir="ltr">{self.ADDED_AT}<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 7, "s2", "physics"))
        for grade in range(1, 10):
            if grade != 7:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "physics"))

    def test_registration_is_explicit_stable_and_unique(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 7,
            "semester": 1,
            "subject": "physics",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        self.assertNotEqual(self.FOLDER, self.SOURCE)


class Grade7MathU1U2U3U4FriIndex(Landing):
    """الاختبار المستقل Grade 7 Math U1U2U3U4-FRI — السابع ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-7-math-u1-u2-u3-u4-fri"
    SOURCE = "7th-Math-U1U2U3U4-FRI"
    TITLE = "Grade 7 Math U1U2U3U4-FRI"
    ADDED_AT = "09-12-2026"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 7, "s1", "math"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', card)
        self.assertIn(f'class="exam-card__date" dir="ltr">{self.ADDED_AT}<', card)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 7, "s2", "math"))
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 7, "s1", "physics"))
        for grade in range(1, 10):
            if grade != 7:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "math"))

    def test_registration_is_explicit_stable_and_unique(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 7,
            "semester": 1,
            "subject": "math",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        self.assertNotEqual(self.FOLDER, self.SOURCE)


class Grade5ArabicU1L1To3FriIndex(Landing):
    """الاختبار المستقل Grade 5 Arabic U1L1-3-FRI — الخامس ← الأول ← العربية."""

    FOLDER = "grade-5-arabic-u1l1-3-fri"
    SOURCE = "5th-Arabic-U1L1-3-FRI"
    TITLE = "Grade 5 Arabic U1L1-3-FRI"
    ADDED_AT = "09-12-2026"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "arabic"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', card)
        self.assertIn(f'class="exam-card__date" dir="ltr">{self.ADDED_AT}<', card)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "arabic"))
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s1", "english"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "arabic"))

    def test_registration_is_explicit_stable_and_unique(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "arabic",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        self.assertNotEqual(self.FOLDER, self.SOURCE)


class Grade5ArabicU1L1To3Fri2Index(Landing):
    """الاختبار المستقل Grade 5 Arabic U1L1-3-FRI2 — الخامس ← الأول ← العربية."""

    FOLDER = "grade-5-arabic-u1l1-3-fri2"
    SOURCE = "5th-Arabic-U1L1L3-FRI2"
    TITLE = "Grade 5 Arabic U1L1-3-FRI2"
    ADDED_AT = "10-12-2026"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "arabic"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', card)
        self.assertIn(f'class="exam-card__date" dir="ltr">{self.ADDED_AT}<', card)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "arabic"))
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s1", "english"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "arabic"))

    def test_registration_is_explicit_stable_and_unique(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "arabic",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        self.assertNotEqual(self.FOLDER, self.SOURCE)


class Grade8PhysicsU1Index(Landing):
    """اختبار فيزياء الصف الثامن U1 — الصف الثامن ← الفصل الأول ← الفيزياء."""

    FOLDER = "grade-8-physics-u1"
    TITLE = "Grade 8 Phys U1"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 8, "s1", "physics"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="04-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">04-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "physics"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "physics"))

    def test_card_is_placed_by_the_repository_override(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 8)
        self.assertEqual(entry["subject"], "physics")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "04-12-2026")


class SubjectVisibility(Landing):
    def test_all_nine_grades_are_listed(self):
        page = self.build([("grade1-arabic-test", "اختبار العربية — الصف الأول")])
        for grade in range(1, 10):
            self.assertIn('id="view-grade-%d"' % grade, page)
        self.assertIn('href="#g1"', page)
        self.assertNotIn('id="view-grade-10"', page)

    def test_arabic_math_english_for_every_grade(self):
        exams = [("grade%d-math-test" % grade, "اختبار الرياضيات — الصف %s" % word)
                 for grade, word in enumerate(generate.GRADES, 1)]
        page = self.build(exams)
        for grade in range(1, 10):
            cards = self.subject_cards(page, grade)
            for subject in ("arabic", "math", "english"):
                self.assertIn(subject, cards,
                              "%s missing for grade %d" % (subject, grade))
            expected = ["arabic", "math"]
            if grade == 8:
                expected += ["geometry"]
            expected += ["english"]
            if grade >= 7:
                expected += ["physics", "chemistry"]
            self.assertEqual(cards, expected,
                             "grade %d shows unexpected subjects" % grade)

    def test_physics_and_chemistry_only_from_grade_seven(self):
        page = self.build([("grade1-anything", "اختبار الرياضيات — الصف الأول")])
        for grade in range(1, 10):
            cards = self.subject_cards(page, grade)
            for subject in ("physics", "chemistry"):
                if grade >= 7:
                    self.assertIn(subject, cards, "%s missing for grade %d" % (subject, grade))
                else:
                    self.assertNotIn(subject, cards,
                                     "%s must not appear in grade %d" % (subject, grade))
            if grade >= 7:
                expected = ["arabic", "math"] + (["geometry"] if grade == 8 else []) + ["english", "physics", "chemistry"]
                self.assertEqual(cards, expected,
                                 "grade %d should show all available subjects" % grade)

    def test_no_physics_or_chemistry_links_before_grade_seven(self):
        page = self.build([("grade1-anything", "اختبار — الصف الأول")])
        for grade in range(1, 7):
            for semester in ("s1", "s2"):
                self.assertNotIn('id="view-exams-%d-%s-physics"' % (grade, semester), page)
                self.assertNotIn('id="view-exams-%d-%s-chemistry"' % (grade, semester), page)

    def test_empty_subject_views_exist_for_pro_zone(self):
        page = self.build([("grade4-adam-test", "اختبار الرياضيات — الصف الرابع")])
        self.assertIn('id="view-sem-9-s2"', page)      # مشهد فصل بلا اختبارات
        # لكل مادة معروضة مشهد اختبارات ومشهد Pro Zone، حتى بلا أي اختبار فيها
        self.assertIn('id="view-exams-9-s2-math"', page)
        self.assertIn('id="view-pro-9-s2-math"', page)
        self.assertEqual(self.exam_cards(page, 9, "s2", "math"), [])

    def test_exam_keeps_its_grade_subject_and_link(self):
        page = self.build([
            ("grade7-physics-exam", "اختبار الفيزياء — الصف السابع — الوحدة الأولى"),
            ("grade8-chemistry-exam", "اختبار الكيمياء — الصف الثامن"),
            ("grade5-arabic-exam", "اختبار اللغة العربية — الصف الخامس"),
        ])
        self.assertIn('id="view-exams-7-s1-physics"', page)
        self.assertIn('href="./grade7-physics-exam/"', page)
        self.assertIn('id="view-exams-8-s1-chemistry"', page)
        self.assertIn('href="./grade8-chemistry-exam/"', page)
        self.assertIn('id="view-exams-5-s1-arabic"', page)
        self.assertIn('href="./grade5-arabic-exam/"', page)

    def test_no_dropdown_or_accordion(self):
        page = self.build([("grade4-adam-test", "اختبار الرياضيات — الصف الرابع")])
        for tag in ("<details", "<summary", "<select", 'role="tablist"', "accordion"):
            self.assertNotIn(tag, page)

    def test_standalone_page_without_external_resources(self):
        page = self.build([("grade4-adam-test", "اختبار الرياضيات — الصف الرابع")])
        # الرابط الخارجي الوحيد المسموح: رابط واتساب (تنقّل، لا مورد يُحمَّل)
        local = page.replace("http://www.w3.org", "").replace(WHATSAPP_URL, "")
        self.assertNotIn("http://", local)
        self.assertNotIn("https://", local)
        self.assertIn('dir="rtl"', page)
        self.assertIn('lang="ar"', page)

    def test_unclassified_exam_is_hidden_but_warned(self):
        page = self.build([("some-unknown-page", "صفحة بلا تصنيف")])
        self.assertNotIn("some-unknown-page", page)


class Presentation(Landing):
    """الأرقام الإنجليزية، بيانات المهندس، والطائرة المتحركة."""

    EXAMS = [
        ("grade4-adam-test", "اختبار الرياضيات — الصف الرابع"),
        ("grade4-adam-test-2", "اختبار الرياضيات ٢ — الصف الرابع"),
        ("grade4-math-3", "اختبار الرياضيات ۳ — الصف الرابع"),
        ("grade7-physics-exam", "اختبار الفيزياء — الصف السابع"),
        ("grade8-chemistry-exam", "اختبار الكيمياء — الصف الثامن"),
    ]

    def test_all_visible_digits_are_western(self):
        page = self.build(self.EXAMS)
        self.assertEqual(re.findall("[\u0660-\u0669\u06f0-\u06f9]", page), [])
        for grade in range(1, 10):
            self.assertRegex(page, r'class="grade-card__num"[^>]*>%d<' % grade)
        for step in (1, 2, 3, 4):
            self.assertIn("<li><b>%d</b>" % step, page)
        self.assertIn("<span>9 صفًّا دراسيًا</span>", page)
        self.assertIn("3 اختبارات", page)            # عدد اختبارات رياضيات الصف 4
        self.assertIn("<b>5</b> اختبارًا منشورًا", page)
        self.assertRegex(page, r'class="exam-card__idx"[^>]*>3<')
        # عنوان فيه رقم عربي-هندي يُعرض بأرقام إنجليزية
        self.assertIn("اختبار الرياضيات 2 — الصف الرابع", page)
        self.assertIn("اختبار الرياضيات 3 — الصف الرابع", page)

    def test_digit_display_does_not_touch_links_or_ids(self):
        page = self.build(self.EXAMS)
        for folder, _ in self.EXAMS:
            self.assertIn('href="./%s/"' % folder, page)
        for anchor in ('href="#g4"', 'href="#g4/s1"', 'href="#g4/s1/math"',
                       'id="view-grade-4"', 'id="view-sem-4-s1"',
                       'id="view-exams-4-s1-math"', 'id="view-exams-7-s1-physics"'):
            self.assertIn(anchor, page)

    def test_home_grade_cards_show_real_counts_and_dots(self):
        page = self.build(self.EXAMS)
        home = re.search(r'id="view-home".*?</section>', page, re.S).group(0)

        def grade_card(grade):
            return re.search(
                r'<a class="grade-card[^>]*href="#g%d">.*?</a>' % grade, home, re.S
            ).group(0)

        self.assertIn("3 اختبارات", grade_card(4))
        self.assertIn("اختبار واحد", grade_card(7))
        self.assertIn("اختبار واحد", grade_card(8))
        self.assertIn("لا توجد اختبارات بعد", grade_card(1))
        self.assertEqual(len(re.findall(r'class="is-on"', grade_card(4))), 1)
        self.assertEqual(len(re.findall(r'class="is-on"', grade_card(7))), 1)
        self.assertEqual(len(re.findall(r'class="is-on"', grade_card(1))), 0)

    def test_engineer_credit_top_and_bottom(self):
        page = self.build(self.EXAMS)
        self.assertEqual(page.count(ENGINEER), 2)
        header = page[page.index("<header"):page.index("</header>")]
        footer = page[page.index("<footer"):page.index("</footer>")]
        for block in (header, footer):
            self.assertIn(ENGINEER, block)
            self.assertIn('href="%s"' % WHATSAPP_URL, block)
            self.assertIn('class="wa__num">%s<' % PHONE, block)
            self.assertIn('href="#s-whatsapp"', block)
        self.assertIn("رقم الهاتف:", footer)
        self.assertEqual(re.findall(r'href="(https?://[^"]+)"', page), [WHATSAPP_URL] * 2)
        # التذييل في نهاية الصفحة بعد المحتوى، وليس عنصرًا عائمًا
        self.assertLess(page.index("</main>"), page.index("<footer"))
        self.assertNotRegex(page, r"\.(?:foot|credit)\s*\{[^}]*position:\s*(?:fixed|sticky)")

    def test_plane_is_decorative_local_and_respects_reduced_motion(self):
        page = self.build(self.EXAMS)
        self.assertIn('<div class="sky" aria-hidden="true">', page)
        self.assertIn('id="s-plane"', page)
        self.assertRegex(page, r"\.sky \{[^}]*pointer-events: none")
        self.assertRegex(page, r"\.sky \{[^}]*z-index: 0")
        reduced = page[page.index("@media (prefers-reduced-motion: reduce)"):]
        self.assertIn(".sky *, .sky *::before, .sky *::after { animation: none !important; }",
                      reduced[:reduced.index("</style>")])
        self.assertNotIn("<img", page)
        self.assertNotRegex(page, r"<script[^>]*\bsrc=")


class Grade8ChemistryU1L3Index(Landing):
    """اختبار الكيمياء للصف الثامن (الدرس الثالث) — الصف الثامن ← الفصل الأول ← الكيمياء."""

    FOLDER = "grade-8-chemistry-u1-l3-test"
    TITLE = "Chemistry U1 L3 Test"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 8, "s1", "chemistry"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="27-11-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">27-11-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "chemistry"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "chemistry"))


class Grade4EnglishGrammarL1To5And18Index(Landing):
    """اختبار قواعد الإنجليزية — الصف الرابع ← الفصل الأول ← اللغة الإنجليزية."""

    FOLDER = "grade-4-english-grammar-test-lesson-1-5-and-18"
    TITLE = "Grade 5 English Grammar Test Lesson 1-5 & 18"
    ESCAPED_TITLE = "Grade 5 English Grammar Test Lesson 1-5 &amp; 18"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 4, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.ESCAPED_TITLE, card)
        self.assertIn('data-added-at="29-11-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">29-11-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 4, "s2", "english"))
        for grade in range(1, 10):
            if grade != 4:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))


class Grade7PhysicsL1ToL3Index(Landing):
    """اختبار فيزياء الصف السابع L1 إلى L3 — الصف السابع ← الفصل الأول ← الفيزياء."""

    FOLDER = "grade-7-physics-l1-to-l3"
    TITLE = "Grade 7 Physics L1 to L3"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 7, "s1", "physics"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="03-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">03-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 7, "s2", "physics"))
        for grade in range(1, 10):
            if grade != 7:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "physics"))

    def test_card_is_placed_by_the_repository_override(self):
        """التصنيف يأتي من landing/exams.json (الصف السابع / فيزياء / الفصل الأول)."""
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 7)
        self.assertEqual(entry["subject"], "physics")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "03-12-2026")


class Grade8GeometryU1U2Index(Landing):
    """اختبار هندسة الصف الثامن U1 & U2 — الصف الثامن ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-8-geometry-u1-u2"
    TITLE = "Grade 8 Geometry U1 & U2"
    ESCAPED_TITLE = "Grade 8 Geometry U1 &amp; U2"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 8, "s1", "math"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.ESCAPED_TITLE, card)
        self.assertIn('data-added-at="07-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">07-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "math"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "math"))

    def test_card_is_placed_by_the_repository_override(self):
        """التصنيف يأتي من landing/exams.json (الصف الثامن / رياضيات / الفصل الأول)."""
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 8)
        self.assertEqual(entry["subject"], "math")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "07-12-2026")

    def test_source_folder_is_not_registered_as_an_exam(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertNotIn("8th-Geo-U1-U2 (2)", overrides)
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertNotIn("8th-Geo-U1-U2 (2)", page)


class Grade8AlgebraInteractiveIndex(Landing):
    """النسخة التفاعلية المستقلة للجبر — الصف الثامن ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-8-algebra-u1-u2-interactive"
    TITLE = "Grade 8 Algebra U1 & U2"
    ESCAPED_TITLE = "Grade 8 Algebra U1 &amp; U2"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 8, "s1", "math"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.ESCAPED_TITLE, card)
        self.assertIn('data-added-at="07-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">07-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "math"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "math"))

    def test_unique_registration_keeps_existing_algebra_test_unchanged(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn("grade-8-algebra-u1-u2", overrides)
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 8)
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["subject"], "math")
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "07-12-2026")
        self.assertNotEqual(overrides["grade-8-algebra-u1-u2"]["title"], entry["title"])


class Grade8GeometryU1L2Index(Landing):
    """اختبار هندسة الصف الثامن U1 & L2 — الصف الثامن ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-8-geometry-u1-l2"
    TITLE = "Grade 8 Geometry U1 & L2"
    ESCAPED_TITLE = "Grade 8 Geometry U1 &amp; L2"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 8, "s1", "math"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.ESCAPED_TITLE, card)
        self.assertIn('data-added-at="03-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">03-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "math"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "math"))

    def test_card_is_placed_by_the_repository_override(self):
        """التصنيف يأتي من landing/exams.json (الصف الثامن / رياضيات / الفصل الأول)."""
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 8)
        self.assertEqual(entry["subject"], "math")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "03-12-2026")


class Grade3EnglishL1ToL7Index(Landing):
    """اختبار اللغة الإنجليزية للصف الثالث L1-7 — الصف الثالث ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade-3-english-l1-to-l7"
    TITLE = "Grade 3 English L1-7"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 3, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="04-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">04-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 3, "s2", "english"))
        for grade in range(1, 10):
            if grade != 3:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))

    def test_card_is_placed_by_the_repository_override_and_stable_across_rebuilds(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 3)
        self.assertEqual(entry["subject"], "english")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "04-12-2026")

        site = make_site(self.tmp, [(self.FOLDER, self.TITLE)])
        generate.main(["generate.py", site])
        with open(os.path.join(site, self.FOLDER, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(
                '<!doctype html><html><head>'
                '<meta name="exam-added-at" content="01-01-2030">'
                '<title>Grade 3 English L1-7</title></head><body>rebuilt</body></html>'
            )
        generate.main(["generate.py", site])
        with open(os.path.join(site, "index.html"), "r", encoding="utf-8") as fh:
            rebuilt = fh.read()
        self.assertIn('data-added-at="04-12-2026"', rebuilt)
        self.assertNotIn("01-01-2030", rebuilt)


class Grade3EnglishModelBFri1812Index(Landing):
    FOLDER = "grade-3-english-l1l9-grammar-model-b-fri1812"
    TITLE = "Grade 3 English-L1L9&Grammar-Model-B-FRI1812"
    DATE = "20-12-2026"

    def test_card_is_registered_once_under_grade3_first_semester_english(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 3, "s1", "english"), [self.FOLDER])
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 3, "s2", "english"))
        for grade in range(1, 10):
            if grade != 3:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))
        card = re.search(r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>', page, re.S).group(0)
        self.assertIn(self.TITLE.replace("&", "&amp;"), card)
        self.assertIn(f'data-added-at="{self.DATE}"', card)

    def test_registry_is_explicit_and_date_is_fixed(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), encoding="utf-8") as fh:
            entry = json.load(fh)["overrides"][self.FOLDER]
        self.assertEqual(entry, {"grade": 3, "semester": 1, "subject": "english", "title": self.TITLE, "addedAt": self.DATE})


class Grade4EnglishL1ToL6Index(Landing):
    """اختبار اللغة الإنجليزية للصف الرابع L1-6 — الصف الرابع ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade-4-english-l1-to-l6"
    TITLE = "Grade 4 English L1-6"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 4, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="04-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">04-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 4, "s2", "english"))
        for grade in range(1, 10):
            if grade != 4:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))

    def test_card_is_placed_by_the_repository_override_and_stable_across_rebuilds(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 4)
        self.assertEqual(entry["subject"], "english")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "04-12-2026")

        site = make_site(self.tmp, [(self.FOLDER, self.TITLE)])
        generate.main(["generate.py", site])
        with open(os.path.join(site, self.FOLDER, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(
                '<!doctype html><html><head>'
                '<meta name="exam-added-at" content="01-01-2030">'
                '<title>Grade 4 English L1-6</title></head><body>rebuilt</body></html>'
            )
        generate.main(["generate.py", site])
        with open(os.path.join(site, "index.html"), "r", encoding="utf-8") as fh:
            rebuilt = fh.read()
        self.assertIn('data-added-at="04-12-2026"', rebuilt)
        self.assertNotIn("01-01-2030", rebuilt)


class Grade5ArabicU1U2U3L1Index(Landing):
    """اختبار اللغة العربية للصف الخامس (U1&U2&U3L1) — الصف الخامس ← الفصل الأول ← العربية."""

    FOLDER = "grade-5-arabic-u1-u2-u3-l1"
    TITLE = "Grade 5 Arabic U1&U2&U3L1"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "arabic"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn("Grade 5 Arabic U1&amp;U2&amp;U3L1", card)
        self.assertIn('data-added-at="05-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">05-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "arabic"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "arabic"))

    def test_card_is_placed_by_the_repository_override_and_stable_across_rebuilds(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 5)
        self.assertEqual(entry["subject"], "arabic")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "05-12-2026")

        site = make_site(self.tmp, [(self.FOLDER, self.TITLE)])
        generate.main(["generate.py", site])
        with open(os.path.join(site, self.FOLDER, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(
                '<!doctype html><html><head>'
                '<meta name="exam-added-at" content="01-01-2030">'
                '<title>Grade 5 Arabic U1&amp;U2&amp;U3L1</title></head><body>rebuilt</body></html>'
            )
        generate.main(["generate.py", site])
        with open(os.path.join(site, "index.html"), "r", encoding="utf-8") as fh:
            rebuilt = fh.read()
        self.assertIn('data-added-at="05-12-2026"', rebuilt)
        self.assertNotIn("01-01-2030", rebuilt)

    def test_source_folder_is_not_registered_as_an_exam(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn("5th-Arabic-U1U2U3L1", page)
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertNotIn("5th-Arabic-U1U2U3L1", overrides)


class Grade5MathNewExamIndex(Landing):
    def test_card_placement_title_and_fixed_added_date(self):
        folder = "grade-5-math-test-u1-u2-l1-l2"
        page = self.build([(folder, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "math"), [folder])
        card = re.search(r'<a class="exam-card\b[^>]*href="\./' + re.escape(folder) + r'/".*?</a>', page, re.S).group(0)
        self.assertIn("Maths Test Unit 1 and L1&amp;2 U2", card)
        self.assertIn('data-added-at="27-11-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">27-11-2026<', card)
        self.assertNotIn(folder, self.exam_cards(page, 5, "s2", "math"))


class Grade7MathU1U2U3Index(Landing):
    FOLDER = "grade-7-math-u1-u2-u3"
    TITLE = "Grade 7 Math U1-U2-U3"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertIn('id="view-exams-7-s1-math"', page)
        self.assertEqual(self.exam_cards(page, 7, "s1", "math"), [self.FOLDER])
        card = re.search(r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>', page, re.S).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="05-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">05-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 7, "s2", "math"))

    def test_source_folder_is_not_registered_as_an_exam(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn("7th-Math-U1-U2-U3", page)
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertNotIn("7th-Math-U1-U2-U3", overrides)


class Grade5EnglishL1ToL4Index(Landing):
    """اختبار Grade 5 English L1-4 — الصف الخامس ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade-5-english-curriculum-l1-4"
    TITLE = "Grade 5 English L1-4"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.TITLE, card)
        self.assertIn('data-added-at="05-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">05-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))

    def test_override_is_complete_and_date_is_stable(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(
            overrides[self.FOLDER],
            {
                "grade": 5,
                "semester": 1,
                "subject": "english",
                "title": self.TITLE,
                "addedAt": "05-12-2026",
            },
        )

    def test_source_folder_is_not_registered_as_an_exam(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn("5th-English-Curriculum-L1-4", page)
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertNotIn("5th-English-Curriculum-L1-4", overrides)


class Grade5EnglishCurrAndGramIndex(Landing):
    """اختبار Grade 5 English Curr&Gram — الصف الخامس ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade-5-english-curriculum-foundation"
    TITLE = "Grade 5 English Curr&Gram"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn("Grade 5 English Curr&amp;Gram", card)
        self.assertIn('data-added-at="07-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">07-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))

    def test_override_is_complete_and_date_is_stable(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(
            overrides[self.FOLDER],
            {
                "grade": 5,
                "semester": 1,
                "subject": "english",
                "title": self.TITLE,
                "addedAt": "07-12-2026",
            },
        )

    def test_source_folder_is_not_registered_as_an_exam(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn("5th-english-curriculum-foundation", page)
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertNotIn("5th-english-curriculum-foundation", overrides)


class Grade5EnglishExamIndex(Landing):
    """اختبار اللغة الإنجليزية للصف الخامس — المسار: الصف الخامس ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade5-english-curriculum-exam-l1-5-a"
    TITLE = "Grade 5 English Curriculum Exam L1-5 A"

    def test_card_appears_under_grade_five_first_semester_english(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn('id="view-exams-5-s1-english"', page)
        self.assertEqual(
            self.exam_cards(page, 5, "s1", "english"),
            [self.FOLDER],
        )

    def test_card_does_not_appear_in_another_grade_or_semester(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        for grade in range(1, 10):
            if grade == 5:
                continue
            self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))

    def test_card_uses_the_published_title_and_folder_link(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn('href="./%s/"' % self.FOLDER, page)
        self.assertIn(self.TITLE, page)
        self.assertEqual(page.count('href="./%s/"' % self.FOLDER), 1)

    def test_card_is_placed_by_the_repository_override(self):
        """التصنيف يأتي من landing/exams.json (الصف الخامس / إنجليزي / الفصل الأول)."""
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 5)
        self.assertEqual(entry["subject"], "english")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)


class Grade5EnglishExam25QIndex(Landing):
    """اختبار اللغة الإنجليزية للصف الخامس L1-5 (25Q) A — المسار: الصف الخامس ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade5-english-curriculum-exam-l1-5-25q-a"
    TITLE = "Grade 5 English Curriculum Exam L1-5 (25Q) A"

    def test_card_appears_under_grade_five_first_semester_english(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn('id="view-exams-5-s1-english"', page)
        self.assertEqual(
            self.exam_cards(page, 5, "s1", "english"),
            [self.FOLDER],
        )

    def test_card_does_not_appear_in_another_grade_or_semester(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        for grade in range(1, 10):
            if grade == 5:
                continue
            self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))

    def test_card_uses_the_published_title_and_folder_link(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn('href="./%s/"' % self.FOLDER, page)
        self.assertIn(self.TITLE, page)
        self.assertEqual(page.count('href="./%s/"' % self.FOLDER), 1)

    def test_card_is_placed_by_the_repository_override(self):
        """التصنيف يأتي من landing/exams.json (الصف الخامس / إنجليزي / الفصل الأول)."""
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 5)
        self.assertEqual(entry["subject"], "english")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)


class Grade5EnglishL1L2Index(Landing):
    """اختبار اللغة الإنجليزية للصف الخامس L1 & L2 — المسار: الصف الخامس ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade-5-english-l1-l2"
    TITLE = "Grade 5 English L1 & L2"
    ESCAPED_TITLE = "Grade 5 English L1 &amp; L2"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertIn('id="view-exams-5-s1-english"', page)
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.ESCAPED_TITLE, card)
        self.assertIn('data-added-at="04-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">04-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))

    def test_card_is_placed_by_the_repository_override(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 5)
        self.assertEqual(entry["subject"], "english")
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "04-12-2026")


class Grade5EnglishL1L2NormIndex(Landing):
    """Grade 5 English L1 L2-NORM — Grade 5 → Semester 1 → English."""

    FOLDER = "grade-5-english-l1-l2-norm"
    TITLE = "Grade 5 English L1 L2-NORM"

    def test_card_appears_once_with_exact_title_and_route(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn('id="view-exams-5-s1-english"', page)
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        self.assertIn(f'href="./{self.FOLDER}/"', page)
        self.assertIn(self.TITLE, page)
        self.assertIn('data-added-at="10-12-2026"', page)
        self.assertNotIn("5th-English-L1-2-Norm", page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))

    def test_override_is_explicit_and_source_is_not_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "english",
            "title": self.TITLE,
            "addedAt": "10-12-2026",
        })
        self.assertNotIn("5th-English-L1-2-Norm", overrides)


class Grade5EnglishL1L2Norm2Index(Landing):
    """Grade 5 English L1 L2-NORM2 — Grade 5 → Semester 1 → English."""

    FOLDER = "grade-5-english-l1-l2-norm2"
    TITLE = "Grade 5 English L1 L2-NORM2"
    SOURCE = "5th-English-L1-2-Norm2"

    def test_card_appears_once_with_exact_title_and_route(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn('id="view-exams-5-s1-english"', page)
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        self.assertIn(f'href="./{self.FOLDER}/"', page)
        self.assertEqual(page.count(self.TITLE), 1)
        self.assertIn('data-added-at="10-12-2026"', page)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))

    def test_registration_is_explicit_and_independent_from_norm(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "english",
            "title": self.TITLE,
            "addedAt": "10-12-2026",
        })
        self.assertIn("grade-5-english-l1-l2-norm", overrides)
        self.assertNotIn(self.SOURCE, overrides)


class Grade5EnglishL1L2Norm3Index(Landing):
    """Grade 5 English L1 L2-NORM3 — Grade 5 → Semester 1 → English."""

    FOLDER = "grade-5-english-l1-l2-norm3"
    TITLE = "Grade 5 English L1 L2-NORM3"
    SOURCE = "5th-English-L1-2-Norm3"

    def test_card_appears_once_with_exact_title_and_route(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn('id="view-exams-5-s1-english"', page)
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        self.assertIn(f'href="./{self.FOLDER}/"', page)
        self.assertEqual(page.count(self.TITLE), 1)
        self.assertIn('data-added-at="10-12-2026"', page)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))

    def test_registration_is_explicit_and_independent_from_norm_and_norm2(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "english",
            "title": self.TITLE,
            "addedAt": "10-12-2026",
        })
        self.assertIn("grade-5-english-l1-l2-norm", overrides)
        self.assertIn("grade-5-english-l1-l2-norm2", overrides)
        self.assertNotIn(self.SOURCE, overrides)


class RealSite(unittest.TestCase):
    """يتحقق من الموقع الحقيقي بعد بناء الاختبارات (إن وُجد مجلد _site)."""

    def test_every_published_exam_is_linked(self):
        site = os.path.join(ROOT, "_site")
        if not os.path.isdir(site):
            self.skipTest("no _site directory — run landing/scripts/build-exams.sh first")
        index = os.path.join(site, "index.html")
        if not os.path.isfile(index):
            self.skipTest("no _site/index.html — run landing/generate.py first")
        with open(index, "r", encoding="utf-8") as fh:
            page = fh.read()
        folders = sorted(
            name for name in os.listdir(site)
            if os.path.isfile(os.path.join(site, name, "index.html"))
        )
        self.assertTrue(folders, "_site has no exam folders")
        for folder in folders:
            self.assertIn('href="./%s/"' % folder, page, "%s is not linked" % folder)

    def test_norm2_app_is_published_and_raw_source_is_excluded(self):
        site = os.path.join(ROOT, "_site")
        app = os.path.join(site, "grade-5-english-l1-l2-norm2", "index.html")
        source = os.path.join(site, "5th-English-L1-2-Norm2")
        index = os.path.join(site, "index.html")
        if not os.path.isfile(app) or not os.path.isfile(index):
            self.skipTest("no full _site build — run landing/scripts/build-exams.sh first")
        with open(index, "r", encoding="utf-8") as fh:
            page = fh.read()
        with open(app, "r", encoding="utf-8") as fh:
            app_html = fh.read()
        self.assertEqual(page.count('href="./grade-5-english-l1-l2-norm2/"'), 1)
        self.assertIn("Grade 5 English L1 L2-NORM2", page)
        self.assertIn("<title>Grade 5 English L1 L2-NORM2</title>", app_html)
        self.assertFalse(os.path.exists(source))

    def test_source_upload_folder_is_not_published_as_an_exam(self):
        """مجلد المصدر لا يظهر كرابط اختبار — يُنشر المجلد النهائي فقط."""
        site = os.path.join(ROOT, "_site")
        index = os.path.join(site, "index.html")
        if not os.path.isfile(index):
            self.skipTest("no _site/index.html — run the build first")
        focused_target = "grade-5-english-l1-l2-norm"
        with open(index, "r", encoding="utf-8") as fh:
            focused_page = fh.read()
        if os.path.isfile(os.path.join(site, focused_target, "index.html")) and not os.path.isfile(os.path.join(site, "grade5-english-curriculum-exam-l1-5-a", "index.html")):
            self.assertFalse(os.path.exists(os.path.join(site, "5th-English-L1-2-Norm")))
            self.assertIn('href="./%s/"' % focused_target, focused_page)
            self.assertNotIn('href="./5th-English-L1-2-Norm/"', focused_page)
            self.skipTest("focused _site verified; legacy-link assertions require a full all-exam build")
        self.assertFalse(
            os.path.exists(os.path.join(site, "grade-5-english-curriculum-exam-L1-5-A")),
            "the Grade 5 English source folder must never be built into _site",
        )
        self.assertFalse(
            os.path.exists(os.path.join(site, "grade-5-english-curriculum-exam-L1-5 (25Q) A")),
            "the Grade 5 English (25Q) A source folder must never be built into _site",
        )
        self.assertFalse(
            os.path.exists(os.path.join(site, "grade-8-chemistry-test-U1L3")),
            "the Grade 8 Chemistry U1L3 source folder must never be built into _site",
        )
        self.assertFalse(
            os.path.exists(os.path.join(site, "Grade5-English-Grammar-Test")),
            "the Grade5-English-Grammar-Test source folder must never be built into _site",
        )
        self.assertFalse(
            os.path.exists(os.path.join(site, "7th-Physics-U1-L1-3")),
            "the 7th-Physics-U1-L1-3 source folder must never be built into _site",
        )
        self.assertFalse(
            os.path.exists(os.path.join(site, "8th-Chem-L1-3")),
            "the 8th-Chem-L1-3 source folder must never be built into _site",
        )
        self.assertFalse(
            os.path.exists(os.path.join(site, "8th-Phy-U1")),
            "the 8th-Phy-U1 source folder must never be built into _site",
        )
        with open(index, "r", encoding="utf-8") as fh:
            page = fh.read()
        self.assertNotIn('href="./grade-5-english-curriculum-exam-L1-5-A/"', page)
        self.assertNotIn('href="./grade-5-english-curriculum-exam-L1-5 (25Q) A/"', page)
        self.assertNotIn('href="./grade-8-chemistry-test-U1L3/"', page)
        self.assertNotIn('href="./Grade5-English-Grammar-Test/"', page)
        self.assertNotIn('href="./7th-Physics-U1-L1-3/"', page)
        self.assertNotIn('href="./8th-Chem-L1-3/"', page)
        self.assertNotIn('href="./8th-Phy-U1/"', page)
        self.assertIn('href="./grade5-english-curriculum-exam-l1-5-a/"', page)
        self.assertIn('href="./grade5-english-curriculum-exam-l1-5-25q-a/"', page)
        self.assertIn('href="./grade-8-chemistry-u1-l3-test/"', page)
        self.assertIn('href="./grade-4-english-grammar-test-lesson-1-5-and-18/"', page)
        self.assertIn('href="./grade-8-chem-l1-to-3/"', page)
        self.assertIn('href="./grade-8-physics-u1/"', page)


class SemesterStructure(Landing):
    """الطبقة الجديدة: الصف ← الفصل الدراسي ← المادة ← الاختبار."""

    EXAMS = [
        ("grade4-adam-test", "اختبار الرياضيات — الصف الرابع"),
        ("grade4-adam-test-2", "اختبار الرياضيات ٢ — الصف الرابع"),
        ("grade5-arabic-exam", "اختبار اللغة العربية — الصف الخامس"),
        ("grade7-physics-exam", "اختبار الفيزياء — الصف السابع"),
        ("grade8-chemistry-exam", "اختبار الكيمياء — الصف الثامن"),
    ]

    def test_every_grade_shows_the_two_semesters_first(self):
        page = self.build(self.EXAMS)
        for grade in range(1, 10):
            self.assertEqual(
                self.semester_cards(page, grade), ["s1", "s2"],
                "grade %d must show الفصل الأول and الفصل الثاني" % grade,
            )
            grade_view = re.search(
                r'<section class="view" id="view-grade-%d".*?</section>' % grade,
                page, re.S,
            ).group(0)
            self.assertNotIn("data-subject=", grade_view,
                             "grade %d must not list subjects before the semester" % grade)
            self.assertIn('href="#g%d/s1"' % grade, grade_view)
            self.assertIn('href="#g%d/s2"' % grade, grade_view)

    def test_all_exams_are_under_the_first_semester(self):
        page = self.build(self.EXAMS)
        for folder, title in self.EXAMS:
            grade = generate.detect_grade(title.lower())
            subject = generate.detect_subject(title.lower())
            self.assertIn(
                folder, self.exam_cards(page, grade, "s1", subject),
                "%s must be listed under الفصل الأول" % folder,
            )
        # مشاهد الفصل الثاني موجودة لاستضافة Pro Zone، لكنها بلا بطاقات اختبارات بعد
        for folder, title in self.EXAMS:
            grade = generate.detect_grade(title.lower())
            subject = generate.detect_subject(title.lower())
            self.assertNotIn(
                folder, self.exam_cards(page, grade, "s2", subject),
                "%s must not move to الفصل الثاني" % folder,
            )
        self.assertEqual(self.exam_cards(page, 9, "s2", "math"), [])

    def test_every_exam_appears_exactly_once(self):
        page = self.build(self.EXAMS)
        for folder, _ in self.EXAMS:
            occurrences = page.count('href="./%s/"' % folder)
            self.assertEqual(occurrences, 1,
                             "%s must appear exactly once (found %d)" % (folder, occurrences))
        self.assertEqual(len(re.findall(r'href="\./[^"/]+/"', page)), len(self.EXAMS))

    def test_semester_two_fixture_is_supported(self):
        """fixture للفصل الثاني: يدخل تلقائيًا في فصله ولا يختلط بالفصل الأول."""
        fixture = ("grade8-math-semester2-fixture", "اختبار الرياضيات — الصف الثامن — الفصل الثاني")
        page = self.build(self.EXAMS + [fixture])
        folder = fixture[0]
        self.assertIn(folder, self.exam_cards(page, 8, "s2", "math"))
        self.assertNotIn(folder, self.exam_cards(page, 8, "s1", "math"))
        self.assertIn('id="view-exams-8-s2-math"', page)
        self.assertEqual(page.count('href="./%s/"' % folder), 1)
        s2_view = re.search(
            r'<section class="view" id="view-sem-8-s2".*?</section>', page, re.S
        ).group(0)
        self.assertIn('href="#g8/s2/math"', s2_view)
        # الفصل الأول يبقى كما هو
        self.assertEqual(
            self.exam_cards(page, 8, "s1", "chemistry"), ["grade8-chemistry-exam"]
        )

    def test_second_semester_views_exist_even_when_empty(self):
        page = self.build(self.EXAMS)
        for grade in range(1, 10):
            self.assertIn('id="view-sem-%d-s2"' % grade, page)
            self.assertIn('href="#g%d/s2"' % grade, page)

    def test_explicit_semester_override(self):
        fixture = ("grade5-arabic-exam", "اختبار اللغة العربية — الصف الخامس")
        overrides = os.path.join(self.tmp, "exams.json")
        with open(overrides, "w", encoding="utf-8") as fh:
            json.dump({"overrides": {"grade5-arabic-exam": {"semester": 2}}}, fh)
        original = generate.OVERRIDES_FILE
        generate.OVERRIDES_FILE = overrides
        try:
            page = self.build([fixture])
        finally:
            generate.OVERRIDES_FILE = original
        self.assertIn("grade5-arabic-exam", self.exam_cards(page, 5, "s2", "arabic"))
        self.assertNotIn("grade5-arabic-exam", self.exam_cards(page, 5, "s1", "arabic"))

    def test_exams_without_info_default_to_first_semester(self):
        site = make_site(self.tmp, [
            ("grade6-mia-test", "اختبار الرياضيات — الصف السادس"),
            ("grade8-physics-exam-2", "اختبار الفيزياء — الصف الثامن — الوحدة الثانية"),
            ("grade5-arabic-grammar-spelling-u1-u2-l1l2-pattern2", "اختبار العربية — الصف الخامس"),
        ])
        exams = generate.collect_exams(site)
        self.assertEqual(len(exams), 3)
        for exam in exams:
            self.assertEqual(exam["semester"], 1, exam["folder"])
            self.assertEqual(exam["semester_key"], "s1")
            self.assertEqual(exam["semester_source"], "default")

    def test_semester_detection_patterns(self):
        yes_second = [
            "اختبار الرياضيات — الصف الثامن — الفصل الثاني",
            "اختبار العلوم — الفصل الثانى",
            "Math exam — semester 2",
            "math term 2 test",
            "grade8-math-s2-exam",
        ]
        for text in yes_second:
            self.assertEqual(generate.detect_semester(text)[0], 2, text)
        self.assertEqual(
            generate.detect_semester("اختبار الرياضيات — الفصل الأول")[0], 1)
        # أسماء مجلدات حقيقية لا تُفسَّر خطأً كفصل ثانٍ
        for text in ("grade5-arabic-grammar-spelling-u1-u2-l1l2-pattern2",
                     "grade8-physics-exam-2", "grade4-adam-test-2"):
            self.assertEqual(generate.detect_semester(text)[0], 0, text)

    def test_no_fake_exam_is_published(self):
        """fixture الفصل الثاني يبقى في الاختبارات فقط ولا يصل إلى _site الحقيقي."""
        site = os.path.join(ROOT, "_site")
        if not os.path.isdir(site):
            self.skipTest("no _site directory")
        self.assertFalse(
            os.path.exists(os.path.join(site, "grade8-math-semester2-fixture")),
            "the second-semester fixture must never be published",
        )


class GateMarkup(Landing):
    """بوابة الدخول: لا يظهر أي محتوى للمنصة قبل كلمة المرور."""

    def build_with_app(self):
        return self.build([("grade4-adam-test", "اختبار الرياضيات — الصف الرابع")])

    def test_platform_is_wrapped_in_a_hidden_container(self):
        page = self.build_with_app()
        self.assertIn('<div id="app" hidden>', page)
        self.assertLess(page.index('id="gate"'), page.index('<div id="app" hidden>'))
        # كل عناصر المنصة داخل #app المخفي، فلا تظهر قبل البوابة
        for marker in ('<header class="hero">', 'class="crumbs shell"',
                       '<main class="shell stage"', '<footer class="shell foot">'):
            self.assertIn(marker, page)
            self.assertLess(page.index('<div id="app" hidden>'), page.index(marker))
        # #app يُغلق بعد التذييل وقبل سكربت البوابة
        close = page.index("</div>", page.index("</footer>"))
        self.assertLess(page.index('<main class="shell stage"'), page.index('</footer>'))
        self.assertLess(close, page.index('<script id="gate-script">'))

    def test_gate_has_password_field_and_hidden_error(self):
        page = self.build_with_app()
        self.assertIn('id="gate-password"', page)
        self.assertIn('type="password"', page)
        self.assertIn('id="gate-error" role="alert" hidden', page)
        self.assertNotIn("بوابة عرض فقط", page)
        self.assertNotIn("لا تمنع الوصول التقني", page)
        self.assertNotIn('id="gate-note"', page)
        self.assertNotIn('aria-describedby="gate-note"', page)
        self.assertIn('id="gate-script"', page)
        self.assertIn("sessionStorage", page)

    def test_exam_links_stay_outside_the_gate_rules(self):
        page = self.build_with_app()
        gate = re.search(r'<section class="gate".*?</section>', page, re.S).group(0)
        self.assertNotIn('href="./grade4-adam-test/"', gate)
        self.assertIn('href="./grade4-adam-test/"', page)

    def test_password_is_not_required_on_exam_pages(self):
        site = os.path.join(ROOT, "_site")
        if not os.path.isdir(site):
            self.skipTest("no _site directory")
        folders = [
            name for name in os.listdir(site)
            if os.path.isfile(os.path.join(site, name, "index.html"))
        ]
        self.assertTrue(folders)
        for folder in folders:
            with open(os.path.join(site, folder, "index.html"), "r",
                      encoding="utf-8", errors="ignore") as fh:
                content = fh.read()
            for marker in ("tests-platform-gate-v1", 'id="gate-password"',
                           'id="gate-form"'):
                self.assertNotIn(marker, content,
                                 "%s must not contain the index gate" % folder)


class CairoTypography(Landing):
    """خط Cairo الموحّد: محمَّل محليًا ومطبَّق على جميع عناصر ومشاهد المنصة."""

    FONT_FILES = (
        "cairo-arabic-wght-normal.woff2",
        "cairo-latin-wght-normal.woff2",
        "cairo-latin-ext-wght-normal.woff2",
    )

    def test_local_cairo_woff2_files_are_copied_and_valid(self):
        site = make_site(self.tmp, [("grade4-adam-test", "اختبار الرياضيات — الصف الرابع")])
        generate.main(["generate.py", site])
        for filename in self.FONT_FILES:
            path = os.path.join(site, "fonts", filename)
            self.assertTrue(os.path.isfile(path), "missing font file: %s" % filename)
            with open(path, "rb") as fh:
                magic = fh.read(4)
            self.assertEqual(magic, b"wOF2", "%s is not a valid WOFF2 font" % filename)

    def test_cairo_is_primary_font_for_all_elements(self):
        page = self.build([("grade4-adam-test", "اختبار الرياضيات — الصف الرابع")])
        for filename in self.FONT_FILES:
            self.assertIn('./fonts/%s' % filename, page)
        self.assertEqual(len(re.findall(r'@font-face\s*\{[^}]*font-family:\s*"Cairo"', page)), 3)
        self.assertRegex(page, r'--font:\s*"Cairo",')
        self.assertRegex(
            page,
            r"button,\s*input,\s*select,\s*textarea,\s*optgroup,\s*kbd,\s*code,\s*pre,\s*samp\s*\{\s*font-family:\s*var\(--font\);\s*\}",
        )
        self.assertRegex(
            page,
            r"input::placeholder,\s*textarea::placeholder\s*\{\s*font-family:\s*var\(--font\);\s*\}",
        )
        style = re.search(r"<style>(.*?)</style>", page, re.S).group(1)
        without_faces = re.sub(r"@font-face\s*\{[^}]*\}", "", style)
        families = re.findall(r"font-family\s*:\s*([^;}]+)", without_faces)
        self.assertTrue(families)
        for fam in families:
            self.assertEqual(fam.strip(), "var(--font)",
                             "unexpected non-Cairo font-family override: %s" % fam)


class RealSiteSemesters(unittest.TestCase):
    """تحقق من الموقع الحقيقي المبني: فصول ومادة كل اختبار وروابطه."""

    def setUp(self):
        self.cwd = os.getcwd()
        os.chdir(ROOT)

    def tearDown(self):
        os.chdir(self.cwd)

    def site(self):
        site = os.path.join(ROOT, "_site")
        index = os.path.join(site, "index.html")
        if not os.path.isfile(index):
            self.skipTest("no _site/index.html — run the build first")
        with open(index, "r", encoding="utf-8") as fh:
            return site, fh.read()

    def test_real_exams_are_placed_once_in_their_own_semester(self):
        site, page = self.site()
        exams = generate.collect_exams(site)
        self.assertTrue(exams)
        for exam in exams:
            view_id = 'id="view-exams-%d-%s-%s"' % (
                exam["grade"], exam["semester_key"], exam["subject"])
            self.assertIn(view_id, page, exam["folder"])
            self.assertIn('data-semester="%s"' % exam["semester_key"], page)
            self.assertEqual(page.count('href="%s"' % exam["url"]), 1,
                             "%s must be linked exactly once" % exam["folder"])
        self.assertEqual(
            len(re.findall(r'href="\./[^"/]+/"', page)), len(exams))

    def test_all_current_exams_are_in_the_first_semester(self):
        """حالة المستودع الحالية: كل الاختبارات المنشورة من الفصل الأول.

        عند إضافة أول اختبار للفصل الثاني مستقبلًا، يُحدَّث هذا الاختبار
        (وأخواه أدناه) ليصبح الفصل الثاني متوقعًا — وهذا هو الغرض منه.
        """
        site, _ = self.site()
        exams = generate.collect_exams(site)
        self.assertTrue(exams)
        for exam in exams:
            self.assertEqual(exam["semester"], 1, exam["folder"])
            self.assertEqual(exam["semester_key"], "s1", exam["folder"])

    def test_real_page_has_no_second_semester_exam_cards_yet(self):
        """مشاهد الفصل الثاني موجودة، ولا تحمل أي بطاقة اختبار حقيقية بعد."""
        _, page = self.site()
        for match in re.finditer(
                r'<section class="view" id="view-exams-(\d+)-s2-([a-z]+)".*?</section>',
                page, re.S):
            view = match.group(0)
            self.assertEqual(
                re.findall(r'href="\./[^"/]+/"', view), [],
                "%s must not contain an exam card yet" % match.group(0)[:80],
            )
            self.assertIn(
                'href="#g%s/s2/%s/pro"' % (match.group(1), match.group(2)), view)


class AddedAtDateFeature(Landing):
    """يتحقق من تسجيل وعرض تاريخ إضافة الاختبار (addedAt) بصيغة DD-MM-YYYY."""

    def test_new_physics_exam_renders_added_at_and_never_word_date(self):
        page = self.build([
            ("grade-7-physics-l1-l2-problems", "مسائل الدرسين الأول والثاني"),
            ("grade4-adam-test", "اختبار الصف الرابع — اللغة العربية"),
        ])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./grade-7-physics-l1-l2-problems/".*?</a>',
            page,
            re.S,
        )
        self.assertIsNotNone(card)
        card_html = card.group(0)
        self.assertIn("مسائل الدرسين الأول والثاني", card_html)
        self.assertIn('data-added-at="23-11-2026"', card_html)
        self.assertIn('class="exam-card__date" dir="ltr">23-11-2026<', card_html)
        self.assertNotIn("Date", card_html)

        # Legacy exam without addedAt in exams.json or git history gets no invented date
        legacy_card = re.search(
            r'<a class="exam-card\b[^>]*href="\./grade4-adam-test/".*?</a>',
            page,
            re.S,
        )
        self.assertIsNotNone(legacy_card)
        self.assertNotIn("exam-card__date", legacy_card.group(0))
        self.assertNotIn("Date", legacy_card.group(0))

    def test_added_at_persists_across_rebuilds_even_when_html_changes(self):
        site = make_site(
            self.tmp,
            [("grade-7-physics-l1-l2-problems", "مسائل الدرسين الأول والثاني")],
        )
        generate.main(["generate.py", site])
        with open(os.path.join(site, "index.html"), "r", encoding="utf-8") as fh:
            page1 = fh.read()
        # Simulate rebuilding the exam later with updated HTML content
        with open(
            os.path.join(site, "grade-7-physics-l1-l2-problems", "index.html"),
            "w",
            encoding="utf-8",
        ) as fh:
            fh.write(
                '<!doctype html><html lang="ar" dir="rtl"><head>'
                '<meta name="exam-added-at" content="01-01-2030">'
                '<title>مسائل الدرسين الأول والثاني</title></head><body>updated</body></html>'
            )
        generate.main(["generate.py", site])
        with open(os.path.join(site, "index.html"), "r", encoding="utf-8") as fh:
            page2 = fh.read()
        self.assertIn('data-added-at="23-11-2026"', page1)
        self.assertIn('data-added-at="23-11-2026"', page2)
        self.assertNotIn("01-01-2030", page2)

    def test_future_exam_meta_added_at_is_indexed_automatically(self):
        site = os.path.join(self.tmp, "_site")
        folder = os.path.join(site, "grade8-math-future-test")
        os.makedirs(folder, exist_ok=True)
        with open(os.path.join(folder, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(
                '<!doctype html><html lang="ar" dir="rtl"><head>'
                '<meta name="exam-added-at" content="15-12-2026">'
                '<title>اختبار الرياضيات — الصف الثامن</title></head><body></body></html>'
            )
        generate.main(["generate.py", site])
        with open(os.path.join(site, "index.html"), "r", encoding="utf-8") as fh:
            page = fh.read()
        self.assertIn('data-added-at="15-12-2026"', page)
        self.assertIn('class="exam-card__date" dir="ltr">15-12-2026<', page)


class Grade5EnglishGrammar1To5And16To18Index(Landing):
    """اختبار قواعد الإنجليزية التأسيسي للصف الخامس 1~~5 & 16~~18 — الصف الخامس ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade-5-english-grammar-1-to-5-and-16-to-18"
    SOURCE = "5th-English-Grammar-1-7-16-17-18"
    TITLE = "Grade 5 English Grammar 1~~5 & 16~~18"
    ESCAPED_TITLE = "Grade 5 English Grammar 1~~5 &amp; 16~~18"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertIn('id="view-exams-5-s1-english"', page)
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn(self.ESCAPED_TITLE, card)
        self.assertIn('data-added-at="05-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">05-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))

    def test_override_is_complete_and_source_folder_is_not_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertIn(self.FOLDER, overrides)
        self.assertNotIn(self.SOURCE, overrides)
        entry = overrides[self.FOLDER]
        self.assertEqual(entry["grade"], 5)
        self.assertEqual(entry["semester"], 1)
        self.assertEqual(entry["subject"], "english")
        self.assertEqual(entry["title"], self.TITLE)
        self.assertEqual(entry["addedAt"], "05-12-2026")


class Grade5EnglishL1NewIndex(Landing):
    """اختبار Grade 5 English L1 — الصف الخامس ← الفصل الأول ← الإنجليزية."""

    FOLDER = "grade-5-english-l1-new"
    TITLE = "Grade 5 English L1"
    SOURCE = "5th-English-L1-new"

    def test_card_placement_title_and_fixed_added_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 5, "s1", "english"), [self.FOLDER])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.FOLDER) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn("Grade 5 English L1", card)
        self.assertIn('data-added-at="08-12-2026"', card)
        self.assertIn('class="exam-card__date" dir="ltr">08-12-2026<', card)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "english"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))

    def test_override_is_complete_and_source_folder_is_not_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(
            overrides[self.FOLDER],
            {
                "grade": 5,
                "semester": 1,
                "subject": "english",
                "title": self.TITLE,
                "addedAt": "08-12-2026",
            },
        )
        self.assertNotIn(self.SOURCE, overrides)
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn(self.SOURCE, page)


class Grade8AlgebraUnit3RevIndex(Landing):
    """Grade 8 Algebra Unit 3-REV — الصف الثامن ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-8-algebra-unit-3-rev"
    SOURCE = "8th-Algebra-Unit2-Review"
    TITLE = "Grade 8 Algebra Unit 3-REV"

    def test_card_placement_title_date_and_source_separation(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 8, "s1", "math"), [self.FOLDER])
        self.assertIn(self.TITLE, page)
        self.assertIn('data-added-at="15-12-2026"', page)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "math"))

    def test_override_is_exact_and_only_the_exam_folder_is_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 8,
            "semester": 1,
            "subject": "math",
            "title": self.TITLE,
            "addedAt": "15-12-2026",
        })
        self.assertNotIn(self.SOURCE, overrides)


class Grade8AlgebraU1U2U3L1Fri1812Index(Landing):
    """Grade 8 Algebra U1U2U3L1-FRI1812 — الصف الثامن ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-8-algebra-u1u2u3l1-fri1812"
    SOURCE = "8th-Algebra-U1U2U3L1-FRI1812"
    TITLE = "Grade 8 Algebra U1U2U3L1-FRI1812"

    def test_card_placement_title_date_and_source_separation(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 8, "s1", "math"), [self.FOLDER])
        self.assertIn(self.TITLE, page)
        self.assertIn('data-added-at="16-12-2026"', page)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "math"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "math"))

    def test_override_is_exact_and_only_the_exam_folder_is_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 8,
            "semester": 1,
            "subject": "math",
            "title": self.TITLE,
            "addedAt": "16-12-2026",
        })
        self.assertNotIn(self.SOURCE, overrides)


class Grade8PhysicsU1U2L1ModelAFri1812Index(Landing):
    """Grade 8 Physics U1U2L1-Model-A-FRI1812 — الصف الثامن ← الفصل الأول ← الفيزياء."""

    FOLDER = "grade-8-physics-u1u2l1-model-a-fri1812"
    SOURCE = "8th-Physics-U1U2L1-Model-A-FRI1812"
    TITLE = "Grade 8 Physics U1U2L1-Model-A-FRI1812"

    def test_card_placement_title_date_and_source_separation(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 8, "s1", "physics"), [self.FOLDER])
        self.assertIn(self.TITLE, page)
        self.assertIn('data-added-at="16-12-2026"', page)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "physics"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "physics"))

    def test_override_is_exact_and_only_the_exam_folder_is_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 8,
            "semester": 1,
            "subject": "physics",
            "title": self.TITLE,
            "addedAt": "16-12-2026",
        })
        self.assertNotIn(self.SOURCE, overrides)


class Grade8PhysicsU1U2L1ModelBFri1812Index(Grade8PhysicsU1U2L1ModelAFri1812Index):
    FOLDER = "grade-8-physics-u1u2l1-model-b-fri1812"
    SOURCE = "8th-Physics-U1U2L1-Model-B-FRI1812"
    TITLE = "Grade 8 Physics-U1U2L1-Model-B-FRI1812"


class Grade8ChemistryL13ModelAFri1812Index(Landing):
    """Grade 8 Chemistry L1-3-Model-A-FRI1812 — الصف الثامن ← الفصل الأول ← الكيمياء."""

    FOLDER = "grade-8-chemistry-l1-3-model-a-fri1812"
    SOURCE = "8th-Chemistry-L1-3-Model-A-FRI1812"
    TITLE = "Grade 8 Chemistry L1-3-Model-A-FRI1812"

    def test_card_placement_title_date_and_source_separation(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 8, "s1", "chemistry"), [self.FOLDER])
        self.assertIn(self.TITLE, page)
        self.assertIn('data-added-at="16-12-2026"', page)
        self.assertNotIn(self.SOURCE, page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "chemistry"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "chemistry"))

    def test_override_is_exact_and_only_the_exam_folder_is_registered(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 8,
            "semester": 1,
            "subject": "chemistry",
            "title": self.TITLE,
            "addedAt": "16-12-2026",
        })
        self.assertNotIn(self.SOURCE, overrides)


class Grade8GeometryFri1812Index(Landing):
    """الصف الثامن ← الفصل الأول ← الهندسة، بتصنيف مستقل للاختبار الجديد."""

    FOLDER = "grade-8-geometry-u1-u2-fri1812"
    TITLE = "Grade 8 Geometry-U1-U2-FRI1812"

    def test_exact_title_grade_first_semester_geometry_and_stable_date(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertIn(self.FOLDER, self.exam_cards(page, 8, "s1", "geometry"))
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s1", "math"))
        self.assertIn('id="view-exams-8-s1-geometry"', page)
        self.assertIn('href="./%s/"' % self.FOLDER, page)
        self.assertIn(self.TITLE, page)
        self.assertIn("16-12-2026", page)
        self.assertEqual(page.count('href="./%s/"' % self.FOLDER), 1)
        self.assertEqual(generate.detect_subject(self.TITLE.lower()), "geometry")
        self.assertIn("geometry", self.subject_cards(page, 8))


class Grade7PhysicsModelAFri1812Index(Landing):
    """الصف السابع ← الفصل الأول ← الفيزياء — Grade 7 Physics Model A FRI1812."""

    FOLDER = "grade-7-physics-u1l1-4-model-a-fri1812"
    SOURCE = "7th-Physics-U1L1-4-Model-A-FRI1812"
    TITLE = "Grade 7 Physics-U1L1-4-Model-A-FRI1812"
    ADDED_AT = "17-12-2026"

    def test_exact_category_title_and_fixed_date(self):
        page = self.build([(self.FOLDER, "placeholder")])
        self.assertEqual(self.exam_cards(page, 7, "s1", "physics"), [self.FOLDER])
        self.assertIn(self.TITLE, page)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', page)
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 7, "s2", "physics"))
        for grade in range(1, 10):
            if grade != 7:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "physics"))

    def test_registry_is_exact_and_source_folder_is_not_a_listing(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 7,
            "semester": 1,
            "subject": "physics",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)

class Grade7ChemistryModelBFri1812Index(Landing):
    def test_category_title_date_and_source_exclusion(self):
        folder = "grade-7-chemistry-l1-model-b-fri1812"
        page = self.build([(folder, "placeholder")])
        self.assertEqual(self.exam_cards(page, 7, "s1", "chemistry"), [folder])
        self.assertNotIn(folder, self.exam_cards(page, 7, "s2", "chemistry"))
        self.assertIn("Grade 7 Chemistry-L1-Model-B-FRI1812", page)
        self.assertIn('data-added-at="17-12-2026"', page)
        with open(os.path.join(ROOT, "landing", "exams.json"), encoding="utf-8") as fh:
            self.assertNotIn("7th-Chemistry-L1-Model-B-FRI1812", json.load(fh)["overrides"])


class Grade8EnglishModelBFri1812Index(Landing):
    """Grade 8 English Model B is indexed while its source project remains excluded."""

    FOLDER = "grade-8-english-l1l6-model-b-fri1812"
    SOURCE = "8th-English-L1L6-Model-B-FRI1812"
    TITLE = "Grade 8 English-L1L6-Model-B-FRI1812"
    ADDED_AT = "18-12-2026"

    def test_grade_semester_subject_title_and_fixed_date(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 8, "s1", "english"), [self.FOLDER])
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 8, "s2", "english"))
        for grade in range(1, 10):
            if grade != 8:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "english"))
        self.assertIn(self.TITLE, page)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', page)

    def test_registry_and_build_exclude_source_directory(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 8,
            "semester": 1,
            "subject": "english",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        with open(os.path.join(ROOT, "landing", "scripts", "build-exams.sh"), "r", encoding="utf-8") as fh:
            build_script = fh.read()
        self.assertIn(f'"{self.SOURCE}"', build_script)
        with open(os.path.join(ROOT, ".github", "workflows", "deploy.yml"), "r", encoding="utf-8") as fh:
            deploy_workflow = fh.read()
        self.assertIn(f'"{self.SOURCE}"', deploy_workflow)
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn(self.SOURCE, page)


class Grade5MathSaModelAFri2512Index(Landing):
    """Grade 5 MathSa Model A — الصف الخامس ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-5-mathsa-model-a-fri2512"
    SOURCE = "5th-MathSa-Model-A-FRI2512"
    TITLE = "Grade 5 MathSa-Model-A-FRI2512"
    ADDED_AT = "24-12-2026"

    def test_grade_semester_subject_title_and_fixed_date(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 5, "s1", "math"), [self.FOLDER])
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "math"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "math"))
        self.assertIn(self.TITLE, page)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', page)
        self.assertIn(f'class="exam-card__date" dir="ltr">{self.ADDED_AT}<', page)

    def test_registry_and_build_exclude_source_directory(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "math",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        with open(os.path.join(ROOT, "landing", "scripts", "build-exams.sh"), "r", encoding="utf-8") as fh:
            build_script = fh.read()
        self.assertIn(f'"{self.SOURCE}"', build_script)
        with open(os.path.join(ROOT, ".github", "workflows", "deploy.yml"), "r", encoding="utf-8") as fh:
            deploy_workflow = fh.read()
        self.assertIn(f'"{self.SOURCE}"', deploy_workflow)
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn(self.SOURCE, page)


class Grade5MathSaModelBFri2512Index(Landing):
    """Grade 5 MathSa Model B — الصف الخامس ← الفصل الأول ← الرياضيات."""

    FOLDER = "grade-5-mathsa-model-b-fri2512"
    SOURCE = "5th-MathSa-Model-B-FRI2512"
    TITLE = "Grade 5 MathSa-Model-B-FRI2512"
    ADDED_AT = "25-12-2026"

    def test_grade_semester_subject_title_and_fixed_date(self):
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertEqual(self.exam_cards(page, 5, "s1", "math"), [self.FOLDER])
        self.assertNotIn(self.FOLDER, self.exam_cards(page, 5, "s2", "math"))
        for grade in range(1, 10):
            if grade != 5:
                self.assertNotIn(self.FOLDER, self.exam_cards(page, grade, "s1", "math"))
        self.assertIn(self.TITLE, page)
        self.assertIn(f'data-added-at="{self.ADDED_AT}"', page)
        self.assertIn(f'class="exam-card__date" dir="ltr">{self.ADDED_AT}<', page)

    def test_registry_and_build_exclude_source_directory(self):
        with open(os.path.join(ROOT, "landing", "exams.json"), "r", encoding="utf-8") as fh:
            overrides = json.load(fh)["overrides"]
        self.assertEqual(overrides[self.FOLDER], {
            "grade": 5,
            "semester": 1,
            "subject": "math",
            "title": self.TITLE,
            "addedAt": self.ADDED_AT,
        })
        self.assertNotIn(self.SOURCE, overrides)
        with open(os.path.join(ROOT, "landing", "scripts", "build-exams.sh"), "r", encoding="utf-8") as fh:
            build_script = fh.read()
        self.assertIn(f'"{self.SOURCE}"', build_script)
        with open(os.path.join(ROOT, ".github", "workflows", "deploy.yml"), "r", encoding="utf-8") as fh:
            deploy_workflow = fh.read()
        self.assertIn(f'"{self.SOURCE}"', deploy_workflow)
        page = self.build([(self.FOLDER, self.TITLE)])
        self.assertNotIn(self.SOURCE, page)


class ProZone(Landing):
    """منطقة Pro Zone: شرح إضافي داخل كل مادة، يُنشر ملفه كما رُفع."""

    EXAM = ("grade7-physics-exam", "اختبار الفيزياء — الصف السابع")

    def build_with_explanations(self, exams, explanations):
        """يولّد الصفحة مع سجل شروح مؤقّت، ويعيد (مسار _site، الصفحة)."""
        site = make_site(self.tmp, exams)
        registry = os.path.join(self.tmp, "pro-zone.json")
        with open(registry, "w", encoding="utf-8") as fh:
            json.dump({"explanations": explanations}, fh, ensure_ascii=False)
        original = generate.PRO_ZONE_FILE
        generate.PRO_ZONE_FILE = registry
        try:
            with contextlib.redirect_stderr(io.StringIO()):
                generate.main(["generate.py", site])
        finally:
            generate.PRO_ZONE_FILE = original
        with open(os.path.join(site, "index.html"), encoding="utf-8") as fh:
            return site, fh.read()

    def test_every_displayed_subject_has_an_empty_pro_zone(self):
        page = self.build([self.EXAM])
        for grade in range(1, 10):
            for semester in ("s1", "s2"):
                for subject, *_ in generate.subjects_for_grade(grade):
                    exams_view_id = "view-exams-%d-%s-%s" % (grade, semester, subject)
                    pro_view_id = "view-pro-%d-%s-%s" % (grade, semester, subject)
                    self.assertIn('id="%s"' % exams_view_id, page)
                    self.assertIn('id="%s"' % pro_view_id, page)
                    self.assertIn(
                        'href="#g%d/%s/%s/pro"' % (grade, semester, subject),
                        self.view_block(page, exams_view_id),
                    )
        empty_pro = self.view_block(page, "view-pro-9-s2-math")
        self.assertIn("تظهر هنا فور إضافتها.", empty_pro)
        self.assertEqual(self.pro_cards(page, 9, "s2", "math"), [])
        semester_view = self.view_block(page, "view-sem-9-s2")
        self.assertIn('<a class="subject-card is-empty', semester_view)
        self.assertIn('href="#g9/s2/math"', semester_view)

    def test_single_file_explanation_is_published_unchanged(self):
        source = os.path.join(self.tmp, "lesson.html")
        content = "<!doctype html><html><body>شرح الدرس كما رُفع</body></html>\n"
        with open(source, "w", encoding="utf-8") as fh:
            fh.write(content)
        site, page = self.build_with_explanations(
            [self.EXAM],
            {
                "physics-l1-explanation": {
                    "grade": 7,
                    "semester": 1,
                    "subject": "physics",
                    "title": "شرح الدرس الأول: الحركة",
                    "source": source,
                    "addedAt": "01-01-2027",
                }
            },
        )
        published = os.path.join(site, "pro-zone", "physics-l1-explanation.html")
        with open(published, encoding="utf-8") as fh:
            self.assertEqual(fh.read(), content)
        self.assertEqual(
            self.pro_cards(page, 7, "s1", "physics"),
            ["./pro-zone/physics-l1-explanation.html"],
        )
        pro_view = self.view_block(page, "view-pro-7-s1-physics")
        self.assertIn("شرح الدرس الأول: الحركة", pro_view)
        self.assertIn("افتح", pro_view)
        self.assertIn("Pro Zone", pro_view)
        self.assertIn('data-added-at="01-01-2027"', pro_view)
        exams_view = self.view_block(page, "view-exams-7-s1-physics")
        self.assertIn('href="#g7/s1/physics/pro"', exams_view)
        self.assertIn("شرح واحد", exams_view)
        self.assertEqual(self.exam_cards(page, 7, "s1", "physics"), [self.EXAM[0]])
        self.assertEqual(page.count('href="./%s/"' % self.EXAM[0]), 1)

    def test_folder_explanation_is_copied_whole_to_its_semester(self):
        source = os.path.join(self.tmp, "lesson-folder")
        os.makedirs(source)
        with open(os.path.join(source, "index.html"), "w", encoding="utf-8") as fh:
            fh.write("<!doctype html><html><body>مجلد الشرح</body></html>\n")
        with open(os.path.join(source, "note.txt"), "w", encoding="utf-8") as fh:
            fh.write("ملف مرافق\n")
        site, page = self.build_with_explanations(
            [("grade5-math-exam", "اختبار الرياضيات — الصف الخامس")],
            {
                "math-u1-explanation": {
                    "grade": 5,
                    "semester": 2,
                    "subject": "math",
                    "title": "شرح الوحدة الأولى",
                    "source": source,
                }
            },
        )
        published = os.path.join(site, "pro-zone", "math-u1-explanation")
        self.assertTrue(os.path.isfile(os.path.join(published, "index.html")))
        with open(os.path.join(published, "note.txt"), encoding="utf-8") as fh:
            self.assertEqual(fh.read(), "ملف مرافق\n")
        self.assertEqual(
            self.pro_cards(page, 5, "s2", "math"),
            ["./pro-zone/math-u1-explanation/"],
        )
        self.assertEqual(self.pro_cards(page, 5, "s1", "math"), [])
        self.assertIn("شرح الوحدة الأولى", self.view_block(page, "view-pro-5-s2-math"))

    def test_built_project_explanation_moves_out_of_the_exam_list(self):
        source_name = os.path.basename(
            tempfile.mkdtemp(prefix=".pro-zone-test-", dir=ROOT))
        source = os.path.join(ROOT, source_name)
        try:
            os.makedirs(os.path.join(source, "dist"), exist_ok=True)
            with open(os.path.join(source, "package.json"), "w", encoding="utf-8") as fh:
                json.dump({"name": "lesson-project"}, fh)
            with open(os.path.join(source, "dist", "index.html"), "w", encoding="utf-8") as fh:
                fh.write("<!doctype html><html><body>ناتج المشروع كما هو</body></html>\n")
            site = make_site(self.tmp, [self.EXAM])
            built_page = os.path.join(site, source_name, "index.html")
            os.makedirs(os.path.dirname(built_page))
            with open(built_page, "w", encoding="utf-8") as fh:
                fh.write("<!doctype html><html><head><title>Lesson project</title></head></html>")
            registry = os.path.join(self.tmp, "pro-zone.json")
            with open(registry, "w", encoding="utf-8") as fh:
                json.dump({"explanations": {
                    "physics-project-explanation": {
                        "grade": 7,
                        "subject": "physics",
                        "title": "شرح من مشروع مبني",
                        "source": source_name,
                    }
                }}, fh, ensure_ascii=False)
            original = generate.PRO_ZONE_FILE
            generate.PRO_ZONE_FILE = registry
            try:
                with contextlib.redirect_stderr(io.StringIO()):
                    generate.main(["generate.py", site])
            finally:
                generate.PRO_ZONE_FILE = original
            with open(os.path.join(site, "index.html"), encoding="utf-8") as fh:
                page = fh.read()
            published = os.path.join(
                site, "pro-zone", "physics-project-explanation", "index.html")
            with open(published, encoding="utf-8") as fh:
                self.assertIn("ناتج المشروع كما هو", fh.read())
            self.assertFalse(os.path.exists(os.path.join(site, source_name)))
            self.assertNotIn('href="./%s/"' % source_name, page)
            self.assertEqual(
                self.pro_cards(page, 7, "s1", "physics"),
                ["./pro-zone/physics-project-explanation/"],
            )
        finally:
            shutil.rmtree(source, ignore_errors=True)

    def test_invalid_explanations_are_skipped_without_stopping_the_build(self):
        site, page = self.build_with_explanations(
            [self.EXAM],
            {
                "Bad_Key!": {
                    "grade": 7, "subject": "physics",
                    "title": "شرح بمفتاح خاطئ", "source": "missing.html",
                },
                "physics-in-grade-5": {
                    "grade": 5, "subject": "physics",
                    "title": "فيزياء في صف لا يعرضها", "source": "missing.html",
                },
                "bad-semester": {
                    "grade": 7, "semester": 3, "subject": "physics",
                    "title": "شرح بفصل خاطئ", "source": "missing.html",
                },
                "missing-source": {
                    "grade": 7, "subject": "physics",
                    "title": "شرح بلا ملف", "source": os.path.join(self.tmp, "absent.html"),
                },
            },
        )
        self.assertEqual(self.pro_cards(page, 7, "s1", "physics"), [])
        self.assertNotIn("شرح بمفتاح خاطئ", page)
        self.assertNotIn("فيزياء في صف لا يعرضها", page)
        self.assertNotIn("شرح بفصل خاطئ", page)
        self.assertNotIn("شرح بلا ملف", page)
        self.assertIn('href="./%s/"' % self.EXAM[0], page)
        self.assertFalse(os.path.exists(os.path.join(site, "pro-zone")))

    def test_missing_or_malformed_registry_is_an_empty_pro_zone(self):
        for contents in (None, "[]", "{\"explanations\": []}"):
            registry = os.path.join(self.tmp, "pro-zone.json")
            if contents is None:
                if os.path.exists(registry):
                    os.remove(registry)
            else:
                with open(registry, "w", encoding="utf-8") as fh:
                    fh.write(contents)
            original = generate.PRO_ZONE_FILE
            generate.PRO_ZONE_FILE = registry
            try:
                with contextlib.redirect_stderr(io.StringIO()):
                    page = self.build([self.EXAM])
            finally:
                generate.PRO_ZONE_FILE = original
            self.assertIn('id="view-pro-7-s1-physics"', page)
            self.assertEqual(self.pro_cards(page, 7, "s1", "physics"), [])

    def test_router_opens_pro_zone_breadcrumbs_and_escape_parent(self):
        page = self.build([self.EXAM])
        self.assertIn('id="s-pro"', page)
        self.assertIn('id="crumb-pro"', page)
        self.assertIn('route.pro = parts[3] === "pro"', page)
        self.assertIn('route.pro = parts[2] === "pro"', page)
        self.assertIn('"view-pro-"', page)
        self.assertIn('cPro.setAttribute("data-go", subjectHash + "/pro")', page)
        self.assertIn('cur.slice(-4) === "/pro"', page)

    def test_first_registered_explanation_is_grade8_geometry_triangle_lines(self):
        with open(os.path.join(ROOT, "landing", "pro-zone.json"), encoding="utf-8") as fh:
            explanations = json.load(fh)["explanations"]
        key = "grade-8-geometry-special-lines-in-triangle-a"
        item = explanations[key]
        self.assertEqual(item, {
            "grade": 8,
            "semester": 1,
            "subject": "geometry",
            "title": "مستقيمات مميزة في المثلث-A",
            "source": "مستقيمات مميزة في المثلث-A",
            "addedAt": "22-12-2026",
        })
        self.assertEqual(generate.explanation_problem(item), "")
        source = os.path.join(ROOT, item["source"])
        self.assertTrue(os.path.isdir(source))
        self.assertTrue(os.path.isfile(os.path.join(source, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(source, "index.html")))

    def test_second_registered_explanation_is_grade8_geometry_triangle_lines_b(self):
        with open(os.path.join(ROOT, "landing", "pro-zone.json"), encoding="utf-8") as fh:
            explanations = json.load(fh)["explanations"]
        key = "grade-8-geometry-special-lines-in-triangle-b"
        item = explanations[key]
        self.assertEqual(item, {
            "grade": 8,
            "semester": 1,
            "subject": "geometry",
            "title": "مستقيمات مميزة في المثلث-B",
            "source": "مستقيمات مميزة في المثلث-B",
            "addedAt": "22-12-2026",
        })
        self.assertEqual(generate.explanation_problem(item), "")
        source = os.path.join(ROOT, item["source"])
        self.assertTrue(os.path.isdir(source))
        self.assertTrue(os.path.isfile(os.path.join(source, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(source, "index.html")))

    def test_third_registered_explanation_is_grade8_geometry_triangle_problems(self):
        with open(os.path.join(ROOT, "landing", "pro-zone.json"), encoding="utf-8") as fh:
            explanations = json.load(fh)["explanations"]
        key = "grade-8-geometry-special-lines-in-triangle-problems"
        item = explanations[key]
        self.assertEqual(item, {
            "grade": 8,
            "semester": 1,
            "subject": "geometry",
            "title": "مستقيمات مميزة في المثلث-مسائل",
            "source": "مستقيمات مميزة في المثلث-مسائل",
            "addedAt": "22-12-2026",
        })
        self.assertEqual(generate.explanation_problem(item), "")
        source = os.path.join(ROOT, item["source"])
        self.assertTrue(os.path.isdir(source))
        self.assertTrue(os.path.isfile(os.path.join(source, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(source, "index.html")))

    def test_fourth_registered_explanation_is_grade8_physics_problems(self):
        with open(os.path.join(ROOT, "landing", "pro-zone.json"), encoding="utf-8") as fh:
            explanations = json.load(fh)["explanations"]
        key = "grade-8-physics-problems"
        item = explanations[key]
        self.assertEqual(item, {
            "grade": 8,
            "semester": 1,
            "subject": "physics",
            "title": "مسائل فيزياء ثامن",
            "source": "مسائل فيزياء ثامن",
            "addedAt": "27-12-2026",
        })
        self.assertEqual(generate.explanation_problem(item), "")
        source = os.path.join(ROOT, item["source"])
        self.assertTrue(os.path.isdir(source))
        self.assertTrue(os.path.isfile(os.path.join(source, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(source, "index.html")))

    def test_fifth_registered_explanation_is_grade8_physics_problems_2(self):
        with open(os.path.join(ROOT, "landing", "pro-zone.json"), encoding="utf-8") as fh:
            explanations = json.load(fh)["explanations"]
        key = "grade-8-physics-problems-2"
        item = explanations[key]
        self.assertEqual(item, {
            "grade": 8,
            "semester": 1,
            "subject": "physics",
            "title": "مسائل فيزياء ثامن-2",
            "source": "مسائل فيزياء تامن-2",
            "addedAt": "27-12-2026",
        })
        self.assertEqual(generate.explanation_problem(item), "")
        source = os.path.join(ROOT, item["source"])
        self.assertTrue(os.path.isdir(source))
        self.assertTrue(os.path.isfile(os.path.join(source, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(source, "index.html")))


class StudentTracker(Landing):
    """متابعة حل الاختبارات: صندوق اختيار (Checkbox) ومساحة كتابة اسم الطالب."""

    EXAM = ("grade-7-physics-l1-l2-problems", "اختبار فيزياء 7")

    def test_exam_card_has_tracker_checkbox_and_student_input(self):
        page = self.build([self.EXAM])
        card = re.search(
            r'<a class="exam-card\b[^>]*href="\./' + re.escape(self.EXAM[0]) + r'/".*?</a>',
            page,
            re.S,
        ).group(0)
        self.assertIn('class="exam-card__tracker"', card)
        self.assertIn('class="exam-tracker__check"', card)
        self.assertIn('class="exam-tracker__input"', card)
        self.assertIn('placeholder="اسم الطالب الذي حلّه..."', card)
        self.assertIn('data-exam="%s"' % self.EXAM[0], card)
        self.assertIn('data-folder="%s"' % self.EXAM[0], card)

    def test_pro_zone_explanation_does_not_have_tracker(self):
        source = os.path.join(self.tmp, "lesson.html")
        with open(source, "w", encoding="utf-8") as fh:
            fh.write("<!doctype html><html><body>شرح درس</body></html>")
        registry = os.path.join(self.tmp, "pro-zone.json")
        with open(registry, "w", encoding="utf-8") as fh:
            json.dump({
                "explanations": {
                    "physics-l1": {
                        "grade": 7,
                        "semester": 1,
                        "subject": "physics",
                        "title": "شرح الدرس",
                        "source": source,
                    }
                }
            }, fh)
        orig = generate.PRO_ZONE_FILE
        generate.PRO_ZONE_FILE = registry
        try:
            with contextlib.redirect_stderr(io.StringIO()):
                page = self.build([self.EXAM])
        finally:
            generate.PRO_ZONE_FILE = orig
        pro_view = self.view_block(page, "view-pro-7-s1-physics")
        self.assertIn("شرح الدرس", pro_view)
        self.assertNotIn("exam-card__tracker", pro_view)


if __name__ == "__main__":
    unittest.main(verbosity=2)
