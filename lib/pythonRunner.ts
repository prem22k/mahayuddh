import type { CodeRun } from "@/lib/codeCheck";

const SECONDS = 5;
let worker: Worker | null = null;
let ready: Promise<void> | null = null;

function stop() {
  worker?.terminate();
  worker = ready = null;
}

/** Starts Python (about 5 MB, once), so the first run doesn't wait for all of it. */
export function loadPython(): Promise<void> {
  return (ready ??= new Promise<void>((resolve, reject) => {
    const fail = () => {
      stop();
      reject(new Error("Python didn't load. Check your connection and try again."));
    };
    worker = new Worker("/code/python-worker.mjs", { type: "module" });
    worker.onerror = fail;
    worker.onmessage = ({ data }) => (data.ready ? resolve() : fail());
  }));
}

let last: Promise<unknown> = Promise.resolve();

/** Runs a program, after any that is still going. */
export function runPython(code: string): Promise<CodeRun> {
  const mine = last.then(() => runNow(code));
  last = mine.catch(() => {});
  return mine;
}

/** Runs one program and stops it after five seconds. */
async function runNow(code: string): Promise<CodeRun> {
  await loadPython();
  const w = worker!;
  return new Promise((resolve) => {
    const finish = (run: CodeRun & { dead?: boolean }) => {
      clearTimeout(timer);
      if (run.status === "slow" || run.dead) stop();
      resolve(run);
    };
    const timer = setTimeout(() => finish({ status: "slow", out: "", err: "" }), SECONDS * 1000);
    w.onerror = () => {
      stop();
      finish({ status: "crash", out: "", err: "Python stopped working. Press Check to start it again." });
    };
    w.onmessage = ({ data }) => finish(data);
    w.postMessage(code);
  });
}
