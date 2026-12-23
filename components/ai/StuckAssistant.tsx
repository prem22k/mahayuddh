"use client";

import React, { useId, useState } from "react";
import { SarathiHeader } from "@/components/ai/Sarathi";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner";
import { LEVEL_LABEL, STUCK_LEVELS } from "@/lib/stuckLadder";
import { track } from "@/lib/analytics";
import type { StuckLevel } from "@/types/database";

/**
 * Stuck assistant (Step 25, Bible §45).
 *
 * The level selector is the contract, and it is not optional: §45's first bad
 * use is "instant full solutions as the primary action", so the safest thing
 * this component can do is make the user choose the level before there is any
 * answer to choose.
 *
 * When AI is off, disabled, rate-limited or unconfigured, this says which of
 * those it is. It never falls back to something that looks like an answer.
 */
export function StuckAssistant({
  squadId,
  problemSlug,
  requestedLevel,
  scratchpad,
}: {
  squadId: string | null;
  problemSlug: string;
  /** The level the asker set on the stuck request. The assistant may not exceed it. */
  requestedLevel: StuckLevel;
  scratchpad?: string | null;
}) {
  const [level, setLevel] = useState<StuckLevel>(requestedLevel);
  const [request, setRequest] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [answeredLevel, setAnsweredLevel] = useState<StuckLevel | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);
  const [pulledDown, setPulledDown] = useState(false);
  const [busy, setBusy] = useState(false);
  const requestId = useId();

  // The selector can only go DOWN from the level that was asked for. Offering
  // 'full' to somebody who asked for a nudge is the exact drift §45 names.
  const allowedLevels = STUCK_LEVELS.filter(
    (l) => STUCK_LEVELS.indexOf(l) <= STUCK_LEVELS.indexOf(requestedLevel)
  );

  const ask = async () => {
    setBusy(true);
    setBlocked(null);
    setAnswer(null);
    setPulledDown(false);
    try {
      // Through the route, not a direct call: the gate reads the squad's flag
      // and budget server-side, and the ai_calls row is written where a client
      // cannot skip it.
      const res = await fetch("/api/ai/stuck-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          squadId,
          problemSlug,
          requestedLevel: level,
          request,
          scratchpad,
        }),
      });
      const json = await res.json().catch(() => ({}));

      track("ai_assistant_asked", {
        feature: "stuck_assistant",
        level,
        outcome: json.outcome ?? "error",
      });

      if (!res.ok) {
        setBlocked(json.error ?? "That didn't work.");
        return;
      }
      if (!json.allowed) {
        if (json.outcome === "refused") track("ai_feature_refused", { feature: "stuck_assistant", level });
        setBlocked(json.message || "Not available.");
        return;
      }
      setAnswer(json.answer ?? "");
      setAnsweredLevel(json.level ?? level);
      setPulledDown(Boolean(json.pulledDown));
    } catch {
      setBlocked("Couldn't reach the assistant.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 border-t border-hairline pt-4">
      <SarathiHeader title="Ask Sarathi" blurb="Hints only, at the level you choose, never above it." />

      <div className="flex flex-col gap-1">
        <div role="group" aria-label="Assistant level" className="flex flex-wrap items-center gap-2">
          {allowedLevels.map((l, i) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={cn(
                "inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md border px-3 text-sm transition-colors md:min-h-9",
                level === l
                  ? "border-hairline-strong bg-primary-tint font-semibold text-text-primary"
                  : "border-hairline text-text-secondary hover:bg-surface-raised hover:text-text-primary"
              )}
            >
              {i + 1}. {LEVEL_LABEL[l]}
            </button>
          ))}
        </div>
        {allowedLevels.length < STUCK_LEVELS.length && (
          <span className="text-sm text-text-secondary">
            You asked for {LEVEL_LABEL[requestedLevel].toLowerCase()}. Nothing above it.
          </span>
        )}
      </div>

      <label htmlFor={requestId} className="sr-only">
        What have you tried?
      </label>
      <textarea
        id={requestId}
        value={request}
        onChange={(e) => setRequest(e.target.value)}
        rows={2}
        placeholder="What have you tried? (optional)"
        className="w-full resize-y rounded-md border border-hairline-strong bg-well p-3 text-[15px] leading-6 text-text-primary placeholder:text-text-tertiary"
      />

      <button
        type="button"
        onClick={() => void ask()}
        disabled={busy}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 self-start rounded-md bg-surface-overlay px-4 text-sm font-medium text-text-primary transition-colors hover:bg-surface-hover disabled:opacity-50"
      >
        {busy && <Spinner size="xs" />}
        Ask for a {LEVEL_LABEL[level].toLowerCase()}
      </button>

      {blocked && (
        <div role="status">
          <p className="text-[15px] leading-6 text-text-primary">{blocked}</p>
          <p className="text-sm text-text-secondary">Sarathi never makes up an answer to fill the gap.</p>
        </div>
      )}

      {answer && (
        <div className="flex flex-col gap-1">
          <p className="whitespace-pre-wrap break-words text-[15px] leading-6 text-text-primary">
            <span className="font-semibold">Sarathi ({LEVEL_LABEL[answeredLevel ?? level].toLowerCase()}): </span>
            {answer}
          </p>
          {pulledDown && (
            <p className="text-sm text-text-secondary">
              Pulled back to your level. The answer came in above what you asked for.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
