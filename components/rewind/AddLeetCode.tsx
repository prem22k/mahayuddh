"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { VerifyLeetCodePanel } from "@/components/leetcode/VerifyLeetCodePanel";
import { AccountLook } from "@/components/ui/AccountLook";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { ModalShell } from "@/components/ui/ModalShell";
import type { Rewind } from "@/lib/rewind";
import { createClient } from "@/lib/supabase/client";
import type { YearTitle } from "@/lib/yearTitle";
import { askForSound } from "./sound";

export interface LookedUp {
  data: Rewind;
  title: YearTitle;
}

/** The public year of a LeetCode name; throws the sentence to show when there is none. */
async function lookUp(username: string, signal: AbortSignal): Promise<LookedUp> {
  const { data } = await createClient().auth.getSession();
  const res = await fetch("/api/rewind/look", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` },
    body: JSON.stringify({ username }),
    signal,
  }).catch(() => null);
  const body = await res?.json().catch(() => null);
  if (!res?.ok || !body) throw new Error(body?.error ?? "Couldn't reach the server. Check your connection and try again.");
  return body as LookedUp;
}

const quiet = "mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";

interface Props {
  linked: string | null;
  /** Starts at the proof, for a name that has been typed already. */
  prove: boolean;
  onFound: (year: LookedUp) => void;
  onClose: () => void;
}

/** Brings a LeetCode year into the notebook without leaving it. Anyone's can be looked at; the proof makes it yours. */
export function AddLeetCode({ linked, prove, onFound, onClose }: Props) {
  const router = useRouter();
  const [name, setName] = useState(linked ?? "");
  const [proving, setProving] = useState(prove);
  const [looking, setLooking] = useState(false);
  const [error, setError] = useState("");
  // A sheet that was closed must not open the notebook later.
  const asking = useRef<AbortController>(undefined);
  useEffect(() => () => asking.current?.abort(), []);

  const look = async (e: React.FormEvent) => {
    e.preventDefault();
    askForSound();
    setLooking(true);
    setError("");
    asking.current = new AbortController();
    const { signal } = asking.current;
    try {
      const found = await lookUp(name, signal);
      if (!signal.aborted) onFound(found);
    } catch (err) {
      setError((err as Error).message);
      setLooking(false);
    }
  };

  const heading = proving ? "Add your LeetCode year" : "See your LeetCode year";
  return (
    <ModalShell label={heading} onClose={onClose} variant="sheet" maxWidthClass="max-w-[440px]" panelClassName="p-5 max-md:pt-8 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="type-title text-text-primary">{heading}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-surface-raised hover:text-text-primary"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>
      <p className="mb-4 mt-1 text-sm leading-5 text-text-secondary">
        We only read {proving ? "your" : "the"} public profile. We never ask for your password.
        {!proving && " Only you see this year, and it isn't saved."}
      </p>

      {proving ? (
        <>
          <VerifyLeetCodePanel
            handle={name.trim()}
            onVerified={() => {
              // The notebook under this sheet is written again, now with those days in it.
              router.refresh();
              setTimeout(onClose, 1500);
            }}
          />
          <button type="button" onClick={() => setProving(false)} className={quiet}>
            Not your name? Change it
          </button>
        </>
      ) : (
        <form onSubmit={(e) => void look(e)}>
          <label htmlFor="rewind-leetcode" className="mb-1.5 block text-sm font-semibold text-text-primary">
            Your LeetCode username
          </label>
          <input
            id="rewind-leetcode"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            required
            autoFocus
            aria-describedby="rewind-leetcode-look rewind-leetcode-hint"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={!!error}
            className="h-11 w-full rounded-md border border-hairline-strong bg-well px-3 text-base text-text-primary"
          />
          <AccountLook id="rewind-leetcode-look" site="leetcode" typed={error ? "" : name} className="sm:min-h-10" />
          <p id="rewind-leetcode-hint" className="mb-3 mt-1.5 text-sm leading-5 text-text-secondary">
            Not your own name. It&apos;s the last part of your profile link: leetcode.com/u/<b>username</b>. No account?{" "}
            <Link href="/home" className="font-semibold text-pattern underline-offset-[3px] hover:underline">
              Start learning here
            </Link>
          </p>
          {error && (
            <div className="mb-3">
              <FormAlert tone="error">{error}</FormAlert>
            </div>
          )}
          <Button type="submit" size="full" className="h-11" loading={looking} disabled={looking}>
            See my year
          </Button>
          {/* The browser asks for the name if it is still empty. */}
          <button type="button" onClick={(e) => e.currentTarget.form?.reportValidity() && setProving(true)} className={quiet}>
            Prove it&apos;s yours first
          </button>
        </form>
      )}
    </ModalShell>
  );
}
