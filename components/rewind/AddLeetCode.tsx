"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { VerifyLeetCodePanel } from "@/components/leetcode/VerifyLeetCodePanel";
import { Button } from "@/components/ui/Button";
import { ModalShell } from "@/components/ui/ModalShell";

/** Brings a LeetCode year into the notebook without leaving it: the name, then the proof that it's theirs. */
export function AddLeetCode({ linked, onClose }: { linked: string | null; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState(linked ?? "");
  const [handle, setHandle] = useState(linked);

  return (
    <ModalShell label="Add your LeetCode year" onClose={onClose} variant="sheet" maxWidthClass="max-w-[440px]" panelClassName="p-5 max-md:pt-8 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="type-title text-text-primary">Add your LeetCode year</h2>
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
        We only read your public profile. We never ask for your password.
      </p>

      {handle ? (
        <>
          <VerifyLeetCodePanel
            handle={handle}
            onVerified={() => {
              // The notebook under this sheet is written again, now with those days in it.
              router.refresh();
              setTimeout(onClose, 1500);
            }}
          />
          <button
            type="button"
            onClick={() => setHandle(null)}
            className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
          >
            Not your name? Change it
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setHandle(name.trim() || null);
          }}
        >
          <label htmlFor="rewind-leetcode" className="mb-1.5 block text-sm font-semibold text-text-primary">
            Your LeetCode username
          </label>
          <input
            id="rewind-leetcode"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="mb-3 h-11 w-full rounded-md border border-hairline-strong bg-well px-3 text-base text-text-primary"
          />
          <Button type="submit" size="full" className="h-11">
            Next
          </Button>
        </form>
      )}
    </ModalShell>
  );
}
