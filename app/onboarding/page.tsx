"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { ruled } from "@/components/ui/Paper";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { AccountLook } from "@/components/ui/AccountLook";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { AuthAlert, authHeadingCls, authInputCls, authLabelCls } from "@/components/auth/AuthChrome";
import { START_POINTS, saveStartPoint, type StartPoint } from "@/lib/startPoint";
import { OBJECTIVES, toggleObjective } from "@/lib/objectives";
import { track } from "@/lib/analytics";
import { getMyObjective } from "@/lib/data/profiles";
import { useInvalidate } from "@/lib/cache/query";
import { useLeetCodeSynced } from "@/lib/leetcode/useLeetCodeSynced";
import { cn } from "@/lib/utils";
import { safeNext } from "@/lib/safeNext";
import { inviteCodeIn } from "@/lib/inviteCode";
import { BookPortrait } from "@/components/book/Portrait";
import { useBookName } from "@/components/landing/bookName";
import { Wordmark } from "@/components/landing/Brand";
import { VerifyLeetCodePanel } from "@/components/leetcode/VerifyLeetCodePanel";

interface ApiResponse<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

async function api<T = Record<string, unknown>>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: unknown
): Promise<ApiResponse<T>> {
  try {
    const supabase = createClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;

    if (!res.ok) {
      const errorMsg =
        typeof json.error === "string" && json.error.trim()
          ? json.error
          : "Couldn't reach the server. Try again.";
      return { ok: false, status: res.status, error: errorMsg, data: json as T };
    }

    return { ok: true, status: res.status, data: json as T };
  } catch {
    return { ok: false, status: 0, error: "Couldn't reach the server. Try again." };
  }
}

const SQUAD_CHOICES = [
  { value: "create", label: "Start a squad", hint: "Create a squad and invite your teammates." },
  { value: "join", label: "Join with a code", hint: "Enter an 8-character invite code from a squad." },
  { value: "solo", label: "Practise solo for now", hint: "Start on your own. You can join or create a squad anytime." },
] as const;

/** A choice written on a ruled row; the chosen one is highlighted. */
const rowCls = (on: boolean) =>
  cn("flex min-h-[60px] w-full cursor-pointer items-center gap-3 px-4 py-3 text-left sm:px-8", on ? "bg-primary-tint" : "hover:bg-surface-raised");

function ChoiceText({ label, hint }: { label: string; hint: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-[15px] font-semibold leading-6 text-text-primary">{label}</span>
      <span className="block text-sm leading-5 text-text-secondary">{hint}</span>
    </span>
  );
}

function Question({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-5">
      <h1 className={authHeadingCls}>{title}</h1>
      <p className="mt-1 text-[15px] leading-6 text-text-secondary">{note}</p>
    </div>
  );
}

function ErrorLine({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="mt-2">
      <AuthAlert tone="error">{message}</AuthAlert>
    </div>
  );
}

/** The foot of the page: Back on the left, the way forward on the right. */
function StepActions({ onBack, backDisabled, children }: { onBack?: () => void; backDisabled?: boolean; children: React.ReactNode }) {
  return (
    <div className="-mx-4 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline-strong px-4 pt-4 sm:-mx-8 sm:px-8">
      {onBack ? (
        <Button type="button" variant="secondary" size="lg" onClick={onBack} disabled={backDisabled} className="h-11">
          Back
        </Button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, loading, refreshProfile } = useAuth();
  const invalidate = useInvalidate();
  const leetcodeSynced = useLeetCodeSynced();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  // Where to go afterwards: the page that was asked for when the shell sent
  // the visitor here (?next=), else the Arena.
  const [nextPath, setNextPath] = useState("/home");

  // Form states
  const [usernameDraft, setUsernameDraft] = useState("");
  // The name they put on their book on the front page, before they had an account.
  const [bookName, setBookName] = useBookName();
  const [objective, setObjective] = useState<string>("");
  const [start, setStart] = useState<StartPoint | "">("");
  const [lcDraft, setLcDraft] = useState("");
  const [connectedHandle, setConnectedHandle] = useState<string | null>(null);
  const [forbiddenHandle, setForbiddenHandle] = useState<string | null>(null);
  const [squadChoice, setSquadChoice] = useState<"create" | "join" | "solo">("create");
  const [squadName, setSquadName] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  // Loading & error states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConnectingLc, setIsConnectingLc] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Input refs for auto-focusing the first input on each step
  const step1InputRef = useRef<HTMLInputElement>(null);
  const step3InputRef = useRef<HTMLInputElement>(null);
  const squadNameInputRef = useRef<HTMLInputElement>(null);
  const squadCodeInputRef = useRef<HTMLInputElement>(null);

  // Email signup already asked for a name, so its setup starts at step 2.
  const first = user?.user_metadata?.username ? 2 : 1;
  // LeetCode and a squad mean nothing yet to someone who has never written code.
  const steps = ([1, 2, 3, 4] as const).filter((s) => s >= first && !(s > 2 && start === "zero"));
  const at = steps.indexOf(step);
  const last = at === steps.length - 1;

  // Sync initial values from profile once loaded
  const profileInitializedRef = useRef(false);
  useEffect(() => {
    if (profile && !profileInitializedRef.current) {
      profileInitializedRef.current = true;
      setStep(first);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- known only once the account has loaded
      setUsernameDraft(bookName.trim() || profile.username || "");
      // A goal from the sign-up form is already filled in, unless they were quicker.
      getMyObjective()
        .then((saved) => setObjective((picked) => picked || (saved ?? "")))
        .catch(() => {});
    }
  }, [profile, first, bookName]);

  // Read ?next= once. An invite link fills the squad step with its code.
  useEffect(() => {
    const n = safeNext(new URLSearchParams(window.location.search).get("next"));
    if (n && !n.startsWith("/onboarding")) setNextPath(n);
    const invite = n?.match(/^\/squad\/join\/([A-Za-z0-9]{8})/);
    if (invite) {
      setSquadChoice("join");
      setInviteCode(invite[1].toUpperCase());
    }
  }, []);

  // A beginner's first page is a lesson, unless a link brought them somewhere.
  const firstPath = START_POINTS.find((s) => s.value === start)?.path;
  const goTo = firstPath && nextPath === "/home" ? firstPath : nextPath;

  // Already onboarded (a second tab, a back button): go where they were headed.
  useEffect(() => {
    if (profile?.onboarded_at) {
      router.replace(goTo);
    }
  }, [profile?.onboarded_at, router, goTo]);

  // Focus the step's first input when step opens
  useEffect(() => {
    if (step === 1) {
      step1InputRef.current?.focus();
    } else if (step === 3 && !profile?.leetcode_username && !connectedHandle) {
      step3InputRef.current?.focus();
    } else if (step === 4 && !profile?.active_squad_id) {
      if (squadChoice === "create") {
        squadNameInputRef.current?.focus();
      } else if (squadChoice === "join") {
        squadCodeInputRef.current?.focus();
      }
    }
  }, [step, squadChoice, profile?.leetcode_username, profile?.active_squad_id, connectedHandle]);

  // Complete setup: mark onboarded, refresh profile, continue to goTo
  const finishAndGoHome = useCallback(async (skipped = false) => {
    setFinishing(true);
    track("setup_finished", { skipped });
    setBookName("");
    try {
      await api("/api/auth/profile", "PATCH", { onboarded: true });
    } catch {
      // Never trap the user here
    }
    try {
      await refreshProfile();
    } catch {
      // Ignore
    }
    router.replace(goTo);
  }, [refreshProfile, router, goTo, setBookName]);

  // Handle "Skip setup" top-right text button
  const handleSkipSetup = async () => {
    if (finishing) return;
    await finishAndGoHome(true);
  };

  // Step 1: Your name
  const handleStep1 = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting || finishing) return;
    setErrorMsg(null);

    const trimmed = usernameDraft.trim();
    if (!trimmed) {
      setErrorMsg("Please enter a name.");
      return;
    }

    if (trimmed !== profile?.username) {
      setIsSubmitting(true);
      const res = await api("/api/auth/profile", "PATCH", { username: trimmed });
      setIsSubmitting(false);

      if (!res.ok) {
        setErrorMsg(res.error || "Couldn't save your name. Try again.");
        return;
      }
      await refreshProfile();
    }

    setStep(2);
  };

  // Step 2: Your goal
  const handleStep2 = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting || finishing) return;
    setErrorMsg(null);
    if (start) saveStartPoint(start);

    if (objective) {
      setIsSubmitting(true);
      const res = await api("/api/auth/profile", "PATCH", { objective });
      setIsSubmitting(false);

      if (!res.ok) {
        setErrorMsg(res.error || "Couldn't save your goal. Try again.");
        return;
      }
      await refreshProfile();
    }

    if (last) await finishAndGoHome();
    else setStep(steps[at + 1]);
  };

  const handleSkipStep2 = () => {
    if (isSubmitting || finishing) return;
    setErrorMsg(null);
    setStep(steps[at + 1]);
  };

  // Step 3: LeetCode (optional)
  const isLcConnected = Boolean(profile?.leetcode_username || connectedHandle);

  const handleConnectLeetcode = async () => {
    const handle = lcDraft.trim();
    if (!handle || isConnectingLc || finishing) return;

    setIsConnectingLc(true);
    setErrorMsg(null);
    setForbiddenHandle(null);

    const res = await api("/api/sync/leetcode", "POST", { username: handle, connect: true });
    setIsConnectingLc(false);

    if (res.ok) {
      setConnectedHandle(handle);
      setForbiddenHandle(null);
      await leetcodeSynced();
    } else {
      setErrorMsg(res.error || "Couldn't connect LeetCode. Try again.");
      if (res.status === 403) {
        setForbiddenHandle(handle.toLowerCase());
      } else {
        setForbiddenHandle(null);
      }
    }
  };

  const handleStep3 = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting || finishing || !isLcConnected) return;
    setErrorMsg(null);
    setStep(4);
  };

  const handleSkipStep3 = () => {
    if (isSubmitting || finishing) return;
    setErrorMsg(null);
    setStep(4);
  };

  // Step 4: Your squad
  const handleStep4 = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting || finishing) return;
    setErrorMsg(null);

    if (!profile?.active_squad_id) {
      if (squadChoice === "create") {
        const name = squadName.trim();
        if (!name) {
          setErrorMsg("Squad name is required (max 60 chars).");
          return;
        }
        setIsSubmitting(true);
        const res = await api("/api/squads", "POST", { name });
        if (!res.ok) {
          setIsSubmitting(false);
          setErrorMsg(res.error || "Couldn't create squad. Try again.");
          return;
        }
        await invalidate("my-squads", "squad-detail", "active-squad-members");
      } else if (squadChoice === "join") {
        const code = inviteCode.trim().toUpperCase();
        if (!/^[A-Z0-9]{8}$/.test(code)) {
          setErrorMsg("Invite code looks wrong. It is 8 letters or digits.");
          return;
        }
        setIsSubmitting(true);
        const res = await api("/api/squads/join", "POST", { invite_code: code });
        if (!res.ok) {
          setIsSubmitting(false);
          setErrorMsg(res.error || "Couldn't join squad. Try again.");
          return;
        }
        await invalidate("my-squads", "squad-detail", "active-squad-members");
      }
    }

    await finishAndGoHome();
  };

  // Handle Back button
  const handleBack = () => {
    if (isSubmitting || finishing) return;
    setErrorMsg(null);
    if (at > 0) setStep(steps[at - 1]);
  };

  // Loading state
  if (loading || !profile || profile.onboarded_at) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Spinner size="xl" />
      </div>
    );
  }

  // A focused first screen: no app chrome (AppShell renders /onboarding bare),
  // just the logo and one question per page of the sheet.
  const busy = isSubmitting || finishing;
  const skipCls = "h-11 text-text-secondary hover:text-text-primary";
  const nextCls = "h-11 min-w-[112px]";

  return (
    <main className="flex min-h-screen flex-col items-center bg-canvas px-4 pb-12 pt-6 text-text-primary md:justify-center md:py-16">
      <Wordmark size="lg" className="mb-5 min-h-[44px]" textClassName="text-2xl" />
      <div className="w-full max-w-[560px] rounded-lg border border-hairline-strong bg-surface px-4 pb-4 shadow-lifted sm:px-8">
        <div className="-mx-4 mb-6 flex items-center justify-between gap-3 border-b border-hairline px-4 py-1 sm:-mx-8 sm:px-8">
          <p role="status" className="text-sm text-text-secondary tnum">
            Step {at + 1} of {steps.length}
          </p>
          <button
            type="button"
            onClick={handleSkipSetup}
            disabled={busy}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            Skip setup
          </button>
        </div>

        {step === 1 && (
          <form onSubmit={handleStep1}>
            <div className="flex items-start justify-between gap-4">
              <Question title="What should we call you?" note="Your squad sees this name, and it goes on your book." />
              <BookPortrait name={usernameDraft.trim()} className="-mt-2 h-[120px] w-[100px]" />
            </div>
            <label htmlFor="username" className={authLabelCls}>
              Your name
            </label>
            <input
              ref={step1InputRef}
              id="username"
              name="username"
              type="text"
              maxLength={30}
              value={usernameDraft}
              onChange={(e) => {
                setUsernameDraft(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Meera Rao"
              className={authInputCls}
              required
            />
            <ErrorLine message={errorMsg} />
            <StepActions>
              <Button type="submit" size="lg" loading={busy} disabled={busy || !usernameDraft.trim()} className={nextCls}>
                Continue
              </Button>
            </StepActions>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleStep2}>
            <Question title="Where are you starting from?" note="It decides the first page you see. Everything stays open to you." />

            <div className={cn(ruled, "-mx-4 sm:-mx-8")}>
              {START_POINTS.map((s) => {
                const on = start === s.value;
                return (
                  <button key={s.value} type="button" aria-pressed={on} onClick={() => setStart(on ? "" : s.value)} className={rowCls(on)}>
                    <ChoiceText label={s.label} hint={s.hint} />
                    {on && <Check className="h-5 w-5 shrink-0 text-text-primary" strokeWidth={2} aria-hidden />}
                  </button>
                );
              })}
            </div>

            <h2 className="type-title mt-6 text-text-primary">What are you practising for?</h2>
            <p className="mb-3 mt-0.5 text-sm leading-5 text-text-secondary">Pick as many as you like. You can change them later in Settings.</p>
            <div className="flex flex-wrap gap-2">
              {OBJECTIVES.map((o) => {
                const isSelected = objective.split(",").includes(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => {
                      setObjective((chosen) => toggleObjective(chosen, o.value));
                      setErrorMsg(null);
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      "inline-flex min-h-[44px] cursor-pointer items-center rounded-md border px-3 text-sm transition-colors md:min-h-[36px]",
                      isSelected
                        ? "border-text-primary bg-primary-tint font-semibold text-text-primary"
                        : "border-hairline-strong text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                    )}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
            <ErrorLine message={errorMsg} />

            <StepActions onBack={first === 1 ? handleBack : undefined} backDisabled={busy}>
              {!last && (
                <Button type="button" variant="ghost" size="lg" onClick={handleSkipStep2} disabled={busy} className={skipCls}>
                  Skip
                </Button>
              )}
              <Button type="submit" size="lg" loading={busy} disabled={busy} className={nextCls}>
                {last ? "Finish" : "Continue"}
              </Button>
            </StepActions>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleStep3}>
            <Question
              title="Connect LeetCode"
              note="Optional. Link your LeetCode to sync your stats. Prove it's yours and your solves get checked automatically."
            />

                {profile?.leetcode_username ? (
                  <div className="border-t border-hairline pt-3">
                    <p className="flex items-center gap-2 text-[15px] font-semibold text-verified">
                      <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
                      Connected @{profile.leetcode_username}
                    </p>
                    <p className="mt-1 text-sm text-text-secondary">
                      {profile.leetcode_verified_at
                        ? "Your LeetCode account is connected and checks your daily question solves."
                        : "Prove it's yours so your solves get checked. You can also do this later in Settings."}
                    </p>
                    {!profile.leetcode_verified_at && (
                      <VerifyLeetCodePanel
                        handle={profile.leetcode_username}
                        collapsed
                        className="mt-3"
                        onVerified={async () => {
                          await refreshProfile();
                          await leetcodeSynced();
                        }}
                      />
                    )}
                  </div>
                ) : (
                  <div>
                    <label htmlFor="leetcodeUsername" className={authLabelCls}>
                      LeetCode username <span className="font-normal text-text-secondary">(optional)</span>
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <div className="flex-1">
                        <input
                          ref={step3InputRef}
                          id="leetcodeUsername"
                          name="leetcodeUsername"
                          autoComplete="off"
                          type="text"
                          value={lcDraft}
                          onChange={(e) => {
                            setLcDraft(e.target.value);
                            setErrorMsg(null);
                            setForbiddenHandle(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (!isLcConnected) {
                                if (lcDraft.trim()) {
                                  void handleConnectLeetcode();
                                } else {
                                  handleSkipStep3();
                                }
                              } else {
                                handleStep3();
                              }
                            }
                          }}
                          disabled={isConnectingLc || Boolean(connectedHandle)}
                          placeholder="username"
                          aria-describedby="leetcodeUsername-look"
                          className={authInputCls}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        loading={isConnectingLc}
                        disabled={!lcDraft.trim() || isConnectingLc || Boolean(connectedHandle)}
                        onClick={() => void handleConnectLeetcode()}
                        className="h-11 shrink-0"
                      >
                        Connect
                      </Button>
                    </div>
                    {!connectedHandle && <AccountLook id="leetcodeUsername-look" site="leetcode" typed={errorMsg ? "" : lcDraft} />}

                    {connectedHandle && (
                      <div className="mt-2.5">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-verified">
                          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
                          Connected @{connectedHandle}
                        </p>
                        <VerifyLeetCodePanel
                          handle={connectedHandle}
                          collapsed
                          className="mt-3"
                          onVerified={async () => {
                            await refreshProfile();
                            await leetcodeSynced();
                          }}
                        />
                      </div>
                    )}

                    <ErrorLine message={errorMsg} />

                    {forbiddenHandle && (
                      <VerifyLeetCodePanel
                        handle={forbiddenHandle}
                        collapsed
                        className="mt-3"
                        onVerified={async (h) => {
                          setConnectedHandle(h);
                          setForbiddenHandle(null);
                          setErrorMsg(null);
                          await refreshProfile();
                          await leetcodeSynced();
                        }}
                      />
                    )}

                    <p className="mt-2 text-sm leading-5 text-text-secondary">
                      Everything works without it.
                    </p>
                  </div>
                )}

                <StepActions onBack={handleBack} backDisabled={busy || isConnectingLc}>
              {!isLcConnected && (
                <Button type="button" variant="ghost" size="lg" onClick={handleSkipStep3} disabled={busy || isConnectingLc} className={skipCls}>
                  Skip
                </Button>
              )}
              <Button type="submit" size="lg" loading={busy} disabled={!isLcConnected || busy || isConnectingLc} className={nextCls}>
                Continue
              </Button>
            </StepActions>
          </form>
        )}

        {step === 4 && (
          <form onSubmit={handleStep4}>
            <Question title="Practise with people" note="A squad sees who solved today's question and how fast." />

            {profile?.active_squad_id ? (
              <div className="border-t border-hairline pt-3">
                <p className="text-[15px] font-semibold text-text-primary">You&apos;re already in a squad</p>
                <p className="mt-1 text-sm text-text-secondary">Your squad is set up and ready.</p>
              </div>
            ) : (
              <div role="radiogroup" aria-label="Squad choice" className={cn(ruled, "-mx-4 sm:-mx-8")}>
                {SQUAD_CHOICES.map((c) => {
                  const on = squadChoice === c.value;
                  return (
                    <div key={c.value}>
                      <label className={rowCls(on)}>
                        <input
                          type="radio"
                          name="squadChoice"
                          value={c.value}
                          checked={on}
                          onChange={() => {
                            setSquadChoice(c.value);
                            setErrorMsg(null);
                          }}
                          className="h-4 w-4 shrink-0 accent-[var(--color-text-primary)]"
                        />
                        <ChoiceText label={c.label} hint={c.hint} />
                      </label>

                      {on && c.value === "create" && (
                        <div className="px-4 py-3 sm:px-8">
                          <label htmlFor="squadName" className={authLabelCls}>
                            Squad name
                          </label>
                          <input
                            ref={squadNameInputRef}
                            id="squadName"
                            name="squadName"
                            type="text"
                            maxLength={60}
                            value={squadName}
                            onChange={(e) => {
                              setSquadName(e.target.value);
                              setErrorMsg(null);
                            }}
                            placeholder="e.g. Night Owls"
                            className={authInputCls}
                          />
                          <ErrorLine message={errorMsg} />
                        </div>
                      )}

                      {on && c.value === "join" && (
                        <div className="px-4 py-3 sm:px-8">
                          <label htmlFor="inviteCode" className={authLabelCls}>
                            Invite code
                          </label>
                          <input
                            ref={squadCodeInputRef}
                            id="inviteCode"
                            name="inviteCode"
                            autoComplete="off"
                            type="text"
                            value={inviteCode}
                            onChange={(e) => {
                              setInviteCode(inviteCodeIn(e.target.value).replace(/[^A-Z0-9]/g, ""));
                              setErrorMsg(null);
                            }}
                            placeholder="ABC123XY"
                            className={cn(authInputCls, "font-mono uppercase")}
                          />
                          <ErrorLine message={errorMsg} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {(squadChoice === "solo" || profile?.active_squad_id) && <ErrorLine message={errorMsg} />}

            <StepActions onBack={handleBack} backDisabled={busy}>
              <Button type="submit" size="lg" loading={busy} disabled={busy} className={nextCls}>
                Finish
              </Button>
            </StepActions>
          </form>
        )}
      </div>
    </main>
  );
}
