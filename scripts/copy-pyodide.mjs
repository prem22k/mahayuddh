// Python for the lesson code box (public/code/python-worker.mjs) is served from
// our own site, because the content policy blocks other hosts. Copied before
// each build instead of keeping 13 MB in git.
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const to = path.join(root, "public/pyodide");
mkdirSync(to, { recursive: true });
for (const f of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  copyFileSync(path.join(root, "node_modules/pyodide", f), path.join(to, f));
}
