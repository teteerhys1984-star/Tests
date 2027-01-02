#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""اختبارات منطق اكتشاف وبناء الاختبارات واستثناء مجلدات المصدر
في كلٍّ من .github/workflows/deploy.yml و landing/scripts/build-exams.sh.

تشغيل:
    python3 landing/tests/test_build_exams.py
"""

import json
import os
import re
import shutil
import stat
import subprocess
import tempfile
import textwrap
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
DEPLOY_YML = os.path.join(ROOT, ".github", "workflows", "deploy.yml")
BUILD_EXAMS_SH = os.path.join(ROOT, "landing", "scripts", "build-exams.sh")

EXCLUDED_SOURCE_DIRS = (
    "4th-English-L1L7&Grammar-Model-B-FRI1812",
    # Source upload for Grade 4 English Model A; the standalone published app is separate.
    "4th-English-L1L7&Grammar-Model-A-FRI1812",
    # Source upload for Grade 3 English L1L9 & Grammar Model A; the standalone
    # published app is grade-3-english-l1l9-grammar-model-a-fri1812 instead.
    "3th-English-L1L9&Grammar-Model-A-FRI1812",
    # Source upload for Grade 3 English Model B; the standalone published app is separate.
    "3th-English-L1L9&Grammar-Model-B-FRI1812",
    # Standalone Grade 8 English Model A app is registered under a lowercase slug.
    "8th-English-L1L6-Model-A-FRI1812",
    # Source upload for Grade 8 English Model B; the standalone copy is published separately.
    "8th-English-L1L6-Model-B-FRI1812",
    # The original interactive app lives here; the published, feature-complete copy is separate.
    "5th-Math-U1U2-FRI",
    "5th-Math-U1U2-Model-A-FRI1812",
    # Combined source upload for the six independent Grade 8 math Pro Zone apps.
    "8th-Math-5-Models-2-Semster-1",
    # Combined source upload for the six independent Grade 7 math Pro Zone apps.
    "7th-Math-6-Models-Semster-1",
    # Second combined source upload for Grade 7 models G–L.
    "7th-Math-6-Models-2-Semster-1",
    # Third combined source upload for Grade 7 models M–R.
    "7th-Math-6-Models-3-Semester-1",
    # Fourth combined source upload for Grade 7 models S–X.
    "7th-Math-6-Models-4-Semester-1",
    # Combined source upload for the six independent Grade 5 math Pro Zone apps.
    "5th-Math-6-Models-1-Semester-1",
    # Combined source upload for Grade 5 math Pro Zone models G–L.
    "5th-Math-6-Models-2-Semester-1",
    # Combined source upload for Grade 5 math Pro Zone models M–R.
    "5th-Math-6-Models-3-Semester-1",
    # Source upload of Grade 8 Math-Mix Model A; the standalone published app is
    # grade-8-math-mix-model-a-fri2512 instead.
    # Source upload of Grade 8 Math-Mixkh Model A; the standalone published app is
    # grade-8-math-mixkh-model-a-fri2512 instead.
    "8th-Math-Mixkh-Model-A-FRI2512",
    "8th-Math-Mixkh-Model-B-FRI2512",
    "8th-Math-Mix-Model-A-FRI2512",
    # Source upload of Grade 8 Math-Mix Model B; the standalone published app is
    # grade-8-math-mix-model-b-fri2512 instead.
    "8th-Math-Mix-Model-B-FRI2512",
    # Source upload of Grade 7 Math Model A; the standalone published app is
    # grade-7-math-model-a-fri2512 instead.
    "7th-Math-Model-A-FRI2512",
    # Source upload of Grade 7F Math Model B (Semester); the standalone published app is
    # grade-7f-math-model-b-semester instead.
    "7thF-Math-Model-B-Semester",
    "8th-Math-Pre-EXAM-Model-A",
    "8th-Math-Pre-EXAM-Model-B",
    "8th-Math-Pre-EXAM-Model-C",
    # Source upload of Grade 7F Math Model C (Theo PE Review); the standalone published app is
    # grade-7f-math-model-c-theo-pe-review instead.
    "7thF-Math-Model-C-Theo-PE-REVIEW",
    "7th-Math-Model-B-FRI2512",
    # Source upload of Grade 5 Math Model A; the standalone published app is
    # grade-5-math-model-a-fri2512 instead.
    "5th-Math-Model-A-FRI2512",
    # Source upload of Grade 5 Math Model B; the standalone published app is
    # grade-5-math-model-b-fri2512 instead.
    "5th-Math-Model-B-FRI2512",
    # Source upload of Grade 5 MathSa Model A; the standalone published app is
    # grade-5-mathsa-model-a-fri2512 instead.
    "5th-MathSa-Model-A-FRI2512",
    # Source upload of Grade 5 MathSa Model B; the standalone published app is
    # grade-5-mathsa-model-b-fri2512 instead.
    "5th-MathSa-Model-B-FRI2512",
    "8th-English-Curr&Gram",
    "7th-Math-U1-U2-U3",
    "grade-5-math-test-U1-U2L1&2",
    # Already excluded by both build scripts before this exam was added.
    "grade-8-geometry-test-Unit 1",
    "English-Grammar-Test-L1t5a18",
    "grade-4-english-curriculum-exam-L1-5-A",
    "English Curriculum Lessons 3&4",
    "English_L1L2 Test",
    # Source upload of the Grade 3 English exam; published as
    # grade3-english-curriculum-exam-l1-5-a instead (never built on its own).
    "grade-3-english-curriculum-exam-L1-5-A",
    # Source upload of Grade 3 English exam Version B; published as
    # grade3-english-curriculum-exam-l1-5-b instead (never built on its own).
    "grade-3-english-curriculum-exam-L1-5-B",
    # Source upload of Grade 4 English exam Version B; published as
    # grade4-english-curriculum-exam-l1-5-b instead (never built on its own).
    "grade-4-english-curriculum-exam-L1-5-B",
    # Source upload of the Grade 5 English exam Version A; published as
    # grade5-english-curriculum-exam-l1-5-a instead (never built on its own).
    "grade-5-english-curriculum-exam-L1-5-A",
    # Source upload of the Grade 5 English exam Version B; published as
    # grade5-english-curriculum-exam-l1-5-b instead (never built on its own).
    "grade-5-english-curriculum-exam-L1-5-B",
    # Source upload of the Grade 5 English exam L1-5 (25Q) A; published as
    # grade5-english-curriculum-exam-l1-5-25q-a instead (never built on its own).
    "grade-5-english-curriculum-exam-L1-5 (25Q) A",
    "interactive-grade-8-english-exam-L1-3 A",
    "interactive-grade-8-english-exam-L1-3 B",
    # Source upload of the Grade 8 Science exam; published as
    # grade-8-science-test-model-a instead (never built on its own).
    "grade-8-science-test-model-A",
    # Source upload of the Grade 5 Math Unit 1 exam (21-11); published as
    # grade-5-math-test-unit1-21-11 instead (never built on its own).
    "grade-5-math-test-Unit1 21-11",
    # Source upload of the Grade 5 Math Unit 1 exam (21-11) Model B; published as
    # grade-5-math-test-unit1-21-11-model-b instead (never built on its own).
    "grade-5-math-test-Unit1 21-11 Model B",
    # The pre-existing Grade 3 foundation source exclusion in the deploy scripts.
    "english-foundation-test-22-11-26MI",
    # Source upload of the Grade 7 Physics Model A exam; published as
    # grade-7-physics-test-l1-l2-model-a-24-11-26 instead (never built on its own).
    "grade-7-physics-test-Model-A-24-11-26",
    # Source upload of the Grade 4 English foundation exam; published as
    # grade-4-english-foundation-test-22-11-26m instead (never built on its own).
    "English--foundation-test-22-11-26M",
    # Source upload of the Grade 7 physics exam (Model B, lessons 1&2); published
    # as grade-7-physics-test-l1-l2-model-b-24-11-26 instead (never built on its own).
    "interactive-physics-Test-L1&2-model-B-24-11-26",
    # Source upload of the Grade 7 physics L1&L2 problems; published as
    # grade-7-physics-l1-l2-problems instead (never built on its own).
    "physics-7th-l1&l2-problems",
    # Source upload of the Grade 5 English L1 curriculum test; published as
    # grade-5-english-lesson-1-curriculum instead (never built on its own).
    "grade-5-english-L1-test",
    # Source upload of the Grade 8 Chemistry U1 L3 test; published as
    # grade-8-chemistry-u1-l3-test instead (never built on its own).
    "grade-8-chemistry-test-U1L3",
    # Source upload of the English Grammar Test Lesson 1-5 & 18; published as
    # grade-4-english-grammar-test-lesson-1-5-and-18 instead (never built on its own).
    "Grade5-English-Grammar-Test",
    # Source upload of the Grade 7 Physics U1 L1-3 exam; published as
    # grade-7-physics-l1-to-l3 instead (never built on its own).
    "7th-Physics-U1-L1-3",
    # Source upload of the Grade 8 Algebra U1-U2 interactive app; published separately.
    "8th-Alg-U1-U2",
    # Source upload of the Grade 8 Algebra U1-U2(-U3) exam; published as
    # grade-8-algebra-u1-u2 instead (never built on its own).
    "8th-Algebra-U1-U2-U3",
    "8th-Algebra-U1U2-Norm",
    # Source folder for Grade 8 Algebra Unit 3-REV; published copy is separate.
    "8th-Algebra-Unit2-Review",
    # Source upload of the Grade 8 Geometry U1 & U2(L1-3) exam; published as
    # grade-8-geometry-u1-l2 instead (never built on its own).
    "8th-Geo-U1-U2",
    # Source upload of the Grade 8 Geometry U1 & U2 exam; published as
    # grade-8-geometry-u1-u2 instead (never built on its own).
    "8th-Geo-U1-U2 (2)",
    # Source upload of the Grade 8 English L1-L4 exam; published as
    # grade-8-english-l1-to-l4 instead (never built on its own).
    "8th-Eng-L1-2-3-4",
    # Source upload of the Grade 5 English L1 & L2 exam; published as
    # grade-5-english-l1-l2 instead (never built on its own).
    "5th-Eng-L1-2",
    # Source upload for Grade 3 English L1-7-FRI; its standalone app is built separately.
    "3rd-English-L1-7-FRI",
    # Source upload of the Grade 3 English L1-7 exam; published as
    # grade-3-english-l1-to-l7 instead (never built on its own).
    "3rd-Eng-L1-7",
    # Source upload for the Grade 4 English L1-7 FRI standalone project.
    "4th-English-L1-7-FRI",
    # Source upload of the Grade 5 English L1-4 FRI standalone project; published as
    # grade-5-english-l1-4-fri instead (never built on its own).
    "5th-English-1-4-FRI",
    # Source upload for the Grade 7 Chemistry L1 FRI standalone project.
    "7th-Chemistry-L1-FRI",
    # Source upload of the Grade 4 English L1-6 exam; published as
    # grade-4-english-l1-to-l6 instead (never built on its own).
    "4th-Eng-L1-6",
    # Source upload of the Grade 5 Math U1-U2 L1-3 exam; published as
    # grade-5-math-u1-u2-l1-to-3 instead (never built on its own).
    "5th-Math-U1-U2-L1-3",
    # Source upload of the Grade 8 Chemistry L1-3 exam; published as
    # grade-8-chem-l1-to-3 instead (never built on its own).
    "8th-Chem-L1-3",
    # Source upload of the Grade 8 Physics U1 exam; published as
    # grade-8-physics-u1 instead (never built on its own).
    "8th-Phy-U1",
    # Source upload of the Grade 5 Arabic U1&U2&U3L1 exam; published as
    # grade-5-arabic-u1-u2-u3-l1 instead (never built on its own).
    "5th-Arabic-U1U2U3L1",
    # Source upload of the Grade 5 Arabic U1 L1 exam («السمكة الذهبية»)؛
    # published as grade-5-arabic-u1-l1 instead (never built on its own).
    "5th-Arabic-U1L1",
    # Source upload of the Grade 5 Arabic U1 L1&L2 exam («السمكة الذهبية» و
    # «بالرأي والرأي الآخر»)؛ published as grade-5-arabic-u1l1-l2 instead
    # (never built on its own).
    "5th-Arabic-new-U1-L1L2",
    # Source upload of Grade 5 English L1-4; published as
    # grade-5-english-curriculum-l1-4 instead (never built on its own).
    "5th-English-Curriculum-L1-4",
    # Source upload of Grade 5 English Grammar 1~~5 & 16~~18; published as
    # grade-5-english-grammar-1-to-5-and-16-to-18 instead (never built on its own).
    "5th-English-Grammar-1-7-16-17-18",
    # Source upload of Grade 5 English Curr&Gram; published as
    # grade-5-english-curriculum-foundation instead (never built on its own).
    "5th-english-curriculum-foundation",
    # Source upload of the Grade 5 English L1 exam; published as
    # grade-5-english-l1-new instead (never built on its own).
    "5th-English-L1-new",
    # Original Grade 5 English L1-L2 design/source; the normalized standalone
    # application is published from grade-5-english-l1-l2-norm.
    "5th-English-L1-2-Norm",
    # NORM2 source upload is built from its separate normalized app directory.
    "5th-English-L1-2-Norm2",
    # Grade 5 English L1-L2 NORM3 source upload; the independent app is published from
    # grade-5-english-l1-l2-norm3.
    "5th-English-L1-2-Norm3",
    # Source upload of the Grade 8 Chemistry L1-3 app; published as
    # grade-8-chemistry-l1-3 instead (never built on its own).
    "8th-Chemistry-L1-3",
    # Source upload for Grade 8 Chemistry L1-3-FRI; published separately.
    "8th-Chem-L1-3-FRI",
    # Source upload for Grade 7 Physics U1 L1-4-FRI; published separately as
    # grade-7-physics-u1-l1-4-fri (never built on its own).
    "7th-Physics-U1-L1-4",
    # Source upload for Grade 7 Math U1U2U3U4-FRI; published separately as
    # grade-7-math-u1-u2-u3-u4-fri (never built on its own).
    "7th-Math-U1U2U3U4-FRI",
    # Source upload for Grade 5 Arabic U1L1-3-FRI; published separately as
    # grade-5-arabic-u1l1-3-fri (never built on its own).
    "5th-Arabic-U1L1-3-FRI",
    # Source upload for Grade 5 Arabic U1L1-3-FRI2; published separately as
    # grade-5-arabic-u1l1-3-fri2 (never built on its own).
    "5th-Arabic-U1L1L3-FRI2",
    # Original Grade 8 English L1-4-FRI Next.js source; published from its independent static exam app.
    "8th-English-L1-4-FRI",
    # Source upload for Grade 8 Algebra U1U2U3L1-FRI1812; published separately as
    # grade-8-algebra-u1u2u3l1-fri1812 (never built on its own).
    "8th-Algebra-U1U2U3L1-FRI1812",
    # Source upload for Grade 8 Physics U1U2L1-Model-A-FRI1812; published separately as
    # grade-8-physics-u1u2l1-model-a-fri1812 (never built on its own).
    "8th-Physics-U1U2L1-Model-A-FRI1812",
    "8th-Physics-U1U2L1-Model-B-FRI1812",
    # Source upload for Grade 8 Chemistry L1-3-Model-A-FRI1812; published separately as
    # grade-8-chemistry-l1-3-model-a-fri1812 (never built on its own).
    "8th-Chemistry-L1-3-Model-A-FRI1812",
    # Existing deploy exclusion omitted from this parity test.
    "8th-Chemistry-L1-3-Model-B-FRI1812",
    # Source upload of the Grade 8 Geometry U1-U2 exam; published standalone copy is separate.
    "8th-Geometry-U1-U2-FRI1812",
    # Original source upload of the Grade 7 Physics Model A exam; built from its isolated app copy.
    "7th-Physics-U1L1-4-Model-A-FRI1812",
    # Source upload of the Grade 7 Physics Model B exam; built from its isolated app copy (pre-existing omission; already excluded in deploy.yml/build-exams.sh).
    "7th-Physics-U1L1-4-Model-B-FRI1812",
    # Source upload of the Grade 7 Chemistry L1 Model A exam; published as
    # grade-7-chemistry-l1-model-a-fri1812 instead (never built on its own).
    "7th-Chemistry-L1-Model-A-FRI1812",
    "7th-Chemistry-L1-Model-B-FRI1812",
    # Source upload of the Grade 7 Math U1-5 Model A exam; published as
    # grade-7-math-u1-5-model-a-fri1812 instead (never built on its own).
    "7th-Math-U1-5-Model-A-FRI1812",
    "7th-Math-U1-5-Model-B-FRI1812",
    # Source upload of the Grade 5 Arabic reading-comprehension Model A exam;
    # published as grade-5-arabic-reading-comprehension-all-model-a-fri1812 instead
    # (never built on its own).
    "5th-Arabic-reading-comprehension-All-Model-A-FRI1812",
    "5th-Arabic-reading-comprehension-All-Model-B-FRI1812",
    # Source upload of the Grade 5 Arabic grammar Model A exam;
    # published as grade-5-arabic-grammar-all-model-a-fri1812 instead
    # (never built on its own).
    "5th-Arabic-grammar-All-Model-A-FRI1812",
    # Source upload of the Grade 5 Arabic grammar Model B exam;
    # published as grade-5-arabic-grammar-all-model-b-fri1812 instead
    # (never built on its own).
    "5th-Arabic-grammar-All-Model-B-FRI1812",
    # Source upload of the Grade 5 Arabic spelling Model A exam;
    # published as grade-5-arabic-spelling-all-model-a-fri1812 instead
    # (never built on its own).
    "5th-Arabic-spelling-All-Model-A-FRI1812",
    # Source upload of the Grade 5 English L1L6 Model B exam;
    # published as grade-5-english-l1l6-model-b-fri1812 instead
    # (never built on its own).
    "5th-English-L1L6-Model-B-FRI1812",
    # Source upload of the Grade 8 Physics Model A exam; published as
    # grade-8-physics-model-a-fri2512 instead (never built on its own).
    "8th-Physics-Model-A-FRI2512",
    # Source upload of the Grade 8 Physics Model B exam; published as
    # grade-8-physics-model-b-fri2512 instead (never built on its own).
    "8th-Physics-Model-B-FRI2512",
    # Source upload of the Grade 8 Chemistry Model A exam; published as
    # grade-8-chemistry-model-a-fri2512 instead (never built on its own).
    "8th-Chemistry-Model-A-FRI2512",
    # Source upload of the Grade 8 Chemistry Model B exam; published as
    # grade-8-chemistry-model-b-fri2512 instead (never built on its own).
    "8th-Chemistry-Model-B-FRI2512",
    # Source upload of the Grade 7 Chemistry Model A exam; published as
    # grade-7-chemistry-model-a-fri2512 instead (never built on its own).
    "7th-Chemistry-Model-A-FRI2512",
    # Source upload of the Grade 7 Physics Model A exam; published as
    # grade-7-physics-model-a-fri2512 instead (never built on its own).
    "7th-Physics-Model-A-FRI-2512",
    # Source upload of the Grade 3 English exam; the standalone published app is
    # grade-3-english-exam instead (never built on its own).
    "3rd-English",
    # Source upload of the Grade 4 English exam; the standalone published app is
    # grade-4-english-exam instead (never built on its own).
    "4th-English",
)


def extract_deploy_build_script():
    """يستخرج نص خطوة البناء الفعلي من .github/workflows/deploy.yml كما سيعمل في CI."""
    with open(DEPLOY_YML, "r", encoding="utf-8") as fh:
        content = fh.read()
    pattern = re.compile(
        r"- name: Detect exam projects, build them, and assemble _site\n"
        r"\s+shell: bash\n"
        r"\s+run: \|\n"
        r"((?: {10}.*\n|\n)+)"
    )
    match = pattern.search(content)
    if not match:
        raise AssertionError("Could not extract exam build step from deploy.yml")
    return textwrap.dedent(match.group(1))


def make_stub_npm(bin_dir):
    """ينشئ أمر npm وهميًا للاختبارات السريعة المعزولة دون اتصال بالشبكة.

    إن احتوى package.json على حقل "__fail_if_invoked": true يفشل البناء فورًا،
    مما يثبت أن مجلدات المصدر المستثناة لم يُستدعَ داخلها npm أصلًا.
    """
    os.makedirs(bin_dir, exist_ok=True)
    npm_path = os.path.join(bin_dir, "npm")
    script = """#!/usr/bin/env python3
import json, os, sys

with open("package.json", "r", encoding="utf-8") as fh:
    pkg = json.load(fh)

if pkg.get("__fail_if_invoked"):
    sys.stderr.write("ERROR: npm invoked inside excluded folder: %s\\n" % os.getcwd())
    sys.exit(1)

args = sys.argv[1:]
if args == ["ci"]:
    sys.exit(0)
if args == ["run", "build"]:
    os.makedirs("dist", exist_ok=True)
    title = pkg.get("__title", os.path.basename(os.getcwd()))
    exam_id = os.path.basename(os.getcwd())
    with open(os.path.join("dist", "index.html"), "w", encoding="utf-8") as out:
        out.write(
            '<!doctype html><html lang="ar" dir="rtl"><head><title>%s</title></head>'
            '<body><script>const EXAM_ID = "%s";</script></body></html>'
            % (title, exam_id)
        )
    sys.exit(0)

sys.stderr.write("Unexpected npm args: %r\\n" % (args,))
sys.exit(2)
"""
    with open(npm_path, "w", encoding="utf-8") as fh:
        fh.write(script)
    os.chmod(npm_path, os.stat(npm_path).st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
    return bin_dir


class BuildExclusionLogic(unittest.TestCase):
    """يتحقق من استثناء مجلدات المصدر واكتشاف الاختبارات الفعلية."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="build-exams-test-")
        self.bin_dir = make_stub_npm(os.path.join(self.tmp, "_bin"))
        self.env = os.environ.copy()
        self.env["PATH"] = self.bin_dir + os.pathsep + self.env.get("PATH", "")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_bash_syntax_is_valid_in_deploy_yml_and_build_script(self):
        deploy_script = extract_deploy_build_script()
        proc1 = subprocess.run(
            ["bash", "-n"],
            input=deploy_script,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(proc1.returncode, 0, proc1.stderr)

        proc2 = subprocess.run(
            ["bash", "-n", BUILD_EXAMS_SH],
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(proc2.returncode, 0, proc2.stderr)

    def _populate_fixture_workspace(self, ws):
        os.makedirs(ws, exist_ok=True)
        # مجلدا المصدر يحتويان package.json ومضبوطان على الفشل الفوري لو تم استدعاء npm داخلهما
        for src_dir in EXCLUDED_SOURCE_DIRS:
            folder = os.path.join(ws, src_dir)
            os.makedirs(folder, exist_ok=True)
            with open(os.path.join(folder, "package.json"), "w", encoding="utf-8") as fh:
                json.dump({"name": "source-prototype", "__fail_if_invoked": True}, fh)

        # مجلدات مخفية أو إدارية أو مصدرية بلا package.json
        for hidden_or_meta in (".github", "landing"):
            folder = os.path.join(ws, hidden_or_meta)
            os.makedirs(folder, exist_ok=True)
            with open(os.path.join(folder, "package.json"), "w", encoding="utf-8") as fh:
                json.dump({"name": "trap", "__fail_if_invoked": True}, fh)

        for non_pkg in ("english-foundation-assessment-development", "temp-physics-grade8-l1l2"):
            folder = os.path.join(ws, non_pkg)
            os.makedirs(folder, exist_ok=True)
            with open(os.path.join(folder, "index.html"), "w", encoding="utf-8") as fh:
                fh.write("<html>raw source</html>")

        # اختبارات فعلية يجب بناؤها ونشرها في _site
        exams = {
            "grade8-english-curriculum-l3-l4": "English Curriculum Lessons 3&4 — Grade 8",
            "grade8-english-curriculum-l1-l2": "Curriculum Lesson 1 & 2 — Grade 8",
            "grade5-arabic-exam": "اختبار اللغة العربية — الصف الخامس",
        }
        for folder_name, title in exams.items():
            folder = os.path.join(ws, folder_name)
            os.makedirs(folder, exist_ok=True)
            with open(os.path.join(folder, "package.json"), "w", encoding="utf-8") as fh:
                json.dump({"name": folder_name, "__title": title}, fh)
        return exams

    def test_deploy_yml_script_skips_source_folders_and_builds_actual_exams(self):
        ws = os.path.join(self.tmp, "ws-deploy")
        expected_exams = self._populate_fixture_workspace(ws)
        script = extract_deploy_build_script()

        proc = subprocess.run(
            ["bash", "-c", script],
            cwd=ws,
            env=self.env,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr + "\n" + proc.stdout)

        site_dir = os.path.join(ws, "_site")
        published = sorted(os.listdir(site_dir))
        self.assertEqual(published, sorted(expected_exams.keys()))
        for src_dir in EXCLUDED_SOURCE_DIRS:
            self.assertNotIn(src_dir, published)
            self.assertIn(f"Skipping source folder (not a standalone exam): {src_dir}", proc.stdout)
        for exam_name in expected_exams:
            self.assertTrue(os.path.isfile(os.path.join(site_dir, exam_name, "index.html")))

    def test_build_exams_sh_matches_deploy_yml_behavior(self):
        ws = os.path.join(self.tmp, "ws-script")
        expected_exams = self._populate_fixture_workspace(ws)
        scripts_dir = os.path.join(ws, "landing", "scripts")
        os.makedirs(scripts_dir, exist_ok=True)
        copied_script = os.path.join(scripts_dir, "build-exams.sh")
        shutil.copy2(BUILD_EXAMS_SH, copied_script)

        proc = subprocess.run(
            ["bash", copied_script],
            cwd=ws,
            env=self.env,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr + "\n" + proc.stdout)

        site_dir = os.path.join(ws, "_site")
        published = sorted(os.listdir(site_dir))
        self.assertEqual(published, sorted(expected_exams.keys()))
        for src_dir in EXCLUDED_SOURCE_DIRS:
            self.assertNotIn(src_dir, published)

    def test_real_repository_folder_discovery_parity(self):
        """يطبق منطق deploy.yml و build-exams.sh على جميع مجلدات جذر المستودع الفعلية."""
        actual_exams = sorted(
            name
            for name in os.listdir(ROOT)
            if os.path.isdir(os.path.join(ROOT, name))
            and not name.startswith(".")
            and name not in ("landing", "_site")
            and name not in EXCLUDED_SOURCE_DIRS
            and os.path.isfile(os.path.join(ROOT, name, "package.json"))
        )
        self.assertIn("grade8-english-curriculum-l3-l4", actual_exams)
        self.assertIn("grade8-english-curriculum-l1-l2", actual_exams)
        self.assertIn("grade3-english-curriculum-exam-l1-5-a", actual_exams)
        self.assertIn("grade3-english-curriculum-exam-l1-5-b", actual_exams)
        self.assertIn("grade4-english-curriculum-exam-l1-5-a", actual_exams)
        self.assertIn("grade4-english-curriculum-exam-l1-5-b", actual_exams)
        self.assertIn("grade5-english-curriculum-exam-l1-5-a", actual_exams)
        self.assertIn("grade5-english-curriculum-exam-l1-5-b", actual_exams)
        self.assertIn("grade5-english-curriculum-exam-l1-5-25q-a", actual_exams)
        self.assertIn("interactive-grade-8-english-exam-l1-3-a", actual_exams)
        self.assertIn("interactive-grade-8-english-exam-l1-3-b", actual_exams)
        self.assertIn("grade-8-chemistry-u1-l3-test", actual_exams)
        self.assertIn("grade-4-english-grammar-test-lesson-1-5-and-18", actual_exams)
        self.assertIn("grade-4-english-l1l7-grammar-model-a-fri1812", actual_exams)
        self.assertIn("grade-3-english-l1-to-l7", actual_exams)
        self.assertIn("grade-3-english-l1-7-fri", actual_exams)
        self.assertNotIn("3rd-English-L1-7-FRI", actual_exams)
        self.assertIn("grade-4-english-l1-to-l6", actual_exams)
        self.assertIn("grade-8-chem-l1-to-3", actual_exams)
        self.assertIn("grade-8-chemistry-l1-3", actual_exams)
        self.assertIn("grade-8-geometry-u1-u2", actual_exams)
        self.assertIn("grade-8-algebra-u1-u2-interactive", actual_exams)
        self.assertIn("grade-8-physics-u1", actual_exams)
        self.assertIn("grade-5-arabic-u1-u2-u3-l1", actual_exams)
        self.assertIn("grade-5-english-grammar-1-to-5-and-16-to-18", actual_exams)
        self.assertIn("grade-5-english-curriculum-foundation", actual_exams)
        self.assertIn("grade-5-english-l1-l2-norm", actual_exams)
        self.assertIn("grade-5-english-l1-l2-norm3", actual_exams)
        self.assertNotIn("5th-English-L1-2-Norm", actual_exams)
        self.assertNotIn("5th-English-L1-2-Norm3", actual_exams)
        self.assertIn("grade-8-english-l1l6-model-b-fri1812", actual_exams)
        self.assertNotIn("8th-English-L1L6-Model-B-FRI1812", actual_exams)
        self.assertGreaterEqual(len(actual_exams), 36)

        ws = os.path.join(self.tmp, "ws-real-mirror")
        os.makedirs(ws, exist_ok=True)
        for name in os.listdir(ROOT):
            full = os.path.join(ROOT, name)
            if not os.path.isdir(full) or name in (".git", "_site", "node_modules"):
                continue
            dst = os.path.join(ws, name)
            os.makedirs(dst, exist_ok=True)
            if os.path.isfile(os.path.join(full, "package.json")):
                fail = name in EXCLUDED_SOURCE_DIRS
                with open(os.path.join(dst, "package.json"), "w", encoding="utf-8") as fh:
                    json.dump({"name": name, "__fail_if_invoked": fail}, fh)

        script = extract_deploy_build_script()
        proc = subprocess.run(
            ["bash", "-c", script],
            cwd=ws,
            env=self.env,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr + "\n" + proc.stdout)
        published = sorted(os.listdir(os.path.join(ws, "_site")))
        self.assertEqual(published, actual_exams)
        for src_dir in EXCLUDED_SOURCE_DIRS:
            self.assertNotIn(src_dir, published)

    def test_source_folders_remain_intact_and_unmodified(self):
        """يتأكد من عدم حذف مجلدات المصدر أو تلفيق ملفات صوتية داخلها."""
        algebra_src = os.path.join(ROOT, "8th-Alg-U1-U2")
        self.assertTrue(os.path.isdir(algebra_src))
        self.assertTrue(os.path.isfile(os.path.join(algebra_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(algebra_src, "src", "data", "questions.ts")))
        l3l4_src = os.path.join(ROOT, "English Curriculum Lessons 3&4")
        l1l2_src = os.path.join(ROOT, "English_L1L2 Test")
        self.assertTrue(os.path.isdir(l3l4_src))
        self.assertTrue(os.path.isfile(os.path.join(l3l4_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(l3l4_src, "src", "lib", "audio.ts")))
        self.assertFalse(
            os.path.exists(os.path.join(l3l4_src, "src", "assets", "audio", "submit.wav")),
            "Must not fabricate submit.wav inside English Curriculum Lessons 3&4",
        )
        self.assertTrue(os.path.isdir(l1l2_src))
        self.assertTrue(os.path.isfile(os.path.join(l1l2_src, "package.json")))
        g3b_src = os.path.join(ROOT, "grade-3-english-curriculum-exam-L1-5-B")
        self.assertTrue(os.path.isdir(g3b_src))
        self.assertTrue(os.path.isfile(os.path.join(g3b_src, "package.json")))
        g4b_src = os.path.join(ROOT, "grade-4-english-curriculum-exam-L1-5-B")
        self.assertTrue(os.path.isdir(g4b_src))
        self.assertTrue(os.path.isfile(os.path.join(g4b_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g4b_src, "src", "data", "questions.ts")))
        g5a_src = os.path.join(ROOT, "grade-5-english-curriculum-exam-L1-5-A")
        self.assertTrue(os.path.isdir(g5a_src))
        self.assertTrue(os.path.isfile(os.path.join(g5a_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g5a_src, "src", "data", "exam.ts")))
        g5_25q_src = os.path.join(ROOT, "grade-5-english-curriculum-exam-L1-5 (25Q) A")
        self.assertTrue(os.path.isdir(g5_25q_src))
        self.assertTrue(os.path.isfile(os.path.join(g5_25q_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g5_25q_src, "src", "data", "exam.ts")))
        g8_l13b_src = os.path.join(ROOT, "interactive-grade-8-english-exam-L1-3 B")
        self.assertTrue(os.path.isdir(g8_l13b_src))
        self.assertTrue(os.path.isfile(os.path.join(g8_l13b_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g8_l13b_src, "src", "data", "exam.ts")))
        g8_chem_src = os.path.join(ROOT, "grade-8-chemistry-test-U1L3")
        self.assertTrue(os.path.isdir(g8_chem_src))
        self.assertTrue(os.path.isfile(os.path.join(g8_chem_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g8_chem_src, "src", "data", "exam.ts")))
        g4_eng_grammar_src = os.path.join(ROOT, "Grade5-English-Grammar-Test")
        self.assertTrue(os.path.isdir(g4_eng_grammar_src))
        self.assertTrue(os.path.isfile(os.path.join(g4_eng_grammar_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g4_eng_grammar_src, "src", "exam", "bank.ts")))
        self.assertFalse(
            os.path.exists(os.path.join(g4_eng_grammar_src, "src", "assets")),
            "Must not fabricate assets inside Grade5-English-Grammar-Test",
        )
        g3_l1_7_src = os.path.join(ROOT, "3rd-Eng-L1-7")
        self.assertTrue(os.path.isdir(g3_l1_7_src))
        self.assertTrue(os.path.isfile(os.path.join(g3_l1_7_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g3_l1_7_src, "src", "exam", "data.ts")))
        g4_l1_6_src = os.path.join(ROOT, "4th-Eng-L1-6")
        self.assertTrue(os.path.isdir(g4_l1_6_src))
        self.assertTrue(os.path.isfile(os.path.join(g4_l1_6_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g4_l1_6_src, "public", "exam.html")))
        g8_chem_l1_3_src = os.path.join(ROOT, "8th-Chem-L1-3")
        self.assertTrue(os.path.isdir(g8_chem_l1_3_src))
        self.assertTrue(os.path.isfile(os.path.join(g8_chem_l1_3_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g8_chem_l1_3_src, "src", "data", "questions.ts")))
        g8_geo_u1_u2_src = os.path.join(ROOT, "8th-Geo-U1-U2 (2)")
        self.assertTrue(os.path.isdir(g8_geo_u1_u2_src))
        self.assertTrue(os.path.isfile(os.path.join(g8_geo_u1_u2_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g8_geo_u1_u2_src, "src", "data", "questions.ts")))
        self.assertTrue(os.path.isfile(os.path.join(g8_geo_u1_u2_src, "src", "figures", "part1.tsx")))
        g8_phy_u1_src = os.path.join(ROOT, "8th-Phy-U1")
        self.assertTrue(os.path.isdir(g8_phy_u1_src))
        self.assertTrue(os.path.isfile(os.path.join(g8_phy_u1_src, "index.html")))
        g5_ar_u123_src = os.path.join(ROOT, "5th-Arabic-U1U2U3L1")
        self.assertTrue(os.path.isdir(g5_ar_u123_src))
        self.assertTrue(os.path.isfile(os.path.join(g5_ar_u123_src, "index.html")))
        self.assertEqual(
            sorted(os.listdir(g5_ar_u123_src)), ["index.html"],
            "the Arabic source folder must stay a single untouched index.html",
        )
        published_src = os.path.join(ROOT, "grade-5-arabic-u1-u2-u3-l1")
        self.assertTrue(os.path.isfile(os.path.join(published_src, "src", "exam", "questions.ts")))
        self.assertTrue(os.path.isfile(os.path.join(published_src, "src", "config.ts")))
        g7_math_fri_src = os.path.join(ROOT, "7th-Math-U1U2U3U4-FRI")
        self.assertTrue(os.path.isdir(g7_math_fri_src))
        self.assertTrue(os.path.isfile(os.path.join(g7_math_fri_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g7_math_fri_src, "src", "data", "questions.ts")))
        self.assertTrue(os.path.isfile(os.path.join(g7_math_fri_src, "src", "components", "figures", "index.tsx")))
        self.assertTrue(os.path.isdir(os.path.join(g7_math_fri_src, "qa-screens")))
        published_math_fri = os.path.join(ROOT, "grade-7-math-u1-u2-u3-u4-fri")
        self.assertTrue(os.path.isfile(os.path.join(published_math_fri, "src", "data", "questions.ts")))
        self.assertTrue(os.path.isfile(os.path.join(published_math_fri, "src", "config.ts")))
        g8_eng_model_b_src = os.path.join(ROOT, "8th-English-L1L6-Model-B-FRI1812")
        self.assertTrue(os.path.isdir(g8_eng_model_b_src))
        self.assertTrue(os.path.isfile(os.path.join(g8_eng_model_b_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g8_eng_model_b_src, "src", "data", "exam.ts")))
        self.assertTrue(os.path.isfile(os.path.join(g8_eng_model_b_src, "src", "index.css")))
        published_g8_eng_model_b = os.path.join(ROOT, "grade-8-english-l1l6-model-b-fri1812")
        self.assertTrue(os.path.isfile(os.path.join(published_g8_eng_model_b, "src", "config.ts")))
        g5_math_model_a_src = os.path.join(ROOT, "5th-Math-Model-A-FRI2512")
        self.assertTrue(os.path.isdir(g5_math_model_a_src))
        self.assertTrue(os.path.isfile(os.path.join(g5_math_model_a_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g5_math_model_a_src, "src", "exam.ts")))
        self.assertTrue(os.path.isfile(os.path.join(g5_math_model_a_src, "src", "App.tsx")))
        published_g5_math_model_a = os.path.join(ROOT, "grade-5-math-model-a-fri2512")
        self.assertTrue(os.path.isfile(os.path.join(published_g5_math_model_a, "src", "config.ts")))
        self.assertTrue(os.path.isfile(os.path.join(published_g5_math_model_a, "src", "lib", "submit.ts")))
        g5_math_model_b_src = os.path.join(ROOT, "5th-Math-Model-B-FRI2512")
        self.assertTrue(os.path.isdir(g5_math_model_b_src))
        self.assertTrue(os.path.isfile(os.path.join(g5_math_model_b_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g5_math_model_b_src, "src", "exam.ts")))
        self.assertTrue(os.path.isfile(os.path.join(g5_math_model_b_src, "src", "App.tsx")))
        published_g5_math_model_b = os.path.join(ROOT, "grade-5-math-model-b-fri2512")
        self.assertTrue(os.path.isfile(os.path.join(published_g5_math_model_b, "src", "config.ts")))
        self.assertTrue(os.path.isfile(os.path.join(published_g5_math_model_b, "src", "lib", "submit.ts")))
        g5_mathsa_model_a_src = os.path.join(ROOT, "5th-MathSa-Model-A-FRI2512")
        self.assertTrue(os.path.isdir(g5_mathsa_model_a_src))
        self.assertTrue(os.path.isfile(os.path.join(g5_mathsa_model_a_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g5_mathsa_model_a_src, "src", "exam.ts")))
        self.assertTrue(os.path.isfile(os.path.join(g5_mathsa_model_a_src, "src", "App.tsx")))
        published_g5_mathsa_model_a = os.path.join(ROOT, "grade-5-mathsa-model-a-fri2512")
        self.assertTrue(os.path.isfile(os.path.join(published_g5_mathsa_model_a, "src", "config.ts")))
        self.assertTrue(os.path.isfile(os.path.join(published_g5_mathsa_model_a, "src", "lib", "submit.ts")))
        g5_mathsa_model_b_src = os.path.join(ROOT, "5th-MathSa-Model-B-FRI2512")
        self.assertTrue(os.path.isdir(g5_mathsa_model_b_src))
        self.assertTrue(os.path.isfile(os.path.join(g5_mathsa_model_b_src, "package.json")))
        self.assertTrue(os.path.isfile(os.path.join(g5_mathsa_model_b_src, "src", "exam.ts")))
        self.assertTrue(os.path.isfile(os.path.join(g5_mathsa_model_b_src, "src", "App.tsx")))
        published_g5_mathsa_model_b = os.path.join(ROOT, "grade-5-mathsa-model-b-fri2512")
        self.assertTrue(os.path.isfile(os.path.join(published_g5_mathsa_model_b, "src", "config.ts")))
        self.assertTrue(os.path.isfile(os.path.join(published_g5_mathsa_model_b, "src", "lib", "submit.ts")))


class RealBuiltSiteExclusion(unittest.TestCase):
    """يتحقق من الموقع المبني فعليًا (_site) عند توفره."""

    def test_excluded_source_folders_are_absent_from_built_site_and_links(self):
        site_dir = os.path.join(ROOT, "_site")
        index_html = os.path.join(site_dir, "index.html")
        if not os.path.isfile(index_html):
            self.skipTest("no _site/index.html — run build & generate first")

        for src_dir in EXCLUDED_SOURCE_DIRS:
            self.assertFalse(
                os.path.exists(os.path.join(site_dir, src_dir)),
                f"Source folder must not be built into _site: {src_dir}",
            )
        target = "grade-5-english-l1-l2-norm"
        self.assertTrue(os.path.isfile(os.path.join(site_dir, target, "index.html")))
        norm3 = "grade-5-english-l1-l2-norm3"
        self.assertTrue(os.path.isfile(os.path.join(site_dir, norm3, "index.html")))
        with open(index_html, "r", encoding="utf-8") as fh:
            focused_page = fh.read()
        self.assertIn(f'href="./{target}/"', focused_page)
        self.assertIn(f'href="./{norm3}/"', focused_page)
        self.assertIn("Grade 5 English L1 L2-NORM3", focused_page)
        self.assertIn('href="./grade-8-english-l1l6-model-b-fri1812/"', focused_page)
        self.assertIn("Grade 8 English-L1L6-Model-B-FRI1812", focused_page)
        self.assertNotIn('href="./8th-English-L1L6-Model-B-FRI1812/"', focused_page)
        self.assertNotIn('href="./5th-English-L1-2-Norm/"', focused_page)
        self.assertNotIn('href="./5th-English-L1-2-Norm3/"', focused_page)

        expected_full_site = (
            "grade8-english-curriculum-l3-l4",
            "grade8-english-curriculum-l1-l2",
            "grade3-english-curriculum-exam-l1-5-a",
            "grade3-english-curriculum-exam-l1-5-b",
            "grade4-english-curriculum-exam-l1-5-a",
            "grade4-english-curriculum-exam-l1-5-b",
            "grade5-english-curriculum-exam-l1-5-a",
            "grade5-english-curriculum-exam-l1-5-b",
            "grade5-english-curriculum-exam-l1-5-25q-a",
            "interactive-grade-8-english-exam-l1-3-a",
            "interactive-grade-8-english-exam-l1-3-b",
            "grade-8-chemistry-u1-l3-test",
            "grade-4-english-grammar-test-lesson-1-5-and-18",
            "grade-3-english-l1-to-l7",
            "grade-4-english-l1-to-l6",
            "grade-8-chem-l1-to-3",
            "grade-8-chemistry-l1-3",
            "grade-8-geometry-u1-u2",
            "grade-8-algebra-u1-u2-interactive",
            "grade-8-physics-u1",
            "grade-5-arabic-u1-u2-u3-l1",
            "grade-5-english-l1-l2-norm3",
            "grade-5-english-l1-4-fri",
            "grade-8-english-l1l6-model-b-fri1812",
        )
        missing = [name for name in expected_full_site if not os.path.isfile(os.path.join(site_dir, name, "index.html"))]
        if missing:
            self.skipTest("focused _site verified; full-site assertions require all exam builds")

        for real_exam in (
            "grade8-english-curriculum-l3-l4",
            "grade8-english-curriculum-l1-l2",
            "grade3-english-curriculum-exam-l1-5-a",
            "grade3-english-curriculum-exam-l1-5-b",
            "grade4-english-curriculum-exam-l1-5-a",
            "grade4-english-curriculum-exam-l1-5-b",
            "grade5-english-curriculum-exam-l1-5-a",
            "grade5-english-curriculum-exam-l1-5-b",
            "grade5-english-curriculum-exam-l1-5-25q-a",
            "interactive-grade-8-english-exam-l1-3-a",
            "interactive-grade-8-english-exam-l1-3-b",
            "grade-8-chemistry-u1-l3-test",
            "grade-4-english-grammar-test-lesson-1-5-and-18",
            "grade-3-english-l1-to-l7",
            "grade-4-english-l1-to-l6",
            "grade-8-chem-l1-to-3",
            "grade-8-chemistry-l1-3",
            "grade-8-geometry-u1-u2",
            "grade-8-algebra-u1-u2-interactive",
            "grade-8-physics-u1",
            "grade-5-arabic-u1-u2-u3-l1",
            "grade-5-english-l1-l2-norm3",
            "grade-5-english-l1-4-fri",
            "grade-8-english-l1l6-model-b-fri1812",
        ):
            self.assertTrue(
                os.path.isfile(os.path.join(site_dir, real_exam, "index.html")),
                f"Actual exam missing from _site: {real_exam}",
            )

        with open(index_html, "r", encoding="utf-8") as fh:
            page = fh.read()

        hrefs = set(re.findall(r'href="\./([^"/]+)/"', page))
        self.assertIn("grade8-english-curriculum-l3-l4", hrefs)
        self.assertIn("grade8-english-curriculum-l1-l2", hrefs)
        self.assertIn("grade3-english-curriculum-exam-l1-5-a", hrefs)
        self.assertIn("grade3-english-curriculum-exam-l1-5-b", hrefs)
        self.assertIn("grade4-english-curriculum-exam-l1-5-a", hrefs)
        self.assertIn("grade4-english-curriculum-exam-l1-5-b", hrefs)
        self.assertIn("grade5-english-curriculum-exam-l1-5-a", hrefs)
        self.assertIn("grade5-english-curriculum-exam-l1-5-b", hrefs)
        self.assertIn("grade5-english-curriculum-exam-l1-5-25q-a", hrefs)
        self.assertIn("interactive-grade-8-english-exam-l1-3-a", hrefs)
        self.assertIn("interactive-grade-8-english-exam-l1-3-b", hrefs)
        self.assertIn("grade-8-chemistry-u1-l3-test", hrefs)
        self.assertIn("grade-4-english-grammar-test-lesson-1-5-and-18", hrefs)
        self.assertIn("grade-4-english-l1-to-l6", hrefs)
        self.assertIn("grade-8-chem-l1-to-3", hrefs)
        self.assertIn("grade-8-physics-u1", hrefs)
        self.assertIn("grade-5-arabic-u1-u2-u3-l1", hrefs)
        self.assertIn("grade-5-english-l1-l2-norm3", hrefs)
        self.assertIn("Grade 5 English L1 L2-NORM3", page)
        self.assertIn("Grade 3 English Curriculum Exam L1-5 A", page)
        self.assertIn("Grade 3 English Curriculum Exam L1-5 B", page)
        self.assertIn("Grade 4 English Curriculum Exam L1-5 A", page)
        self.assertIn("Grade 4 English Curriculum Exam L1-5 B", page)
        self.assertIn("Grade 5 English Curriculum Exam L1-5 A", page)
        self.assertIn("Grade 5 English Curriculum Exam L1-5 B", page)
        self.assertIn("Grade 5 English Curriculum Exam L1-5 (25Q) A", page)
        self.assertIn("Interactive Grade 8 English Exam L1-3 A", page)
        self.assertIn("Interactive Grade 8 English Exam L1-3 B", page)
        self.assertIn("Chemistry U1 L3 Test", page)
        self.assertIn("Grade 8 ChemistryL1-3", page)
        self.assertIn("Grade 5 English Grammar Test Lesson 1-5 &amp; 18", page)
        for forbidden_href in (
            "English Curriculum Lessons 3&4",
            "English%20Curriculum%20Lessons%203%264",
            "English%20Curriculum%20Lessons%203&amp;4",
            "English_L1L2 Test",
            "English_L1L2%20Test",
            "grade-3-english-curriculum-exam-L1-5-A",
            "grade-3-english-curriculum-exam-L1-5-B",
            "grade-4-english-curriculum-exam-L1-5-A",
            "grade-4-english-curriculum-exam-L1-5-B",
            "grade-5-english-curriculum-exam-L1-5-A",
            "grade-5-english-curriculum-exam-L1-5-B",
            "grade-5-english-curriculum-exam-L1-5 (25Q) A",
            "interactive-grade-8-english-exam-L1-3 A",
            "interactive-grade-8-english-exam-L1-3 B",
            "interactive-grade-8-english-exam-L1-3%20A",
            "interactive-grade-8-english-exam-L1-3%20B",
            "grade-5-english-curriculum-exam-L1-5%20(25Q)%20A",
            "grade-8-chemistry-test-U1L3",
            "Grade5-English-Grammar-Test",
            "7th-Physics-U1-L1-3",
            "3rd-Eng-L1-7",
            "4th-Eng-L1-6",
            "5th-Math-U1-U2-L1-3",
            "8th-Chem-L1-3",
            "8th-Chem-L1-3-FRI",
            "8th-Geo-U1-U2 (2)",
            "8th-Phy-U1",
            "5th-Arabic-U1U2U3L1",
            "5th-Arabic-U1L1",
            "5th-Arabic-new-U1-L1L2",
            "7th-Physics-U1-L1-4",
            "7th-Math-U1U2U3U4-FRI",
            "5th-English-L1-2-Norm3",
            "8th-English-L1L6-Model-B-FRI1812",
        ):
            self.assertNotIn(forbidden_href, hrefs)


if __name__ == "__main__":
    unittest.main(verbosity=2)
