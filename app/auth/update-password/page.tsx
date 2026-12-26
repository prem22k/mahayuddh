"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { AuthSkeleton } from "@/components/skeletons/AuthSkeleton";
import {
  AuthAlert,
  AuthCard,
  AuthFrame,
  PasswordToggle,
  authHeadingCls,
  authInputCls,
  authLabelCls,
} from "@/components/auth/AuthChrome";
import { cn } from "@/lib/utils";
import { isRecentEmailLinkSession } from "@/lib/auth/emailLinkSession";

/**
 * Password update after a recovery link (controls 3, 4).
 *
 * Reached only with a live recovery session: the /auth/callback code exchange
 * turns the single-use emailed token into a short-lived session, and without
 * one this page bounces to /login. The token itself never appears here.
 *
 * After the password is set, every other session is revoked server-side
 * (/api/auth/revoke-sessions, global sign-out), so a password change made
 * because "someone else might be in" actually ends that access. The caller is
 * logged out everywhere too, and signs back in with the new password.
 */
function UpdatePasswordForm() {
  const router = useRouter();
  const supabase = createClient();
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<React.ReactNode>(null);

  useEffect(() => {
    // Only a session that came from the emailed reset link, minutes ago, may
    // set the password here (see lib/auth/emailLinkSession). Without this
    // gate any signed-in user could change their password without proving
    // they own the address.
    supabase.auth.getSession().then(({ data }) => {
      if (!isRecentEmailLinkSession(data.session?.access_token)) {
        router.replace("/login?error=auth_callback_failed");
        return;
      }
      setChecking(false);
    });
  }, [router, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 8) {
      setErrorMsg("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setErrorMsg("The two passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        // Generic: the provider string distinguishes expired from malformed
        // sessions, which is information about token state, not the fix.
        setErrorMsg("Couldn't set the new password. Ask for a fresh link and try again.");
        setLoading(false);
        return;
      }
      // Revoke everything else (control 3). Uses the current access token —
      // the caller's own — to sign the account out globally. Awaited and
      // checked: a failed revoke must block the redirect and surface a retry
      // rather than promising a global logout that never happened.
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        let revoked = false;
        try {
          const res = await fetch("/api/auth/revoke-sessions", {
            method: "POST",
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          revoked = res.ok;
        } catch {
          revoked = false;
        }
        if (!revoked) {
          setErrorMsg(
            <>
              Your new password is saved, but other devices may still be signed in. Open{" "}
              <Link href="/settings?tab=account" className="font-semibold underline underline-offset-2">
                your account settings
              </Link>{" "}
              and press Sign out everywhere.
            </>
          );
          setLoading(false);
          return;
        }
      }
      await supabase.auth.signOut();
      router.replace("/login?notice=password_updated");
    } finally {
      setLoading(false);
    }
  };

  if (checking) return <AuthSkeleton label="Checking your link" />;

  // The two field checks show under their field; anything else sits by the button.
  const errorAt =
    errorMsg === "Use at least 8 characters."
      ? "new-password"
      : errorMsg === "The two passwords don't match."
        ? "confirm-password"
        : "form";
  const errorIn = (at: string) => (
    <div id={`${at}-error`} aria-live="polite" aria-atomic="true" className="mt-1.5 empty:hidden">
      {errorMsg && errorAt === at && <AuthAlert tone="error">{errorMsg}</AuthAlert>}
    </div>
  );

  return (
    <AuthFrame>
      <AuthCard>
        <h1 className={authHeadingCls}>Choose a new password</h1>
        <p className="mt-1 text-[15px] leading-6 text-text-secondary">
          After this, every other signed-in device is logged out.
        </p>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="new-password" className={authLabelCls}>
              New password
            </label>
            <div className="relative">
              <input
                id="new-password"
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className={cn(authInputCls, "pr-11")}
                aria-invalid={errorAt === "new-password" || undefined}
                aria-describedby="new-password-error"
                required
                minLength={8}
              />
              <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} />
            </div>
            {errorIn("new-password")}
          </div>
          <div>
            <label htmlFor="confirm-password" className={authLabelCls}>
              Repeat it
            </label>
            <input
              id="confirm-password"
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Same password again"
              className={authInputCls}
              aria-invalid={errorAt === "confirm-password" || undefined}
              aria-describedby="confirm-password-error"
              required
              minLength={8}
            />
            {errorIn("confirm-password")}
          </div>
          {errorIn("form")}
          <Button type="submit" variant="primary" size="full" loading={loading} className="h-auto min-h-[44px] whitespace-normal py-2">
            {!loading && "Set password and log out everywhere"}
          </Button>
        </form>
      </AuthCard>
    </AuthFrame>
  );
}

export default function UpdatePasswordPage() {
  return (
    <Suspense fallback={<AuthSkeleton label="Loading" />}>
      <UpdatePasswordForm />
    </Suspense>
  );
}
