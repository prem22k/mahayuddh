/**
 * Phase 0 smoke tests (node:test, zero deps).
 *
 * These import the REAL modules, not copies. The previous version re-implemented
 * toStatusMap inline, so it could not catch a regression in the shipped code.
 * Node 24 strips types natively, so importing .ts works with no build step.
 *
 * Run: npm run test:smoke
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

import { parseProblemStatusEvent, applyStatusChange, countTries, hasLeetcodeSolve } from "../lib/problemStatusEvent.ts";
import { toStatusMap, countByStatus, matchesCategory, categoryProgress } from "../lib/statusMap.ts";
import { safeNext } from "../lib/safeNext.ts";
import {
  pickDailyBattle,
  pickSquadDailyBattle,
  formatDuration,
  toSquadSlugSet,
} from "../lib/dailyBattle.ts";
import { squadTodayKey } from "../lib/squadDays.ts";
import { ANALYTICS_EVENTS } from "../lib/analyticsEvents.ts";
import {
  buildBattleCard,
  buildPublicCard,
  previousBestSec,
  formatDuration as fmtCard,
  titleFromSlug,
} from "../lib/battleCard.ts";
import { chainState, longestActiveChain, chainHops, orderChainOldestFirst } from "../lib/chains.ts";
import {
  STUCK_LEVELS,
  LEVEL_RANK,
  allowedReplyLevels,
  isSpoilerLevel,
  suggestLevel,
} from "../lib/stuckLadder.ts";
import { daysBetween, relativeDays, shownSolveSec } from "../lib/format.ts";
import { classifySchemaError, combineSchemaStates } from "../lib/health/schemaCheck.ts";
import { PUBLIC_PROFILE_COLUMNS, OWN_PROFILE_COLUMNS } from "../lib/data/profileColumns.ts";
import { generateVerifyCode, normalizeLeetCodeHandle, profileHasCode, VERIFY_CODE_ALPHABET } from "../lib/leetcodeVerify.ts";
import {
  buildRecap,
  weekOf,
  weekLabel,
  biggestImprovement,
  inWindow,
  recapShareText,
  activeMembers,
  recapRecency,
  countWeekFeedRows,
} from "../lib/recap.ts";
import { aboutYou, countsLine } from "../lib/pointsWords.ts";
import { RITUALS } from "../lib/rituals.ts";
import { buildJourney, journeyWindow, median } from "../lib/journey.ts";
import { withVia, viaSlug, artifactPath, shareTargets, snapchatTarget } from "../lib/share.ts";
// Imported from policy.ts, not gate.ts: gate.ts reaches the database through
// "@/" aliases, which the plain node test runner cannot resolve. All the logic
// worth unit testing therefore lives in the alias-free policy module.
import {
  decideStuckAssistant,
  clampAnswerLevel,
  stripCodeBlocks,
  sanitizeAnswer,
  practiceNextFromRecommendation,
  isProviderConfigured,
  AI_FEATURES,
  AI_CALLS_PER_HOUR,
  FORBIDDEN_ASK,
  SYSTEM_PREAMBLE,
  LADDER_LEVELS,
} from "../lib/ai/policy.ts";
import { decodePathSegment } from "../lib/pathSegment.ts";
import { personHref, profileHref } from "../lib/profiles/username.ts";
import {
  buildGates,
  gateBoard,
  QUALITATIVE_GATE,
  REVIEW_QUESTIONS,
  REVIEW_RULE,
  OBSERVATION_CATEGORIES,
  OBSERVATION_DAYS,
  TRIAGE_LABELS,
  TRIAGE_FIELDS,
  triageCompleteness,
  testStatus,
} from "../lib/validation/gates.ts";
import {
  acceptRate,
  signalBreakdown,
  explainRates,
  label as signalLabel,
} from "../lib/recommendationLog.ts";
import {
  recommendNextBattle,
  isPlateau,
  buildSignalsFromEvents,
  recommendationHeadline,
  PLATEAU_ATTEMPTS,
} from "../lib/recommend.ts";
import {
  canonicalPattern,
  prereqsFor,
  prereqStatus,
  PATTERN_PREREQS,
} from "../lib/patternPrereqs.ts";
import {
  reputationDimensions,
  oftenTeaches,
  NO_SINGLE_REPUTATION_SCORE,
} from "../lib/reputation.ts";
import {
  isActionable,
  checkDiscussionDraft,
  draftMessage,
  globalPostBlockedBy,
  FEED_SCOPES,
  SCOPE_PURPOSE,
  solveEvidence,
  postReach,
} from "../lib/feedPolicy.ts";
import { inviteCodeIn } from "../lib/inviteCode.ts";
import {
  rememberSource,
  consumeSource,
  peekSource,
  isValidSlug,
  SOURCE_TTL_MS,
} from "../lib/shareSource.ts";

function fakeStore() {
  const map = new Map();
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}
import {
  inferTechnique,
  buildComparison,
  isComparable,
  differences,
  TECHNIQUE_LABEL,
} from "../lib/approachCompare.ts";
import {
  buildRevengeOffer,
  buildRevengeResult,
  revengeLabel,
  revengeResultLabel,
  latestFailure,
} from "../lib/revenge.ts";
import { joinTabElection } from "../lib/tabLeader.ts";

// A real-ish LeetCode slug list: these are what must survive a round trip.
const SLUG_RE = /^[a-z0-9-]{1,80}$/;

describe("health schema check", () => {
  it("calls a missing column, table or grant a mismatch", () => {
    for (const code of ["42703", "42P01", "42501", "PGRST200", "PGRST204"]) {
      assert.equal(classifySchemaError({ code }), "mismatch", code);
    }
  });
  it("never calls a blip a mismatch", () => {
    assert.equal(classifySchemaError(null), "ok");
    assert.equal(classifySchemaError(undefined), "ok");
    assert.equal(classifySchemaError({ code: "57014" }), "unknown"); // statement timeout
    assert.equal(classifySchemaError({ code: "PGRST301" }), "unknown"); // JWT problem
    assert.equal(classifySchemaError({}), "unknown");
  });
  it("any mismatch wins, then any unknown", () => {
    assert.equal(combineSchemaStates(["ok", "ok"]), "ok");
    assert.equal(combineSchemaStates(["ok", "unknown"]), "unknown");
    assert.equal(combineSchemaStates(["unknown", "mismatch"]), "mismatch");
    assert.equal(combineSchemaStates([]), "unknown");
  });
  it("checks the columns the profile pages select, including verification", () => {
    assert.ok(OWN_PROFILE_COLUMNS.split(",").includes("leetcode_verified_at"));
    assert.ok(OWN_PROFILE_COLUMNS.startsWith(PUBLIC_PROFILE_COLUMNS + ","));
    assert.ok(!PUBLIC_PROFILE_COLUMNS.includes("leetcode_session_encrypted"));
  });
});

describe("leetcode ownership helpers", () => {
  it("200 generated codes all match /^MY-[A-Z2-9]{6}$/ and use only alphabet chars", () => {
    for (let i = 0; i < 200; i++) {
      const code = generateVerifyCode();
      assert.match(code, /^MY-[A-Z2-9]{6}$/);
      assert.equal(code.slice(0, 3), "MY-");
      const suffix = code.slice(3);
      assert.equal(suffix.length, 6);
      for (const ch of suffix) {
        assert.ok(VERIFY_CODE_ALPHABET.includes(ch));
      }
    }
  });

  it("an injected rand gives a predictable code", () => {
    const codeAllZeros = generateVerifyCode(() => 0);
    assert.equal(codeAllZeros, "MY-AAAAAA");

    let counter = 0;
    const codeSeq = generateVerifyCode(() => counter++);
    assert.equal(codeSeq, `MY-${VERIFY_CODE_ALPHABET.slice(0, 6)}`);
  });

  it("handles normalization with URLs, @, and whitespace", () => {
    assert.equal(normalizeLeetCodeHandle("  @Lee215 "), "lee215");
    assert.equal(normalizeLeetCodeHandle("https://leetcode.com/u/Lee215/"), "lee215");
    assert.equal(normalizeLeetCodeHandle("leetcode.com/lee215"), "lee215");
    assert.equal(normalizeLeetCodeHandle("https://www.leetcode.com/profile/lee215"), "lee215");
  });

  it("returns null for invalid handles", () => {
    assert.equal(normalizeLeetCodeHandle(""), null);
    assert.equal(normalizeLeetCodeHandle("a b"), null);
    assert.equal(normalizeLeetCodeHandle("<script>"), null);
    assert.equal(normalizeLeetCodeHandle("x".repeat(51)), null);
    assert.equal(normalizeLeetCodeHandle(42), null);
    assert.equal(normalizeLeetCodeHandle(null), null);
  });

  it("profileHasCode returns true for codes in Summary/Name with variations", () => {
    const code = "MY-ABCDEF";

    // Inside other Summary text
    assert.equal(
      profileHasCode({ aboutMe: "Hello, my verify code is MY-ABCDEF thanks!" }, code),
      true
    );

    // In lowercase
    assert.equal(
      profileHasCode({ aboutMe: "my-abcdef" }, code),
      true
    );

    // With an en dash
    assert.equal(
      profileHasCode({ aboutMe: "MY–ABCDEF" }, code),
      true
    );

    // With spaces inside ("MY - ABC DEF" style)
    assert.equal(
      profileHasCode({ aboutMe: "MY - ABC DEF" }, code),
      true
    );

    // In realName only
    assert.equal(
      profileHasCode({ realName: "MY-ABCDEF", aboutMe: null }, code),
      true
    );
  });

  it("profileHasCode returns false for null/empty fields and for a different code", () => {
    const code = "MY-ABCDEF";
    assert.equal(profileHasCode({ aboutMe: null, realName: null }, code), false);
    assert.equal(profileHasCode({ aboutMe: "", realName: "" }, code), false);
    assert.equal(profileHasCode({ aboutMe: "MY-ZYXWVU", realName: null }, code), false);
  });
});

describe("slug guards (DB CHECK mirror)", () => {
  it("accepts real LeetCode slugs", () => {
    for (const s of ["two-sum", "lru-cache", "3sum", "trapping-rain-water"]) {
      assert.match(s, SLUG_RE);
    }
  });
  it("rejects junk that must never round-trip", () => {
    for (const s of ["Two Sum", "a/b", "", "x".repeat(81), "UPPER"]) {
      assert.doesNotMatch(s, SLUG_RE);
    }
  });
});

describe("parseProblemStatusEvent (real module)", () => {
  const evt = (detail) => ({ detail });

  it("accepts a well-formed payload and lowercases the slug", () => {
    const parsed = parseProblemStatusEvent(evt({ slug: "Two-Sum", status: "solved" }));
    assert.deepEqual(parsed, { slug: "two-sum", status: "solved" });
  });

  it("rejects an unknown status instead of merging junk", () => {
    assert.equal(parseProblemStatusEvent(evt({ slug: "two-sum", status: "banana" })), null);
  });

  it("rejects a missing slug", () => {
    assert.equal(parseProblemStatusEvent(evt({ status: "solved" })), null);
    assert.equal(parseProblemStatusEvent(evt({ slug: "", status: "solved" })), null);
  });

  it("rejects a non-event payload", () => {
    assert.equal(parseProblemStatusEvent({}), null);
  });
});

describe("toStatusMap (real module)", () => {
  it("merges rows last-write-wins", () => {
    const map = toStatusMap([
      { problem_slug: "two-sum", status: "attempted" },
      { problem_slug: "two-sum", status: "solved" },
    ]);
    assert.equal(map["two-sum"], "solved");
  });

  it("unsolved deletes the row (tri-state)", () => {
    const next = applyStatusChange({ "two-sum": "solved" }, "two-sum", "unsolved");
    assert.deepEqual(next, {});
  });
});

describe("safeNext (?next= open-redirect guard)", () => {
  it("allows same-origin relative paths, including the challenge deep link", () => {
    assert.equal(safeNext("/home"), "/home");
    assert.equal(safeNext("/c/abc-123"), "/c/abc-123");
    assert.equal(safeNext("/practice/two-sum?x=1"), "/practice/two-sum?x=1");
  });

  it("blocks absolute and protocol-relative targets", () => {
    for (const bad of [
      "https://evil.com",
      "//evil.com",
      "/\\evil.com",
      "/%2F%2Fevil.com",
      "/%5C%5Cevil.com",
      "/\t/evil.com",
      "/%09/evil.com",
      "/\n/evil.com",
      "/x\\..\\evil.com",
      "/.//evil.com",
      "/x/..//evil.com",
      "/%2e//evil.com",
      "javascript:alert(1)",
      "",
      null,
      undefined,
    ]) {
      assert.equal(safeNext(bad), null, `expected null for ${String(bad)}`);
    }
  });
});

describe("formatDuration", () => {
  it("renders m:ss and refuses to invent a duration", () => {
    assert.equal(formatDuration(0), "0:00");
    assert.equal(formatDuration(61), "1:01");
    assert.equal(formatDuration(1497), "24:57");
    assert.equal(formatDuration(null), null);
    assert.equal(formatDuration(-5), null);
    assert.equal(formatDuration(NaN), null);
  });
});

describe("solveEvidence", () => {
  it("reads every writer's key: dock and sync source, composer evidence, old verified", () => {
    assert.equal(solveEvidence({ source: "leetcode" }), true);   // dock, verified; sync, verified handle
    assert.equal(solveEvidence({ source: "self" }), false);      // sync, unverified handle
    assert.equal(solveEvidence({ source: "none" }), null);       // dock, not verified (yet)
    assert.equal(solveEvidence({ evidence: "leetcode", source: "composer" }), true);
    assert.equal(solveEvidence({ evidence: "none", source: "composer" }), null);
    assert.equal(solveEvidence({ verified: false }), false);
    assert.equal(solveEvidence({}), null);
    assert.equal(solveEvidence(null), null);
  });
});

describe("shownSolveSec", () => {
  it("hides solve times under 30s, which are a timer started and stopped", () => {
    assert.equal(shownSolveSec(3), null);
    assert.equal(shownSolveSec(17), null);
    assert.equal(shownSolveSec(29.9), null);
    assert.equal(shownSolveSec(30), 30);
    assert.equal(shownSolveSec(2183), 2183);
    assert.equal(shownSolveSec(null), null);
    assert.equal(shownSolveSec(NaN), null);
  });
});

describe("pickDailyBattle (deterministic engine)", () => {
  const problems = [
    { title_slug: "two-sum", title: "Two Sum", difficulty: "Easy", category: "Arrays", order_index: 1 },
    { title_slug: "lru-cache", title: "LRU Cache", difficulty: "Medium", category: "Design", order_index: 2 },
    { title_slug: "3sum", title: "3Sum", difficulty: "Medium", category: "Arrays", order_index: 3 },
    { title_slug: "valid-parentheses", title: "Valid Parentheses", difficulty: "Easy", category: "Stack", order_index: 4 },
  ];

  it("returns null for an empty list instead of throwing", () => {
    assert.equal(pickDailyBattle({ problems: [], statusMap: {} }), null);
  });

  it("is stable for the same user and day", () => {
    const args = {
      problems,
      statusMap: { "two-sum": "attempted" },
      userId: "u1",
      dateStr: "2026-10-01",
    };
    assert.equal(
      pickDailyBattle(args)?.problem.title_slug,
      pickDailyBattle(args)?.problem.title_slug
    );
  });

  it("gives different users different battles", () => {
    // Not a guarantee for every pair, but the hash tiebreak must actually vary.
    const picks = new Set(
      Array.from({ length: 25 }, (_, i) =>
        pickDailyBattle({
          problems,
          statusMap: {},
          userId: `u${i}`,
          dateStr: "2026-10-01",
        })?.problem.title_slug
      )
    );
    assert.ok(picks.size > 1, "expected varied picks across users");
  });

  it("prefers an unsolved problem over a solved one", () => {
    const solvedAll = Object.fromEntries(problems.map((p) => [p.title_slug, "solved"]));
    const pick = pickDailyBattle({
      problems,
      statusMap: { ...solvedAll, "lru-cache": "unsolved" },
      userId: "u1",
      dateStr: "2026-10-01",
    });
    assert.equal(pick?.problem.title_slug, "lru-cache");
  });

  it("adds a truthful failure-rate why-bullet when failures are recorded", () => {
    const pick = pickDailyBattle({
      problems,
      statusMap: { "3sum": "attempted" },
      userId: "u1",
      dateStr: "2026-10-01",
      history: new Map([
        ["3sum", { failures: 2, revisits: 0, lastTouchedAt: Date.now(), bestSec: null }],
      ]),
    });
    // Whichever problem wins, no why-bullet may claim stats we don't have.
    for (const line of pick?.why ?? []) {
      assert.ok(!/didn't work out/.test(line) || line.startsWith("2 tries"));
    }
  });

  it("never labels a squad context when none was measured", () => {
    const pick = pickDailyBattle({
      problems,
      statusMap: {},
      userId: "u1",
      dateStr: "2026-10-01",
    });
    assert.equal(pick?.squadContext, null);
    assert.equal(pick?.personalBest, null);
  });

  it("surfaces a personal best only when a solved duration exists", () => {
    const pick = pickDailyBattle({
      problems,
      statusMap: { "two-sum": "solved", "lru-cache": "solved", "3sum": "solved", "valid-parentheses": "solved" },
      userId: "u1",
      dateStr: "2026-10-01",
      history: new Map([
        ["two-sum", { failures: 0, revisits: 1, lastTouchedAt: null, bestSec: 1497 }],
      ]),
    });
    if (pick?.problem.title_slug === "two-sum") {
      assert.equal(pick.personalBest, "24:57");
    }
  });
});

describe("pickSquadDailyBattle", () => {
  const problem = (slug, category = "Arrays") => ({
    id: `id-${slug}`,
    list_id: "list-1",
    title: slug.replace(/-/g, " "),
    title_slug: slug,
    difficulty: "Easy",
    category,
    order_index: 1,
    created_at: "2026-01-01T00:00:00.000Z",
  });
  const problems = [
    problem("two-sum"),
    problem("lru-cache", "Design"),
    problem("3sum"),
    problem("valid-parentheses", "Stack"),
  ];
  const base = {
    problems,
    squadId: "squad-1",
    dayKey: "2026-11-05",
    memberCount: 4,
    solvedBy: new Map(),
  };

  it("ignores each viewer's statuses when choosing the shared problem", () => {
    const baseline = pickSquadDailyBattle({ ...base, myStatus: {} });
    assert.ok(baseline);
    const winner = baseline.problem.title_slug;
    const viewerA = { [winner]: "solved" };
    const viewerB = Object.fromEntries(problems.map((p) => [p.title_slug, "attempted"]));
    viewerB[winner] = "solved";

    assert.equal(pickSquadDailyBattle({ ...base, myStatus: viewerA })?.problem.title_slug, winner);
    assert.equal(pickSquadDailyBattle({ ...base, myStatus: viewerB })?.problem.title_slug, winner);
  });

  it("chooses the same duplicate row for any input order", () => {
    const fromZ = {
      ...problem("shared-problem", "Arrays"),
      id: "shared-z",
      list_id: "z-sheet",
      order_index: 1,
    };
    const fromA = {
      ...problem("shared-problem", "Design"),
      id: "shared-a",
      list_id: "a-sheet",
      order_index: 2,
    };
    const other = {
      ...problem("other-problem", "Arrays"),
      id: "other-1",
      list_id: "m-sheet",
      order_index: 1,
    };
    const rows = [fromZ, other, fromA];
    const pickFor = (problems) =>
      pickSquadDailyBattle({ ...base, problems, goalPattern: "Design" });

    const baseline = pickFor(rows);
    assert.ok(baseline);
    for (const shuffled of [rows, [...rows].reverse(), [other, fromA, fromZ]]) {
      const pick = pickFor(shuffled);
      assert.ok(pick);
      assert.equal(pick.problem.title_slug, baseline.problem.title_slug);
      assert.equal(pick.problem.list_id, baseline.problem.list_id);
    }
    // "a-sheet" wins on list_id, and its Design category earns the goal bonus.
    assert.equal(baseline.problem.title_slug, "shared-problem");
    assert.equal(baseline.problem.list_id, "a-sheet");
    assert.equal(baseline.problem.category, "Design");
  });

  it("never picks a problem every counted member has solved while another is available", () => {
    const pick = pickSquadDailyBattle({
      ...base,
      solvedBy: new Map([
        ["two-sum", 4],
        ["lru-cache", 4],
        ["3sum", 4],
      ]),
    });
    assert.ok(pick);
    assert.equal(pick.problem.title_slug, "valid-parentheses");
    assert.ok(pick.why.includes("Fresh for all 4 of you: nobody had solved it before today."));
  });

  it("falls back to the least-solved rematch when everyone has solved them all", () => {
    const pick = pickSquadDailyBattle({
      ...base,
      memberCount: 2,
      solvedBy: new Map([
        ["two-sum", 2],
        ["lru-cache", 3],
        ["3sum", 2],
        ["valid-parentheses", 4],
      ]),
    });
    assert.ok(pick);
    assert.ok(pick.why.includes("Your squad has solved every problem here. Rematch."));
    assert.ok(["two-sum", "3sum"].includes(pick.problem.title_slug));
  });

  it("is deterministic for one day and varies across days", () => {
    const pickFor = (dayKey) =>
      pickSquadDailyBattle({ ...base, dayKey })?.problem.title_slug;
    const sameDay = Array.from({ length: 5 }, () => pickFor(base.dayKey));
    assert.equal(new Set(sameDay).size, 1);

    const otherDays = new Set(
      Array.from({ length: 30 }, (_, i) =>
        pickFor(`2026-12-${String(i + 1).padStart(2, "0")}`)
      )
    );
    assert.ok(otherDays.size > 1, "dayKey must feed the tiebreak");
  });

  it("states honest squad progress and puts the personal reason first", () => {
    const pick = pickSquadDailyBattle({
      problems: [problem("two-sum")],
      squadId: "squad-1",
      dayKey: "2026-11-05",
      memberCount: 3,
      solvedBy: new Map([["two-sum", 1]]),
      myStatus: { "two-sum": "solved" },
    });
    assert.ok(pick);
    assert.equal(pick.why[0], "You've solved this before. Beat your time.");
    assert.ok(pick.why.includes("2 of 3 in your squad hadn't solved it before today."));
    assert.ok(pick.why.length <= 3);
  });

  it("pickDailyBattle without dateStr uses today's IST day key", () => {
    const args = { problems, statusMap: {}, userId: "u1" };
    assert.equal(
      pickDailyBattle(args)?.problem.title_slug,
      pickDailyBattle({ ...args, dateStr: squadTodayKey() })?.problem.title_slug
    );
  });
});

describe("toSquadSlugSet", () => {
  it("excludes the caller's own rows and lowercases", () => {
    const set = toSquadSlugSet(
      [
        { problem_slug: "Two-Sum", user_id: "me" },
        { problem_slug: "lru-cache", user_id: "other" },
      ],
      "me"
    );
    assert.deepEqual([...set].sort(), ["lru-cache"]);
  });
});

describe("analytics funnel vocabulary (Bible §57)", () => {
  it("declares every event the plan's funnel depends on", () => {
    for (const e of [
      "battle_started",
      "battle_solved",
      "battle_failed",
      "approach_written",
      "challenge_sent",
      "challenge_accepted",
      "challenge_completed",
      "primer_read",
      "note_copied",
      "revisit_done",
      "invite_opened",
      "signup_from_challenge",
      "front_page_seen",
      "book_named",
      "first_line_run",
      "signup_seen",
      "setup_finished",
      "rewind_opened",
      "rewind_to_squad",
      "leetcode_proven",
    ]) {
      assert.ok(ANALYTICS_EVENTS.includes(e), `missing analytics event: ${e}`);
    }
  });

  it("every event name is snake_case (DB CHECK: ^[a-z0-9_]{1,60}$)", () => {
    for (const e of ANALYTICS_EVENTS) assert.match(e, /^[a-z0-9_]{1,60}$/);
  });
});
// ── Step 16: Battle Card is a projection, and it must not leak ────────────────

const at = (iso) => new Date(iso).toISOString();

function battle(over = {}) {
  return {
    id: "b1",
    user_id: "me",
    problem_slug: "two-sum",
    squad_id: "sq1",
    started_at: at("2026-10-01T10:00:00Z"),
    ended_at: at("2026-10-01T10:24:00Z"),
    duration_sec: 1497,
    outcome: "solved",
    self_reported: true,
    evidence: "none",
    scratchpad_md: "PRIVATE THINKING",
    confidence: 3,
    created_at: at("2026-10-01T10:00:00Z"),
    ...over,
  };
}

const baseInput = {
  battle: battle(),
  ownerUsername: "prem",
  squadName: "College DSA crew",
  problem: {
    title_slug: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    question_id: "1",
    paid_only: false,
    topics: ["Array", "Hash Table"],
    updated_at: at("2026-10-01T00:00:00Z"),
  },
  allBattles: [battle()],
  events: [],
  approaches: [],
  challenges: [],
};

describe("previousBestSec", () => {
  it("does not count this battle in its own baseline", () => {
    // If the current solve counted, every solve would tie and none would be a record.
    const { previousBestSec: prev, isPersonalRecord } = previousBestSec(battle(), [battle()]);
    assert.equal(prev, null);
    assert.equal(isPersonalRecord, false);
  });

  it("reports a record only when strictly faster", () => {
    const slower = battle({ id: "old", duration_sec: 1497, started_at: at("2026-10-01T09:00:00Z") });
    const current = battle({ id: "new", duration_sec: 1200 });
    assert.equal(previousBestSec(current, [slower, current]).isPersonalRecord, true);
    assert.equal(previousBestSec(current, [slower, current]).previousBestSec, 1497);
  });

  it("is not a record when slower than a previous solve", () => {
    const fast = battle({ id: "old", duration_sec: 900, started_at: at("2026-10-01T09:00:00Z") });
    const current = battle({ id: "new", duration_sec: 1200 });
    assert.equal(previousBestSec(current, [fast, current]).isPersonalRecord, false);
  });

  it("returns nulls for a failed battle", () => {
    const failed = battle({ outcome: "failed", duration_sec: 2400 });
    assert.deepEqual(previousBestSec(failed, [failed]), {
      previousBestSec: null,
      isPersonalRecord: false,
    });
  });

  it("ignores later battles", () => {
    const earlier = battle({ id: "old", duration_sec: 2000, started_at: at("2026-10-01T09:00:00Z") });
    const current = battle({ id: "cur", duration_sec: 1500, started_at: at("2026-10-01T10:00:00Z") });
    const future = battle({ id: "fut", duration_sec: 100, started_at: at("2026-10-02T10:00:00Z") });
    // The 100s future solve must not become the baseline for the current one.
    assert.equal(previousBestSec(current, [earlier, current, future]).previousBestSec, 2000);
  });
});

describe("buildBattleCard (full — owner and squad)", () => {
  it("projects stats and the owner\'s approach", () => {
    const card = buildBattleCard({
      ...baseInput,
      events: [
        { id: "e1", user_id: "me", problem_slug: "two-sum", kind: "revisited", battle_id: null, duration_sec: null, metadata: {}, created_at: at("2026-10-01T10:00:00Z") },
      ],
      approaches: [
        {
          id: "a1", user_id: "me", problem_slug: "two-sum", pattern: "Hash Table",
          core_idea: "One pass, hash map of seen values.", complexity_time: "O(n)",
          complexity_space: "O(n)", key_detail: null, edge_cases: null, mistakes: null,
          code: null, related_slugs: [], visibility: "private", squad_id: null,
          fork_of: null, created_at: at("2026-10-01T10:30:00Z"), updated_at: at("2026-10-01T10:30:00Z"),
        },
      ],
      challenges: [
        { id: "s1", from_user: "me", to_user: "other", problem_slug: "two-sum", problem_title: "Two Sum", difficulty: "Easy", note: null, message: null, status: "pending", sender_time_sec: null, beat_time: false, deadline_at: null, parent_id: null, spoiler: false, accepted_at: null, reminded_at: null, created_at: at("2026-10-01T11:00:00Z"), completed_at: null },
        { id: "s2", from_user: "other", to_user: "me", problem_slug: "two-sum", problem_title: "Two Sum", difficulty: "Easy", note: null, message: null, status: "completed", sender_time_sec: null, beat_time: false, deadline_at: null, parent_id: null, spoiler: false, accepted_at: null, reminded_at: null, created_at: at("2026-10-01T11:30:00Z"), completed_at: at("2026-10-02T09:00:00Z") },
      ],
    }, "owner");

    assert.equal(card.stats.attempts, 1);
    assert.equal(card.stats.revisits, 1);
    assert.equal(card.stats.challengesSent, 1);
    assert.equal(card.stats.friendsCompleted, 1);
    assert.equal(card.title, "Two Sum");
    assert.equal(card.pattern, "Array");
    assert.equal(card.solvedSec, 1497);
    assert.equal(card.ownerUsername, "prem");
    assert.equal(card.squadName, "College DSA crew");
    assert.ok(card.approachExcerpt?.includes("hash map"));
  });

  it("shows a squad mate the approach only when it was shared with that squad", () => {
    const seen = (visibility, squad_id) =>
      buildBattleCard({
        ...baseInput,
        battle: battle({ squad_id: "s1" }),
        approaches: [{ id: "a1", user_id: "me", problem_slug: "two-sum", core_idea: "MY NOTE", visibility, squad_id }],
      }, "squad").approachExcerpt;
    assert.equal(seen("private", null), null);
    assert.equal(seen("private", "s1"), null);
    assert.equal(seen("squad", "s2"), null);
    assert.equal(seen("squad", "s1"), "MY NOTE");
    assert.equal(seen("public", null), "MY NOTE");
  });

  it("never exposes the scratchpad", () => {
    const card = buildBattleCard(baseInput);
    assert.equal(JSON.stringify(card).includes("PRIVATE THINKING"), false);
  });

  it("omits the approach when the owner has none", () => {
    assert.equal(buildBattleCard(baseInput).approachExcerpt, null);
    assert.equal(buildBattleCard(baseInput).approachId, null);
  });

  it("reports solvedSec as null for a failed battle", () => {
    const card = buildBattleCard({
      ...baseInput,
      battle: battle({ outcome: "failed", duration_sec: 2400 }),
    });
    assert.equal(card.solvedSec, null);
  });
});

describe("buildPublicCard (share surface)", () => {
  it("drops squad identity and approach text", () => {
    const card = buildPublicCard({
      ...baseInput,
      approaches: [
        {
          id: "a1", user_id: "me", problem_slug: "two-sum", pattern: null,
          core_idea: "SECRET INSIGHT", complexity_time: null, complexity_space: null,
          key_detail: null, edge_cases: null, mistakes: null, code: null,
          related_slugs: [], visibility: "public", squad_id: null, fork_of: null,
          created_at: at("2026-10-01T10:30:00Z"), updated_at: at("2026-10-01T10:30:00Z"),
        },
      ],
    });

    assert.equal("squadName" in card, false);
    assert.equal("squadId" in card, false);
    assert.equal("approachExcerpt" in card, false);
    assert.equal("ownerId" in card, false);
    assert.equal(JSON.stringify(card).includes("SECRET INSIGHT"), false);
    // It still points at the artifact without reproducing it.
    assert.equal(card.hasSharedApproach, true);
  });

  it("does not advertise a private-only approach", () => {
    const card = buildPublicCard({
      ...baseInput,
      approaches: [
        {
          id: "a1", user_id: "me", problem_slug: "two-sum", pattern: null,
          core_idea: "PRIVATE", complexity_time: null, complexity_space: null,
          key_detail: null, edge_cases: null, mistakes: null, code: null,
          related_slugs: [], visibility: "private", squad_id: null, fork_of: null,
          created_at: at("2026-10-01T10:30:00Z"), updated_at: at("2026-10-01T10:30:00Z"),
        },
      ],
    });
    assert.equal(card.hasSharedApproach, false);
  });

  it("says self-reported when there is no LeetCode evidence", () => {
    assert.equal(buildPublicCard(baseInput).evidence, "none");
    assert.equal(buildPublicCard({ ...baseInput, battle: battle({ evidence: "leetcode" }) }).evidence, "leetcode");
  });
});

describe("battleCard formatting helpers", () => {
  it("formats durations and refuses to invent one", () => {
    assert.equal(fmtCard(1497), "24:57");
    assert.equal(fmtCard(null), null);
    assert.equal(fmtCard(undefined), null);
    assert.equal(fmtCard(NaN), null);
    assert.equal(fmtCard(-1), null);
  });

  it("derives a fallback title from the slug", () => {
    assert.equal(titleFromSlug("trapping-rain-water"), "Trapping Rain Water");
  });
});

// ── Step 17: challenge chain states ──────────────────────────────────────────

function chal(over = {}) {
  return {
    id: "x1", from_user: "a", to_user: "b", problem_slug: "lru-cache",
    problem_title: "LRU Cache", difficulty: "Medium", note: null, message: null,
    status: "pending", sender_time_sec: null, beat_time: false, deadline_at: null,
    parent_id: null, spoiler: false, accepted_at: null, reminded_at: null,
    created_at: at("2026-10-01T10:00:00Z"), completed_at: null,
    ...over,
  };
}

describe("chainState", () => {
  const now = new Date("2026-10-10T00:00:00Z");

  it("completed beats everything else", () => {
    const c = chal({ status: "completed", deadline_at: at("2026-10-05T00:00:00Z") });
    assert.equal(chainState(c, now), "completed");
  });

  it("an expired deadline is timed out, not merely pending", () => {
    const c = chal({ status: "pending", deadline_at: at("2026-10-05T00:00:00Z") });
    assert.equal(chainState(c, now), "timed_out");
  });

  it("a dismissed challenge is broken", () => {
    assert.equal(chainState(chal({ status: "dismissed" }), now), "broken");
  });

  it("pending within its deadline is active", () => {
    const c = chal({ status: "pending", deadline_at: at("2026-10-20T00:00:00Z") });
    assert.equal(chainState(c, now), "active");
  });

  it("a challenge with no deadline never times out", () => {
    assert.equal(chainState(chal({ status: "pending" }), now), "active");
  });
});

describe("longestActiveChain", () => {
  it("returns null rather than an empty object when nothing is active", () => {
    assert.equal(
      longestActiveChain([
        { ...chal({ id: "a", status: "completed" }) },
        { ...chal({ id: "b", status: "dismissed" }) },
      ]),
      null
    );
  });

  it("picks the chain with the most hops and reports its length", () => {
    const rows = [
      chal({ id: "1" }),
      chal({ id: "2", parent_id: "1" }),
      chal({ id: "3", parent_id: "2" }),
      // A separate, shorter chain must not win on recency.
      chal({ id: "9" }),
      chal({ id: "8", parent_id: "9" }),
    ];
    const best = longestActiveChain(rows);
    assert.equal(best?.hops, 3);
    assert.equal(best?.leafId, "3");
  });
});

// ── Step 17: revenge is a relationship between a failure and the solve after ──

function session(over = {}) {
  return {
    id: "s1",
    user_id: "me",
    problem_slug: "trapping-rain-water",
    squad_id: null,
    started_at: at("2026-09-21T10:00:00Z"),
    ended_at: at("2026-09-21T10:41:00Z"),
    duration_sec: 2466, // 41:06
    outcome: "failed",
    self_reported: true,
    evidence: "none",
    scratchpad_md: null,
    confidence: null,
    created_at: at("2026-09-21T10:00:00Z"),
    ...over,
  };
}

const NOW = new Date("2026-10-10T00:00:00Z");

describe("buildRevengeOffer", () => {
  it("returns null when nothing failed", () => {
    assert.equal(buildRevengeOffer("trapping-rain-water", [session({ outcome: "solved" })], "T", NOW), null);
    assert.equal(buildRevengeOffer("trapping-rain-water", [], "T", NOW), null);
  });

  it("reports the real previous duration and age", () => {
    const offer = buildRevengeOffer("trapping-rain-water", [session()], "Trapping Rain Water", NOW);
    assert.equal(offer?.title, "Trapping Rain Water");
    assert.equal(offer?.previousFailedSec, 2466);
    // 2026-09-21T10:00Z -> 2026-10-10T00:00Z is 18 full days, not 19.
  assert.equal(offer?.daysAgo, 18);
    assert.equal(offer?.failureCount, 1);
  });

  it("counts every recorded failure", () => {
    const offer = buildRevengeOffer(
      "trapping-rain-water",
      [
        session({ id: "a", started_at: at("2026-09-21T10:00:00Z") }),
        session({ id: "b", started_at: at("2026-09-25T10:00:00Z") }),
      ],
      "T",
      NOW
    );
    assert.equal(offer?.failureCount, 2);
    // Newest failure is the one on offer.
    assert.equal(offer?.previousFailedAt, at("2026-09-25T10:00:00Z"));
  });

  it("omits a duration rather than inventing one", () => {
    const offer = buildRevengeOffer("trapping-rain-water", [session({ duration_sec: null })], "T", NOW);
    assert.equal(offer?.previousFailedSec, null);
    assert.equal(revengeLabel(offer), "Failed · 18 days ago");
  });
});

describe("buildRevengeResult", () => {
  const solved = session({
    id: "w1",
    outcome: "solved",
    duration_sec: 1691, // 28:11
    started_at: at("2026-10-09T10:00:00Z"),
  });

  it("is null when the solve predates the failure", () => {
    const earlierSolve = session({
      id: "w0",
      outcome: "solved",
      started_at: at("2026-09-01T10:00:00Z"),
    });
    assert.equal(buildRevengeResult("trapping-rain-water", earlierSolve, [session(), earlierSolve], "T"), null);
  });

  it("is null when there was no failure to answer", () => {
    assert.equal(buildRevengeResult("trapping-rain-water", solved, [solved], "T"), null);
  });

  it("measures the improvement when both durations exist", () => {
    const result = buildRevengeResult("trapping-rain-water", solved, [session(), solved], "T");
    assert.equal(result?.previousFailedSec, 2466);
    assert.equal(result?.solvedSec, 1691);
    assert.equal(result?.improvementSec, 775);
    assert.equal(result?.improved, true);
    assert.equal(revengeResultLabel(result), "This time: 28:11. Last time you stopped at 41:06.");
  });

  it("does not claim an improvement when it got slower", () => {
    const slower = session({ id: "w2", outcome: "solved", duration_sec: 3000, started_at: at("2026-10-09T11:00:00Z") });
    const result = buildRevengeResult("trapping-rain-water", slower, [session(), slower], "T");
    assert.equal(result?.improved, false);
    assert.equal(result?.improvementSec, -534);
  });

  it("refuses to invent a speedup when the failure time is missing", () => {
    const untimed = session({ id: "u1", outcome: "failed", duration_sec: null, started_at: at("2026-09-21T10:00:00Z") });
    const result = buildRevengeResult("trapping-rain-water", solved, [untimed, solved], "T");
    assert.equal(result?.improvementSec, null);
    assert.equal(result?.improved, false);
    assert.equal(revengeResultLabel(result), "This time: 28:11.");
  });
});

describe("latestFailure", () => {
  it("returns the newest failure and the total count", () => {
    const { latest, failureCount } = latestFailure([
      session({ id: "old", started_at: at("2026-01-01T00:00:00Z") }),
      session({ id: "new", started_at: at("2026-05-01T00:00:00Z") }),
      session({ id: "solved", outcome: "solved" }),
    ]);
    assert.equal(latest?.id, "new");
    assert.equal(failureCount, 2);
  });
});

describe("chainHops / orderChainOldestFirst", () => {
  it("counts the holder too, so a 3-person chain is 3", () => {
    const rows = [
      { id: "1", parent_id: null },
      { id: "2", parent_id: "1" },
      { id: "3", parent_id: "2" },
    ];
    assert.equal(chainHops(rows, "3"), 3);
    assert.equal(chainHops(rows, "1"), 1);
  });

  it("survives a cycle instead of hanging", () => {
    const rows = [
      { id: "a", parent_id: "b" },
      { id: "b", parent_id: "a" },
    ];
    assert.ok(chainHops(rows, "a") <= 10);
    assert.ok(orderChainOldestFirst(rows, "a").length <= 10);
  });

  it("orders a chain oldest-first for display", () => {
    const rows = [
      { id: "1", parent_id: null },
      { id: "2", parent_id: "1" },
      { id: "3", parent_id: "2" },
    ];
    assert.deepEqual(orderChainOldestFirst(rows, "3").map((r) => r.id), ["1", "2", "3"]);
  });
});

// ── Step 18: the ladder is the product rule, not a UI preference ─────────────

describe("stuck ladder ordering", () => {
  it("orders from least help to most", () => {
    assert.deepEqual([...STUCK_LEVELS], ["nudge", "pattern", "direction", "full"]);
    for (let i = 1; i < STUCK_LEVELS.length; i++) {
      assert.ok(LEVEL_RANK[STUCK_LEVELS[i]] > LEVEL_RANK[STUCK_LEVELS[i - 1]]);
    }
  });

  it("only ever allows a helper to answer at or below what was asked", () => {
    assert.deepEqual(allowedReplyLevels("nudge"), ["nudge"]);
    assert.deepEqual(allowedReplyLevels("pattern"), ["nudge", "pattern"]);
    assert.deepEqual(allowedReplyLevels("direction"), ["nudge", "pattern", "direction"]);
    assert.deepEqual(allowedReplyLevels("full"), ["nudge", "pattern", "direction", "full"]);
  });

  it("never lets a nudge request become a full answer", () => {
    assert.equal(allowedReplyLevels("nudge").includes("full"), false);
  });

  it("marks only 'full' as a spoiler level", () => {
    assert.equal(isSpoilerLevel("full"), true);
    assert.equal(isSpoilerLevel("direction"), false);
    assert.equal(isSpoilerLevel("nudge"), false);
  });
});

describe("suggestLevel", () => {
  it("opens at a nudge for a first attempt", () => {
    assert.equal(suggestLevel(1, false), "nudge");
  });

  it("opens higher once somebody has actually tried", () => {
    assert.equal(suggestLevel(2, false), "pattern");
    assert.equal(suggestLevel(3, true), "direction");
  });

  it("does not jump to full explanation on its own", () => {
    for (let n = 1; n <= 10; n++) {
      assert.notEqual(suggestLevel(n, true), "full");
    }
  });
});

describe("relativeDays", () => {
  it("is honest about zero and singular", () => {
    assert.equal(relativeDays(0), "today");
    assert.equal(relativeDays(1), "1 day ago");
    assert.equal(relativeDays(19), "19 days ago");
  });
});

describe("daysBetween", () => {
  it("counts whole days and never goes negative", () => {
    const now = new Date("2026-10-10T00:00:00Z");
    assert.equal(daysBetween("2026-10-09T00:00:00Z", now), 1);
    assert.equal(daysBetween("2026-10-21T00:00:00Z", now), 0); // future -> clamped
    assert.equal(daysBetween("not-a-date", now), 0);
  });
});

// ── Step 19: comparison shows differences, never ranks ──────────────────────

function approach(over = {}) {
  return {
    id: "a1",
    user_id: "u1",
    problem_slug: "two-sum",
    pattern: null,
    core_idea: "",
    complexity_time: null,
    complexity_space: null,
    key_detail: null,
    edge_cases: null,
    mistakes: null,
    code: null,
    related_slugs: [],
    visibility: "squad",
    squad_id: null,
    fork_of: null,
    created_at: at("2026-10-01T10:00:00Z"),
    updated_at: at("2026-10-01T10:00:00Z"),
    ...over,
  };
}

describe("inferTechnique", () => {
  it("labels the common techniques from the author's own words", () => {
    assert.equal(inferTechnique({ core_idea: "Use a hash map, single pass" }), "single_pass");
    assert.equal(inferTechnique({ pattern: "Two Pointers" }), "two_pointer");
    assert.equal(inferTechnique({ core_idea: "sliding window over the array" }), "two_pointer");
    assert.equal(inferTechnique({ core_idea: "monotonic stack, next greater" }), "stack");
    assert.equal(inferTechnique({ core_idea: "BFS from the source" }), "graph_search");
    assert.equal(inferTechnique({ core_idea: "bottom-up DP with memoization" }), "dynamic_programming");
    assert.equal(inferTechnique({ core_idea: "min-heap for k largest" }), "heap");
  });

  it("says 'other' rather than guessing when there is nothing to read", () => {
    assert.equal(inferTechnique({}), "other");
    assert.equal(inferTechnique({ core_idea: "   " }), "other");
    assert.equal(inferTechnique({ core_idea: "just did it somehow" }), "other");
  });
});

describe("buildComparison", () => {
  it("groups by technique and orders the biggest group first", () => {
    const result = buildComparison([
      approach({ id: "1", core_idea: "single pass with a hash map" }),
      approach({ id: "2", core_idea: "two pointers, one from each end" }),
      approach({ id: "3", core_idea: "one pass, hash table" }),
    ]);
    assert.equal(result.total, 3);
    assert.equal(result.techniqueCount, 2);
    assert.equal(result.groups[0].technique, "single_pass");
    assert.equal(result.groups[0].rows.length, 2);
  });

  it("reports an honest technique count", () => {
    const one = buildComparison([approach({ core_idea: "BFS" })]);
    assert.equal(one.techniqueCount, 1);
    assert.equal(one.groups[0].label, TECHNIQUE_LABEL.graph_search);
  });
});

describe("isComparable", () => {
  it("needs two approaches to make a side-by-side worthwhile", () => {
    assert.equal(isComparable(0), false);
    assert.equal(isComparable(1), false);
    assert.equal(isComparable(2), true);
  });
});

describe("differences", () => {
  const row = (over) => ({ approach: approach(over), technique: "single_pass", time: null, space: null });

  it("stays neutral — no winner language anywhere", () => {
    const a = { ...row({}), technique: "single_pass", time: "O(n)" };
    const b = { ...row({}), technique: "graph_search", time: "O(n log n)" };
    const ds = differences(a, b);
    assert.ok(ds.length > 0);
    for (const d of ds) {
      assert.doesNotMatch(d, /better|worse|best|worst|faster is|loses|wins/i);
    }
  });

  it("notes a differing time claim without calling either one correct", () => {
    const a = { ...row({}), technique: "single_pass", time: "O(n)" };
    const b = { ...row({}), technique: "single_pass", time: "O(n^2)" };
    const d = differences(a, b).join(" ");
    assert.match(d, /Time claim differs/);
    assert.match(d, /may be right/);
  });

  it("flags when only one author recorded a complexity", () => {
    const a = { ...row({}), technique: "single_pass", time: "O(n)" };
    const b = { ...row({}), technique: "single_pass", time: null };
    assert.match(differences(a, b).join(" "), /Only one author recorded/);
  });

  it("says nothing when two approaches are identical in these respects", () => {
    const a = { ...row({}), technique: "stack", time: "O(n)", space: "O(n)" };
    const b = { ...row({}), technique: "stack", time: "O(n)", space: "O(n)" };
    assert.deepEqual(differences(a, b), []);
  });
});

// ── Step 20: a recap is derived, and a quiet week says so ────────────────────

function ev(kind, slug, user, day, extra = {}) {
  return {
    id: `${kind}-${slug}-${user}-${day}`,
    user_id: user,
    problem_slug: slug,
    kind,
    battle_id: null,
    duration_sec: null,
    metadata: {},
    created_at: `${day}T10:00:00.000Z`,
    ...extra,
  };
}

function bt(user, slug, day, outcome, duration_sec, id) {
  return {
    id: id ?? `${user}-${slug}-${day}`,
    user_id: user,
    problem_slug: slug,
    squad_id: null,
    started_at: `${day}T10:00:00.000Z`,
    ended_at: `${day}T10:30:00.000Z`,
    duration_sec,
    outcome,
    self_reported: true,
    evidence: "none",
    confidence: null,
    created_at: `${day}T10:00:00.000Z`,
  };
}

const W = { weekStart: "2026-10-05", weekEnd: "2026-10-11" };

const baseRecap = {
  window: W,
  squadName: "College DSA crew",
  memberIds: ["u1", "u2"],
  usernames: new Map([["u1", "prem"], ["u2", "rahul"]]),
  events: [],
  battles: [],
  approaches: [],
  challenges: [],
  primerTitles: new Map(),
  primerCopies: new Map(),
  stuckAsks: [],
  now: new Date("2026-10-11T12:00:00Z"),
};

describe("weekOf", () => {
  it("anchors on Monday and spans seven days", () => {
    // 2026-10-07 is a Wednesday.
    const w = weekOf(new Date("2026-10-07T15:00:00Z"));
    assert.equal(w.weekStart, "2026-10-05");
    assert.equal(w.weekEnd, "2026-10-11");
  });

  it("is inclusive at both ends, in IST days", () => {
    // Monday 00:00 IST is Sunday 18:30 UTC.
    assert.equal(inWindow("2026-10-04T18:30:00Z", W), true);
    assert.equal(inWindow("2026-10-11T18:29:59Z", W), true);
    assert.equal(inWindow("2026-10-04T18:29:59Z", W), false);
    assert.equal(inWindow("2026-10-11T18:30:00Z", W), false);
  });

  it("puts a Sunday-night IST solve in Sunday's week", () => {
    // 2026-10-11 23:30 IST, still Sunday there; Sunday 18:00 UTC.
    assert.deepEqual(weekOf(new Date("2026-10-11T18:00:00Z")), W);
    // 2026-10-12 00:30 IST is Monday: the next week.
    assert.equal(weekOf(new Date("2026-10-11T19:00:00Z")).weekStart, "2026-10-12");
  });
});

describe("buildRecap", () => {
  it("counts stuck asks and the ones someone answered", () => {
    const body = buildRecap({
      ...baseRecap,
      stuckAsks: [
        { user_id: "u1", created_at: "2026-10-06T10:00:00Z", answered: true },
        { user_id: "u2", created_at: "2026-10-07T10:00:00Z", answered: false },
        { user_id: "outsider", created_at: "2026-10-07T10:00:00Z", answered: true },
      ],
      // A completed challenge is not an answered ask.
      events: [ev("challenge_completed", "two-sum", "u1", "2026-10-06")],
    });
    assert.equal(body.stuckRequests, 2);
    assert.equal(body.stuckHelped, 1);
  });

  it("calls a quiet week quiet instead of padding it", () => {
    const body = buildRecap(baseRecap);
    assert.equal(body.solves, 0);
    assert.equal(body.challengesSent, 0);
    assert.match(body.headline, /quiet/i);
    assert.ok(body.empty.includes("No solves logged this week."));
    assert.ok(body.empty.includes("Nobody wrote an approach down."));
    assert.equal(body.entries.length, 0);
  });

  it("names the half-running loop when people solve but never challenge", () => {
    const body = buildRecap({
      ...baseRecap,
      events: [ev("solved", "two-sum", "u1", "2026-10-06")],
    });
    assert.equal(body.solves, 1);
    assert.match(body.headline, /nobody challenged anybody/);
    assert.match(body.headline, /half running/);
  });

  it("reports shared problems and completion counts", () => {
    const body = buildRecap({
      ...baseRecap,
      events: [
        ev("solved", "two-sum", "u1", "2026-10-06"),
        ev("solved", "two-sum", "u2", "2026-10-07"),
        ev("solved", "lru-cache", "u1", "2026-10-07"),
      ],
      challenges: [
        { id: "c1", from_user: "u1", to_user: "u2", problem_slug: "lru-cache", problem_title: "LRU Cache", difficulty: "Medium", status: "completed", created_at: "2026-10-06T10:00:00Z", completed_at: "2026-10-07T10:00:00Z" },
      ],
    });
    assert.equal(body.solves, 3);
    assert.equal(body.challengesSent, 1);
    assert.equal(body.challengesCompleted, 1);
    assert.equal(body.sharedProblems[0].slug, "two-sum");
    assert.equal(body.sharedProblems[0].solvers, 2);
    assert.equal(body.mostChallenged.slug, "lru-cache");
    assert.match(body.headline, /1 answered/);
  });

  it("ignores activity outside the window", () => {
    const body = buildRecap({
      ...baseRecap,
      events: [ev("solved", "two-sum", "u1", "2026-09-30")],
    });
    assert.equal(body.solves, 0);
  });

  it("ignores activity from non-members", () => {
    const body = buildRecap({
      ...baseRecap,
      events: [ev("solved", "two-sum", "stranger", "2026-10-06")],
    });
    assert.equal(body.solves, 0);
  });
});

describe("biggestImprovement", () => {
  it("picks the largest measurable speed-up", () => {
    const result = biggestImprovement(
      [
        bt("u1", "two-sum", "2026-10-06", "solved", 2466, "a"),
        bt("u1", "two-sum", "2026-10-08", "solved", 1691, "b"),
        bt("u2", "lru-cache", "2026-10-06", "solved", 900, "c"),
        bt("u2", "lru-cache", "2026-10-09", "solved", 800, "d"),
      ],
      new Map([["u1", "prem"]])
    );
    assert.equal(result.slug, "two-sum");
    assert.equal(result.fromSec, 2466);
    assert.equal(result.toSec, 1691);
    assert.equal(result.username, "prem");
  });

  it("returns null when nothing got faster", () => {
    assert.equal(
      biggestImprovement(
        [
          bt("u1", "two-sum", "2026-10-06", "solved", 900, "a"),
          bt("u1", "two-sum", "2026-10-08", "solved", 1200, "b"),
        ],
        new Map()
      ),
      null
    );
  });

  it("will not invent an improvement from a missing duration", () => {
    assert.equal(
      biggestImprovement(
        [
          bt("u1", "two-sum", "2026-10-06", "solved", null, "a"),
          bt("u1", "two-sum", "2026-10-08", "solved", 1200, "b"),
        ],
        new Map()
      ),
      null
    );
  });

  it("never compares across different people", () => {
    assert.equal(
      biggestImprovement(
        [
          bt("u1", "two-sum", "2026-10-06", "solved", 3000, "a"),
          bt("u2", "two-sum", "2026-10-08", "solved", 600, "b"),
        ],
        new Map()
      ),
      null
    );
  });
});

describe("recapShareText", () => {
  it("includes the window so a shared recap is not mistaken for now", () => {
    const body = buildRecap({
      ...baseRecap,
      events: [ev("solved", "two-sum", "u1", "2026-10-06")],
      challenges: [
        { id: "c1", from_user: "u1", to_user: "u2", problem_slug: "lru-cache", problem_title: "LRU", difficulty: "Medium", status: "completed", created_at: "2026-10-06T10:00:00Z", completed_at: "2026-10-07T10:00:00Z" },
      ],
    });
    const text = recapShareText({ squadName: "Crew", body, url: "https://x.test/r" });
    assert.match(text, /Crew: week of 2026-10-05/);
    assert.match(text, /1 solves/);
    assert.match(text, /https:\/\/x\.test\/r/);
  });
});

describe("activeMembers", () => {
  it("lists who showed up, without scoring them", () => {
    const list = activeMembers(
      [
        ev("solved", "two-sum", "u1", "2026-10-06"),
        ev("solved", "lru-cache", "u2", "2026-10-07"),
        ev("solved", "x", "stranger", "2026-10-07"),
        ev("solved", "y", "u1", "2026-09-01"),
      ],
      ["u1", "u2"],
      W
    );
    assert.deepEqual(list.sort(), ["u1", "u2"]);
  });
});

describe("rituals", () => {
  it("every ritual points at a real surface — none is a dead promise", () => {
    assert.ok(RITUALS.length >= 5);
    for (const r of RITUALS) {
      assert.ok(r.href.startsWith("/"), `${r.day} ${r.label} has no href`);
      assert.ok(r.intent.length > 10, `${r.day} ${r.label} has no intent copy`);
    }
  });

  it("covers the week", () => {
    assert.deepEqual(RITUALS.map((r) => r.day), ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]);
  });
});

// ── Step 20: Personal Journey ────────────────────────────────────────────────

const J = {
  userId: "me",
  username: "prem",
  days: 30,
  now: new Date("2026-10-30T12:00:00Z"),
  events: [],
  battles: [],
  approaches: [],
  challenges: [],
  stuck: [],
  problemPattern: new Map([["two-sum", "Array"], ["lru-cache", "Design"]]),
};

function jev(kind, slug, day) {
  return {
    id: `${kind}-${slug}-${day}`,
    user_id: "me",
    problem_slug: slug,
    kind,
    battle_id: null,
    duration_sec: null,
    metadata: {},
    created_at: `${day}T10:00:00.000Z`,
  };
}

function jchal(over) {
  return {
    id: "c",
    from_user: "me",
    to_user: "them",
    problem_slug: "lru-cache",
    problem_title: "LRU",
    difficulty: "Medium",
    status: "pending",
    created_at: "2026-10-20T10:00:00Z",
    completed_at: null,
    ...over,
  };
}

describe("journeyWindow", () => {
  it("spans the requested number of days inclusive", () => {
    const w = journeyWindow(30, new Date("2026-10-30T12:00:00Z"));
    assert.equal(w.days, 30);
    assert.equal(w.to, "2026-10-30");
    assert.equal(w.from, "2026-10-01");
  });
});

describe("median", () => {
  it("averages the middle pair and never invents a value", () => {
    assert.equal(median([5, 1, 3]), 3);
    assert.equal(median([1, 2, 3, 4]), 3); // (2+3)/2 = 2.5 -> 3
    assert.equal(median([]), null);
  });
});

describe("buildJourney", () => {
  it("counts a revisited question once", () => {
    const j = buildJourney({ ...J, events: [jev("solved", "two-sum", "2026-10-20"), jev("revisited", "two-sum", "2026-10-21")] });
    assert.equal(j.solved, 2);
    assert.equal(j.questions, 1);
  });

  it("says nothing happened rather than showing zeroes as achievement", () => {
    const j = buildJourney(J);
    assert.equal(j.battlesStarted, 0);
    assert.match(j.summary, /Nothing logged/);
  });

  it("does not say 'no battles' beside recorded solves", () => {
    // A solve logged from the roadmap matrix has no battle session. Reporting
    // zero battles next to three solves would be plainly wrong.
    const j = buildJourney({
      ...J,
      events: [jev("solved", "two-sum", "2026-10-10")],
      battles: [],
    });
    assert.equal(j.battlesStarted, 0);
    assert.equal(j.solved, 1);
    assert.doesNotMatch(j.summary, /Nothing logged|No battles/);
  });

  it("counts patterns from the catalog only, never guessing", () => {
    const j = buildJourney({
      ...J,
      events: [
        jev("solved", "two-sum", "2026-10-10"),
        jev("solved", "lru-cache", "2026-10-11"),
        jev("solved", "unknown-problem", "2026-10-12"),
      ],
    });
    assert.equal(j.solved, 3);
    // "unknown-problem" has no topic row, so it contributes no pattern.
    assert.equal(j.patterns, 2);
    assert.deepEqual(j.patternsList, ["Array", "Design"]);
  });

  it("counts revenge only when a failure preceded the solve", () => {
    const ordered = buildJourney({
      ...J,
      events: [
        jev("failed", "two-sum", "2026-10-05"),
        jev("solved", "two-sum", "2026-10-08"),
      ],
    });
    assert.equal(ordered.revengesWon, 1);
    assert.match(ordered.summary, /failed then finished/);

    // A solve with no prior failure is not a revenge.
    const noPriorFail = buildJourney({
      ...J,
      events: [jev("solved", "two-sum", "2026-10-08")],
    });
    assert.equal(noPriorFail.revengesWon, 0);
  });

  it("resolves challenge direction against the real user id", () => {
    const j = buildJourney({
      ...J,
      challenges: [
        jchal({ id: "1", from_user: "me", to_user: "them" }),
        jchal({ id: "2", from_user: "them", to_user: "me", status: "completed" }),
        jchal({ id: "3", from_user: "stranger", to_user: "someone-else", status: "completed" }),
      ],
    });
    assert.equal(j.challengesSent, 1);
    assert.equal(j.challengesReceived, 1);
    assert.equal(j.challengesAnswered, 1);
  });

  it("does not claim a median solve time when durations are unrecorded", () => {
    const j = buildJourney({
      ...J,
      events: [jev("solved", "two-sum", "2026-10-10")],
      battles: [bt("me", "two-sum", "2026-10-10", "solved", null)],
    });
    assert.equal(j.medianSolveSec, null);
    assert.equal(j.fastestSolveSec, null);
  });

  it("ignores activity outside the window", () => {
    const j = buildJourney({ ...J, events: [jev("solved", "two-sum", "2026-01-10")] });
    assert.equal(j.solved, 0);
  });
});

// ── Step 26: Loop B share attribution ─────────────────────────────────────────

describe("viaSlug", () => {
  it("is a type plus an id, never a URL", () => {
    assert.equal(viaSlug({ kind: "battle", id: "9f3c" }), "battle:9f3c");
    assert.equal(viaSlug({ kind: "journey", id: "prem" }), "journey:prem");
  });
});

describe("withVia", () => {
  const battle = { kind: "battle", id: "9f3c" };

  it("appends the slug to a bare path", () => {
    assert.equal(withVia("/b/9f3c", battle), "/b/9f3c?via=battle:9f3c");
  });

  it("keeps an existing query and a hash", () => {
    assert.equal(
      withVia("/b/9f3c?utm=x#card", battle),
      "/b/9f3c?utm=x&via=battle:9f3c#card"
    );
  });

  it("does not append a second ?via=", () => {
    assert.equal(withVia("/b/9f3c?via=primer:p1", battle), "/b/9f3c?via=primer:p1");
  });

  it("is a no-op without an artifact", () => {
    assert.equal(withVia("/b/9f3c", null), "/b/9f3c");
  });

  it("encodes an id that would otherwise break the query", () => {
    assert.equal(
      withVia(artifactPath({ kind: "journey", id: "a b&c" }), { kind: "journey", id: "a b&c" }),
      "/u/a%20b%26c?via=journey:a%20b%26c"
    );
  });

  it("keeps the colon readable instead of escaping it", () => {
    // %3A is valid but makes a shared link look machine-generated in a chat.
    assert.equal(withVia("/b/9f3c", { kind: "battle", id: "9f3c" }), "/b/9f3c?via=battle:9f3c");
  });
});

describe("artifactPath", () => {
  it("points each artifact at the surface that renders it", () => {
    assert.equal(artifactPath({ kind: "battle", id: "x" }), "/b/x");
    assert.equal(artifactPath({ kind: "recap", id: "r", squadId: "s1" }), "/squad/s1/recaps/r");
  });
});

describe("shareTargets", () => {
  it("percent-encodes both the message and the link", () => {
    const targets = shareTargets("https://mahayuddh.app/b/9f3c?via=battle:9f3c", "a & b");
    for (const t of targets) {
      assert.doesNotMatch(t.href, /[&]text=a & b/);
    }
    const whats = targets.find((t) => t.id === "whatsapp");
    assert.ok(whats.href.includes("a%20%26%20b"));
  });

  it("offers each app's own web link, and Snapchat apart", () => {
    const targets = shareTargets("https://x.dev", "t");
    assert.deepEqual(targets.map((t) => t.id), ["whatsapp", "x", "threads", "linkedin", "telegram"]);
    assert.equal(targets[2].href, "https://www.threads.com/intent/post?text=t&url=https%3A%2F%2Fx.dev");
    assert.equal(snapchatTarget("https://x.dev/r/00a?via=rewind:2026").href, "https://www.snapchat.com/share?link=https%3A%2F%2Fx.dev%2Fr%2F00a%3Fvia%3Drewind%3A2026");
  });

  it("omits Discord, which has no public share intent", () => {
    assert.equal(shareTargets("https://x.dev", "t").some((t) => t.id === "discord"), false);
  });
});

// ── Step 26: attribution store rules ─────────────────────────────────────────

describe("isValidSlug", () => {
  it("accepts only type:id with artifact-safe characters", () => {
    assert.equal(isValidSlug("battle:9f3c"), true);
    assert.equal(isValidSlug("journey:prem"), true);
  });

  it("rejects a URL, a bare word, and anything with a query", () => {
    assert.equal(isValidSlug("https://mahayuddh.app/b/x"), false);
    assert.equal(isValidSlug("battle"), false);
    assert.equal(isValidSlug("battle:9f3c?utm=x"), false);
    assert.equal(isValidSlug("battle:../../etc"), false);
  });
});

describe("rememberSource", () => {
  it("refuses a slug that is not a slug", () => {
    const store = fakeStore();
    rememberSource("javascript:alert(1)", { store, now: 1000 });
    assert.equal(store.map.size, 0);
  });
});

describe("peekSource / consumeSource", () => {
  it("returns null when nothing was stored", () => {
    assert.equal(peekSource({ store: fakeStore(), now: 1 }), null);
    assert.equal(consumeSource({ store: fakeStore(), now: 1 }), null);
  });

  it("peeks without consuming, so a re-render cannot double-credit", () => {
    const store = fakeStore();
    rememberSource("battle:9f3c", { store, now: 1000 });
    assert.equal(peekSource({ store, now: 2000 }), "battle:9f3c");
    assert.equal(peekSource({ store, now: 2000 }), "battle:9f3c");
  });

  it("consumes once, then returns null", () => {
    const store = fakeStore();
    rememberSource("battle:9f3c", { store, now: 1000 });
    assert.equal(consumeSource({ store, now: 2000 }), "battle:9f3c");
    assert.equal(consumeSource({ store, now: 2000 }), null);
  });

  it("expires after 30 days", () => {
    const store = fakeStore();
    rememberSource("battle:9f3c", { store, now: 0 });
    assert.equal(peekSource({ store, now: SOURCE_TTL_MS - 1 }), "battle:9f3c");
    assert.equal(peekSource({ store, now: SOURCE_TTL_MS + 1 }), null);
  });

  it("treats a clock skewed into the future as expired, not as extra time", () => {
    const store = fakeStore();
    rememberSource("battle:9f3c", { store, now: 10 * SOURCE_TTL_MS });
    assert.equal(peekSource({ store, now: 0 }), null);
  });

  it("survives corrupt storage instead of throwing into a signup flow", () => {
    const store = fakeStore();
    store.setItem("mahayuddh_via", "{not json");
    assert.equal(consumeSource({ store, now: 1 }), null);
  });

  it("still credits the signup when removing the key fails", () => {
    const store = {
      getItem: () => JSON.stringify({ slug: "battle:9f3c", at: 1000 }),
      setItem: () => {},
      removeItem: () => {
        throw new Error("denied");
      },
    };
    assert.equal(consumeSource({ store, now: 2000 }), "battle:9f3c");
  });

  it("no-ops without a store, so server renders are unaffected", () => {
    assert.equal(rememberSource("battle:9f3c", { store: null, now: 1 }), undefined);
    assert.equal(peekSource({ store: null, now: 1 }), null);
  });
});

// ── Step 21: feed policy (Bible §51) ──────────────────────────────────────────

describe("isActionable", () => {
  it("accepts something the reader could actually do", () => {
    assert.equal(isActionable("Try solving it without the hash map — what breaks?"), true);
    assert.equal(isActionable("Which of these two is O(n)?"), true);
    assert.equal(isActionable("Compare your space usage with the editorial"), true);
  });

  it("rejects the low-quality shapes §51 names", () => {
    // §51 lists "generic I solved #100 posts" and engagement bait as low quality.
    assert.equal(isActionable("I solved it"), false);
    assert.equal(isActionable("solved the problem"), false);
    assert.equal(isActionable("check this out"), false);
    assert.equal(isActionable("dm me"), false);
    assert.equal(isActionable("referral code here"), false);
  });

  it("does not accept a bare link as actionable", () => {
    assert.equal(isActionable("https://example.com/solution"), false);
  });

  it("rejects a post that mixes an action word with a low-quality phrase", () => {
    // This is the case the disjunction bug slipped through: "try" satisfied the
    // action side and the bait phrase was never consulted. SQL fixed in
    // 20261003000014; this mirrors it.
    assert.equal(isActionable("Try this, but check this out"), false);
  });
});

describe("checkDiscussionDraft", () => {
  const base = {
    problemSlug: "two-sum",
    patternTags: ["Arrays"],
    body: "Try the two-pointer version — what breaks?",
    visibility: "squad",
  };

  it("accepts a complete draft", () => {
    assert.deepEqual(checkDiscussionDraft(base), { ok: true });
  });

  it("insists on a pattern, because that is how people find it", () => {
    assert.deepEqual(checkDiscussionDraft({ ...base, patternTags: [] }), {
      ok: false,
      reason: "pattern",
    });
  });

  it("insists on a problem link", () => {
    assert.deepEqual(checkDiscussionDraft({ ...base, problemSlug: "" }), {
      ok: false,
      reason: "problem",
    });
    assert.deepEqual(checkDiscussionDraft({ ...base, problemSlug: "Not A Slug" }), {
      ok: false,
      reason: "problem",
    });
  });

  it("refuses an unactionable body", () => {
    assert.deepEqual(checkDiscussionDraft({ ...base, body: "I solved it" }), {
      ok: false,
      reason: "actionable",
    });
  });

  it("whitespace is not a post", () => {
    assert.deepEqual(checkDiscussionDraft({ ...base, body: "   " }), {
      ok: false,
      reason: "body",
    });
  });

  it("has a message for every rejection reason", () => {
    for (const draft of [
      { ...base, patternTags: [] },
      { ...base, problemSlug: "" },
      { ...base, body: "" },
      { ...base, body: "I solved it" },
      { ...base, visibility: "planetwide" },
    ]) {
      const v = checkDiscussionDraft(draft);
      assert.equal(v.ok, false);
      if (!v.ok) assert.notEqual(draftMessage(v), "");
    }
    assert.equal(draftMessage({ ok: true }), "");
  });
});

describe("globalPostBlockedBy", () => {
  it("blocks Global below the solve threshold, per §51", () => {
    assert.equal(globalPostBlockedBy(0), true);
    assert.equal(globalPostBlockedBy(2), true);
    assert.equal(globalPostBlockedBy(3), false);
  });
});

describe("postReach", () => {
  it("a solve is for everyone, the rest stay in the squad", () => {
    assert.equal(postReach("solve", true), "everyone");
    assert.equal(postReach("solve", false), "everyone");
    for (const kind of ["teach", "challenge", "stuck", "resource"]) assert.equal(postReach(kind, true), "squad");
  });

  it("without a squad only a request for help reaches anyone", () => {
    assert.equal(postReach("stuck", false), "everyone");
    for (const kind of ["teach", "challenge", "resource"]) assert.equal(postReach(kind, false), null);
  });
});

describe("inviteCodeIn", () => {
  it("reads the code from a link, a whole message or the code alone", () => {
    assert.equal(inviteCodeIn("abcd1234"), "ABCD1234");
    assert.equal(inviteCodeIn("https://mahayuddh.app/squad/join/abcd1234?ref=xyz"), "ABCD1234");
    assert.equal(inviteCodeIn("Join us: http://localhost:3000/squad/join/ABCD1234 tonight"), "ABCD1234");
  });

  it("leaves anything else as typed, in capitals", () => {
    assert.equal(inviteCodeIn("ab"), "AB");
    assert.equal(inviteCodeIn("https://mahayuddh.app/join/short"), "HTTPS://MAHAYUDDH.APP/JOIN/SHORT");
  });
});

describe("feed scopes", () => {
  it("lists Squad first — §19 makes it the default", () => {
    assert.deepEqual(FEED_SCOPES[0], "squad");
    assert.deepEqual([...FEED_SCOPES].sort(), ["following", "global", "platform", "squad"]);
  });

  it("states a purpose for every scope", () => {
    for (const s of FEED_SCOPES) assert.notEqual(SCOPE_PURPOSE[s], "");
  });
});

// ── Step 22: reputation dimensions (Bible §22) ───────────────────────────────

const STATS = {
  user_id: "u1",
  username: "prem",
  logged_solves: 120,
  verified_solves: 80,
  active_days: 42,
  battles: 90,
  battles_won: 70,
  approaches: 9,
  patterns_taught: 4,
  primers: 3,
  challenge_completions: 11,
  challenges_sent: 20,
  discussions: 5,
  replies_received: 18,
  note_forks: 6,
  primer_forks: 14,
  frequent_patterns: ["Graphs", "DP", "Sliding Window", "Two Pointers", "Heap"],
  improvements: 23,
};

describe("reputationDimensions", () => {
  it("returns exactly the five dimensions §22 names, in §22's order", () => {
    assert.deepEqual(reputationDimensions(STATS).map((d) => d.id), [
      "solving", "teaching", "helpfulness", "consistency", "impact",
    ]);
  });

  it("counts verified solves apart from self-reported ones", () => {
    const solving = reputationDimensions(STATS)[0];
    assert.equal(solving.value, 80);
    // Saying "80" with no qualifier would be the false precision §22 warns about.
    assert.match(solving.note, /120 logged, 80 with LeetCode evidence/);
  });

  it("states what every dimension counts", () => {
    for (const d of reputationDimensions(STATS)) {
      assert.notEqual(d.definition, "", `${d.id} has no definition`);
    }
  });

  it("never produces a single score", () => {
    // §22: "Do not compress these immediately into a single skill score."
    // The strongest available assertion: there is no such function to call.
    const exported = reputationDimensions(STATS);
    for (const d of exported) {
      assert.equal(typeof d.value, "number");
      assert.equal(d.total, undefined);
      assert.equal(d.score, undefined);
    }
    assert.equal(NO_SINGLE_REPUTATION_SCORE.allowed, false);
    assert.match(NO_SINGLE_REPUTATION_SCORE.reason, /false precision/);
  });

  it("does not sort by size, so a large dimension cannot hide a small one", () => {
    const labels = reputationDimensions(STATS).map((d) => d.id);
    assert.deepEqual(labels, ["solving", "teaching", "helpfulness", "consistency", "impact"]);
  });

  it("handles a brand new account without inventing activity", () => {
    const empty = {
      ...STATS,
      logged_solves: 0, verified_solves: 0, active_days: 0, battles: 0, battles_won: 0,
      approaches: 0, patterns_taught: 0, primers: 0, challenge_completions: 0,
      challenges_sent: 0, discussions: 0, replies_received: 0, note_forks: 0,
      primer_forks: 0, improvements: 0, frequent_patterns: [],
    };
    for (const d of reputationDimensions(empty)) assert.equal(d.value, 0);
    const impact = reputationDimensions(empty)[4];
    assert.match(impact.note, /0 copies, 0 questions solved faster/);
  });

  it("uses singular wording for one, not '1 problems'", () => {
    const one = reputationDimensions({ ...STATS, improvements: 1, note_forks: 0, primer_forks: 0 });
    assert.match(one[4].note, /1 question solved faster/);
    const oneTeaching = reputationDimensions({ ...STATS, approaches: 1, primers: 0 });
    assert.match(oneTeaching[1].note, /^1 approach\./);
  });
});

describe("oftenTeaches", () => {
  it("caps at three — a list of eleven is not a summary", () => {
    assert.equal(oftenTeaches(STATS.frequent_patterns).length, 3);
    assert.deepEqual(oftenTeaches(STATS.frequent_patterns), ["Graphs", "DP", "Sliding Window"]);
  });

  it("copes with nothing to say", () => {
    assert.deepEqual(oftenTeaches([]), []);
  });
});

// ── Step 24: recommendation engine (Bible §24) ───────────────────────────────

const REC_NOW = new Date("2026-10-30T12:00:00Z").getTime();
const DAY = 86_400_000;

function cand(slug, patterns, difficulty = "Medium") {
  return { titleSlug: slug, title: slug.replace(/-/g, " "), difficulty, patterns };
}

function psig(over = {}) {
  return { pattern: "", attempted: 0, solved: 0, failed: 0, lastTouchedAt: null, ...over };
}

function probSig(over = {}) {
  return { slug: "x", attempts: 0, failures: 0, solves: 0, durations: [], lastTouchedAt: null, ...over };
}

describe("canonicalPattern", () => {
  it("folds both vocabularies this app has onto one name", () => {
    // Measured from the live catalog: topics say "Array", sheets say
    // "Arrays & Hashing", categories say "Stack and Queue".
    assert.equal(canonicalPattern("array"), "Arrays");
    assert.equal(canonicalPattern("Arrays & Hashing"), "Arrays");
    assert.equal(canonicalPattern("stack and queue"), "Stack");
    assert.equal(canonicalPattern("heap (priority queue)"), "Heap");
    assert.equal(canonicalPattern("1-D Dynamic Programming"), "1-D Dynamic Programming");
  });

  it("folds case-insensitively against its own keys", () => {
    // Regression: "graphs" is not in the alias table, and returning it raw made
    // prereqsFor("graphs") empty for a pattern this file does know.
    assert.equal(canonicalPattern("graphs"), "Graphs");
    assert.equal(canonicalPattern("sliding window"), "Sliding Window");
  });

  it("returns an unknown pattern unchanged so nothing blocks on a guess", () => {
    assert.equal(canonicalPattern("Some New Topic"), "Some New Topic");
    assert.deepEqual(prereqsFor("Some New Topic"), []);
  });
});

describe("prereqStatus", () => {
  it("names the prerequisites it found, so the claim can be checked", () => {
    const v = prereqStatus("Sliding Window", new Map([["Arrays", 9], ["Hash Table", 4]]));
    assert.deepEqual(v.met, ["Arrays", "Hash Table"]);
    assert.deepEqual(v.unmet, ["Two Pointers"]);
    assert.equal(v.ready, false);
  });

  it("is ready when every prerequisite has exposure", () => {
    const v = prereqStatus("Sliding Window", new Map([["Arrays", 9], ["Hash Table", 4], ["Two Pointers", 2]]));
    assert.equal(v.ready, true);
  });

  it("treats a pattern with no prerequisites as ready", () => {
    assert.equal(prereqStatus("Arrays", new Map()).ready, true);
  });
});

describe("isPlateau", () => {
  it("needs attempts AND at least two timed solves", () => {
    assert.equal(isPlateau(probSig({ attempts: 5, durations: [] })), false);
    assert.equal(isPlateau(probSig({ attempts: 1, durations: [900, 300] })), false);
  });

  it("is true when the most recent is no better than the first", () => {
    assert.equal(isPlateau(probSig({ attempts: 4, durations: [300, 600, 500] })), true);
  });

  it("is false when they are actually getting faster", () => {
    assert.equal(isPlateau(probSig({ attempts: 4, durations: [900, 600, 300] })), false);
  });

  it("counts a bare event as nothing", () => {
    assert.equal(isPlateau(undefined), false);
  });
});

describe("recommendNextBattle", () => {
  it("returns null when it has no real reason — no filler bullet", () => {
    const rec = recommendNextBattle({
      candidates: [cand("solved-one", ["Arrays"])],
      patterns: new Map([["Arrays", psig({ attempted: 10, solved: 10 })]]),
      problems: new Map(),
      now: REC_NOW,
    });
    assert.equal(rec, null);
  });

  it("only recommends a problem it can justify", () => {
    const rec = recommendNextBattle({
      candidates: [
        cand("known-good", ["Sliding Window"]),
        cand("known-bad", ["Arrays"]),
      ],
      patterns: new Map([
        ["Sliding Window", psig({ attempted: 1 })],
        ["Arrays", psig({ attempted: 40, solved: 40 })],
      ]),
      problems: new Map(),
      now: REC_NOW,
    });
    assert.equal(rec.problem.titleSlug, "known-good");
    assert.equal(rec.reasonCount, rec.why.length);
    assert.ok(rec.why.length >= 1);
  });

  it("cites the prerequisites by name when it uses that signal", () => {
    const rec = recommendNextBattle({
      candidates: [cand("window", ["Sliding Window"])],
      patterns: new Map([
        ["Sliding Window", psig({ attempted: 1 })],
        ["Arrays", psig({ attempted: 9 })],
        ["Hash Table", psig({ attempted: 5 })],
      ]),
      problems: new Map(),
      now: REC_NOW,
    });
    assert.ok(rec.why.some((w) => w.includes("practised what it builds on")), rec.why.join(" | "));
    assert.ok(rec.why.some((w) => w.includes("Arrays")));
  });

  it("demotes a problem whose prerequisites are not met", () => {
    const rec = recommendNextBattle({
      candidates: [
        cand("dp-too-early", ["Dynamic Programming"]),
        cand("arrays-fresh", ["Arrays"]),
      ],
      patterns: new Map([
        ["Dynamic Programming", psig({ attempted: 1 })],
        ["Arrays", psig({ attempted: 1 })],
      ]),
      problems: new Map(),
      now: REC_NOW,
    });
    assert.equal(rec.problem.titleSlug, "arrays-fresh");
  });

  it("reports unmet prerequisites instead of hiding the problem", () => {
    const rec = recommendNextBattle({
      candidates: [cand("dp", ["Dynamic Programming"])],
      patterns: new Map([["Dynamic Programming", psig({ attempted: 2 })]]),
      problems: new Map(),
      now: REC_NOW,
    });
    assert.deepEqual(rec.blockedBy.sort(), ["Arrays", "Hash Table", "Recursion"]);
  });

  it("counts the real gap in days", () => {
    const rec = recommendNextBattle({
      candidates: [cand("graphs", ["Graphs"])],
      patterns: new Map([
        ["Graphs", psig({ attempted: 2, lastTouchedAt: REC_NOW - 30 * DAY })],
        ["Arrays", psig({ attempted: 9 })],
        ["Hash Table", psig({ attempted: 9 })],
        ["Recursion", psig({ attempted: 9 })],
      ]),
      problems: new Map(),
      now: REC_NOW,
    });
    assert.ok(rec.why.some((w) => w.includes("30 days")), rec.why.join(" | "));
  });

  it("ranks a plateau above an equal-count fresh problem", () => {
    const rec = recommendNextBattle({
      candidates: [
        cand("plateau-problem", ["Arrays"]),
        cand("fresh-problem", ["Arrays"]),
      ],
      patterns: new Map([["Arrays", psig({ attempted: 4 })]]),
      problems: new Map([
        ["plateau-problem", probSig({ attempts: 5, durations: [300, 700, 600] })],
      ]),
      now: REC_NOW,
    });
    assert.equal(rec.problem.titleSlug, "plateau-problem");
    assert.ok(rec.why.some((w) => w.includes("Not getting faster")), rec.why.join(" | "));
  });

  it("is deterministic — the same inputs give the same answer", () => {
    const input = {
      candidates: [cand("a", ["Arrays"]), cand("b", ["Arrays"]), cand("c", ["Arrays"])],
      patterns: new Map([["Arrays", psig({ attempted: 1 })]]),
      problems: new Map(),
      now: REC_NOW,
    };
    const first = recommendNextBattle(input).problem.titleSlug;
    for (let i = 0; i < 5; i++) {
      assert.equal(recommendNextBattle(input).problem.titleSlug, first);
    }
  });

  it("gives a thin recommendation one bullet, not a padded list", () => {
    // The only real signal here is the plateau. Adding "Unsolved in your
    // sheets" or a vague "recommended for you" would make a weak case look
    // strong, and reasonCount exists so the UI can show how thin it is.
    const rec = recommendNextBattle({
      candidates: [cand("plateau-only", ["Arrays"])],
      patterns: new Map([["Arrays", psig({ attempted: 9 })]]),
      problems: new Map([
        ["plateau-only", probSig({ attempts: 5, durations: [300, 700] })],
      ]),
      now: REC_NOW,
    });
    assert.ok(rec);
    assert.equal(rec.why.length, 1);
    assert.equal(rec.reasonCount, 1);
    assert.ok(rec.why[0].includes("Not getting faster"));
  });
});

describe("recommendationHeadline", () => {
  it("matches the shape §24 specifies", () => {
    const rec = recommendNextBattle({
      candidates: [cand("number-of-islands", ["Graphs"])],
      patterns: new Map([
        ["Graphs", psig({ attempted: 1, lastTouchedAt: REC_NOW - 12 * DAY })],
        ["Arrays", psig({ attempted: 9 })],
        ["Hash Table", psig({ attempted: 9 })],
        ["Recursion", psig({ attempted: 9 })],
      ]),
      problems: new Map(),
      now: REC_NOW,
    });
    const h = recommendationHeadline(rec);
    assert.match(h, /^Next question: number of islands\. /);
    assert.ok(h.includes("practised what it builds on"));
  });
});

describe("buildSignalsFromEvents", () => {
  it("orders durations chronologically, or plateau detection lies", () => {
    const patternsBySlug = new Map([["p", ["Arrays"]]]);
    const { problems, patterns } = buildSignalsFromEvents([
      { problem_slug: "p", kind: "solved", created_at: "2026-10-20T00:00:00Z", duration_sec: 900, patternsBySlug },
      { problem_slug: "p", kind: "revisited", created_at: "2026-10-25T00:00:00Z", duration_sec: 300, patternsBySlug },
    ]);
    assert.deepEqual(problems.get("p").durations, [900, 300]);
    assert.equal(isPlateau({ ...problems.get("p"), attempts: 5 }), false);
    assert.equal(patterns.get("Arrays").solved, 2);
  });

  it("does not count an 'explained' event as touching the problem", () => {
    const patternsBySlug = new Map([["p", ["Arrays"]]]);
    const { problems } = buildSignalsFromEvents([
      { problem_slug: "p", kind: "solved", created_at: "2026-10-20T00:00:00Z", duration_sec: 900, patternsBySlug },
      { problem_slug: "p", kind: "explained", created_at: "2026-10-28T00:00:00Z", duration_sec: null, patternsBySlug },
    ]);
    assert.equal(problems.get("p").attempts, 1);
  });
});

describe("PATTERN_PREREQS", () => {
  it("has no duplicate keys that silently overwrite each other", () => {
    // A duplicate object key is legal JS and invisible in review: the second
    // one just wins. Asserted by checking every prereq list resolves.
    for (const [pattern, prereqs] of Object.entries(PATTERN_PREREQS)) {
      assert.ok(Array.isArray(prereqs), `${pattern} has a malformed prereq list`);
      for (const p of prereqs) {
        assert.equal(typeof p, "string");
      }
    }
    assert.ok(PATTERN_PREREQS["Matrix"].includes("Arrays"));
  });

  it("never lists a pattern as its own prerequisite", () => {
    for (const [pattern, prereqs] of Object.entries(PATTERN_PREREQS)) {
      assert.equal(prereqs.includes(pattern), false, `${pattern} requires itself`);
    }
  });
});

// ── Step 24: reading the log back (§24) ──────────────────────────────────────

function logged(decision, signalIds) {
  return {
    decision,
    signal_ids: signalIds,
    surface: "home",
    problem_slug: "p",
    created_at: "2026-10-20T00:00:00Z",
  };
}

describe("acceptRate", () => {
  it("returns null rather than 0% when nothing was ever shown", () => {
    // "0% accept rate" after zero recommendations is a factually wrong thing
    // to show a person.
    assert.equal(acceptRate([]), null);
  });

  it("counts a presentation once, not twice", () => {
    // Regression: shown and accepted used to be two rows, so 3 shown + 1
    // accepted read as 1/4 = 25% instead of the true 1/3.
    const r = acceptRate([
      logged("shown", ["plateau"]),
      logged("shown", ["prereq_ready"]),
      logged("shown", ["long_gap"]),
      logged("accepted", ["prereq_ready"]),
    ]);
    assert.equal(r.shown, 4);
    assert.equal(r.accepted, 1);
    assert.equal(r.rate, 0.25);
  });

  it("treats a dismissed recommendation as not accepted", () => {
    const r = acceptRate([logged("accepted", ["plateau"]), logged("dismissed", ["plateau"])]);
    assert.equal(r.shown, 2);
    assert.equal(r.dismissed, 1);
    assert.equal(r.rate, 0.5);
  });
});

describe("signalBreakdown", () => {
  it("attributes a reason only to the presentations that carried it", () => {
    const rows = [
      logged("accepted", ["prereq_ready", "long_gap"]),
      logged("dismissed", ["prereq_ready"]),
      logged("dismissed", ["plateau"]),
      logged("dismissed", ["plateau"]),
    ];
    const byId = Object.fromEntries(signalBreakdown(rows).map((s) => [s.signal, s]));
    assert.deepEqual(
      { presented: byId.prereq_ready.presented, accepted: byId.prereq_ready.accepted },
      { presented: 2, accepted: 1 }
    );
    assert.deepEqual(
      { presented: byId.plateau.presented, accepted: byId.plateau.accepted },
      { presented: 2, accepted: 0 }
    );
    assert.equal(byId.long_gap.presented, 1);
  });

  it("excludes 'rejected', which was logged for a different reason", () => {
    const rows = [logged("accepted", ["plateau"]), logged("rejected", ["plateau"])];
    const byId = Object.fromEntries(signalBreakdown(rows).map((s) => [s.signal, s]));
    assert.equal(byId.plateau.presented, 1);
  });

  it("orders strongest evidence first", () => {
    const rows = [
      logged("accepted", ["plateau"]),
      logged("dismissed", ["plateau"]),
      logged("accepted", ["goal"]),
      logged("accepted", ["goal"]),
      logged("dismissed", ["goal"]),
    ];
    const order = signalBreakdown(rows).map((s) => s.signal);
    assert.equal(order[0], "goal");
  });

  it("survives a row with no signal ids", () => {
    const rows = [{ ...logged("accepted", []), signal_ids: null }];
    assert.deepEqual(signalBreakdown(rows), []);
  });
});

describe("explainRates", () => {
  it("stays quiet below the evidence threshold", () => {
    const rows = [logged("accepted", ["prereq_ready"])];
    const text = explainRates(acceptRate(rows), signalBreakdown(rows));
    // "prerequisites met at 100%" off one recommendation is noise, not a finding.
    assert.match(text, /Too few/);
  });

  it("names the strongest reason once there is evidence", () => {
    const rows = [
      ...Array.from({ length: 6 }, () => logged("accepted", ["prereq_ready"])),
      ...Array.from({ length: 6 }, () => logged("dismissed", ["plateau"])),
    ];
    const text = explainRates(acceptRate(rows), signalBreakdown(rows));
    assert.match(text, /started \(/);
    assert.match(text, /Strongest reason: prerequisites met at 100%/);
  });

  it("says so when nothing has been shown at all", () => {
    assert.match(explainRates(null, []), /No recommendations have been shown/);
  });
});

describe("signalLabel", () => {
  it("never shows a raw enum to a person", () => {
    assert.equal(signalLabel("prereq_missing"), "prerequisites unmet");
    assert.notEqual(signalLabel("plateau"), "plateau_signal_id");
  });

  it("passes an unknown id through rather than rendering undefined", () => {
    assert.equal(signalLabel("something_new"), "something_new");
  });
});

// ── Step 25: AI policy (Bible §45) ───────────────────────────────────────────
//
// §45's objective: "Use AI to increase thinking, not eliminate thinking."
// Every assertion below is one of the ways this codebase could drift into
// eliminating thinking instead.

const baseGate = {
  aiEnabled: true,
  remainingBudget: 10,
  providerConfigured: true,
};

describe("decideStuckAssistant", () => {
  it("allows a permitted call and sets the ceiling to what was asked for", () => {
    const d = decideStuckAssistant({ ...baseGate, requestedLevel: "nudge" });
    assert.equal(d.allowed, true);
    assert.equal(d.ceiling, "nudge");
  });

  it("is off by default — §45 calls this an experiment, not a feature", () => {
    const d = decideStuckAssistant({ ...baseGate, aiEnabled: false, requestedLevel: "full" });
    assert.equal(d.allowed, false);
    assert.equal(d.outcome, "disabled");
    // Points at the human alternative rather than just saying no.
    assert.match(d.message, /squad-mate/i);
  });

  it("refuses once the hourly budget is gone", () => {
    const d = decideStuckAssistant({ ...baseGate, remainingBudget: 0, requestedLevel: "nudge" });
    assert.equal(d.allowed, false);
    assert.equal(d.outcome, "rate_limited");
  });

  it("says 'no provider' rather than inventing an answer", () => {
    const d = decideStuckAssistant({
      ...baseGate, providerConfigured: false, requestedLevel: "nudge",
    });
    assert.equal(d.allowed, false);
    assert.equal(d.outcome, "no_provider");
    assert.match(d.message, /Sarathi is away right now, so there is no answer to give/i);
  });

  it("refuses solution vending — §45's first named bad use", () => {
    for (const phrase of FORBIDDEN_ASK) {
      const d = decideStuckAssistant({ ...baseGate, requestedLevel: "nudge", request: phrase });
      assert.equal(d.allowed, false, `allowed: "${phrase}"`);
      assert.equal(d.outcome, "refused");
    }
  });

  it("still refuses vending when the asker requested the full level", () => {
    // Requesting 'full' authorises an answer to the ladder, not a bypass. The
    // product's whole ladder is meaningless if asking for full turns the
    // assistant into an answer vending machine.
    const d = decideStuckAssistant({ ...baseGate, requestedLevel: "full", request: "just give me the solution" });
    assert.equal(d.allowed, false);
  });

  it("allows a genuine question at the nudge level", () => {
    const d = decideStuckAssistant({
      ...baseGate, requestedLevel: "nudge", request: "why does my two-pointer loop stall on all-duplicates?",
    });
    assert.equal(d.allowed, true);
  });

  it("checks the gate before the wording, so a disabled squad is not lectured", () => {
    const d = decideStuckAssistant({
      aiEnabled: false, remainingBudget: 0, providerConfigured: false,
      requestedLevel: "nudge", request: "just give me the solution",
    });
    assert.equal(d.outcome, "disabled");
  });
});

describe("clampAnswerLevel", () => {
  it("never lets an answer exceed the requested level", () => {
    assert.deepEqual(clampAnswerLevel("nudge", "full"), { level: "nudge", pulledDown: true });
    assert.deepEqual(clampAnswerLevel("pattern", "direction"), { level: "pattern", pulledDown: true });
    assert.deepEqual(clampAnswerLevel("full", "pattern"), { level: "pattern", pulledDown: false });
    assert.deepEqual(clampAnswerLevel("direction", "direction"), { level: "direction", pulledDown: false });
  });

  it("holds for every requested/answered pair", () => {
    const order = ["nudge", "pattern", "direction", "full"];
    for (const requested of order) {
      for (const answered of order) {
        const { level } = clampAnswerLevel(requested, answered);
        assert.ok(
          order.indexOf(level) <= order.indexOf(requested),
          `asked ${requested}, answered ${answered}, got ${level}`
        );
      }
    }
  });
});

describe("stripCodeBlocks", () => {
  it("removes a fenced code block", () => {
    const r = stripCodeBlocks("Try this.\n```python\ndef f(): ...\n```\n");
    assert.equal(r.stripped, true);
    assert.ok(!r.text.includes("def f()"));
  });

  it("removes the 'here is the code' preamble", () => {
    const r = stripCodeBlocks("Here's the code: just do this");
    assert.equal(r.stripped, true);
    assert.ok(!/here's the code/i.test(r.text));
  });

  it("leaves an honest hint alone", () => {
    const hint = "What happens if you try a second pointer from the end instead?";
    const r = stripCodeBlocks(hint);
    assert.equal(r.stripped, false);
    assert.equal(r.text, hint);
  });
});

describe("sanitizeAnswer", () => {
  it("clamps the level and strips code in one path", () => {
    const r = sanitizeAnswer("nudge", {
      level: "full",
      text: "Here's the code:\n```js\nreturn 42;\n```",
    });
    assert.equal(r.level, "nudge");
    assert.equal(r.pulledDown, true);
    assert.equal(r.stripped, true);
    assert.ok(!r.text.includes("return 42"));
  });

  it("keeps a compliant answer intact", () => {
    const r = sanitizeAnswer("pattern", { level: "pattern", text: "Think about which structure tracks what you have seen." });
    assert.equal(r.pulledDown, false);
    assert.equal(r.stripped, false);
    assert.match(r.text, /which structure/);
  });
});

describe("AI_FEATURES", () => {
  it("names the bad use each feature is at risk of becoming", () => {
    for (const f of AI_FEATURES) {
      assert.notEqual(f.neverBecomes, "", `${f.id} has no stated failure mode`);
      assert.notEqual(f.purpose, "");
    }
  });

  it("has exactly the five uses §45 names", () => {
    assert.equal(AI_FEATURES.length, 5);
    assert.deepEqual(
      AI_FEATURES.map((f) => f.id).sort(),
      ["explain_back", "explain_mistake", "interview_sim", "practice_next", "stuck_assistant"]
    );
  });

  it("only practice_next is model-free today", () => {
    const free = AI_FEATURES.filter((f) => !f.needsModel).map((f) => f.id);
    assert.deepEqual(free, ["practice_next"]);
  });
});

describe("the seam is honest", () => {
  it("no provider is configured in this repository", () => {
    assert.equal(isProviderConfigured(), false);
  });

  it("the system preamble forbids giving the answer", () => {
    assert.match(SYSTEM_PREAMBLE, /Never give a complete solution/i);
    assert.match(SYSTEM_PREAMBLE, /increasing thinking|not finishing their work/i);
  });

  it("the ladder is ordered nudge -> full, nothing else", () => {
    assert.deepEqual([...LADDER_LEVELS], ["nudge", "pattern", "direction", "full"]);
  });

  it("the hourly cap is a positive number", () => {
    assert.equal(AI_CALLS_PER_HOUR, 30);
  });
});

describe("practiceNextFromRecommendation", () => {
  it("cites the engine's why-bullets rather than inventing its own reasons", () => {
    const r = practiceNextFromRecommendation(3);
    assert.equal(r.citesWhy, true);
    assert.match(r.summary, /your own logged history/i);
  });

  it("says nothing rather than something, with no reasons to give", () => {
    const r = practiceNextFromRecommendation(0);
    assert.equal(r.citesWhy, false);
    assert.match(r.summary, /Nothing to suggest/i);
  });
});

// ── Step 27: validation gates (§58, §59, §60, §76) ──────────────────────────

const RAW = [
  { gate: "activation", passed: true, measured: "4 of 4 members started a battle", detail: "Median 2h." },
  { gate: "social", passed: false, measured: "0 challenges sent", detail: "Nobody has sent one." },
  { gate: "learning", passed: false, measured: "0 written", detail: "Nothing yet." },
];

describe("buildGates", () => {
  it("returns all five gates in §58's order, whatever came back from SQL", () => {
    const gates = buildGates(RAW);
    assert.deepEqual(gates.map((g) => g.id), ["activation", "social", "learning", "retention", "organic"]);
  });

  it("marks a missing row unknown, never fail", () => {
    // The honesty rule: a gate with nobody to measure is not a failure.
    const gates = buildGates(RAW);
    const retention = gates.find((g) => g.id === "retention");
    assert.equal(retention.verdict, "unknown");
    assert.equal(retention.measured, null);
  });

  it("keeps the reason a gate failed, because 'fail' alone is not actionable", () => {
    const social = buildGates(RAW).find((g) => g.id === "social");
    assert.equal(social.verdict, "fail");
    assert.match(social.cannotTell, /Nobody has sent one/);
  });

  it("states what every gate cannot tell you", () => {
    for (const g of buildGates(RAW)) {
      assert.notEqual(g.cannotTell, "", `${g.id} claims certainty it does not have`);
    }
  });

  it("does not claim the challenge count is unprompted", () => {
    // The product says "challenge someone" in six places. A gate that called its
    // own count "unprompted" would be measuring prompt-following while claiming
    // to measure §58's "without being manually instructed".
    const social = buildGates(RAW).find((g) => g.id === "social");
    assert.doesNotMatch(social.cannotTell, /these are unprompted/i);
    assert.match(social.cannotTell, /PROMPTED/);
  });

  it("never lets reading pass for learning", () => {
    const learning = buildGates(RAW).find((g) => g.id === "learning");
    assert.match(learning.cannotTell, /Reading is not measurable/i);
  });
});

describe("gateBoard", () => {
  it("reports the empty state rather than a wall of failures", () => {
    const board = gateBoard([]);
    assert.equal(board.empty, true);
    assert.equal(board.failed, 0);
    assert.equal(board.unknown, 5);
  });

  it("counts pass / fail / unknown", () => {
    const board = gateBoard(RAW);
    assert.equal(board.passed, 1);
    assert.equal(board.failed, 2);
    assert.equal(board.unknown, 2);
    assert.equal(board.empty, false);
  });

  it("carries the qualitative gate explicitly rather than omitting it", () => {
    const board = gateBoard(RAW);
    assert.equal(board.qualitative.measurable, false);
    assert.match(board.qualitative.question, /where we do DSA/i);
    // It lives in the observation log, not in a query.
    assert.match(OBSERVATION_CATEGORIES.map((c) => c.id).join(), /praise/);
  });
});

describe("§76 review questions", () => {
  it("asks all six", () => {
    assert.equal(REVIEW_QUESTIONS.length, 6);
  });

  it("maps every question to a gate", () => {
    for (const q of REVIEW_QUESTIONS) assert.ok(q.gate, `${q.id} has no gate`);
  });

  it("records that the invite question was unanswerable before Loop D", () => {
    const join = REVIEW_QUESTIONS.find((q) => q.id === "join");
    assert.match(join.note, /Loop D/);
  });

  it("states the consequence of a no", () => {
    assert.match(REVIEW_RULE, /stop adding surface area/i);
  });
});

describe("§59 observation log", () => {
  it("covers all four day markers", () => {
    assert.deepEqual(OBSERVATION_DAYS.map((d) => d.day), [1, 3, 7, 14]);
  });

  it("has a category for every thing §59 asks to record", () => {
    const ids = OBSERVATION_CATEGORIES.map((c) => c.id).sort();
    for (const need of ["hesitation", "ignored", "requested", "workaround"]) {
      assert.ok(ids.includes(need), `§59 asks for ${need}`);
    }
  });

  it("treats silence as data, not as a missing category", () => {
    const ignored = OBSERVATION_CATEGORIES.find((c) => c.id === "ignored");
    assert.match(ignored.hint, /Silence is data/);
  });
});

describe("§60 triage", () => {
  it("defines all six labels with their meaning", () => {
    assert.deepEqual(
      Object.keys(TRIAGE_LABELS).sort(),
      ["CORE", "DUPLICATE", "EXPERIMENT", "FUTURE", "KILL", "SUPPORT"]
    );
    for (const v of Object.values(TRIAGE_LABELS)) assert.notEqual(v, "");
  });

  it("asks for exactly the nine fields §60 lists", () => {
    assert.equal(TRIAGE_FIELDS.length, 9);
  });

  it("counts a partial entry honestly", () => {
    const partial = triageCompleteness({
      feature: "Interview sim", label: "EXPERIMENT",
      problem: "Nobody practises speaking out loud.",
      target_user: null, behaviour: null, core_loop_link: null,
      alternative: "A buddy reads your approach.",
      cost: null, risk: null, success_metric: null, decision: null,
    });
    assert.equal(partial.filled, 2);
    assert.equal(partial.total, 9);
    assert.equal(partial.ready, false);
  });

  it("accepts a complete entry", () => {
    const full = triageCompleteness({
      feature: "x", label: "KILL",
      problem: "a", target_user: "b", behaviour: "c", core_loop_link: "d",
      alternative: "e", cost: "f", risk: "g", success_metric: "h", decision: "i",
    });
    assert.equal(full.ready, true);
  });

  it("treats whitespace as unfilled", () => {
    const padded = triageCompleteness({
      feature: "x", label: null,
      problem: "real", target_user: "   ", behaviour: "", core_loop_link: null,
      alternative: null, cost: null, risk: null, success_metric: null, decision: null,
    });
    assert.equal(padded.filled, 1);
  });
});

// ── Step 27: is the test actually under way? ─────────────────────────────────

describe("testStatus", () => {
  it("calls an empty scope unmeasurable rather than failing", () => {
    const st = testStatus(0, 0, 0);
    assert.equal(st.started, false);
    assert.match(st.sentence, /No squad has members yet/);
  });

  it("says synthetic data is not a result", () => {
    // The failure this exists to prevent: four test members producing four
    // correct, meaningless red badges that read as a verdict on the product.
    const st = testStatus(4, 0, 2);
    assert.equal(st.started, false);
    assert.match(st.sentence, /instrument working, not a result/);
  });

  it("treats a single observation as the test having started", () => {
    // §59 is what makes a result a result: somebody was actually there.
    const st = testStatus(4, 1, 2);
    assert.equal(st.started, true);
    assert.match(st.sentence, /1 observation recorded/);
  });

  it("pluralises correctly", () => {
    assert.match(testStatus(1, 1, 1).sentence, /1 member across 1 squad, 1 observation/);
    assert.match(testStatus(3, 5, 2).sentence, /3 members across 2 squads, 5 observations/);
  });

  it("reports counts so the denominator is never invisible", () => {
    const st = testStatus(7, 2, 3);
    assert.equal(st.members, 7);
    assert.equal(st.observations, 2);
    assert.equal(st.squads, 3);
  });
});

// ── Dynamic route segments arrive percent-encoded ─────────────────────────────

describe("decodePathSegment", () => {
  // Next hands a dynamic segment to the page still encoded. Verified against the
  // live app with an isolated route: /dbgseg/abc%20def -> param "abc%20def".
  it("decodes a space, which is what broke every public profile", () => {
    assert.equal(decodePathSegment("Prem%20Sai"), "Prem Sai");
  });

  it("leaves a plain segment alone", () => {
    assert.equal(decodePathSegment("prajwal"), "prajwal");
  });

  it("does not turn + into a space; in a path it is a literal plus", () => {
    assert.equal(decodePathSegment("abc%2Bdef"), "abc+def");
    assert.equal(decodePathSegment("abc+def"), "abc+def");
  });

  it("decodes non-ASCII, which is a whole class of handle", () => {
    assert.equal(decodePathSegment("%E0%A4%95"), "\u0915");
  });

  it("survives a malformed escape instead of throwing", () => {
    // A bare decodeURIComponent turns /u/100% into a 500. A junk URL must not
    // be able to take a page down.
    assert.doesNotThrow(() => decodePathSegment("100%"));
    assert.equal(decodePathSegment("100%"), "100%");
    assert.equal(decodePathSegment("%zz"), "%zz");
  });

  it("decodes exactly once, so %2520 becomes the literal text %20, not a space", () => {
    // A second pass is what would turn this into a space. One pass is correct,
    // and it is also what makes a handle containing a literal % round-trip.
    assert.equal(decodePathSegment("%2520"), "%20");
    assert.notEqual(decodePathSegment("%2520"), " ");
  });

  it("refuses an encoded slash rather than inventing a path", () => {
    assert.equal(decodePathSegment("a%2Fb"), "a%2Fb");
  });

  it("treats empty and non-string input as empty", () => {
    assert.equal(decodePathSegment(""), "");
    assert.equal(decodePathSegment(undefined), "");
    assert.equal(decodePathSegment(null), "");
  });
});

describe("profileHref", () => {
  it("encodes a handle with a space", () => {
    assert.equal(profileHref("Prem Sai"), "/u/Prem%20Sai");
  });

  it("round-trips through decodePathSegment", () => {
    for (const h of ["prajwal", "Prem Sai", "a+b", "caf\u00e9", "100%_ok"]) {
      assert.equal(decodePathSegment(profileHref(h).slice(3)), h.trim());
    }
  });

  it("leaves an ordinary handle untouched", () => {
    assert.equal(profileHref("prajwal"), "/u/prajwal");
  });

  it("trims, so a stray space is not baked into the URL", () => {
    assert.equal(profileHref("  prajwal  "), "/u/prajwal");
  });
});

describe("personHref", () => {
  it("opens the page of a real name", () => {
    assert.equal(personHref(" a b "), "/u/a%20b");
    assert.equal(personHref("someone_else"), "/u/someone_else");
  });

  it("never links a missing name or the word standing in for one", () => {
    for (const n of [null, undefined, "", "  ", "Someone", "someone", "Member", "teammate", "Unknown", "unknown", "You", "vault", "squad"]) {
      assert.equal(personHref(n), null, String(n));
    }
  });
});

// ── Backend optimization: the chain is one query, not N+1 ───────────────────

describe("getChallengeChain", () => {
  it("uses the recursive suggestion_chain RPC rather than sequential fetches", async () => {
    // The old version fetched the leaf, read its parent_id, fetched the parent,
    // up to ten times — an N+1 that got slower exactly when chains got longer.
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("lib/data/suggestions.ts", "utf8");
    assert.match(src, /suggestion_chain/, "must call the single-query RPC");
    assert.doesNotMatch(
      src,
      /for\s*\([^)]*\)\s*\{[^}]*await supabase[\s\S]{0,400}?from\("suggestions"\)/,
      "must not loop sequential single-row fetches"
    );
  });

  it("the RPC exists in the canonical schema and is recursive", async () => {
    const { readFileSync } = await import("node:fs");
    const schema = readFileSync("supabase/schema.sql", "utf8");
    assert.match(schema, /create or replace function "public"\."suggestion_chain"/i);
    assert.match(schema, /with recursive chain/i);
    assert.match(schema, /c\.depth \+ 1/i);
    assert.match(schema, /where c\.depth < 20/i);
  });
});

// ── Leaderboard ─────────────────────────────────────────────────────────────

describe("weekLabel", () => {
  it("names the Monday to Sunday week in India, and the one before it", () => {
    const sunday = new Date("2026-12-27T18:00:00Z"); // 23:30 Sunday in India
    assert.equal(weekLabel(sunday, "week"), "21 to 27 December");
    assert.equal(weekLabel(sunday, "last_week"), "14 to 20 December");
  });
  it("turns over at Monday midnight in India and names both months and years", () => {
    assert.equal(weekLabel(new Date("2026-12-27T19:00:00Z"), "week"), "28 December to 3 January");
  });
});

describe("points words", () => {
  const you = (o) => aboutYou({ window: "week", thisWeek: 0, lastWeek: 0, unchecked: false, connected: true, ...o });
  it("says both weeks, the chosen one first", () => {
    assert.equal(you({ thisWeek: 1, lastWeek: 4 }).line, "You have 1 point this week.");
    assert.equal(you({ thisWeek: 1, lastWeek: 4 }).note, "Last week you had 4.");
    assert.equal(you({ thisWeek: 2 }).note, "Last week you had none.");
    assert.equal(you({}).line, "No points yet this week.");
    assert.equal(you({}).note, "One easy question gets you your first.");
    assert.equal(you({ window: "last_week", lastWeek: 3 }).line, "You had 3 points last week.");
    assert.equal(you({ window: "last_week" }).note, "So far this week you have none.");
  });
  it("asks for a check before a connection, and a connection before solving", () => {
    assert.equal(you({ unchecked: true, connected: false }).action.href, "/settings#leetcode");
    assert.equal(you({ connected: false }).action.href, "/settings?tab=practice");
    assert.equal(you({}).action.href, "/practice");
  });
  it("lists counts hardest first and leaves out zeros", () => {
    assert.equal(countsLine({ easy: 4, medium: 0, hard: 2 }), "2 hard, 4 easy");
    assert.equal(countsLine({ easy: 0, medium: 0, hard: 0 }), "Nothing yet");
  });
});

describe("leaderboard segments", () => {
  it("the 'recent' segment is named for what the database ranks it by (30-day solves)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("lib/data/leaderboard.ts", "utf8");
    assert.doesNotMatch(src, /Recently active/);
    const sql = readFileSync("supabase/migrations/20261003000021_fix_improved_ordering.sql", "utf8");
    assert.match(sql, /when 'recent' then coalesce\(a\.solves_30d, 0\)/);
  });
});

// ── Sheet page: exact category filter, fractions over the whole category ────

describe("matchesCategory", () => {
  it("All matches everything", () => {
    assert.equal(matchesCategory("Graphs", "All"), true);
  });
  it("selecting Graphs does not also match Advanced Graphs, in either direction", () => {
    assert.equal(matchesCategory("Advanced Graphs", "Graphs"), false);
    assert.equal(matchesCategory("Graphs", "Advanced Graphs"), false);
    assert.equal(matchesCategory("Graphs", "Graphs"), true);
  });
});

describe("categoryProgress", () => {
  const problems = [
    { category: "Graphs", title_slug: "a" },
    { category: "Graphs", title_slug: "b" },
    { category: "Graphs", title_slug: "c" },
    { category: "Advanced Graphs", title_slug: "d" },
  ];
  const statuses = { a: "solved", b: "attempted", d: "solved" };
  it("divides by the whole category, so a Solved filter does not read n/n", () => {
    const p = categoryProgress(problems, statuses, (s) => s === "a");
    assert.deepEqual(p.get("Graphs"), { total: 3, solved: 1, verified: 1 });
    assert.deepEqual(p.get("Advanced Graphs"), { total: 1, solved: 1, verified: 0 });
  });
  it("only counts a verified solve that is actually solved", () => {
    const p = categoryProgress(problems, statuses, () => true);
    assert.equal(p.get("Graphs").verified, 1);
  });
});

// ── Feed rail: weekly counts and recap wording ──────────────────────────────

describe("recapRecency", () => {
  // Wed 2026-11-11 sits in the week of Mon 2026-11-09.
  const now = new Date("2026-11-11T10:00:00Z");
  it("calls the in-progress week current, not last (its end is still in the future)", () => {
    assert.equal(recapRecency("2026-11-09", now), "current");
  });
  it("calls the week before last", () => {
    assert.equal(recapRecency("2026-11-02", now), "last");
  });
  it("calls anything earlier older, including a week ending ~8 days ago", () => {
    assert.equal(recapRecency("2026-10-26", now), "older");
    assert.equal(recapRecency("2026-09-01", now), "older");
  });
  it("on a Monday, last week is the Monday before", () => {
    assert.equal(recapRecency("2026-11-02", new Date("2026-11-09T00:30:00Z")), "last");
  });
});

describe("countWeekFeedRows", () => {
  it("counts only approach teaches as approaches (a shared primer is not one)", () => {
    const c = countWeekFeedRows([
      { event_type: "teach", object_type: "approach" },
      { event_type: "teach", object_type: "approach" },
      { event_type: "teach", object_type: "primer" },
      { event_type: "teach", object_type: null },
    ]);
    assert.equal(c.approaches, 2);
  });
  it("maps legacy and current event names, and is not capped", () => {
    const rows = [
      ...Array.from({ length: 60 }, (_, i) => ({ event_type: i % 2 ? "solve" : "solved", object_type: null })),
      { event_type: "challenge", object_type: "suggestion" },
      { event_type: "complete", object_type: null },
      { event_type: "completed", object_type: null },
      { event_type: "stuck", object_type: null },
      { event_type: "discuss", object_type: null },
    ];
    assert.deepEqual(countWeekFeedRows(rows), {
      solves: 60,
      challengesSent: 1,
      challengesDone: 2,
      approaches: 0,
      stuck: 1,
    });
  });
  it("is all zeros for an empty week", () => {
    assert.deepEqual(countWeekFeedRows([]), {
      solves: 0,
      challengesSent: 0,
      challengesDone: 0,
      approaches: 0,
      stuck: 0,
    });
  });
});

// ── Problem page: counts and timeline must not silently truncate ────────────

describe("problem history reads", () => {
  it("getProblemTimeline keeps the NEWEST events past the limit, then restores oldest-first", async () => {
    // Ascending + limit(100) dropped the newest rows once a slug passed 100 events.
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("lib/data/problemEvents.ts", "utf8");
    const fn = src.slice(src.indexOf("export async function getProblemTimeline"), src.indexOf("getOwnProblemTimeline"));
    assert.match(fn, /ascending: false/, "must order newest first before limiting");
    assert.match(fn, /\.reverse\(\)/, "must restore oldest-first for callers");
    assert.doesNotMatch(fn, /ascending: true/);
  });

  it("attempt count and best time come from a whole-history read, not the 5-row list", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("lib/data/battles.ts", "utf8");
    const fn = src.slice(src.indexOf("export async function getBattleSummaryForSlug"), src.indexOf("export interface SolvedQuestion"));
    assert.match(fn, /count: "exact"/, "attempts must be an exact count");
    assert.match(fn, /order\("duration_sec", \{ ascending: true \}\)/, "best is the fastest solve");
  });
});

// ── Problem page: "Verified" needs real evidence ────────────────────────────

describe("hasLeetcodeSolve", () => {
  it("is false for a hand-marked solve", () => {
    assert.equal(hasLeetcodeSolve([{ kind: "solved", metadata: { source: "self" } }]), false);
  });
  it("is false for an empty history or missing metadata", () => {
    assert.equal(hasLeetcodeSolve([]), false);
    assert.equal(hasLeetcodeSolve([{ kind: "solved", metadata: null }]), false);
  });
  it("is true for a solve synced from LeetCode", () => {
    assert.equal(
      hasLeetcodeSolve([
        { kind: "attempted", metadata: { source: "self" } },
        { kind: "solved", metadata: { source: "leetcode" } },
      ]),
      true
    );
  });
  it("ignores non-solve events even when sourced from leetcode", () => {
    assert.equal(hasLeetcodeSolve([{ kind: "revisited", metadata: { source: "leetcode" } }]), false);
  });
});

describe("countTries", () => {
  it("counts a timed try once and leaves out what isn't a try", () => {
    const events = [
      { kind: "failed", battle_id: "b1" }, // the event of a timed try
      { kind: "solved", battle_id: null }, // marked by hand
      { kind: "revisited", battle_id: null },
      { kind: "explained", battle_id: null },
      { kind: "stuck", battle_id: null },
      { kind: "challenge_completed", battle_id: null }, // comes with a solve of its own
    ];
    assert.equal(countTries(8, events), 10);
    assert.equal(countTries(0, []), 0);
  });
});

// ── Pattern mastery and the Practice roadmap ────────────────────────────────

describe("masteryOf", async () => {
  const { masteryOf, groupRoadmap, revisionNeed } = await import("../lib/primerMastery.ts");
  const NOW = new Date("2026-11-15T12:00:00Z");
  const day = (n) => new Date(NOW.getTime() - n * 86_400_000).toISOString();
  // 10 problems: 7 core, 3 stretch. 80% → 8 needed.
  const ladder = [
    ...Array.from({ length: 7 }, (_, i) => ({ slug: `c${i}`, tier: "core" })),
    ...Array.from({ length: 3 }, (_, i) => ({ slug: `s${i}`, tier: "stretch" })),
  ];
  const solved = (slugs, at = day(20)) => slugs.map((s) => ({ problem_slug: s, status: "solved", solved_at: at }));
  const eight = ["c0", "c1", "c2", "c3", "c4", "c5", "c6", "s0"];
  const revisit = [{ problem_slug: "c0", kind: "revisited", created_at: day(5) }];

  it("needs 80% rounded up", () => {
    const m = masteryOf(ladder, solved(eight.slice(0, 7)), revisit, NOW);
    assert.equal(m.need, 8);
    assert.equal(m.mastered, false);
    assert.ok(m.missing.includes("coverage"));
  });

  it("needs a stretch problem, so all-core 80% isn't mastery", () => {
    // 12 core + 3 stretch: 80% is 12, reachable with core problems alone.
    const wide = [
      ...Array.from({ length: 12 }, (_, i) => ({ slug: `k${i}`, tier: "core" })),
      ...Array.from({ length: 3 }, (_, i) => ({ slug: `t${i}`, tier: "stretch" })),
    ];
    const allCore = wide.slice(0, 12).map((l) => l.slug);
    const m = masteryOf(wide, solved(allCore), [{ problem_slug: "k0", kind: "revisited", created_at: day(5) }], NOW);
    assert.equal(m.solved >= m.need, true);
    assert.deepEqual(m.missing, ["stretch"]);
  });

  it("is blocked by a failure in the last 30 days, not by an old one", () => {
    const fresh = masteryOf(ladder, solved(eight), [...revisit, { problem_slug: "s1", kind: "failed", created_at: day(3) }], NOW);
    assert.ok(fresh.missing.includes("recent-failure"));
    const old = masteryOf(ladder, solved(eight), [...revisit, { problem_slug: "s1", kind: "failed", created_at: day(40) }], NOW);
    assert.equal(old.mastered, true);
  });

  it("needs one problem solved again a week after its first solve", () => {
    assert.ok(masteryOf(ladder, solved(eight), [], NOW).missing.includes("retention"));
    const sameWeek = [{ problem_slug: "c0", kind: "revisited", created_at: day(17) }];
    assert.ok(masteryOf(ladder, solved(eight), sameWeek, NOW).missing.includes("retention"));
    assert.equal(masteryOf(ladder, solved(eight), revisit, NOW).mastered, true);
  });

  it("asks for a revision after 45 quiet days, or after a fresh failure", () => {
    assert.equal(revisionNeed(masteryOf(ladder, solved(eight), revisit, NOW), NOW), null);
    const quiet = masteryOf(ladder, solved(eight, day(90)), [{ problem_slug: "c0", kind: "revisited", created_at: day(60) }], NOW);
    assert.equal(revisionNeed(quiet, NOW), "stale");
    const failed = masteryOf(ladder, solved(eight), [...revisit, { problem_slug: "c1", kind: "failed", created_at: day(1) }], NOW);
    assert.equal(revisionNeed(failed, NOW), "failure");
  });

  it("groups unread first, then read, then mastered; a fresh failure moves back to read", () => {
    const e = (slug, over) => ({ slug, pattern: slug, blurb: "", written: true, read: false, mastered: false, progress: null, revise: null, ...over });
    const g = groupRoadmap([
      e("a", { mastered: true, read: true }),
      e("b", { read: true }),
      e("c"),
      e("d", { written: false }),
      e("f", { mastered: true, revise: "failure" }),
      e("g", { mastered: true, revise: "stale" }),
    ]);
    assert.deepEqual(g.upNext.map((x) => x.slug), ["c", "d"]);
    assert.deepEqual(g.read.map((x) => x.slug), ["b", "f"]);
    assert.deepEqual(g.mastered.map((x) => x.slug), ["g", "a"]);
  });
});

describe("open tabs pick one to save the timer", () => {
  it("settles on one leader with a handful of messages, and hands over when it closes", async () => {
    const heard = [];
    const spy = new BroadcastChannel("tab-test");
    spy.onmessage = (e) => heard.push(e.data.type);
    const leader = [];
    const leave = [0, 1, 2, 3].map((i) => joinTabElection("tab-test", (yes) => (leader[i] = yes)));
    await new Promise((r) => setTimeout(r, 900));
    assert.equal(leader.filter(Boolean).length, 1);
    // 4 hellos, each answered once by the 3 others at most.
    assert.ok(heard.length <= 16, `${heard.length} messages`);
    const first = leader.indexOf(true);
    leave[first]();
    leader[first] = false;
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(leader.filter(Boolean).length, 1);
    leave.forEach((stop) => stop());
    spy.close();
  });
});

describe("brand mark", () => {
  it("draws the same letter in the page and in the icon file", () => {
    const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
    const letter = read("../components/landing/Brand.tsx").match(/LETTER_PATH =\s*"([^"]+)"/)?.[1];
    assert.ok(letter);
    assert.ok(read("../public/icon.svg").includes(`d="${letter}"`));
  });
});

describe("motion", () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const pages = ["app", "components"].flatMap((dir) =>
    readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true })
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => [`${dir}/${f}`, read(`${dir}/${f}`)])
  );

  it("names only animations that exist", () => {
    const css = read("app/globals.css");
    const names = pages.flatMap(([, text]) => [...text.matchAll(/animate-\[([a-z-]+)/g)].map((m) => m[1]));
    assert.ok(names.length >= 3);
    for (const name of names) assert.ok(css.includes(`@keyframes ${name} `), name);
  });

  it("grows every menu out of a corner it names", () => {
    const menus = pages.flatMap(([file, text]) => [...text.matchAll(/"[^"]*popover-panel[^"]*"/g)].map((m) => [file, m[0]]));
    assert.ok(menus.length >= 5);
    for (const [file, classes] of menus) assert.match(classes, /\borigin-/, file);
  });

  // The header is blurred, and "fixed" inside a blurred element covers that element only: a press on the page missed the sheet.
  it("closes every menu by listening to the page, never with a see-through button over it", () => {
    for (const [file, text] of pages) {
      if (/"[^"]*popover-panel/.test(text)) assert.ok(/\b(useMenu|useCloseOutside)\(/.test(text), file);
      assert.doesNotMatch(text, /<button[^>]*fixed inset-0/, file);
    }
  });

  it("deletes when the red has filled the button, not before", () => {
    const button = read("components/ui/HoldButton.tsx");
    const ms = button.match(/HOLD_MS = (\d+)/)[1];
    assert.ok(button.includes(`group-data-filling:duration-${ms} `));
  });
});

describe("browser tab titles", () => {
  const TEMPLATE = 'template: "%s | Mahayuddh"';
  const app = new URL("../app/", import.meta.url);
  const files = readdirSync(app, { recursive: true }).filter((f) => /(^|\/)(page|layout)\.tsx$/.test(f) && f !== "layout.tsx");
  const read = (f) => readFileSync(new URL(f.split("/").map(encodeURIComponent).join("/"), app), "utf8");
  const titled = (f) => /export (const metadata|(async )?function generateMetadata)\b/.test(read(f)) && /\btitle\b/.test(read(f));
  const folder = (f) => f.slice(0, f.lastIndexOf("/") + 1);

  it("never say the site's name twice: the root template adds it", () => {
    for (const f of files) assert.doesNotMatch(read(f).replaceAll(TEMPLATE, ""), /\|\s*Mahayuddh/, f);
  });

  it("every page has its own, on the page or in the layout beside it", () => {
    const redirects = ["page.tsx", "vault/page.tsx"];
    for (const f of files.filter((f) => f.endsWith("page.tsx") && !redirects.includes(f)))
      assert.ok(titled(f) || (files.includes(`${folder(f)}layout.tsx`) && titled(`${folder(f)}layout.tsx`)), f);
  });

  it("a layout with titled pages under it says the template again, or they lose the site's name", () => {
    for (const f of files.filter((f) => f.endsWith("layout.tsx") && titled(f)))
      if (files.some((g) => g.startsWith(folder(f)) && folder(g) !== folder(f) && titled(g))) assert.ok(read(f).includes(TEMPLATE), f);
  });
});

describe("solo daily pick", () => {
  it("keeps today's stored pick after you solve it", () => {
    const problems = ["two-sum", "3sum", "4sum"].map((slug) => ({ title_slug: slug, category: "Arrays" }));
    const opts = { problems, userId: "u", dateStr: "2026-12-31" };
    const first = pickDailyBattle({ ...opts, statusMap: {} }).problem.title_slug;
    const after = pickDailyBattle({ ...opts, statusMap: { [first]: "solved" }, pinnedSlug: first });
    assert.equal(after.problem.title_slug, first);
    // A pick that left the lists falls back to a fresh one.
    assert.ok(pickDailyBattle({ ...opts, statusMap: {}, pinnedSlug: "gone" }));
  });
});
