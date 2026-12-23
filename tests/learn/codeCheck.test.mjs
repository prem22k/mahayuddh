import test from "node:test";
import assert from "node:assert/strict";
import { boxName, errorLine, newLine, sameOutput, starterCode } from "../../lib/codeCheck.ts";
import { basics } from "../../content/learn/basics/index.ts";

const answers = basics.parts.flatMap((p) => p.lessons).flatMap((l) => l.blocks.filter((b) => b.kind === "try").map((b) => ({ slug: l.slug, ...b })));

test("every coding task can be checked: it says what to print, and each box saves its own program", () => {
  assert.ok(answers.length >= 26);
  for (const a of answers) assert.ok(a.output?.trim(), a.slug);
  assert.equal(new Set(answers.map((a) => `${a.slug}${boxName(a.heading)}`)).size, answers.length, "two boxes in one lesson need different headings");
});

test("starter code is the frame only", () => {
  const code = {
    cpp: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    cout << 1;\n}\n",
    java: "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(1);\n    }\n}\n",
    python: "print(1)\n",
  };
  assert.equal(starterCode(code, "cpp"), "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    \n}\n");
  assert.equal(starterCode(code, "java"), "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n");
  assert.equal(starterCode(code, "python"), "");
});

test("output is compared without trailing spaces and blank lines, and nothing else", () => {
  assert.ok(sameOutput("1 \n2\r\n\n", "1\n2"));
  assert.ok(!sameOutput("1\n\n2", "1\n2"));
  assert.ok(!sameOutput(" 1", "1"));
  assert.ok(!sameOutput("yes", "Yes"));
});

test("the error's line is found in each language", () => {
  assert.equal(errorLine("main.cpp: In function 'int main()':\nmain.cpp:4:23: error: expected ';'"), 4);
  assert.equal(errorLine("Main.java:3: error: incompatible types"), 3);
  assert.equal(errorLine('Exception in thread "main" java.lang.ArithmeticException: / by zero\n\tat Main.main(Main.java:7)'), 7);
  assert.equal(errorLine('  File "main.py", line 9, in <module>\n  File "main.py", line 2, in f\nZeroDivisionError'), 2);
  assert.equal(errorLine("Segmentation fault"), null);
});

test("Enter keeps the indentation and goes in after { and :", () => {
  assert.equal(newLine("int main() {"), "\n    ");
  assert.equal(newLine("a\n    x = 1"), "\n    ");
  assert.equal(newLine("for i in range(3):"), "\n    ");
});
