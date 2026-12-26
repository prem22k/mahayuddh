import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { COMPANIES } from "../../content/companies/index.ts";
import { ROADMAP } from "../../content/primers/roadmap.ts";
import { topicById } from "../../lib/questions.ts";

const titles = JSON.parse(readFileSync(new URL("../../content/practice/titles.json", import.meta.url), "utf8"));
const onPath = new Set();
for (const p of ROADMAP) {
  const { primer } = await import(`../../content/primers/${p.slug}/primer.ts`);
  for (const q of primer.ladder) onPath.add(q.slug);
}
const RANK = { Easy: 0, Medium: 1, Hard: 2 };
const facts = (c) => [c.time, ...c.rounds, c.coding, ...c.goodToKnow].filter(Boolean);

test("eleven companies, each at its own address", () => {
  assert.equal(COMPANIES.length, 11);
  assert.equal(new Set(COMPANIES.map((c) => c.slug)).size, 11);
});

test("every fact has a source, and every source is dated https", () => {
  for (const c of COMPANIES) {
    const all = Object.values(c.sources);
    // Infosys's site refuses automated readers, and its page says so.
    assert.ok(all.some((s) => s.kind === "official") || /refused our reader/.test(c.unknown), c.slug);
    for (const s of all) {
      assert.equal(new URL(s.url).protocol, "https:", s.url);
      assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/, s.url);
    }
    for (const f of facts(c)) {
      assert.ok(f.source.length, c.slug);
      for (const id of f.source) assert.ok(c.sources[id], `${c.slug}: ${id}`);
    }
  }
});

test("practice sets come from our pattern paths, easiest first", () => {
  for (const c of COMPANIES) {
    assert.ok(c.set.length >= 12 && c.set.length <= 20, c.slug);
    assert.equal(new Set(c.set).size, c.set.length, c.slug);
    for (const slug of c.set) assert.ok(onPath.has(slug) && titles[slug], `${c.slug}: ${slug}`);
    const ranks = c.set.map((s) => RANK[titles[s][2]]);
    assert.deepEqual(ranks, [...ranks].sort(), c.slug);
    for (const p of c.practise) assert.ok(topicById.has(p.topic), `${c.slug}: ${p.topic}`);
  }
});

test("every company has its logo, and no logo file can run anything", () => {
  const dir = new URL("../../components/companies/logos/", import.meta.url);
  const files = readdirSync(dir);
  assert.deepEqual(files.map((f) => f.split(".")[0]).sort(), COMPANIES.map((c) => c.slug).sort());
  for (const f of files.filter((f) => f.endsWith(".svg"))) {
    const svg = readFileSync(new URL(f, dir), "utf8");
    assert.doesNotMatch(svg, /<script|<image|foreignObject|javascript:|\son\w+=|href="http/i, f);
    assert.match(svg, /<svg[^>]* width="\d+" height="\d+"/, f);
  }
});

test("nothing claims to know the questions", () => {
  assert.doesNotMatch(JSON.stringify(COMPANIES), /asked (by|in)\b/i);
});
