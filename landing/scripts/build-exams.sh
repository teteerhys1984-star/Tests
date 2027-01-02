#!/usr/bin/env bash
# محاكاة خطوة «بناء الاختبارات» من .github/workflows/deploy.yml
# Simulation of the exam build step of the deploy workflow.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf _site
mkdir -p _site
found=0
for dir in */; do
  name="${dir%/}"
  case "$name" in
    .*|.github|landing|_site) continue ;;
    "8th-Math-5-Models-2-Semster-1"|"7th-Math-6-Models-Semster-1"|"7th-Math-6-Models-2-Semster-1"|"7th-Math-6-Models-3-Semester-1"|"7th-Math-6-Models-4-Semester-1"|"5th-Math-6-Models-1-Semester-1"|"5th-Math-6-Models-2-Semester-1"|"5th-Math-6-Models-3-Semester-1"|"7thF-Math-Model-B-Semester"|"8th-Math-Pre-EXAM-Model-A"|"8th-Math-Pre-EXAM-Model-B"|"8th-Math-Pre-EXAM-Model-C")
      echo "Skipping source folder (not a standalone exam): $name"
      continue
      ;;
    "grade-5-math-test-U1-U2L1&2"|"grade-8-geometry-test-Unit 1"|"English Curriculum Lessons 3&4"|"English_L1L2 Test"|"grade-3-english-curriculum-exam-L1-5-A"|"grade-3-english-curriculum-exam-L1-5-B"|"grade-4-english-curriculum-exam-L1-5-A"|"grade-4-english-curriculum-exam-L1-5-B"|"grade-5-english-curriculum-exam-L1-5-A"|"grade-5-english-curriculum-exam-L1-5-B"|"grade-5-english-curriculum-exam-L1-5 (25Q) A"|"interactive-grade-8-english-exam-L1-3 A"|"interactive-grade-8-english-exam-L1-3 B"|"grade-8-science-test-model-A"|"grade-5-math-test-Unit1 21-11"|"grade-5-math-test-Unit1 21-11 Model B"|"english-foundation-test-22-11-26MI"|"English--foundation-test-22-11-26M"|"interactive-physics-Test-L1&2-model-B-24-11-26"|"grade-7-physics-test-Model-A-24-11-26"|"physics-7th-l1&l2-problems"|"grade-5-english-L1-test"|"English-Grammar-Test-L1t5a18"|"grade-8-chemistry-test-U1L3"|"Grade5-English-Grammar-Test"|"7th-Physics-U1-L1-3"|"8th-Alg-U1-U2"|"8th-Algebra-U1-U2-U3"|"8th-Algebra-U1U2-Norm"|"8th-Algebra-Unit2-Review"|"8th-Geo-U1-U2"|"8th-Geo-U1-U2 (2)"|"8th-Eng-L1-2-3-4"|"5th-Eng-L1-2"|"3rd-Eng-L1-7"|"3rd-English-L1-7-FRI"|"5th-Math-U1-U2-L1-3"|"4th-Eng-L1-6"|"8th-Chem-L1-3"|"8th-Phy-U1"|"8th-Phy-U1&U2L1-FRI"|"5th-Arabic-U1L1"|"5th-Arabic-U1U2U3L1"|"7th-Math-U1-U2-U3"|"5th-English-Curriculum-L1-4"|"5th-English-Grammar-1-7-16-17-18"|"5th-english-curriculum-foundation"|"8th-English-Curr&Gram"|"5th-English-L1-new"|"5th-English-L1-2-Norm"|"5th-Arabic-new-U1-L1L2"|"8th-Chemistry-L1-3"|"8th-Chem-L1-3-FRI"|"7th-Physics-U1-L1-4"|"7th-Math-U1U2U3U4-FRI"|"5th-Math-U1U2-FRI"|"5th-Math-U1U2-Model-A-FRI1812"|"5th-Arabic-U1L1-3-FRI"|"5th-Arabic-U1L1L3-FRI2"|"5th-English-L1-2-Norm2"|"5th-English-L1-2-Norm3"|"7th-Chemistry-L1-FRI"|"4th-English-L1-7-FRI"|"5th-English-1-4-FRI"|"8th-English-L1-4-FRI"|"8th-Algebra-U1U2U3L1-FRI1812"|"8th-Physics-U1U2L1-Model-A-FRI1812"|"8th-Physics-U1U2L1-Model-B-FRI1812"|"8th-Chemistry-L1-3-Model-A-FRI1812"|"8th-Chemistry-L1-3-Model-B-FRI1812"|"8th-Geometry-U1-U2-FRI1812"|"7th-Physics-U1L1-4-Model-A-FRI1812"|"7th-Chemistry-L1-Model-A-FRI1812"|"7th-Chemistry-L1-Model-B-FRI1812"|"7th-Physics-U1L1-4-Model-B-FRI1812"|"7th-Math-U1-5-Model-A-FRI1812"|"7th-Math-U1-5-Model-B-FRI1812"|"5th-English-L1L6-Model-A-FRI1812"|"5th-Arabic-reading-comprehension-All-Model-A-FRI1812"|"5th-Arabic-reading-comprehension-All-Model-B-FRI1812"|"5th-Arabic-grammar-All-Model-A-FRI1812"|"5th-Arabic-grammar-All-Model-B-FRI1812"|"5th-Arabic-spelling-All-Model-A-FRI1812"|"8th-English-L1L6-Model-A-FRI1812"|"8th-English-L1L6-Model-B-FRI1812"|"4th-English-L1L7&Grammar-Model-A-FRI1812"|"4th-English-L1L7&Grammar-Model-B-FRI1812"|"3th-English-L1L9&Grammar-Model-A-FRI1812"|"3th-English-L1L9&Grammar-Model-B-FRI1812"|"5th-English-L1L6-Model-B-FRI1812"|"8th-Math-Mix-Model-A-FRI2512"|"8th-Math-Mixkh-Model-A-FRI2512"|"8th-Math-Mixkh-Model-B-FRI2512"|"8th-Math-Mix-Model-B-FRI2512"|"7th-Math-Model-A-FRI2512"|"7th-Math-Model-B-FRI2512"|"5th-Math-Model-A-FRI2512"|"5th-Math-Model-B-FRI2512"|"5th-MathSa-Model-A-FRI2512"|"5th-MathSa-Model-B-FRI2512"|"8th-Physics-Model-A-FRI2512"|"8th-Physics-Model-B-FRI2512"|"8th-Chemistry-Model-A-FRI2512"|"8th-Chemistry-Model-B-FRI2512"|"7th-Chemistry-Model-A-FRI2512"|"7th-Physics-Model-A-FRI-2512"|"7thF-Math-Model-C-Theo-PE-REVIEW"|"3rd-English"|"4th-English")
      echo "Skipping source folder (not a standalone exam): $name"
      continue
      ;;
  esac
  if [ ! -f "$name/package.json" ]; then
    continue
  fi
  echo "::group::Build exam: $name"
  (cd "$name" && npm ci && npm run build)
  if [ ! -f "$name/dist/index.html" ]; then
    echo "::error::$name/dist/index.html was not produced by npm run build"
    exit 1
  fi
  mkdir -p "_site/$name"
  cp "$name/dist/index.html" "_site/$name/index.html"
  echo "::endgroup::"
  found=1
done
if [ "$found" -eq 0 ]; then
  echo "::warning::No exam projects found."
fi
echo "BUILD_STEP_OK exam folders: $(ls _site | wc -l)"
