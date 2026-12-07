import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const temp = path.join(root, ".tmp-test");
const outfile = path.join(temp, "submit.test.mjs");

await mkdir(temp, { recursive: true });
try {
  const sourceCheck = spawnSync(process.execPath, [path.join(root, "scripts", "compare-source.mjs")], {
    cwd: root,
    stdio: "inherit",
  });
  if (sourceCheck.error) throw sourceCheck.error;
  if (sourceCheck.status !== 0) throw new Error("Source comparison failed");
  await build({
    entryPoints: [path.join(root, "tests", "submit.test.ts")],
    bundle: true,
    platform: "node",
    target: "node22",
    format: "esm",
    outfile,
    alias: { "@": path.join(root, "src") },
    logLevel: "warning",
  });
  const result = spawnSync(process.execPath, [outfile], { cwd: root, stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  await rm(temp, { recursive: true, force: true });
}
