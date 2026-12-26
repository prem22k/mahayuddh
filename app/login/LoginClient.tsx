"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef, useSyncExternalStore, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Spinner } from "@/components/ui/Spinner";
import { AuthSkeleton } from "@/components/skeletons/AuthSkeleton";
import { Button } from "@/components/ui/Button";
import { AvatarStack } from "@/components/ui/Avatar";
import { BookPortrait } from "@/components/book/Portrait";
import { useBookName } from "@/components/landing/bookName";
import {
  AuthAlert,
  AuthCard,
  AuthFrame,
  PasswordToggle,
  authHeadingCls,
  authInputCls,
  authLabelCls,
} from "@/components/auth/AuthChrome";
import { track, flushAnalytics, peekSource, rememberSource, isValidSlug } from "@/lib/analytics";
import type { Door } from "@/lib/door";
import { inAppBrowser } from "@/lib/inAppBrowser";
import { hasSignedInHere } from "@/lib/signedInHere";
import { safeNext } from "@/lib/safeNext";
import {
  finishSignup,
  inviteCodeFrom,
  savePendingSignup,
  takePendingSignup,
  trackSignupCompleted,
} from "@/lib/auth/finishSignup";
import type { OAuthProviderId } from "@/lib/auth/providers";
import { SendAgain } from "@/components/auth/SendAgain";
import { SocialSignIn, providerLabel } from "@/components/auth/SocialSignIn";
import { cn } from "@/lib/utils";
import { SwitchTabs } from "@/components/ui/Paper";

const noStore = () => () => {};

/**
 * The form is drawn only in the browser: which tab opens depends on this
 * device, and it has to be right in the first paint.
 */
export default function LoginClient({ providers, door }: { providers: OAuthProviderId[]; door: Door | null }) {
  const inBrowser = useSyncExternalStore(noStore, () => true, () => false);
  const intro = door ? (
    <p className="mt-1 break-words text-[15px] leading-6 text-text-secondary">
      You&apos;re opening <strong className="font-semibold text-text-primary">{door.title}</strong>. {door.line}
    </p>
  ) : (
    <p className="mt-1 text-[15px] leading-6 text-text-secondary">Learn coding, DSA and SQL from zero, with your friends.</p>
  );
  const skeleton = <AuthSkeleton intro={intro} social={providers.length > 0} />;
  return (
    <Suspense fallback={skeleton}>
      {inBrowser ? <LoginForm providers={providers} intro={intro} hasDoor={!!door} /> : skeleton}
    </Suspense>
  );
}

function LoginForm({ providers, intro, hasDoor }: { providers: OAuthProviderId[]; intro: React.ReactNode; hasDoor: boolean }) {
  const supabase = createClient();
  const { user, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();

  // Where to land after auth. Middleware sets ?next= from the attempted route,
  // so a logged-out challenge-link visitor resumes at the battle (Bible §42).
  const nextPath = useMemo(
    () => safeNext(searchParams.get("next")) ?? "/home",
    [searchParams]
  );

  // Loop D: arriving on an invite link. The squad is named on the signup form so
  // the account is created *for* something specific rather than in the hope that
  // something turns up afterwards. Signup joins with this code (the form says
  // "Joining <squad>"); sign-in still continues to the invite page to confirm.
  const inviteCode = useMemo(() => inviteCodeFrom(nextPath), [nextPath]);

  // ?mode= wins, then an invite means Create account. Otherwise someone sent
  // here from a page, on a device that has never signed in, is new.
  const [mode, setMode] = useState<"signin" | "signup">(() => {
    const asked = searchParams.get("mode");
    if (asked === "signin" || asked === "signup") return asked;
    return inviteCode || (searchParams.get("next") && !hasSignedInHere()) ? "signup" : "signin";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // Someone who put their name on a book on the front page doesn't type it again.
  const [bookName] = useBookName();
  const [typedName, setUsername] = useState<string | null>(null);
  const username = typedName ?? bookName;

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  // Messages sit by the button they answer: the social ones at the top of the
  // sheet, or the email one at its foot.
  const [alertsFirst, setAlertsFirst] = useState(true);
  // Password recovery is its own view, not a mode: it must not disturb the
  // Join/Sign-in segmented control or its defaults.
  const [authView, setAuthView] = useState<"form" | "reset">("form");
  const [resetSent, setResetSent] = useState(false);
  // Signup that needs email confirmation: the card swaps to "check your inbox".
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  // Provider whose redirect is starting; disables every social button.
  const [oauthBusy, setOauthBusy] = useState<OAuthProviderId | null>(null);
  const [, forceTick] = useState(0);

  // The invited squad's public card — the same one /squad/join/[code] shows a
  // logged-out visitor (name, member count, first few members). ?ref= goes
  // along so a referral link's open is counted: a signed-out visitor never
  // reaches the invite page. A failed lookup just leaves the banner on the bare
  // code.
  const [invite, setInvite] = useState<{
    name: string;
    memberCount: number;
    members: { name: string; src: string | null }[];
  } | null>(null);
  // The code belongs to no squad: say so before someone signs up to join it.
  const [noSquad, setNoSquad] = useState(false);
  useEffect(() => {
    if (!inviteCode) return;
    let cancelled = false;
    const ref = new URL(nextPath, window.location.origin).searchParams.get("ref");
    track("invite_opened", { invite_code: inviteCode, referred: Boolean(ref) });
    fetch(`/api/squads/preview/${inviteCode}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`)
      .then((r) => {
        if (!cancelled) setNoSquad(r.status === 404);
        return r.ok ? r.json() : null;
      })
      .then((json) => {
        if (cancelled || !json?.squad?.name) return;
        type Sample = { profile?: { username?: string; avatar_url?: string | null } | { username?: string; avatar_url?: string | null }[] };
        const members = ((json.sample_members ?? []) as Sample[])
          .map((m) => (Array.isArray(m.profile) ? m.profile[0] : m.profile))
          .filter((p): p is { username: string; avatar_url?: string | null } => !!p?.username)
          .map((p) => ({ name: p.username, src: p.avatar_url ?? null }));
        setInvite({
          name: String(json.squad.name),
          memberCount: Number(json.member_count) || 0,
          members,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [inviteCode, nextPath]);

  /**
   * Login abuse friction (control 17).
   *
   * The real brute-force control lives in Supabase Auth (server-side rate
   * limits on its endpoints). This is the honest-browser layer on top: after
   * consecutive failures the form backs off (2s, 5s, 10s, 30s cap) so a casual
   * credential-stuffing script aimed at this page pays for every guess, while
   * a legitimate user who mistypes once notices nothing. Counts live in
   * localStorage (no account signal to query before authenticating, and no
   * server row worth creating for logged-out devices). Failures are also
   * counted in analytics — counter only, never the email or the cause.
   */
  const LOCK_KEY = "mahayuddh.signin_lock";
  const FAIL_KEY = "mahayuddh.signin_fails";
  const BACKOFF_SEC = [0, 0, 2, 5, 10, 30];
  function readLock(): { fails: number; until: number } {
    try {
      return {
        fails: parseInt(localStorage.getItem(FAIL_KEY) ?? "0", 10) || 0,
        until: parseInt(localStorage.getItem(LOCK_KEY) ?? "0", 10) || 0,
      };
    } catch {
      return { fails: 0, until: 0 };
    }
  }
  function recordSigninFailure() {
    try {
      const fails = (parseInt(localStorage.getItem(FAIL_KEY) ?? "0", 10) || 0) + 1;
      const delay = BACKOFF_SEC[Math.min(fails, BACKOFF_SEC.length - 1)];
      localStorage.setItem(FAIL_KEY, String(fails));
      if (delay > 0) localStorage.setItem(LOCK_KEY, String(Date.now() + delay * 1000));
    } catch {
      // Storage unavailable: the provider-side limits still hold.
    }
    track("signin_failed", {});
  }
  function clearSigninFailures() {
    try {
      localStorage.removeItem(FAIL_KEY);
      localStorage.removeItem(LOCK_KEY);
    } catch {
      // ignore
    }
  }
  function lockRemainingSec(): number {
    const { until } = readLock();
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  }

  // If user is already logged in, redirect to the intended destination
  // Already signed in: continue to next. Not while a submit is in flight —
  // signUp() creates the session before the handler has set up the profile,
  // created or joined the squad and saved the objective, and redirecting here
  // cut that work off half way.
  useEffect(() => {
    if (!authLoading && user && !loading) {
      window.location.replace(nextPath);
    }
  }, [user, authLoading, nextPath, loading]);

  // One-shot notices from the auth flow (recovery bounce, password updated).
  // Read once: ?notice= survives in the address bar, so consuming it on mount
  // keeps a refresh from re-announcing.
  useEffect(() => {
    const err = searchParams.get("error");
    const notice = searchParams.get("notice");
    if (err === "auth_callback_failed") {
      setErrorMsg("That link didn't work. It may have expired. Ask for a fresh one.");
    } else if (err === "oauth_cancelled") {
      setErrorMsg("Sign-in was cancelled. Pick an account again, or use email.");
    } else if (err === "oauth_failed") {
      setErrorMsg("Couldn't finish signing in with that account. Try again, or use email.");
    } else if (notice === "account_deleted") {
      setSuccessMsg("Your account is deleted. Thanks for practising with us.");
    } else if (notice === "password_updated") {
      setSuccessMsg("Password set. Every other device was logged out, so sign in again.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // First-run setup asks for the rest (starting point, LeetCode, squad).
  const choices = { inviteCode };

  // A share link's ?via= arrives inside ?next= (the page itself is behind the
  // login), so it is remembered here and consumed at signup (§56 Loop B).
  useEffect(() => {
    const via = new URL(nextPath, window.location.origin).searchParams.get("via");
    if (!via || !isValidSlug(via) || peekSource() === via) return;
    rememberSource(via);
    track("invite_opened", { via, artifact: via });
  }, [nextPath]);

  // Counted once a visit. Sent at once, because an app can close its own
  // browser without telling the page.
  const app = inAppBrowser(navigator.userAgent);
  const counted = useRef(false);
  useEffect(() => {
    if (mode !== "signup" || authLoading || user || counted.current) return;
    counted.current = true;
    // "r" is a shared year, "c" a challenge, "squad" an invite: never whose.
    const link = nextPath.split(/[/?#]/)[1];
    track("signup_seen", { ...(app && { app }), ...(link && { link }) });
    void flushAnalytics();
  }, [mode, authLoading, user, app, nextPath]);

  // Fire the deep-link signup event the plan asks for (Step 2/Step 26 Loop A),
  // plus the Loop B attribution when a share link sent the visitor here.
  // Signup ONLY: a returning session is not a new account, so the sign-in
  // branch below fires signin_completed instead. Mixing the two made every
  // login look like growth.
  const trackSignupFromChallenge = useCallback(
    (via: string) => trackSignupCompleted(via, nextPath, inviteCode),
    [nextPath, inviteCode]
  );

  // The sign-in half of the split: counted separately so the activation funnel
  // never mistakes a returning session for a new account. No attribution
  // events here — share_signup and invite_signup credit a signup, not a login.
  const trackSigninSuccess = useCallback(() => {
    track("signin_completed", { next: nextPath });
  }, [nextPath]);

  /**
   * Password recovery request (controls 4, 5, 12, 18).
   *
   * Token mechanics are provider-owned: Supabase issues a single-use,
   * short-lived recovery token and delivers it by email; the app never sees,
   * logs, or stores the token. What the app owns: (a) a generic response that
   * is identical whether the address has an account or not (no enumeration),
   * (b) a 60s resend cooldown so one tap cannot burn unbounded email cost,
   * (c) a counter-only telemetry event (never the address).
   *
   * Requires the Supabase dashboard redirect allowlist to include
   * `<site>/auth/callback`, which it already must for OAuth.
   */
  const RESET_COOLDOWN_KEY = "mahayuddh.reset_cooldown";
  const RESET_COOLDOWN_SEC = 60;
  function resetCooldownLeft(): number {
    try {
      const until = parseInt(localStorage.getItem(RESET_COOLDOWN_KEY) ?? "0", 10) || 0;
      return Math.max(0, Math.ceil((until - Date.now()) / 1000));
    } catch {
      return 0;
    }
  }
  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const addr = email.trim();
    if (!addr || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) {
      setErrorMsg("Enter the email address you signed up with.");
      return;
    }
    if (resetCooldownLeft() > 0) {
      setErrorMsg(`A link was just sent. Wait ${resetCooldownLeft()} seconds before asking again.`);
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(addr, {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
      });
      // Generic either way: success and "no such account" are the same
      // sentence, and the provider error is never surfaced (it distinguishes
      // rate-limit from unknown-address, which is exactly the oracle).
      if (error) console.warn("reset request failed:", error.message);
      try {
        localStorage.setItem(RESET_COOLDOWN_KEY, String(Date.now() + RESET_COOLDOWN_SEC * 1000));
      } catch {
        // ignore
      }
      track("password_reset_requested", {});
      setResetSent(true);
      setSuccessMsg("If an account uses that email, a reset link is on its way. It expires soon and works once.");
    } finally {
      setLoading(false);
    }
  };

  // Back from the provider's page via the browser's back button restores this
  // page from the bfcache with the spinner still on; clear it.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setOauthBusy(null);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Every provider and every confirmation email returns through /auth/callback
  // to /auth/finish, which sets up a new account and sends a returning one on
  // to ?next=.
  const returnUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/auth/finish?next=${encodeURIComponent(nextPath)}`)}`;

  // Social sign-in. The Join choices are saved first because this page is left
  // behind.
  const startOAuth = async (provider: OAuthProviderId) => {
    setAlertsFirst(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setOauthBusy(provider);
    if (mode === "signup") {
      savePendingSignup({
        choices,
        nextPath,
        provider,
      });
    }
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: returnUrl } });
    if (error) {
      console.warn("OAuth start failed:", error.message);
      setOauthBusy(null);
      setErrorMsg(`Couldn't start sign-in with ${providerLabel(provider)}. Try again, or use email.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertsFirst(false);
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        if (lockRemainingSec() > 0) {
          setErrorMsg(
            `Too many attempts. Try again in ${lockRemainingSec()} seconds.`
          );
          setLoading(false);
          return;
        }
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          // Never surface the provider string verbatim: it names neither the
          // problem nor the fix, and "Invalid login credentials" used to be the
          // only thing a wrong password ever said.
          recordSigninFailure();
          const wait = BACKOFF_SEC[Math.min(readLock().fails, BACKOFF_SEC.length - 1)];
          setErrorMsg(
            /invalid/i.test(error.message)
              ? `That email and password don't match an account. Check for typos, or create an account.${wait > 0 ? ` Try again in ${wait} seconds.` : ""}`
              : "Sign in failed. Check your connection and try again."
          );
          setLoading(false);
          // Re-render so the lock countdown shows even without typing.
          if (wait > 0) {
            forceTick((t) => t + 1);
            setTimeout(() => forceTick((t) => t + 1), wait * 1000);
          }
          return;
        }

        if (data.session) {
          clearSigninFailures();
          trackSigninSuccess();
          window.location.replace(nextPath);
          return;
        }
      } else {
        // Hoist field values so edits mid-flight can't swap them.
        const handle = username.trim();
        const emailAddr = email.trim();
        if (!handle) {
          setErrorMsg("Enter your name.");
          setLoading(false);
          return;
        }

        // With email confirmation on, signUp returns no session: the setup
        // runs when the emailed link lands on /auth/finish, so the choices are
        // saved first, exactly as for a social signup. With a session, they
        // are applied right here and the saved copy is discarded.
        savePendingSignup({
          choices,
          nextPath,
          provider: "email",
        });
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: emailAddr,
          password,
          options: {
            data: { username: handle },
            emailRedirectTo: returnUrl,
          },
        });

        if (authError) {
          /**
           * No enumeration.
           *
           * "An account already uses that email" answers the question "does this
           * address have an account here?" for anyone who asks, which turns the
           * signup form into an account-existence oracle for any address they
           * know. The messages below are identical for "already registered",
           * a malformed address, and a provider outage: the user is told the
           * signup did not complete and pointed at the one action that works
           * either way (sign in). The genuine already-has-an-account case is not
           * lost — the sign-in path returns its own generic failure, and the
           * provider's own confirmation email tells them the truth.
           */
          setErrorMsg(
            "Couldn't create the account. Check the email format, or sign in if you already have one."
          );
          setLoading(false);
          return;
        }

        if (authData.user) {
          // Profile row is created server-side via /api/auth/profile (service role),
          // so this browser flow never touches LeetCode GraphQL (CORS-blocked)
          // or writes to profiles with the anon key (RLS 401).
          if (authData.session) {
            takePendingSignup();
            const done = await finishSignup(authData.session.access_token, choices, nextPath);
            if (!done.ok) {
              setErrorMsg("Account created but profile setup failed. Please sign in to retry.");
              setLoading(false);
              return;
            }
            trackSignupFromChallenge("password_signup");
            window.location.replace(done.landing);
            return;
          } else {
            setConfirmEmail(emailAddr);
            setLoading(false);
          }
        } else {
          setErrorMsg("Signup did not return a user. Please try signing in.");
          setLoading(false);
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMsg(message);
      setLoading(false);
    }
  };

  const sendConfirmationAgain = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: confirmEmail ?? "",
      options: { emailRedirectTo: returnUrl },
    });
    // One sentence whatever went wrong: the provider's own says more about the address than it should.
    if (error) {
      console.warn("confirmation resend failed:", error.message);
      setErrorMsg("Couldn't send it again. Wait a minute, then try once more.");
    } else {
      setSuccessMsg("Sent again. Open the newest email.");
    }
  };

  // If already logged in, show sleek loader while redirecting
  if (!authLoading && user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas">
        <Spinner size="xl" />
        <span className="text-[15px] text-text-secondary">Opening your home page…</span>
      </div>
    );
  }

  const joining = mode === "signup";
  const primaryLabel =
    mode === "signin"
      ? "Sign in"
      : inviteCode && !noSquad
        ? invite
          ? `Join ${invite.name}`
          : "Join squad"
        : "Create account";

  const clearForMode = (next: "signin" | "signup") => {
    setMode(next);
    setConfirmEmail(null);
    setErrorMsg(null);
  };

  const linkCls = "inline-flex min-h-[44px] items-center font-semibold text-pattern underline-offset-[3px] hover:underline";

  // Stays mounted in every view so screen readers hear new messages.
  const alerts = (
    <div aria-live="polite" aria-atomic="true" className="empty:hidden">
      {errorMsg && (
        <AuthAlert tone="error">
          {errorMsg}
          {/already|sign in/i.test(errorMsg) && mode === "signup" && authView === "form" && (
            <>
              {" "}
              <button type="button" onClick={() => clearForMode("signin")} className="font-semibold underline underline-offset-2">
                Sign in instead
              </button>
            </>
          )}
        </AuthAlert>
      )}
      {successMsg && <AuthAlert tone="success">{successMsg}</AuthAlert>}
    </div>
  );

  const tabbed = authView === "form" && !confirmEmail;
  // "Keep this book" on the front page leads here.
  const keeping = joining && tabbed && !inviteCode && !hasDoor && searchParams.get("mode") === "signup";

  const heading =
    authView === "reset"
      ? "Reset your password"
      : confirmEmail
        ? "Check your inbox"
        : mode === "signin"
          ? "Welcome back"
          : "Create your account";

  return (
    <AuthFrame
      intro={intro}
    >
      {tabbed && (
        <SwitchTabs
          label="Account"
          tabs={[
            { value: "signin", label: "Sign in" },
            { value: "signup", label: "Create account" },
          ]}
          value={mode}
          onChange={clearForMode}
        />
      )}
      <AuthCard
        className={cn(tabbed && "max-md:rounded-t-none")}
        {...(tabbed && { role: "tabpanel", id: `panel-${mode}`, "aria-labelledby": `tab-${mode}` })}
      >
        {keeping ? (
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className={authHeadingCls}>Keep your book</h1>
              <p className="mt-1 text-[15px] leading-6 text-text-secondary">It goes on your profile, with your name on it.</p>
            </div>
            <BookPortrait name={username.trim()} className="-my-2 h-[136px] w-[112px]" />
          </div>
        ) : (
          <h1 className={authHeadingCls}>{heading}</h1>
        )}

        {authView === "reset" ? (
          <>
            <p className="mt-1 text-[15px] leading-6 text-text-secondary">One link by email. It expires soon and works once.</p>
            <div className="mt-5 space-y-4">
              {!resetSent && (
                <form onSubmit={handleResetRequest} className="space-y-4">
                  <div>
                    <label htmlFor="reset-email" className={authLabelCls}>
                      Email
                    </label>
                    <input
                      id="reset-email"
                      name="reset-email"
                      autoComplete="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={authInputCls}
                      required
                    />
                  </div>
                  {alerts}
                  <Button type="submit" variant="primary" size="full" loading={loading} className="h-11">
                    {!loading && "Send reset link"}
                  </Button>
                </form>
              )}
              {resetSent && alerts}
              <button
                type="button"
                onClick={() => {
                  setAuthView("form");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={cn(linkCls, "text-sm")}
              >
                Back to sign in
              </button>
            </div>
          </>
        ) : confirmEmail ? (
          <div className="mt-3 text-[15px] leading-6 text-text-secondary">
            <div role="status">
              <p>Account created. We sent a confirmation link to</p>
              <p className="break-all font-semibold text-text-primary">{confirmEmail}</p>
              <p className="mt-3">Open it to confirm your account. Your squad profile and LeetCode stats sync on first sign-in.</p>
            </div>
            <p className="mb-4 mt-3">Not there? Look in your spam folder, or send it again.</p>
            {alerts}
            <SendAgain onSend={sendConfirmationAgain} />
            <button
              type="button"
              onClick={() => {
                setConfirmEmail(null);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={cn(linkCls, "mt-2 text-sm")}
            >
              Use a different email
            </button>
          </div>
        ) : (
          <>
            {inviteCode && joining && (
              <div className="-mx-4 mt-4 flex items-center gap-3 border-y border-hairline-strong bg-surface-raised px-4 py-3 sm:-mx-8 sm:px-8">
                {invite && invite.members.length > 0 && <AvatarStack people={invite.members} className="shrink-0" />}
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[15px] font-semibold leading-6 text-text-primary">
                    {noSquad ? "We couldn't find that squad" : `You were invited to ${invite ? invite.name : "join a squad"}`}
                  </p>
                  <p className="text-sm text-text-secondary tnum">
                    {invite && `${invite.memberCount} member${invite.memberCount === 1 ? "" : "s"}, `}
                    code <span className="font-mono">{inviteCode}</span>
                  </p>
                  <p className="text-sm text-text-secondary">
                    {noSquad
                      ? "Ask your friend for a new link, or create your account and join a squad later."
                      : "Create your account and you're in."}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 space-y-4">
              {alertsFirst && alerts}
              <SocialSignIn providers={providers} app={app} busy={oauthBusy} onSelect={startOAuth}>
                {joining && (
                  <p className="text-sm leading-5 text-text-secondary">
                    By joining you confirm you&apos;re 18 or over and agree to the{" "}
                    <Link href="/terms" className="whitespace-nowrap font-semibold text-pattern underline-offset-[3px] hover:underline">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="whitespace-nowrap font-semibold text-pattern underline-offset-[3px] hover:underline">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                )}
              </SocialSignIn>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {joining && (
                <>
                  <div>
                    <label htmlFor="username" className={authLabelCls}>
                      Your name
                    </label>
                    <input
                      id="username"
                      name="username"
                      autoComplete="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Meera Rao"
                      className={authInputCls}
                      required
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className={authLabelCls}>
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  autoComplete="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={authInputCls}
                  required
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="password" className={cn(authLabelCls, "mb-0")}>
                    Password
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthView("reset");
                        setErrorMsg(null);
                        setSuccessMsg(null);
                        setResetSent(false);
                      }}
                      className={cn(linkCls, "-my-3 text-sm")}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={joining ? "At least 8 characters" : undefined}
                    className={cn(authInputCls, "pr-11")}
                    required
                    minLength={8}
                  />
                  <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} />
                </div>
              </div>

              {!alertsFirst && alerts}

              <Button type="submit" variant="primary" size="full" loading={loading} className="h-11">
                {!loading && primaryLabel}
              </Button>
            </form>
          </>
        )}
      </AuthCard>

      {joining && !confirmEmail && <p className="mt-4 text-center text-sm leading-5 text-text-secondary">{hasDoor ? "" : "It's free. "}You don&apos;t need a LeetCode account.</p>}
    </AuthFrame>
  );
}
