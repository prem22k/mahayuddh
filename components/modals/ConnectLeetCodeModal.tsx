"use client";

import React, { useEffect, useState } from "react";
import { X, Check } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLeetCodeSynced } from "@/lib/leetcode/useLeetCodeSynced";
import { syncUserProfileStats } from "@/lib/data/profiles";
import { copyText } from "@/lib/clipboard";
import { syncErrorMessage } from "@/lib/syncError";
import { VerifyLeetCodePanel } from "@/components/leetcode/VerifyLeetCodePanel";
import { cn } from "@/lib/utils";
import { ModalShell } from "@/components/ui/ModalShell";
import { AccountLook } from "@/components/ui/AccountLook";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { FormAlert } from "@/components/ui/FormAlert";

interface ConnectLeetCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected?: () => void;
}

export function ConnectLeetCodeModal({ isOpen, onClose, onConnected }: ConnectLeetCodeModalProps) {
  const { user, profile, session } = useAuth();
  // Profile + every cached query: progress numbers all derive from the sync.
  const leetcodeSynced = useLeetCodeSynced();
  const [activeTab, setActiveTab] = useState<"handle" | "bookmarklet" | "session">("handle");
  const [username, setUsername] = useState(profile?.leetcode_username || "");
  const [sessionCookie, setSessionCookie] = useState("");
  const [showCookieGuide, setShowCookieGuide] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [removingSession, setRemovingSession] = useState(false);
  const [justConnectedHandle, setJustConnectedHandle] = useState<string | null>(null);
  const [forbiddenHandle, setForbiddenHandle] = useState<string | null>(null);

  // The modal stays mounted while closed, so the handle captured at mount can
  // predate the profile load. Fill it in on open if the field is still empty.
  const linkedHandle = profile?.leetcode_username || "";
  useEffect(() => {
    if (isOpen) {
      if (linkedHandle) setUsername((u) => u || linkedHandle);
    } else {
      setJustConnectedHandle(null);
      setForbiddenHandle(null);
    }
  }, [isOpen, linkedHandle]);

  // The bookmark's own token, made when the tab opens and made again a minute before it runs out.
  const [bookmark, setBookmark] = useState<{ token: string; until: number } | null>(null);
  const [bookmarkFailed, setBookmarkFailed] = useState(false);
  const wantsBookmark = isOpen && activeTab === "bookmarklet";
  const accessToken = session?.access_token;
  useEffect(() => {
    if (!wantsBookmark || !accessToken) return;
    let closed = false;
    let renewAt = 0;
    const renew = async () => {
      if (Date.now() < renewAt) return;
      renewAt = Infinity;
      const res = await fetch("/api/sync/import-token", { method: "POST", headers: { Authorization: `Bearer ${accessToken}` } }).catch(() => null);
      const made = res?.ok ? ((await res.json().catch(() => null)) as { token: string; minutes: number } | null) : null;
      if (closed) return;
      const until = made ? Date.now() + made.minutes * 60_000 : 0;
      renewAt = until - 60_000;
      setBookmark(made && { token: made.token, until });
      setBookmarkFailed(!made);
    };
    void renew();
    // Not one long timer: a laptop that slept would wake up with an old bookmark.
    const timer = setInterval(() => void renew(), 15_000);
    return () => {
      closed = true;
      clearInterval(timer);
      setBookmark(null);
    };
  }, [wantsBookmark, accessToken]);

  if (!isOpen) return null;

  const currentOrigin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  // The 1-click browser snippet / bookmarklet script
  const bookmarkletCode = `javascript:(async()=>{try{const r=await fetch('https://leetcode.com/api/problems/algorithms/');if(!r.ok)throw new Error('Please login to leetcode.com first');const d=await r.json();const slugs=(d.stat_status_pairs||[]).filter(p=>p.status==='ac').map(p=>p.stat.question__title_slug);const s=await fetch('${currentOrigin}/api/sync/solved-slugs',{method:'POST',headers:{'Content-Type':'application/json','x-mahayuddh-token':'${bookmark?.token}'},body:JSON.stringify({slugs})});const res=await s.json();if(res.success){alert('Mahayuddh: done. Solved questions added: '+res.imported);}else{alert('Mahayuddh: '+(res.error||'That did not work. Try again.'));}}catch(e){alert('Sync error: '+e.message);}})();`;

  const consoleSnippet = `(async () => {
  try {
    const res = await fetch('https://leetcode.com/api/problems/algorithms/');
    const data = await res.json();
    const slugs = (data.stat_status_pairs || [])
      .filter(p => p.status === 'ac')
      .map(p => p.stat.question__title_slug);
    
    console.log('Found ' + slugs.length + ' solved problems. Sending to Mahayuddh...');
    const syncRes = await fetch('${currentOrigin}/api/sync/solved-slugs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-mahayuddh-token': '${bookmark?.token}'
      },
      body: JSON.stringify({ slugs })
    });
    const result = await syncRes.json();
    if (result.success) {
      alert('Mahayuddh: done. Solved questions added: ' + result.imported);
    } else {
      alert('Mahayuddh: ' + (result.error || 'That did not work. Try again.'));
    }
  } catch (err) {
    console.error(err);
  }
})();`;

  const triggerConfetti = async () => {
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.8 },
        colors: ["#f3b52f", "#0d7449", "#2b4bb8", "#1f2533"],
      });
    } catch {
      // ignore
    }
  };

  // 1. Instant Handle Sync
  const handleInstantSync = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!user || !trimmed) return;
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    setForbiddenHandle(null);

    try {
      const updated = await syncUserProfileStats(user.id, trimmed, true);
      if (!updated) {
        setError("Could not find LeetCode account. Please check your username.");
        return;
      }

      await leetcodeSynced();
      setSuccess(`Connected @${trimmed}. Synced your solved stats, rating and last 100 accepted questions.`);
      await triggerConfetti();

      const alreadyVerified =
        Boolean(updated.leetcode_verified_at) &&
        updated.leetcode_username?.toLowerCase() === trimmed.toLowerCase();

      if (alreadyVerified) {
        setTimeout(() => {
          onConnected?.();
          onClose();
        }, 1500);
      } else {
        onConnected?.();
        setJustConnectedHandle(trimmed);
      }
    } catch (err) {
      if (err instanceof Response) {
        if (err.status === 403) {
          const json = (await err.json().catch(() => ({}))) as { error?: string };
          setError(json.error || "This handle is linked to another account.");
          setForbiddenHandle(trimmed.toLowerCase());
          return;
        }
        const msg = await syncErrorMessage(err, "Failed to sync LeetCode stats. Please try again.");
        setError(msg);
        return;
      }
      console.error("Connect handle error:", err);
      setError("Failed to sync LeetCode stats. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Full History Session Sync (cookie)
  const handleSessionSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/sync/leetcode-history", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: session?.access_token ? `Bearer ${session.access_token}` : "",
        },
        body: JSON.stringify({
          username: username.trim() || undefined,
          sessionCookie: sessionCookie.trim() || undefined,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Failed to import LeetCode history.");
        return;
      }

      setSuccess(`Imported ${json.imported ?? 0} solved questions. Your full history is now synced!`);
      setSessionCookie("");
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.8 },
          colors: ["#f3b52f", "#0d7449", "#2b4bb8", "#1f2533"],
        });
      } catch {
        // ignore
      }
      await leetcodeSynced();
      setTimeout(() => {
        onConnected?.();
        onClose();
      }, 1800);
    } catch (err) {
      console.error("Connect history error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySnippet = async () => {
    if (!(await copyText(consoleSnippet))) return;
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2500);
  };

  const handleRemoveSession = async () => {
    if (!user) return;
    setRemovingSession(true);
    setError(null);
    try {
      const res = await fetch("/api/sync/leetcode-history", {
        method: "DELETE",
        headers: {
          Authorization: session?.access_token ? `Bearer ${session.access_token}` : "",
        },
      });
      if (!res.ok) {
        setError("Couldn't remove the stored session. Try again.");
        return;
      }
      setSuccess("Stored LeetCode session removed. Your squads, notes, and history are untouched. Only the evidence badge is gone.");
      await leetcodeSynced();
    } catch {
      setError("Couldn't remove the stored session. Try again.");
    } finally {
      setRemovingSession(false);
    }
  };

  const tabs = [
    { value: "handle", label: "Handle" },
    { value: "bookmarklet", label: "1-click sync" },
    { value: "session", label: "Session" },
  ] as const;
  const inputCls =
    "h-11 w-full rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-disabled md:h-10";
  const labelCls = "mb-1.5 block text-sm font-semibold text-text-primary";
  const subHead = "text-[15px] font-semibold leading-6 text-text-primary";
  const steps = "list-decimal space-y-1 pl-5 text-sm leading-5 text-text-secondary";
  const inlineLink = "font-semibold text-pattern underline-offset-[3px] hover:underline";
  const textButton =
    "inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline disabled:cursor-wait md:min-h-0";
  const onVerifiedClose = async () => {
    await triggerConfetti();
    onConnected?.();
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <ModalShell
      label="Sync LeetCode status"
      onClose={onClose}
      zIndexClass="z-350"
      variant="sheet"
      maxWidthClass="max-w-[520px]"
      panelClassName="max-h-[90vh] overflow-y-auto p-5 max-md:pt-8 md:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="type-title text-text-primary">Sync LeetCode status</h2>
          <p className="mt-1 text-sm leading-5 text-text-secondary">
            Optional. Mahayuddh works fully without LeetCode. Connecting adds contest stats; verifying your handle makes your solves count as verified.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-2 -mt-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:bg-surface-raised hover:text-text-primary"
          aria-label="Close"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <SegmentedControl
        label="How to connect"
        value={activeTab}
        onChange={(v) => {
          setActiveTab(v);
          setError(null);
        }}
        options={tabs}
        className="mt-4 border border-hairline max-md:h-auto"
      />

      <div className="mt-4 space-y-4">
        {error && <FormAlert tone="error">{error}</FormAlert>}
        {success && <FormAlert tone="success">{success}</FormAlert>}

        {activeTab === "handle" &&
          (justConnectedHandle ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className={subHead}>One more step: prove it&apos;s yours</h3>
                <button type="button" onClick={onClose} className={textButton}>
                  Later
                </button>
              </div>
              <VerifyLeetCodePanel handle={justConnectedHandle} onVerified={onVerifiedClose} />
            </div>
          ) : (
            <div className="space-y-4">
              {forbiddenHandle && (
                <VerifyLeetCodePanel
                  handle={forbiddenHandle}
                  onVerified={async () => {
                    setForbiddenHandle(null);
                    setError(null);
                    await onVerifiedClose();
                  }}
                />
              )}

              <form onSubmit={handleInstantSync} className="space-y-3">
                <div>
                  <label htmlFor="lc-handle" className={labelCls}>
                    LeetCode username
                  </label>
                  <input
                    id="lc-handle"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError(null);
                      setForbiddenHandle(null);
                    }}
                    placeholder="your_handle"
                    className={inputCls}
                    required
                    autoFocus
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby="lc-handle-look"
                  />
                  <AccountLook id="lc-handle-look" site="leetcode" typed={error ? "" : username} />
                  <p className="mt-1.5 text-sm leading-5 text-text-secondary">
                    Syncs your contest rating, global rank, daily streak, and last 100 accepted questions.
                  </p>
                </div>
                <Button
                  type="submit"
                  size="full"
                  loading={submitting}
                  disabled={!username.trim()}
                  className="h-11 md:h-10"
                >
                  Connect and sync stats
                </Button>
              </form>

              {!forbiddenHandle &&
                profile?.leetcode_username &&
                (profile.leetcode_verified_at ? (
                  <p className="flex items-center gap-1.5 border-t border-hairline pt-3 text-sm text-text-secondary">
                    <Check className="h-4 w-4 shrink-0 text-verified" strokeWidth={2} aria-hidden />
                    <span>@{profile.leetcode_username} is verified as yours.</span>
                  </p>
                ) : (
                  <VerifyLeetCodePanel
                    handle={profile.leetcode_username}
                    onVerified={onVerifiedClose}
                    className="border-t border-hairline pt-3"
                  />
                ))}
            </div>
          ))}

        {/* Both ways need a bookmarks bar or DevTools, which a phone doesn't have. */}
        {activeTab !== "handle" && (
          <p className="text-[15px] leading-6 text-text-primary md:hidden">Open this on a laptop to import your history.</p>
        )}

        {activeTab === "bookmarklet" && (
          <div className="space-y-4 max-md:hidden">
            <p className="text-sm leading-5 text-text-secondary">
              Imports every question you&apos;ve solved into your sheets, straight from a browser tab where you&apos;re
              signed in to LeetCode. No password needed. Pick one way.
            </p>

            {!bookmark ? (
              bookmarkFailed ? (
                <FormAlert tone="error">Couldn&apos;t make your bookmark. Check your connection. We&apos;ll keep trying while this is open.</FormAlert>
              ) : (
                <p role="status" className="text-sm leading-5 text-text-secondary">Making your bookmark…</p>
              )
            ) : (
              <>
                <p className="text-sm leading-5 text-text-primary">
                  The bookmark and the script work until{" "}
                  <span className="font-semibold tnum">{new Date(bookmark.until).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span>
                  ; after that, delete the bookmark and come back here for a new one.
                </p>

                <div className="space-y-2">
                  <h3 className={subHead}>With a bookmark</h3>
                  <ol className={steps}>
                    <li>Drag the button below to your bookmarks bar.</li>
                    <li>Open LeetCode.</li>
                    <li>Click the bookmark.</li>
                  </ol>
                  {/* React replaces a javascript: href with an error, so the address is set on the element. */}
                  <a
                    ref={(a) => a?.setAttribute("href", bookmarkletCode)}
                    onClick={(e) => {
                      e.preventDefault();
                      alert("Drag this button to your browser bookmarks bar (Ctrl+Shift+B)!");
                    }}
                    className="inline-flex h-11 cursor-grab items-center rounded-md bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover active:cursor-grabbing md:h-10"
                    title="Drag me to your bookmarks toolbar!"
                  >
                    Sync to Mahayuddh
                  </a>
                </div>

                <div className="space-y-2 border-t border-hairline pt-4">
                  <h3 className={subHead}>Or with a script</h3>
                  <ol className={steps}>
                    <li>Copy the script.</li>
                    <li>
                      Open{" "}
                      <a href="https://leetcode.com" target="_blank" rel="noreferrer" className={inlineLink}>
                        leetcode.com
                      </a>{" "}
                      in another tab.
                    </li>
                    <li>
                      Press <kbd className="kbd">F12</kbd>, open Console, paste, and press <kbd className="kbd">Enter</kbd>.
                    </li>
                  </ol>
                  <Button type="button" variant="secondary" onClick={handleCopySnippet} className="h-11 md:h-10">
                    {copiedSnippet ? "Copied" : "Copy script"}
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === "session" && (
          <form onSubmit={handleSessionSync} className="space-y-4 max-md:hidden">
            <p className="text-sm leading-5 text-text-secondary">
              Paste your <code className="font-mono text-text-primary">LEETCODE_SESSION</code> cookie from your
              browser&apos;s DevTools to import your full history.
            </p>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="lc-session" className="text-sm font-semibold text-text-primary">
                  Session cookie
                </label>
                <button
                  type="button"
                  onClick={() => setShowCookieGuide(!showCookieGuide)}
                  aria-expanded={showCookieGuide}
                  className={textButton}
                >
                  How to find it
                </button>
              </div>

              {showCookieGuide && (
                <ol className={cn(steps, "mb-3")}>
                  <li>
                    Open{" "}
                    <a href="https://leetcode.com" target="_blank" rel="noreferrer" className={inlineLink}>
                      leetcode.com
                    </a>{" "}
                    and sign in.
                  </li>
                  <li>
                    Press <kbd className="kbd">F12</kbd>, then Application, then Cookies.
                  </li>
                  <li>
                    Copy the value of <code className="font-mono text-text-primary">LEETCODE_SESSION</code>.
                  </li>
                </ol>
              )}

              <input
                id="lc-session"
                type="text"
                value={sessionCookie}
                onChange={(e) => setSessionCookie(e.target.value)}
                placeholder="eyJhbGciOi..."
                className={cn(inputCls, "font-mono")}
                autoComplete="off"
                spellCheck={false}
              />
            </div>

            <Button
              type="submit"
              size="full"
              loading={submitting}
              disabled={!sessionCookie.trim()}
              className="h-11 md:h-10"
            >
              Import history via cookie
            </Button>
          </form>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-hairline pt-4">
        <p className="text-sm leading-5 text-text-secondary">
          Stored a session for history import? You can remove it any time.
        </p>
        <button type="button" onClick={handleRemoveSession} disabled={removingSession} className={textButton}>
          {removingSession ? "Removing…" : "Remove stored session"}
        </button>
      </div>
    </ModalShell>
  );
}
