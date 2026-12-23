"use client";

import React, { useState } from "react";
import { SarathiHeader } from "@/components/ai/Sarathi";
import { Spinner } from "@/components/ui/Spinner";
import { track } from "@/lib/analytics";

/**
 * The three §45 features that are not ladder hints (Step 25 #2, #4, #5).
 *
 * One component for all three, because they behave identically from the outside:
 * one piece of the member's own writing goes in, one short answer comes out, and
 * every refusal is reported rather than hidden. Three near-identical components
 * would drift, and the drift would show up as one of them quietly rendering an
 * empty box where another shows a reason.
 *
 * The things they must never do, and where each is enforced:
 *
 *   - give code            stripped server-side (lib/ai/bounded.ts)
 *   - rewrite their work   in the instruction (§45)
 *   - pretend to have answered when refused
 *                          the outcome is rendered as a sentence, never as a gap
 *   - become a chat        interview-sim refuses a second question by name
 *
 * There is no streaming and no retry button. A retry would let somebody hammer a
 * rate-limited provider from a UI, and the budget exists precisely to stop that.
 */

export type BoundedFeature = "explain-mistake" | "explain-back" | "interview-sim";

/** Feature -> its analytics event. Built here rather than by string surgery, so a
 *  typo cannot produce an event name the ANALYTICS_EVENTS union rejects. */
const ANSWERED_EVENT = {
  "explain-mistake": "explain_mistake_answered",
  "explain-back": "explain_back_answered",
  "interview-sim": "interview_sim_answered",
} as const;

/** Route path, and the label to show. Kept next to each other so they cannot drift. */
const ENDPOINTS: Record<BoundedFeature, string> = {
  "explain-mistake": "/api/ai/explain-mistake",
  "explain-back": "/api/ai/explain-back",
  "interview-sim": "/api/ai/interview-sim",
};

const COPY: Record<
  BoundedFeature,
  { title: string; blurb: string; cta: string; inputLabel: string; placeholder: string }
> = {
  "explain-mistake": {
    title: "What did I miss?",
    blurb:
      "Points at the concept your write-up skipped. It does not show you the fix. That is the part you still have to do.",
    cta: "Find the gap",
    inputLabel: "Your scratchpad",
    placeholder: "What you tried, where you got stuck…",
  },
  "explain-back": {
    title: "Explain it back",
    blurb:
      "Say the approach out loud. This responds to your reasoning: what held up, and the one assumption you did not state.",
    cta: "Check my reasoning",
    inputLabel: "Your explanation",
    placeholder: "In your own words, as if explaining to someone else…",
  },
  "interview-sim": {
    title: "Interview follow-up",
    blurb: "One question about the weakest part of your approach, the way an interviewer would ask it.",
    cta: "Ask me one",
    inputLabel: "Your approach",
    placeholder: "How you would solve it…",
  },
};

export function BoundedAssistant({
  feature,
  squadId,
  problemSlug,
  problemTitle,
  input,
  onRequest,
}: {
  feature: BoundedFeature;
  squadId: string | null;
  problemSlug?: string | null;
  problemTitle?: string | null;
  /** Seed value, e.g. the battle's scratchpad. */
  input?: string | null;
  /** Provided when this component owns its own textarea. */
  onRequest?: (input: string) => Promise<void> | void;
}) {
  const copy = COPY[feature];
  const [text, setText] = useState(input ?? "");
  const [answer, setAnswer] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [stripped, setStripped] = useState(false);
  const [busy, setBusy] = useState(false);
  /** interview-sim only: a second question is refused, and saying so is the point. */
  const [asked, setAsked] = useState(false);

  const disabled = busy || text.trim().length < 20;

  const ask = async () => {
    if (disabled) return;
    setBusy(true);
    setRefusal(null);
    setAnswer(null);
    setStripped(false);
    try {
      const body: Record<string, unknown> = { squadId, problemSlug, problemTitle };
      if (feature === "explain-mistake") body.scratchpad = text;
      if (feature === "explain-back") body.explanation = text;
      if (feature === "interview-sim") {
        body.approach = text;
        body.firstQuestion = !asked;
      }

      const res = await fetch(ENDPOINTS[feature], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json().catch(() => ({}))) as {
        allowed?: boolean;
        outcome?: string;
        message?: string;
        text?: string | null;
        stripped?: boolean;
        error?: string;
      };

      if (res.status === 401) {
        setRefusal("Sign in to use this.");
        return;
      }
      if (!json.allowed) {
        setRefusal(json.message ?? "That did not work.");
        track("ai_refused", { feature, outcome: json.outcome ?? "unknown" });
        return;
      }

      setAnswer(json.text ?? null);
      setStripped(Boolean(json.stripped));
      setAsked(true);
      track(ANSWERED_EVENT[feature], { feature, source: "component" });
      onRequest?.(text);
    } catch {
      setRefusal("Could not reach the server. Retry in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label={copy.title} className="flex flex-col gap-3 py-5 first:pt-0">
      <SarathiHeader title={copy.title} blurb={copy.blurb} />

      <label className="block">
        <span className="text-sm font-medium text-text-secondary">{copy.inputLabel}</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={8000}
          placeholder={copy.placeholder}
          className="mt-1 w-full rounded-md border border-hairline-strong bg-well p-3 text-[15px] leading-6 text-text-primary placeholder:text-text-tertiary"
        />
      </label>

      <button
        type="button"
        onClick={ask}
        disabled={disabled}
        className="inline-flex h-11 items-center gap-2 self-start rounded-md bg-surface-overlay px-4 text-sm font-medium text-text-primary transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:text-text-disabled"
      >
        {busy && <Spinner className="h-3 w-3" />}
        {busy ? "Asking…" : copy.cta}
      </button>

      {/*
        A refusal is rendered as a sentence, in the place the answer would go.
        Leaving an empty gap there is how a guardrail starts to look like a bug,
        and people report bugs and stop using the thing.
      */}
      {refusal && (
        <p role="status" className="text-[15px] leading-6 text-text-primary">
          {refusal}
        </p>
      )}

      {answer && (
        <div className="space-y-2">
          <p className="whitespace-pre-wrap break-words text-[15px] leading-6 text-text-primary">
            <span className="font-semibold">Sarathi: </span>
            {answer}
          </p>
          {stripped && (
            <p className="text-sm text-text-secondary">
              Code was removed from that answer. Sarathi explains, it does not write the solution for you.
            </p>
          )}
          {feature === "interview-sim" && (
            <p className="text-sm text-text-secondary">
              One at a time. Answer that question first, then come back for the next.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
