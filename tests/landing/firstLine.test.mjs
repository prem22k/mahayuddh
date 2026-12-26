/**
 * The one-line program on the landing page: what it prints, and what it says
 * when it's broken. Run: npm run test:landing
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { FIRST_LANGS, firstProgram, readProgram } from "../../lib/firstLine.ts";

const prints = (code, lang) => {
  const r = readProgram(code, lang);
  assert.ok("prints" in r, `${lang}: ${code} said: ${r.mistake}`);
  return r.prints;
};
const mistake = (code, lang) => {
  const r = readProgram(code, lang);
  assert.ok("mistake" in r, `${lang}: ${code} printed ${JSON.stringify(r.prints)}`);
  return r.mistake;
};

it("runs the program that is already there, whatever the name", () => {
  for (const lang of FIRST_LANGS) {
    for (const name of ["Ravi", "O'Neil", 'A "B"', "back\\slash", "రవి", "you"]) {
      assert.equal(prints(firstProgram(lang, name), lang), `Hello, I am ${name.replace(/["\\]/g, "")}\n`);
    }
  }
});

it("prints what the real languages print", () => {
  assert.equal(prints(`print('Hi')`, "python"), "Hi\n");
  assert.equal(prints(`print()`, "python"), "\n");
  assert.equal(prints(`print("a\\nb")\n# a note\n\nprint("c");`, "python"), "a\nb\nc\n");
  assert.equal(prints(`cout << "a";\ncout << "b" << endl;`, "cpp"), "ab\n");
  assert.equal(prints(`std::cout << "a" << " b" << std::endl; `, "cpp"), "a b\n");
  assert.equal(prints(`  System.out.println ( "it's" ) ;`, "java"), "it's\n");
});

it("takes the curly quotes a phone types", () => {
  assert.equal(prints("print(\u201cHi\u201d)", "python"), "Hi\n");
});

it("names the mistake, and the line it is on", () => {
  assert.match(mistake(`print("Hi)`, "python"), /quote at the end/);
  assert.match(mistake(`print(Hi)`, "python"), /quote in front/);
  assert.match(mistake(`print("Hi"`, "python"), /bracket you opened/);
  assert.match(mistake(`print(`, "python"), /bracket you opened/);
  assert.match(mistake(`print "Hi"`, "python"), /opening bracket/);
  assert.match(mistake(`Print("Hi")`, "python"), /`Print` and `print` are different/);
  assert.match(mistake(`prit("Hi")`, "python"), /doesn't know the word `prit`/);
  assert.match(mistake(` print("Hi")`, "python"), /spaces in front/);
  assert.match(mistake(`"Hi"`, "python"), /only text/);
  assert.match(mistake(`cout "Hi";`, "cpp"), /goes `<<`/);
  assert.match(mistake(`cout << "Hi"`, "cpp"), /C\+\+ this line ends with `;`/);
  assert.match(mistake(`cout << 'Hi';`, "cpp"), /double quotes/);
  assert.match(mistake(`System.out.println("Hi")`, "java"), /Java this line ends with `;`/);
  assert.match(mistake(`system.out.println("Hi");`, "java"), /different words/);
  assert.equal(readProgram(`print("a")\nprint("b)`, "python").line, 2);
});

it("says so when a program is too big for it", () => {
  for (const code of [`print(2 + 3)`, `print("a" + "b")`, `print("a", "b")`, `print("a") if 1 else 2`, `= 3`, `print("\\x41")`]) {
    assert.match(mistake(code, "python"), /only knows how to print/);
  }
});
