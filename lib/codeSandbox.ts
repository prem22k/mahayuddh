import { Sandbox } from "@vercel/sandbox";
import { MAX_OUTPUT_CHARS, type CodeRun } from "@/lib/codeCheck";

// An Ubuntu image with g++ and a JDK. scripts/build-code-sandbox.mjs makes a
// new one and prints its id. It only works in the region it was made in.
const SNAPSHOT = "snap_deb883dc288e05ce078204674308";
const REGION = "hnd1";

const COMPILE_FAILED = 90;
// What `timeout` reports when it ends a program; GNU and Ubuntu's own version differ.
const KILLED = [124, 137];

// The program arrives as $1, so nothing in it is read as shell. It runs as
// "nobody" under a root shell, so it can't stop its own timer or write past the
// output limit, and any copies it made of itself end with it. Output is cut
// while it is printed: an endless print loop would fill the disk.
const run = (file: string, compile: string, start: string) => `
mkdir -p /tmp/w && cd /tmp/w && printf %s "$1" > ${file}
${compile} 2> err < /dev/null || { head -c 4000 err >&2; exit ${COMPILE_FAILED}; }
ulimit -f 20000 -u 256
{
  timeout -s KILL 5 setpriv --reuid=65534 --regid=65534 --clear-groups --no-new-privs ${start} 2> err < /dev/null
  code=$?
  for i in 1 2 3 4 5; do pkill -KILL -u 65534 || break; done
  exit $code
} 2> /dev/null | head -c ${MAX_OUTPUT_CHARS}
code=\${PIPESTATUS[0]}
head -c 4000 err >&2
exit $code`;

const SCRIPT = {
  cpp: run("main.cpp", "timeout 15 g++ -std=c++17 -o a main.cpp", "./a"),
  java: run("Main.java", "timeout 15 javac -J-XX:TieredStopAtLevel=1 -d . Main.java", "java -XX:TieredStopAtLevel=1 -cp . Main"),
};

/** Runs one program in its own machine, which has no internet, none of our keys, and is thrown away after. */
export async function runInSandbox(lang: keyof typeof SCRIPT, code: string): Promise<{ run: CodeRun; stop: () => Promise<unknown> }> {
  const sandbox = await Sandbox.create({
    source: { type: "snapshot", snapshotId: SNAPSHOT },
    region: REGION,
    resources: { vcpus: 1 },
    timeout: 40_000,
    persistent: false,
    networkPolicy: "deny-all",
  });
  const stop = () => sandbox.stop();
  try {
    const done = await sandbox.runCommand({ cmd: "bash", args: ["-c", SCRIPT[lang], "run", code], sudo: true, timeoutMs: 25_000 });
    const [out, err] = await Promise.all([done.stdout(), done.stderr()]);
    const cut = out.length >= MAX_OUTPUT_CHARS;
    const status = done.exitCode === 0 ? "ok" : done.exitCode === COMPILE_FAILED ? "compile" : KILLED.includes(done.exitCode) || cut ? "slow" : "crash";
    return { run: { status, out, err }, stop };
  } catch (e) {
    await stop().catch(() => {});
    throw e;
  }
}
