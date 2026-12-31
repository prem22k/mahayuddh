"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  X,
  Check,
  MoreHorizontal,
} from "lucide-react";
import { cn, formatTime } from "@/lib/utils";
import { ProblemLink } from "@/components/ui/ProblemLink";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import {
  useSolving,
  useSolvingTimer,
  BATTLE_ID_STORAGE_KEY,
} from "@/components/providers/SolvingProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { toggleProblemStatus, setProblemStatus } from "@/lib/data/sheets";
import { useInvalidate } from "@/lib/cache/query";
import { joinTabElection } from "@/lib/tabLeader";
import { track } from "@/lib/analytics";
import { startBattle, heartbeatBattle, endBattle, verifyBattle, type SolvedQuestion } from "@/lib/data/battles";
import { logProblemEvent } from "@/lib/data/problemEvents";
import { logFeedEvent } from "@/lib/data/feed";
import { revengeResultLabel, RevengeResult } from "@/lib/revenge";
import { StuckLadder } from "@/components/battle/StuckLadder";
import { detectRevengeCompletion } from "@/lib/data/revenge";
import {
  QuestionPicker,
  useQuestionCatalog,
  loadPickerFilters,
  savePickerFilters,
  type PickerFilters,
} from "./QuestionPicker";
import { Button } from "@/components/ui/Button";
import { useCloseOutside, useMenu } from "@/hooks/useMenu";
import { OPEN_PICKER } from "@/lib/questionPicker";
import type { ListProblem } from "@/types/database";

interface NowSolvingBarProps {
  onSearchOpen?: () => void;
}

/** Which problem the stored battle id belongs to (resume-after-refresh guard). */
const BATTLE_SLUG_KEY = "mahayuddh_battle_slug";

/** When the person left this tab during a battle opened on LeetCode (ms epoch). */
const LEFT_AT_KEY = "mahayuddh_left_at";
/** Away at least this long before the return check runs: a quick tab switch is not a solve. */
const AWAY_CHECK_MS = 45_000;

interface BattleOutcome {
  kind: "solved" | "failed";
  title: string;
  seconds: number;
  evidence?: "leetcode" | "none";
  otherSolved?: SolvedQuestion[];
}

interface VerificationNotice {
  kind: "unverified" | "others_only";
  title: string;
  username?: string;
  reachable?: boolean;
  linked?: boolean;
  needsVerify?: boolean;
  solvedOthers?: SolvedQuestion[];
}

export function NowSolvingBar({ onSearchOpen }: NowSolvingBarProps) {
  void onSearchOpen;
  const { user, profile } = useAuth();
  // The shell can mount before auth resolves. Until it has, a solve or fail
  // would skip the write (no user) yet still end the battle, so the ending
  // actions stay locked.
  const canEnd = Boolean(user);
  const {
    activeProblem,
    setActiveProblem,
    isPlaying,
    setIsPlaying,
    resetSolving,
    startSolving,
  } = useSolving();
  // Ticking subscription: only the dock reads the per-second timer, so only
  // the dock re-renders on tick. Timer math itself is untouched.
  const { seconds, startedAt } = useSolvingTimer();

  // Elapsed time is the provider's accumulated value (performance.now()
  // deltas, frozen while paused). Never derived from Date.now() here, so
  // clock jumps cannot invent solving time.
  const elapsedSec = seconds;
  const invalidate = useInvalidate();
  // The history row exists now: anything on screen that lists tries reads again.
  const refreshTries = useCallback(() => {
    for (const key of ["battles-for-slug", "battle-summary-for-slug", "problem-timeline", "slug-events", "my-statuses"]) void invalidate(key);
  }, [invalidate]);

  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [scratchpadNote, setScratchpadNote] = useState("");
  // A solve or fail is in flight: the buttons lock so it can't be sent twice.
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  // The write was rejected: the battle stays open and the dock says so.
  const [saveError, setSaveError] = useState<string | null>(null);
  // How the last battle ended. Shown in the dock for a moment after it clears.
  const [outcome, setOutcome] = useState<BattleOutcome | null>(null);
  const [battleId, setBattleId] = useState<string | null>(null);
  const [stuckOpen, setStuckOpen] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [isHeartbeatLeader, setIsHeartbeatLeader] = useState(true);
  // Step 17: closes the "failed -> solved" loop with the real before/after.
  const [revengeResult, setRevengeResult] = useState<RevengeResult | null>(null);
  // Feeds the ladder's suggested level: how many tries have you already had?
  const [attemptCount, setAttemptCount] = useState(1);
  const { open: capsuleMenuOpen, setOpen: setCapsuleMenuOpen, root: capsule } = useMenu();

  // Idle question picker filters & catalog
  // Defaults on the first render (it is server-rendered too), then the saved
  // values once mounted, so the server and client markup agree.
  const [filters, setFiltersState] = useState<PickerFilters>({ difficulty: "", category: "" });
  const setFilters = useCallback((next: PickerFilters) => {
    setFiltersState(next);
    savePickerFilters(next);
  }, []);

  useEffect(() => setFiltersState(loadPickerFilters()), []);

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  // The whole catalogue is thousands of rows, so it's read when the dialog opens.
  const catalog = useQuestionCatalog(isPickerOpen, user?.id ?? null);
  useEffect(() => {
    const open = () => setIsPickerOpen(true);
    window.addEventListener(OPEN_PICKER, open);
    return () => window.removeEventListener(OPEN_PICKER, open);
  }, []);

  // LeetCode verification states
  const [verificationNotice, setVerificationNotice] = useState<VerificationNotice | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const isVerifyingRef = useRef(false);
  const [cooldownSec, setCooldownSec] = useState(0);

  // Cooldown countdown
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = setInterval(() => {
      setCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldownSec]);

  // Load scratchpad note whenever activeProblem changes
  useEffect(() => {
    setSessionExpired(false);
    setVerificationNotice(null);
    if (activeProblem?.slug) {
      const savedNote = localStorage.getItem(`mahayuddh_notes_${activeProblem.slug}`) || "";
      setScratchpadNote(savedNote);
      setSaveError(null);
      setOutcome(null);
      setStuckOpen(false);

      // Resume the existing server session after a refresh. Without this the
      // battleId was lost, heartbeats silently no-op'd, and the server row was
      // abandoned by the next start (Step 7: "session survives refresh").
      const storedBattleId = (() => {
        try {
          return localStorage.getItem(BATTLE_ID_STORAGE_KEY);
        } catch {
          return null;
        }
      })();
      // How many recorded attempts exist, so the ladder can suggest a level
      // instead of always opening at "nudge".
      import("@/lib/data/battles")
        .then(({ getBattlesForSlug }) => getBattlesForSlug(activeProblem.slug, 25))
        .then((rows) => setAttemptCount(Math.max(1, rows.length)))
        .catch(() => setAttemptCount(1));

      const storedSlug = (() => {
        try {
          const raw = localStorage.getItem(BATTLE_SLUG_KEY);
          return raw;
        } catch {
          return null;
        }
      })();

      if (storedBattleId && storedSlug === activeProblem.slug) {
        setBattleId(storedBattleId);
        return;
      }

      // Persist a server session (fire-and-forget; localStorage is the fallback).
      if (user) {
        startBattle(
          activeProblem.slug,
          profile?.active_squad_id ?? null,
          activeProblem.challengeId ?? null
        ).then((res) => {
          if (res.battle) {
            setBattleId(res.battle.id);
            refreshTries();
            try {
              localStorage.setItem(BATTLE_ID_STORAGE_KEY, res.battle.id);
              localStorage.setItem(BATTLE_SLUG_KEY, activeProblem.slug);
            } catch {
              // ignore
            }
          }
        }).catch(() => {});
      } else {
        setBattleId(null);
      }
    } else {
      setScratchpadNote("");
      setBattleId(null);
    }
    // user?.id: when the dock mounts before auth resolves, start the server
    // session once the user arrives instead of never.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProblem?.slug, user?.id]);

  // The per-second tick lives in the provider (performance.now()
  // accumulation); this component only re-renders from `seconds`.

  // Only one tab heartbeats; the others keep counting locally, so a leader
  // handoff never loses time.
  // A page restored from the back/forward cache gets a fresh channel (epoch).
  const [electionEpoch, setElectionEpoch] = useState(0);
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setElectionEpoch((n) => n + 1);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
      setIsHeartbeatLeader(true);
      return;
    }
    const shutdown = joinTabElection("mahayuddh_battle_heartbeat", setIsHeartbeatLeader);
    window.addEventListener("pagehide", shutdown);
    return () => {
      window.removeEventListener("pagehide", shutdown);
      shutdown();
    };
  }, [electionEpoch]);

  const handleSaveNote = (text: string) => {
    setScratchpadNote(text);
    if (activeProblem?.slug) {
      localStorage.setItem(`mahayuddh_notes_${activeProblem.slug}`, text);
      // Mirror to server session (debounced by keystroke batching upstream).
      if (battleId) {
        heartbeatBattle(battleId, { scratchpad_md: text.slice(0, 20000) })
          .then((res) => {
            if (res.expired) {
              setSessionExpired(true);
              setIsPlaying(false);
            }
          })
          .catch(() => {});
      }
    }
  };

  // Heartbeat duration every 15s while solving (plan Step 7: persist every 15s).
  // Sends the accumulated value, only from the leader tab. A 410/expired
  // response stops the timer and tells the truth instead of counting silently.
  // The ref keeps the ticking clock out of the deps: with it there, the effect
  // restarted every second and sent every second.
  const elapsedRef = useRef(elapsedSec);
  useEffect(() => {
    elapsedRef.current = elapsedSec;
  }, [elapsedSec]);
  useEffect(() => {
    if (!isPlaying || !battleId || !isHeartbeatLeader || sessionExpired) return;
    let stopped = false;
    const send = () => {
      heartbeatBattle(battleId, { duration_sec: elapsedRef.current })
        .then((res) => {
          if (stopped) return;
          if (res.expired) {
            setSessionExpired(true);
            setIsPlaying(false);
          }
        })
        .catch(() => {});
    };
    send();
    const t = setInterval(send, 15000);
    return () => {
      stopped = true;
      clearInterval(t);
    };
  }, [isPlaying, battleId, isHeartbeatLeader, sessionExpired, setIsPlaying]);

  // A battle that has ended (solved or failed) leaves the dock. Before this the
  // problem stayed loaded after a solve, so the dock sat on "Solved" and a
  // refresh resumed a battle that was already over.
  const clearBattle = useCallback(() => {
    try {
      localStorage.removeItem(BATTLE_SLUG_KEY);
    } catch {
      // ignore
    }
    setBattleId(null);
    setStuckOpen(false);
    setIsScratchpadOpen(false);
    setCapsuleMenuOpen(false);
    setSaveError(null);
    resetSolving();
    // Also drops the persisted active problem, timer and battle id.
    setActiveProblem(null);
  }, [resetSolving, setActiveProblem]);

  // The outcome line is a confirmation, not a state: it steps aside on its own.
  // Solved card stays for 15s; failed outcome line keeps 4s.
  useEffect(() => {
    if (!outcome) return;
    const timeoutMs = outcome.kind === "solved" ? 15000 : 4000;
    const t = setTimeout(() => setOutcome(null), timeoutMs);
    return () => clearTimeout(t);
  }, [outcome]);

  const handleComplete = useCallback(
    async (
      evidence: "leetcode" | "none" = "none",
      durationOverride?: number,
      otherSolved?: SolvedQuestion[]
    ) => {
      if (!activeProblem || !user || submittingRef.current) return;
      submittingRef.current = true;
      setSubmitting(true);
      setSaveError(null);
      // Snapshot: the dock clears below, so nothing after this reads live state.
      const problem = activeProblem;
      const duration = durationOverride !== undefined ? durationOverride : elapsedSec;
      const endedBattleId = battleId;

    try {
      // Persist first: only celebrate + notify when the write lands, so open
      // views never show a solve the database rejected.
      if (user) {
        let saved = false;
        // Revisit detection: solving an already-solved problem logs "revisited".
        let wasSolved = false;
        try {
          const { createClient } = await import("@/lib/supabase/client");
          const supabase = createClient();
          const { data: prev } = await supabase
            .from("user_problem_status")
            .select("status")
            .eq("user_id", user.id)
            .eq("problem_slug", problem.slug.toLowerCase())
            .maybeSingle();
          wasSolved = (prev as { status: string } | null)?.status === "solved";
          saved = await toggleProblemStatus(user.id, problem.slug, true);
        } catch (err) {
          console.error("Error marking problem as solved in Supabase:", err);
        }
        if (!saved) {
          // Keep the battle and the timer: nothing was recorded, so nothing ends.
          setSaveError("Solve not saved. Check your connection and try again.");
          return;
        }
        track("battle_solved", { problem_slug: problem.slug });
        if (wasSolved) track("revisit_done", { problem_slug: problem.slug, via: "dock" });
        // A server battle writes its own history row when it ends
        // (append_problem_event_on_battle_end, exactly once). Logging here as
        // well raced that trigger: the client "solved" landed first, the
        // trigger then saw a prior solve and appended a "revisited", and every
        // solve counted twice. The client logs only when no server row will.
        const logClientEvent = () =>
          logProblemEvent({
            problemSlug: problem.slug,
            kind: wasSolved ? "revisited" : "solved",
            battleId: null,
            durationSec: duration,
            source: evidence === "leetcode" ? "leetcode" : "self",
          }).catch(() => {});
        if (endedBattleId) {
          endBattle(endedBattleId, "solved", { duration_sec: duration, evidence })
            .then((res) => {
              if (res.error) return logClientEvent();
            })
            .catch(logClientEvent)
            .then(refreshTries);
        } else {
          logClientEvent().then(refreshTries);
        }
        // Squad activity: solves generate feed without requiring prose (§50).
        logFeedEvent({
          eventType: "solve",
          squadId: profile?.active_squad_id ?? null,
          problemTitle: problem.title,
          problemSlug: problem.slug,
          difficulty: problem.difficulty,
          metadata: { duration_sec: duration, source: evidence },
        }).catch(() => {});

        // Revenge (Step 17): a solve that answers a recorded failure is a
        // different event from a solve — it closes a loop the user opened.
        if (endedBattleId) {
          detectRevengeCompletion(problem.slug, endedBattleId, problem.title)
            .then((result) => {
              if (!result) return;
              track("revenge_completed", {
                problem_slug: problem.slug,
                improved: result.improved,
              });
              setRevengeResult(result);
            })
            .catch(() => {});
        }
        // Notify open sheet views so their solved status refreshes immediately.
        window.dispatchEvent(
          new CustomEvent("problem-status-changed", {
            detail: { slug: problem.slug, status: "solved" },
          })
        );
      }

      setIsPlaying(false);
      clearBattle();
      setVerificationNotice(null);
      setOutcome({
        kind: "solved",
        title: problem.title,
        seconds: duration,
        evidence,
        otherSolved,
      });

      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.9 },
          colors: ["#f3b52f", "#0d7449", "#2b4bb8", "#1f2533"],
        });
      } catch {
        // ignore
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [activeProblem, setIsPlaying, user, battleId, elapsedSec, profile?.active_squad_id, clearBattle, refreshTries]);

  const handleFail = useCallback(async () => {
    if (!activeProblem || !user || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSaveError(null);
    const problem = activeProblem;
    const duration = elapsedSec;
    const endedBattleId = battleId;
    try {
      // Failed ≠ unsolved: record an honest attempt, never downgrade a prior solve.
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data: existing } = await supabase
        .from("user_problem_status")
        .select("status")
        .eq("user_id", user.id)
        .eq("problem_slug", problem.slug.toLowerCase())
        .maybeSingle();
      if ((existing as { status: string } | null)?.status !== "solved") {
        const saved = await setProblemStatus(user.id, problem.slug, "attempted");
        if (!saved) {
          setSaveError("Attempt not saved. Check your connection and try again.");
          return;
        }
        window.dispatchEvent(
          new CustomEvent("problem-status-changed", {
            detail: { slug: problem.slug, status: "attempted" },
          })
        );
      }
      // Same rule as a solve: the battle-end trigger owns the history row.
      let serverRecorded = false;
      if (endedBattleId) {
        const res = await endBattle(endedBattleId, "failed", { duration_sec: duration }).catch(
          () => ({ error: "network" })
        );
        serverRecorded = !res.error;
      }
      if (!serverRecorded) {
        await logProblemEvent({
          problemSlug: problem.slug,
          kind: "failed",
          battleId: null,
          durationSec: duration,
        }).catch(() => {});
      }
      refreshTries();
      track("battle_failed", { problem_slug: problem.slug });
      // No feed event: failed battles stay private until revenge (Phase 3).
      setIsPlaying(false);
      clearBattle();
      setOutcome({ kind: "failed", title: problem.title, seconds: duration });
    } catch (err) {
      console.error("Error recording failed battle:", err);
      setSaveError("Attempt not saved. Check your connection and try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [activeProblem, user, battleId, elapsedSec, setIsPlaying, clearBattle, refreshTries]);

  const handleAbandon = useCallback(async () => {
    if (!activeProblem || submittingRef.current) return;
    if (!window.confirm("Stop without a result? This try is kept as not finished.")) return;
    if (battleId) {
      await endBattle(battleId, "abandoned", { duration_sec: elapsedSec }).catch(() => null);
      refreshTries();
    }
    setIsPlaying(false);
    clearBattle();
  }, [activeProblem, battleId, elapsedSec, setIsPlaying, clearBattle, refreshTries]);

  const runVerification = useCallback(async () => {
    if (!activeProblem || isVerifyingRef.current) return;

    if (!battleId) {
      setVerificationNotice({
        kind: "unverified",
        title: activeProblem.title,
        linked: false,
      });
      return;
    }

    isVerifyingRef.current = true;
    setIsVerifying(true);

    try {
      const res = await verifyBattle(battleId);

      if (res.status === 429 && res.retry_after) {
        setCooldownSec(res.retry_after);
        return;
      }

      if (!res.linked) {
        setVerificationNotice({
          kind: "unverified",
          title: activeProblem.title,
          linked: false,
        });
        return;
      }

      if (res.verified === false) {
        setVerificationNotice({
          kind: "unverified",
          title: activeProblem.title,
          linked: true,
          needsVerify: true,
          username: res.username,
        });
        return;
      }

      if (res.reachable === false) {
        setVerificationNotice({
          kind: "unverified",
          title: activeProblem.title,
          linked: true,
          reachable: false,
          username: res.username,
        });
        return;
      }

      // C1: Target found
      if (res.target) {
        setVerificationNotice(null);
        const battleStartedAtSec = res.started_at
          ? Math.floor(new Date(res.started_at).getTime() / 1000)
          : Math.floor((startedAt ?? Date.now()) / 1000);
        const duration = Math.min(
          elapsedSec,
          Math.max(0, res.target.accepted_at - battleStartedAtSec)
        );

        const others = (res.solved || []).filter(
          (s) => s.slug.toLowerCase() !== activeProblem.slug.toLowerCase()
        );

        for (const s of others) {
          window.dispatchEvent(
            new CustomEvent("problem-status-changed", {
              detail: { slug: s.slug, status: "solved" },
            })
          );
        }

        await handleComplete("leetcode", duration, others);
        return;
      }

      // C2: Others found
      const others = res.solved || [];
      if (others.length > 0) {
        for (const s of others) {
          window.dispatchEvent(
            new CustomEvent("problem-status-changed", {
              detail: { slug: s.slug, status: "solved" },
            })
          );
        }
        setVerificationNotice({
          kind: "others_only",
          title: activeProblem.title,
          linked: true,
          reachable: true,
          username: res.username,
          solvedOthers: others,
        });
        return;
      }

      // C3: None found
      setVerificationNotice({
        kind: "unverified",
        title: activeProblem.title,
        linked: true,
        reachable: true,
        username: res.username,
      });
    } catch {
      setVerificationNotice({
        kind: "unverified",
        title: activeProblem.title,
        linked: true,
        reachable: false,
      });
    } finally {
      isVerifyingRef.current = false;
      setIsVerifying(false);
    }
  }, [activeProblem, battleId, startedAt, elapsedSec, handleComplete]);

  // Coming back from LeetCode: check once. The moment the person left lives in
  // sessionStorage, so a tab the phone unloaded in the background still gets
  // its check after it reloads. The listener is always on and reads refs, so a
  // tab switch in the same click that started the battle is never missed.
  const activeProblemRef = useRef(activeProblem);
  useEffect(() => {
    activeProblemRef.current = activeProblem;
  }, [activeProblem]);
  // When a return asked for a check (ms epoch). The check waits for auth, the
  // battle id and the leader election, but only briefly: a stale request must
  // not fire for a battle started later.
  const checkRequestedAtRef = useRef<number | null>(null);
  const [checkTick, setCheckTick] = useState(0);

  useEffect(() => {
    const readLeftAt = (): number | null => {
      try {
        const v = Number(sessionStorage.getItem(LEFT_AT_KEY));
        return Number.isFinite(v) && v > 0 ? v : null;
      } catch {
        return null;
      }
    };
    const clearLeftAt = () => {
      try {
        sessionStorage.removeItem(LEFT_AT_KEY);
      } catch {
        // ignore
      }
    };
    const onVis = () => {
      if (document.hidden) {
        if (!activeProblemRef.current?.openedOnLeetCode || readLeftAt() != null) return;
        try {
          sessionStorage.setItem(LEFT_AT_KEY, String(Date.now()));
        } catch {
          // ignore
        }
        return;
      }
      const left = readLeftAt();
      clearLeftAt();
      if (left != null && Date.now() - left >= AWAY_CHECK_MS) {
        checkRequestedAtRef.current = Date.now();
        setCheckTick((n) => n + 1);
      }
    };
    // A reload while away lands here visible, with the stored time intact.
    if (document.visibilityState === "visible") onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const requestedAt = checkRequestedAtRef.current;
    if (requestedAt == null) return;
    if (Date.now() - requestedAt > 15_000) {
      checkRequestedAtRef.current = null;
      return;
    }
    // Still restoring (the provider restores the battle after this mounts),
    // or auth / the battle session hasn't arrived yet: wait for the next run.
    if (!activeProblem || !user || !battleId) return;
    if (!activeProblem.openedOnLeetCode || !isHeartbeatLeader) {
      checkRequestedAtRef.current = null;
      return;
    }
    checkRequestedAtRef.current = null;
    void runVerification();
  }, [checkTick, activeProblem, user, battleId, isHeartbeatLeader, runVerification]);

  const handleStartProblem = useCallback(
    (p: ListProblem, via: "list" | "lucky") => {
      const slug = p.title_slug.toLowerCase();
      track("picker_started", {
        problem_slug: slug,
        via,
        difficulty: filters.difficulty || "any",
        topic: filters.category || "any",
      });
      startSolving({
        id: p.order_index,
        title: p.title,
        slug,
        difficulty: p.difficulty,
        category: p.category,
      });
      setIsPickerOpen(false);
    },
    [filters, startSolving]
  );

  return (
    <>
      <QuestionPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        filters={filters}
        onFilterChange={setFilters}
        catalog={catalog}
        onStart={handleStartProblem}
      />

      {/* A solve that answers a recorded failure: it closes something the person left open. */}
      {revengeResult && (
        <BarNote title={`You came back and solved ${revengeResult.title}`} onClose={() => setRevengeResult(null)}>
          <p className="text-[15px] leading-6 text-text-secondary tnum">{revengeResultLabel(revengeResult)}</p>
          <div className={noteActions}>
            <Link href={`/practice/${revengeResult.problemSlug}#explain`} onClick={() => setRevengeResult(null)} className={noteLink}>
              Write what you did differently
            </Link>
            <button
              type="button"
              onClick={() => {
                setRevengeResult(null);
                setIsPickerOpen(true);
              }}
              className={noteLink}
            >
              Next question
            </button>
          </div>
        </BarNote>
      )}

      {outcome?.kind === "solved" && !revengeResult && (
        <BarNote
          live
          title={outcome.otherSolved?.length ? `You solved ${1 + outcome.otherSolved.length} questions while you were away` : `You solved ${outcome.title}`}
          onClose={() => setOutcome(null)}
        >
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="type-numeral-xl text-text-primary">{formatTime(outcome.seconds)}</span>
            {outcome.evidence === "leetcode" && <span className="text-[15px] font-semibold leading-6 text-verified">Checked with LeetCode</span>}
          </p>
          {!!outcome.otherSolved?.length && <SolvedList items={[{ slug: "this", title: outcome.title }, ...outcome.otherSolved]} />}
          <div className={noteActions}>
            <button
              type="button"
              onClick={() => {
                setOutcome(null);
                setIsPickerOpen(true);
              }}
              className={noteLink}
            >
              Next question
            </button>
          </div>
        </BarNote>
      )}

      {verificationNotice && activeProblem && !revengeResult && !outcome && (
        <BarNote title={`Did you solve ${verificationNotice.title}?`} onClose={() => setVerificationNotice(null)}>
          <p className="text-[15px] leading-6 text-text-secondary">
            {verificationNotice.needsVerify
              ? `We can't check LeetCode for you yet, because @${verificationNotice.username || "your account"} isn't confirmed as yours. Confirm it once, and we'll check your solves from then on.`
              : !verificationNotice.linked
                ? "Your LeetCode account isn't connected, so we can't check for you. Connect it, and we'll check your solves from then on."
                : verificationNotice.reachable === false
                  ? "We couldn't reach LeetCode to check. Try again, or tell us how it went."
                  : `We didn't find an accepted answer from ${verificationNotice.username || "your account"} on LeetCode since you started. Were you signed in there as ${verificationNotice.username || "the account connected here"}?`}
          </p>
          {verificationNotice.kind === "others_only" && !!verificationNotice.solvedOthers?.length && (
            <div className="mt-3">
              <p className="text-[15px] font-semibold leading-6 text-text-primary">You did solve these while you were away:</p>
              <SolvedList items={verificationNotice.solvedOthers} />
            </div>
          )}
          <div className={noteActions}>
            <Button
              className="h-11 md:h-10"
              onClick={() => {
                setVerificationNotice(null);
                void handleComplete("none");
              }}
            >
              Yes, I solved it
            </Button>
            {verificationNotice.linked && !verificationNotice.needsVerify && (
              <button type="button" onClick={() => void runVerification()} disabled={isVerifying || cooldownSec > 0} className={noteLink}>
                {cooldownSec > 0 ? `Check again in ${cooldownSec}s` : isVerifying ? "Checking…" : "Check again"}
              </button>
            )}
            <button type="button" onClick={() => setVerificationNotice(null)} className={noteLink}>
              Not yet
            </button>
            <button
              type="button"
              onClick={() => {
                setVerificationNotice(null);
                setStuckOpen(true);
              }}
              className={noteLink}
            >
              I&apos;m stuck
            </button>
            {(!verificationNotice.linked || verificationNotice.needsVerify) && (
              <Link href="/settings#leetcode" className={noteLink}>
                {verificationNotice.needsVerify ? "Confirm LeetCode" : "Connect LeetCode"}
              </Link>
            )}
          </div>
        </BarNote>
      )}

      {/* A real request for help: four levels, enforced. */}
      {stuckOpen && activeProblem && (
        <StuckLadder
          problemSlug={activeProblem.slug}
          problemTitle={activeProblem.title}
          battleId={battleId}
          squadId={profile?.active_squad_id ?? null}
          attemptCount={attemptCount}
          hasScratchpad={scratchpadNote.trim().length > 0}
          onClose={() => setStuckOpen(false)}
        />
      )}

      {isScratchpadOpen && activeProblem && (
        <BarNote id="bar-notes" title={`Notes on ${activeProblem.title}`} onClose={() => setIsScratchpadOpen(false)}>
          <textarea
            value={scratchpadNote}
            onChange={(e) => handleSaveNote(e.target.value)}
            aria-label={`Notes on ${activeProblem.title}`}
            placeholder="What did you try? What did you notice?"
            rows={6}
            className="w-full resize-none rounded-md border border-hairline-strong bg-surface p-3 text-[15px] leading-6 text-text-primary placeholder:text-text-tertiary"
          />
          <p className="mt-1.5 text-sm leading-5 text-text-secondary">Saved on this device as you type.</p>
        </BarNote>
      )}

      {sessionExpired && activeProblem && (
        <div className="solve-dock-wrap select-none">
          <div role="alert" className="solve-dock h-auto flex-wrap justify-between py-3">
            <p className="text-[15px] leading-6 text-text-primary">This timer&apos;s session expired. Start again so your time is right.</p>
            <Button
              className="h-11 md:h-10"
              onClick={() => {
                setSessionExpired(false);
                clearBattle();
              }}
            >
              Start again
            </Button>
          </div>
        </div>
      )}
      <div className="solve-dock-wrap select-none">
        {activeProblem ? (
          <>
            {/* Laptop */}
            <div className="solve-dock hidden justify-between md:flex" aria-busy={submitting}>
              <div className="flex shrink-0 items-center gap-3 pl-1">
                <span
                  className={cn(
                    "h-2.5 w-2.5 shrink-0 rounded-full",
                    isPlaying ? "animate-gold-pulse bg-primary" : "bg-text-tertiary"
                  )}
                  aria-hidden
                />
                <span className="font-display text-[22px] font-semibold leading-none text-text-primary tnum">
                  {formatTime(elapsedSec)}
                </span>
              </div>

              <div className="flex min-w-0 items-center gap-2.5 px-3">
                {saveError ? (
                  <span role="alert" className="truncate text-sm font-medium text-error">
                    {saveError}
                  </span>
                ) : (
                  <>
                    <span className="truncate text-[15px] font-semibold text-text-primary">
                      {activeProblem.title}
                    </span>
                    {activeProblem.difficulty && (
                      <DifficultyBadgeNew difficulty={activeProblem.difficulty} size="sm" />
                    )}
                  </>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={() => setIsScratchpadOpen(!isScratchpadOpen)}
                  aria-expanded={isScratchpadOpen}
                  aria-controls="bar-notes"
                  className="flex h-8 items-center rounded-md px-2.5 text-sm font-semibold text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary"
                >
                  Notes
                </button>
                <button
                  onClick={() => setStuckOpen((v) => !v)}
                  aria-expanded={stuckOpen}
                  aria-controls="stuck"
                  className="flex h-8 items-center rounded-md px-2.5 text-sm font-semibold text-pattern transition-colors hover:bg-pattern-tint"
                >
                  I&apos;m stuck
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary"
                  aria-label={isPlaying ? "Pause the timer" : "Start the timer again"}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
                <ProblemLink
                  slug={activeProblem.slug}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
                />
                <button
                  onClick={() => handleComplete()}
                  disabled={submitting || !canEnd}
                  className="h-9 min-w-[112px] rounded-md bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed disabled:cursor-wait disabled:bg-surface-overlay disabled:text-text-secondary"
                >
                  {submitting ? "Saving…" : saveError ? "Try saving again" : "I solved it"}
                </button>
                <BattleMenu
                  onFail={handleFail}
                  onAbandon={handleAbandon}
                  onReset={() => resetSolving()}
                  busy={submitting || !canEnd}
                />
              </div>
            </div>

            {/* Phone: the timer stays in reach; the title opens the rest. */}
            <div ref={capsule} className="pointer-events-auto relative w-full max-w-[360px] md:hidden">
              {capsuleMenuOpen && (
                <div className="popover-panel absolute bottom-[56px] left-0 right-0 flex origin-bottom flex-col p-2">
                  <Link
                    href={`/practice/${activeProblem.slug}`}
                    onClick={() => setCapsuleMenuOpen(false)}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-semibold text-text-primary hover:bg-surface-overlay"
                  >
                    Open the question
                  </Link>
                  <button
                    onClick={() => {
                      setCapsuleMenuOpen(false);
                      setIsScratchpadOpen(true);
                    }}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
                  >
                    Notes
                  </button>
                  <button
                    onClick={() => {
                      setCapsuleMenuOpen(false);
                      setStuckOpen(true);
                    }}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-left text-sm text-pattern hover:bg-pattern-tint"
                  >
                    I&apos;m stuck
                  </button>
                  <button
                    onClick={() => {
                      setCapsuleMenuOpen(false);
                      setIsPlaying(!isPlaying);
                    }}
                    className="flex min-h-[44px] items-center gap-2 rounded-md px-3 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isPlaying ? "Pause" : "Resume"}
                  </button>
                  <button
                    onClick={() => {
                      setCapsuleMenuOpen(false);
                      handleFail();
                    }}
                    disabled={submitting || !canEnd}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary disabled:opacity-40"
                  >
                    I couldn&apos;t solve it
                  </button>
                  <button
                    onClick={() => {
                      setCapsuleMenuOpen(false);
                      handleAbandon();
                    }}
                    disabled={submitting || !canEnd}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary disabled:opacity-40"
                  >
                    Stop, don&apos;t count this one
                  </button>
                  <button
                    onClick={() => {
                      setCapsuleMenuOpen(false);
                      resetSolving();
                    }}
                    className="flex min-h-[44px] items-center gap-2 rounded-md px-3 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
                  >
                    Set the timer back to zero
                  </button>
                </div>
              )}
              <div className="solve-capsule" aria-busy={submitting}>
                <span
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full",
                    isPlaying ? "animate-gold-pulse bg-primary" : "bg-text-tertiary"
                  )}
                  aria-hidden
                />
                <span className="shrink-0 text-[15px] font-medium text-text-primary tnum">
                  {formatTime(elapsedSec)}
                </span>
                <button
                  type="button"
                  onClick={() => setCapsuleMenuOpen((v) => !v)}
                  aria-expanded={capsuleMenuOpen}
                  aria-label={`${activeProblem.title}: more options`}
                  className={cn(
                    "flex min-h-[44px] min-w-0 flex-1 items-center justify-center truncate px-1 text-sm",
                    saveError ? "text-error" : "text-text-secondary"
                  )}
                >
                  <span className="truncate" role={saveError ? "alert" : undefined}>
                    {saveError ? "Not saved. Tap the tick to try again" : activeProblem.title}
                  </span>
                </button>
                <button
                  onClick={() => handleComplete()}
                  disabled={submitting || !canEnd}
                  aria-label={submitting ? "Saving" : saveError ? "Try saving again" : "I solved it"}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed disabled:cursor-wait disabled:bg-surface-overlay disabled:text-text-secondary"
                >
                  {submitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
                  ) : (
                    <Check className="h-5 w-5" strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>
          </>
        ) : outcome?.kind === "failed" ? (
          <>
            {/* Desktop failed outcome line */}
            <div
              role="status"
              aria-live="polite"
              className="solve-dock solve-dock-idle hidden justify-between gap-3 pl-4 pr-2 md:flex"
            >
              <span className="flex min-w-0 items-center gap-3 text-sm">
                <span className="h-2 w-2 shrink-0 rounded-full bg-text-tertiary" aria-hidden />
                <span className="shrink-0 font-medium text-text-secondary">Saved as not solved</span>
                <span className="truncate text-text-primary">{outcome.title}</span>
                <span className="shrink-0 text-xs text-text-tertiary tnum">
                  {formatTime(outcome.seconds)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setOutcome(null);
                  setIsPickerOpen(true);
                }}
                className="flex h-9 shrink-0 items-center gap-2 rounded-md border border-hairline px-3 text-sm font-semibold text-text-primary transition-colors hover:border-hairline-strong hover:bg-surface-overlay"
              >
                Next question
              </button>
            </div>
            {/* Mobile failed outcome line */}
            <div role="status" aria-live="polite" className="solve-capsule md:hidden">
              <span className="h-2 w-2 shrink-0 rounded-full bg-text-tertiary" aria-hidden />
              <span className="shrink-0 text-sm font-medium text-text-secondary">Saved as not solved</span>
              <span className="min-w-0 flex-1 truncate text-sm text-text-primary">{outcome.title}</span>
              <span className="shrink-0 pr-3 text-xs text-text-tertiary tnum">
                {formatTime(outcome.seconds)}
              </span>
            </div>
          </>
        ) : null}
      </div>
    </>
  );
}

const noteActions = "mt-3 flex flex-wrap items-center gap-x-5 gap-y-1";
const noteLink =
  "inline-flex min-h-[44px] items-center text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline disabled:text-text-disabled disabled:no-underline";

/**
 * A slip of paper above the timer bar: one thing to say, and what to do about it. With an `id` it is something a person
 * opened, so a press anywhere else closes it. Without one it is news, and waits to be read.
 */
function BarNote({ id, title, live, onClose, children }: { id?: string; title: string; live?: boolean; onClose: () => void; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useCloseOutside(root, id !== undefined, onClose);
  return (
    <div
      ref={root}
      id={id}
      role={live ? "status" : "region"}
      aria-label={live ? undefined : title}
      className="popover-panel fixed bottom-[calc(64px+12px+56px+env(safe-area-inset-bottom))] left-1/2 z-160 w-[440px] max-w-[calc(100vw-2rem)] origin-bottom -translate-x-1/2 px-5 pb-3 pt-4 md:bottom-24"
    >
      <div className="mb-1.5 flex items-start justify-between gap-3">
        <h3 className="type-title min-w-0 text-text-primary">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2.5 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>
      {children}
    </div>
  );
}

function SolvedList({ items }: { items: { slug: string; title: string; difficulty?: string | null }[] }) {
  return (
    <ul className="mt-2 divide-y divide-hairline border-y border-hairline">
      {items.map((s) => (
        <li key={s.slug} className="flex items-center justify-between gap-3 py-2 text-[15px] leading-6 text-text-primary">
          <span className="min-w-0 truncate">{s.title}</span>
          {s.difficulty && <DifficultyBadgeNew difficulty={s.difficulty} size="sm" />}
        </li>
      ))}
    </ul>
  );
}

/** The other ways to finish: not solved, or not counted. */
function BattleMenu({
  onFail,
  onAbandon,
  onReset,
  busy,
}: {
  onFail: () => void;
  onAbandon: () => void;
  onReset: () => void;
  busy: boolean;
}) {
  // Controlled, not <details>: a native disclosure stayed open after a choice,
  // so the menu hung over the dock once the battle had already ended.
  const { open, setOpen, root } = useMenu();

  const choose = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label="More options"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 w-8 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-surface-overlay hover:text-text-primary"
      >
        <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
      </button>
      {open && (
        <div role="menu" className="popover-panel absolute bottom-11 right-0 flex w-60 origin-bottom-right flex-col p-2">
          <button
            role="menuitem"
            onClick={choose(onFail)}
            disabled={busy}
            className="rounded-md px-3 py-2 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary disabled:opacity-40"
          >
            I couldn&apos;t solve it
          </button>
          <button
            role="menuitem"
            onClick={choose(onAbandon)}
            disabled={busy}
            className="rounded-md px-3 py-2 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary disabled:opacity-40"
          >
            Stop, don&apos;t count this one
          </button>
          <button
            role="menuitem"
            onClick={choose(onReset)}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
          >
            Set the timer back to zero
          </button>
        </div>
      )}
    </div>
  );
}
