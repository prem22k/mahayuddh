// Runs a learner's Python in the browser, away from the page, so an endless
// loop can be stopped by ending this worker (lib/pythonRunner.ts does that).
import { loadPyodide } from "/pyodide/pyodide.mjs";

const LIMIT = 10_000;
// No browser features for the program (jsglobals): it has no use for them.
const ready = loadPyodide({ indexURL: "/pyodide/", jsglobals: {} });
ready.then(
  () => postMessage({ ready: true }),
  () => postMessage({ failed: true })
);

onmessage = async ({ data }) => {
  const py = await ready;
  let out = "";
  const decoder = new TextDecoder();
  const write = (bytes) => {
    out += decoder.decode(bytes, { stream: true });
    // Printing without end: answer now, the page then ends this worker.
    if (out.length >= LIMIT) postMessage({ status: "slow", out: out.slice(0, LIMIT), err: "" });
    return bytes.length;
  };
  py.setStdout({ write });
  py.setStdin({ stdin: () => null });
  const globals = py.toPy({ __name__: "__main__" });
  // A last line printed without a line break is still waiting inside Python.
  const flush = () => py.runPython("import sys; sys.stdout.flush()");
  try {
    py.runPython(data, { globals, filename: "main.py" });
    flush();
    postMessage({ status: "ok", out, err: "" });
  } catch (e) {
    if (e?.pyodide_fatal_error) return postMessage({ status: "crash", out, err: "Python ran out of room and stopped.", dead: true });
    flush();
    // Leave out the frames of the runner itself.
    const text = String(e?.message ?? e);
    const mine = text.indexOf('  File "main.py"');
    const err = (mine < 0 ? text : text.slice(mine)).trim();
    postMessage({ status: /^(SyntaxError|IndentationError|TabError)/m.test(err) ? "compile" : "crash", out, err });
  }
  globals.destroy();
};
