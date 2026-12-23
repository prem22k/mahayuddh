import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { forLang } from "../../lib/lessonCode.ts";

/** What must hold for any lesson block, in a pattern lesson or a course. codeDir is where its snippets are. */
export function checkBlock(b, codeDir) {
  if (b.kind === "check") assert.ok(b.options[b.answer], b.question);
  if (b.kind === "recipe") {
    assert.ok(b.same.length >= 2 && b.decide.length >= 1 && b.decide.length <= 4, `${b.heading}: 2+ steps, 1 to 4 choices`);
    for (const r of b.rows) assert.equal(r.picks.length, b.decide.length, r.question);
    assert.equal(new Set(b.rows.map((r) => r.question)).size, b.rows.length, `${b.heading}: the same question twice`);
  }
  // A mistyped language tag would print on the page, and an untagged gap would leave a program unexplained.
  const texts = [b.body, b.intro, b.task, b.hint, b.question, b.why, ...(b.items ?? []), ...(b.notes ?? [])].flatMap((t) =>
    typeof t === "string" ? t.split(/\n{2,}/) : t ? [t.text ?? t.meaning] : []
  );
  for (const lang of ["cpp", "java", "python"]) {
    for (const t of texts) assert.doesNotMatch(forLang(t.trim(), lang) ?? "", /\[(c\+\+|cpp|java|python)\b[^\]]*\]/i, t);
    if (b.kind !== "code") continue;
    const notes = b.notes.filter((n) => forLang(n.text, lang) !== null);
    assert.ok(notes.length, `${b.heading}: no notes for ${lang}`);
    // build_totals in a note means nothing to someone whose code says buildTotals.
    const code = readFileSync(`${codeDir}/${b.code}.${{ cpp: "cpp", java: "java", python: "py" }[lang]}`, "utf8");
    const said = [...(b.intro ?? "").split(/\n{2,}/), ...notes.flatMap((n) => [n.part, n.text])].map((t) => forLang(t, lang) ?? "").join(" ");
    for (const name of said.match(/\b[a-z]+(?:_[a-z]+)+\b|\b[a-z]+(?:[A-Z][a-z]+)+\b/g) ?? [])
      assert.ok(code.includes(name), `${b.heading}: ${name} isn't in the ${lang} code`);
  }
  if ("code" in b)
    for (const ext of ["cpp", "java", "py"]) assert.ok(existsSync(`${codeDir}/${b.code}.${ext}`), `${b.code}.${ext}`);
  if (b.kind === "cells") {
    const box = (i) => Number.isInteger(i) && i >= 0 && i < b.cells.length;
    if (b.cellLabels) assert.equal(b.cellLabels.length, b.cells.length, b.caption);
    for (const s of b.steps) {
      assert.ok([...(s.lit ?? []), ...(s.done ?? []), ...Object.values(s.at ?? {})].every(box), s.note);
      assert.equal((s.cells ?? b.cells).length, b.cells.length, s.note);
      assert.equal(s.values.length, b.readouts.length, s.note);
    }
  }
  if (b.kind === "graph") {
    const ids = new Set(b.nodes.map((n) => n.id));
    assert.equal(ids.size, b.nodes.length, `${b.caption}: repeated node id`);
    for (const [i, n] of b.nodes.entries()) {
      assert.ok(n.x >= 6 && n.x <= 94, `${b.caption}: ${n.id} is cut off`);
      for (const m of b.nodes.slice(i + 1)) assert.ok(Math.hypot(n.x - m.x, n.y - m.y) >= 13, `${b.caption}: ${n.id} and ${m.id} overlap`);
    }
    const joins = (es) => es.every(([from, to]) => ids.has(from) && ids.has(to) && from !== to);
    assert.ok(joins(b.edges), b.caption);
    // A line that passes behind a circle looks like it stops there.
    const at = Object.fromEntries(b.nodes.map((n) => [n.id, n]));
    for (const [f, t] of [b.edges, ...b.steps.map((s) => s.links ?? [])].flat())
      for (const c of b.nodes) {
        const [dx, dy] = [at[t].x - at[f].x, at[t].y - at[f].y];
        const k = Math.max(0, Math.min(1, ((c.x - at[f].x) * dx + (c.y - at[f].y) * dy) / (dx * dx + dy * dy)));
        const gap = Math.hypot(c.x - at[f].x - k * dx, c.y - at[f].y - k * dy);
        assert.ok(c.id === f || c.id === t || gap >= 6, `${b.caption}: the line ${f}-${t} runs behind ${c.id}`);
      }
    for (const s of b.steps) {
      assert.ok([...(s.lit ?? []), ...(s.done ?? []), ...Object.keys(s.tags ?? {})].every((x) => ids.has(x)), s.note);
      assert.ok(joins(s.links ?? []), s.note);
      const edges = new Set((s.links ?? b.edges).flatMap(([from, to]) => (b.directed ? [`${from}-${to}`] : [`${from}-${to}`, `${to}-${from}`])));
      for (const p of s.path ?? []) assert.ok(edges.has(p), `${s.note}: no line ${p}`);
      assert.equal(s.values.length, b.readouts.length, s.note);
    }
  }
  if (b.kind === "window") {
    if (b.cellLabels) assert.equal(b.cellLabels.length, b.cells.length);
    for (const s of b.steps) assert.ok(s.from >= 0 && s.from <= s.to && s.to < b.cells.length, s.note);
    if (b.valueLabel.startsWith("Total")) {
      let best = -Infinity;
      for (const s of b.steps) {
        const total = b.cells.slice(s.from, s.to + 1).reduce((sum, c) => sum + Number(c), 0);
        best = Math.max(best, total);
        assert.deepEqual([s.value, s.best], [String(total), String(best)], s.note);
      }
    }
  }
}
