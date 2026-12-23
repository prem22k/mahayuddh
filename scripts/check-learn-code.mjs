#!/usr/bin/env node
/**
 * Run every program in content/learn and compare what it prints with what the
 * lesson says it prints. All three languages must agree.
 *
 *   node --no-warnings --experimental-strip-types scripts/check-learn-code.mjs [lesson-slug...]
 *
 * Java runs in one eclipse-temurin container, or on a local JDK when there is one.
 */
import { execFile, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { TRACKS } from "../content/learn/index.ts";
import { SAMPLES } from "../content/learn/languages.ts";

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const only = process.argv.slice(2);
const tmp = mkdtempSync(path.join(tmpdir(), "learn-"));
const localJava = spawnSync("java", ["-version"], { stdio: "ignore" }).status === 0;

const samples = SAMPLES.map((s) => ({ lesson: "start", name: s.code, base: path.join(ROOT, "content/learn/basics/code", s.code), output: s.output }));
const programs = [...(only.length && !only.includes("start") ? [] : samples), ...TRACKS.flatMap((t) =>
  t.parts.flatMap((p) => p.lessons).flatMap((l) =>
    only.length && !only.includes(l.slug)
      ? []
      : l.blocks.filter((b) => "code" in b).map((b) => ({ lesson: l.slug, name: b.code, base: path.join(ROOT, "content/learn", t.slug, "code", b.code), output: b.output }))
  )
)];

const tidy = (s) => s.replace(/[ \t]+$/gm, "").trimEnd();
const attempt = (p) => p.then((r) => tidy(r.stdout), (e) => `ERROR ${`${e.stderr || e.message}`.trim().split("\n").slice(0, 6).join("\n")}`);

async function cpp(p, i) {
  const bin = path.join(tmp, `cpp${i}`);
  return attempt(run("c++", ["-std=c++17", "-Wall", "-Werror", "-o", bin, `${p.base}.cpp`]).then(() => run(bin)));
}

async function java(all) {
  const mark = "=====program ";
  all.forEach((p, i) => {
    mkdirSync(path.join(tmp, `j${i}`));
    copyFileSync(`${p.base}.java`, path.join(tmp, `j${i}`, "Main.java"));
  });
  const script = `for i in $(seq 0 ${all.length - 1}); do echo "${mark}$i"; java -ea j$i/Main.java 2>&1 || echo "ERROR exit"; done`;
  const { stdout } = localJava
    ? await run("sh", ["-c", script], { cwd: tmp })
    : await run("docker", ["run", "--rm", "-v", `${tmp}:/w`, "-w", "/w", "eclipse-temurin:21-jdk", "sh", "-c", script]);
  return stdout.split(mark).slice(1).map((s) => tidy(s.slice(s.indexOf("\n") + 1)));
}

const [py, cc, jv] = await Promise.all([
  Promise.all(programs.map((p) => attempt(run("python3", ["-I", `${p.base}.py`])))),
  (async () => {
    const out = [];
    for (let i = 0; i < programs.length; i += 4) out.push(...(await Promise.all(programs.slice(i, i + 4).map((p, k) => cpp(p, i + k)))));
    return out;
  })(),
  java(programs).catch((e) => programs.map(() => `ERROR ${e.message.slice(0, 200)}`)),
]);
rmSync(tmp, { recursive: true, force: true });

let failed = 0;
programs.forEach((p, i) => {
  const want = p.output === undefined ? py[i] : tidy(p.output);
  for (const [lang, got] of [["python", py[i]], ["cpp", cc[i]], ["java", jv[i]]]) {
    if (got === want && !got.startsWith("ERROR")) continue;
    failed++;
    console.log(`FAIL ${p.lesson}/${p.name} ${lang}\n  lesson says: ${JSON.stringify(want)}\n  it printed:  ${JSON.stringify(got)}`);
  }
});
console.log(`${programs.length} programs in 3 languages, ${failed} failed`);
process.exit(failed ? 1 : 0);
