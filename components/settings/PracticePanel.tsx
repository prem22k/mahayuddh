"use client";

import { useRef, useState } from "react";
import { Check, ExternalLink } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { getMyObjective, syncUserProfileStats } from "@/lib/data/profiles";
import { useCachedQuery } from "@/lib/cache/query";
import { ConnectLeetCodeModal } from "@/components/modals/ConnectLeetCodeModal";
import { VerifyLeetCodePanel } from "@/components/leetcode/VerifyLeetCodePanel";
import { profileUrl } from "@/components/ui/ProblemLink";
import { Button } from "@/components/ui/Button";
import { ErrorCard } from "@/components/ui/States";
import { SettingsRow, SettingsSection, outlineAction } from "@/components/settings/SettingsCard";
import { SitesPanel, focusOnMount } from "@/components/settings/SitesPanel";
import { OBJECTIVES, toggleObjective, type Objective } from "@/lib/objectives";
import { useLeetCodeSynced } from "@/lib/leetcode/useLeetCodeSynced";
import { cn } from "@/lib/utils";

export function PracticePanel() {
  const { user, profile, session } = useAuth();
  const leetcodeSynced = useLeetCodeSynced();
  const [connectOpen, setConnectOpen] = useState(false);
  // Set when the person verifies on this page, so the success line stays up.
  const [verifiedHere, setVerifiedHere] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [askDisconnect, setAskDisconnect] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [disconnectError, setDisconnectError] = useState<string | null>(null);
  /** The goals as last tapped, on their way to the server; null when nothing is being saved. */
  const [saving, setSaving] = useState<string | null>(null);
  const latest = useRef<string | null>(null);
  const [goalMsg, setGoalMsg] = useState<{ bad: boolean; text: string } | null>(null);
  const goal = useCachedQuery(["my-goal"], getMyObjective);
  const objective = saving ?? goal.data ?? "";

  const patchProfile = async (body: object) => {
    const res = await fetch("/api/auth/profile", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw res;
  };

  const handleSyncNow = async () => {
    if (!user || !profile?.leetcode_username) return;
    setSyncing(true);
    setSyncMsg(null);
    try {
      const ok = await syncUserProfileStats(user.id, profile.leetcode_username);
      await leetcodeSynced();
      setSyncMsg(
        ok
          ? { tone: "ok", text: "Synced just now." }
          : { tone: "error", text: "LeetCode didn't respond. Try again in a minute." }
      );
    } catch {
      setSyncMsg({ tone: "error", text: "LeetCode didn't respond. Try again in a minute." });
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    setDisconnectError(null);
    try {
      await patchProfile({ disconnect_leetcode: true });
      setSyncMsg(null);
      setAskDisconnect(false);
      await leetcodeSynced();
    } catch {
      setDisconnectError("Couldn't disconnect it. Try again.");
    } finally {
      setDisconnecting(false);
    }
  };

  const handleObjective = async (v: Objective) => {
    const busy = latest.current !== null;
    latest.current = toggleObjective(latest.current ?? goal.data ?? "", v);
    setSaving(latest.current);
    // The save already under way sends this one next.
    if (busy) return;
    setGoalMsg(null);
    try {
      let sent: string | null;
      do {
        sent = latest.current;
        await patchProfile({ objective: sent });
      } while (sent !== latest.current);
      await goal.setData(() => sent || null);
      setGoalMsg({ bad: false, text: "Saved." });
    } catch {
      void goal.refresh();
      setGoalMsg({ bad: true, text: "Couldn't save that. Try again." });
    } finally {
      latest.current = null;
      setSaving(null);
    }
  };

  const lcHandle = profile?.leetcode_username;
  const isVerified = Boolean(profile?.leetcode_verified_at);
  const lcSolved = (profile?.total_easy ?? 0) + (profile?.total_medium ?? 0) + (profile?.total_hard ?? 0);
  const synced = profile?.last_synced_at
    ? new Date(profile.last_synced_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })
    : null;

  return (
    <div className="flex flex-col gap-10">
      <SettingsSection
        id="leetcode"
        title="LeetCode connection"
        note="Checks your accepted submissions and battle times once your handle is verified."
        aside={
          <span className={cn("text-sm font-semibold", isVerified ? "text-verified" : "text-text-secondary")}>
            {isVerified ? "Verified" : lcHandle ? "Not verified" : "Not connected"}
          </span>
        }
      >
        {lcHandle ? (
          <>
            {syncMsg?.tone === "error" && (
              <div className="py-3">
                <ErrorCard message={syncMsg.text} onRetry={() => void handleSyncNow()} />
              </div>
            )}
            <SettingsRow
              label={
                <span className="flex min-w-0 items-center gap-1">
                  <span className="truncate">{lcHandle}</span>
                  <a
                    href={profileUrl(lcHandle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${lcHandle} on LeetCode`}
                    className="-my-2.5 inline-flex h-11 w-9 shrink-0 items-center justify-center text-pattern md:my-0 md:h-6"
                  >
                    <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                  </a>
                </span>
              }
              caption={
                <span className="tnum">
                  {synced ? `Synced ${synced}` : "Connected"}
                  {lcSolved > 0 && `, ${lcSolved} solved`}
                  {syncMsg?.tone === "ok" && (
                    <span role="status" className="block text-verified">
                      {syncMsg.text}
                    </span>
                  )}
                </span>
              }
            >
              {!askDisconnect && (
                <>
                  <Button variant="secondary" onClick={() => void handleSyncNow()} disabled={syncing} className="h-11 md:h-9">
                    {syncing ? "Syncing…" : "Sync now"}
                  </Button>
                  <button type="button" onClick={() => setAskDisconnect(true)} disabled={syncing} className={outlineAction}>
                    Disconnect
                  </button>
                </>
              )}
            </SettingsRow>
            {askDisconnect && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <p ref={focusOnMount} tabIndex={-1} className="max-w-[48ch] text-[15px] leading-6 text-text-primary outline-none">
                  Disconnect LeetCode? New solves there stop coming in, and the numbers and picture we took from it go. Your squads, notes and
                  history stay.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    loading={disconnecting}
                    disabled={disconnecting}
                    onClick={() => void handleDisconnect()}
                    className="h-11 md:h-9"
                  >
                    Disconnect
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setAskDisconnect(false);
                      setDisconnectError(null);
                    }}
                    disabled={disconnecting}
                    className={outlineAction}
                  >
                    Keep it
                  </button>
                </div>
                {disconnectError && (
                  <p role="alert" className="w-full text-sm leading-5 text-error">
                    {disconnectError}
                  </p>
                )}
              </div>
            )}
            {(!isVerified || verifiedHere) && (
              <VerifyLeetCodePanel
                handle={lcHandle}
                className="py-4"
                onVerified={async () => {
                  // Keep the panel up so its "delete the code" line stays visible.
                  setVerifiedHere(true);
                  await leetcodeSynced();
                }}
              />
            )}
            <SettingsRow label="Import full history" caption="Pull every accepted solve so your sheets start complete.">
              <button type="button" onClick={() => setConnectOpen(true)} className={outlineAction}>
                Import
              </button>
            </SettingsRow>
          </>
        ) : (
          <SettingsRow label="LeetCode" caption="Connect LeetCode to verify your solves. Everything works without it.">
            <Button variant="secondary" onClick={() => setConnectOpen(true)} className="h-11 md:h-9">
              Connect
            </Button>
          </SettingsRow>
        )}
      </SettingsSection>

      <SitesPanel />

      <SettingsSection id="practice" title="Your goals" note="What are you practising for? Pick as many as you like.">
        <div className="py-3.5">
          {goal.error !== undefined && goal.data === undefined && (
            <div className="mb-3">
              <ErrorCard message="Couldn't load your goals. Try again." onRetry={() => void goal.refresh()} />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {OBJECTIVES.map((o) => {
              const on = objective.split(",").includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => void handleObjective(o.value)}
                  aria-pressed={on}
                  disabled={goal.data === undefined}
                  className={cn(
                    "inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-md border px-3.5 text-sm font-semibold transition-colors md:h-9",
                    on
                      ? "border-hairline-strong bg-primary-tint text-text-primary"
                      : "border-hairline bg-surface text-text-secondary hover:text-text-primary"
                  )}
                >
                  {on && <Check className="h-4 w-4" strokeWidth={2} aria-hidden />}
                  {o.label}
                </button>
              );
            })}
          </div>
          {goalMsg && (
            <p role={goalMsg.bad ? "alert" : "status"} className={cn("mt-2 text-sm", goalMsg.bad ? "text-error" : "text-verified")}>
              {goalMsg.text}
            </p>
          )}
        </div>
      </SettingsSection>

      <ConnectLeetCodeModal isOpen={connectOpen} onClose={() => setConnectOpen(false)} />
    </div>
  );
}
