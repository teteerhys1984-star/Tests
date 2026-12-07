import assert from "node:assert/strict";
import { build } from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const sourceEntry = path.join(root, "..", "8th-Alg-U1-U2", "src", "data", "questions.ts");
const targetEntry = path.join(root, "src", "data", "questions.ts");

async function loadQuestions(entry) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    target: "node22",
  });
  const source = result.outputFiles[0]?.text;
  assert.ok(source, `Could not compile ${entry}`);
  const module = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
  return module.QUESTIONS;
}

function compare(source, target, pathName = "", differences = []) {
  if (typeof source !== typeof target || source === null || target === null || Array.isArray(source) !== Array.isArray(target)) {
    if (JSON.stringify(source) !== JSON.stringify(target)) differences.push(pathName);
    return differences;
  }
  if (Array.isArray(source)) {
    if (source.length !== target.length) differences.push(`${pathName}.length`);
    for (let index = 0; index < Math.min(source.length, target.length); index++) {
      compare(source[index], target[index], `${pathName}[${index}]`, differences);
    }
    return differences;
  }
  if (typeof source === "object") {
    const keys = new Set([...Object.keys(source), ...Object.keys(target)]);
    for (const key of keys) {
      compare(source[key], target[key], pathName ? `${pathName}.${key}` : key, differences);
    }
    return differences;
  }
  if (source !== target) differences.push(pathName);
  return differences;
}

const source = await loadQuestions(sourceEntry);
const target = await loadQuestions(targetEntry);
const expectedConfirmedCorrections = [
  "[1].branches[0].steps[0]", // explain a decimal shift without equating unequal values
  "[1].branches[1].steps[0]", // same correction for a decimal smaller than one
  "[1].branches[1].rationale", // define the exponent by decimal-shift count
  "[1].branches[2].steps[0]", // avoid a false equality while moving the decimal
  "[4].branches[0].rationale", // correct the sign/distribution description
  "[4].branches[1].steps[2]", // replace the incorrect term for middle terms
  "[4].branches[1].rationale", // clarify cancellation of opposite middle terms
  "[7].branches[2].rationale", // clarify the exponent rule and sign for powers of ten
  "[9].branches[0].steps[0]", // explain the decimal shift without an equality claim
].sort();

assert.equal(source.length, 10, "Source question count changed");
assert.equal(target.length, source.length, "A question was removed or added");
assert.equal(source.reduce((sum, question) => sum + question.branches.length, 0), 30);
assert.deepEqual(compare(source, target).sort(), expectedConfirmedCorrections);
for (let qi = 0; qi < source.length; qi++) {
  assert.equal(target[qi].id, source[qi].id);
  assert.deepEqual(target[qi].branches.map((branch) => branch.key), source[qi].branches.map((branch) => branch.key));
  for (let bi = 0; bi < source[qi].branches.length; bi++) {
    assert.deepEqual(target[qi].branches[bi].choices, source[qi].branches[bi].choices, `Options changed at Q${qi + 1}${source[qi].branches[bi].key}`);
    assert.equal(target[qi].branches[bi].answer, source[qi].branches[bi].answer, `Answer key changed at Q${qi + 1}${source[qi].branches[bi].key}`);
  }
}

console.log(`PASS: source has ${source.length} questions / 30 parts; only ${expectedConfirmedCorrections.length} documented factual/wording corrections differ.`);
