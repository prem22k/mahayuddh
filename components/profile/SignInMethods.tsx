"use client";

import { useCallback, useEffect, useState } from "react";
import type { UserIdentity } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { SettingsRow, outlineAction } from "@/components/settings/SettingsCard";
import { PROVIDER_MARKS } from "@/components/auth/ProviderMarks";
import { providerLabel } from "@/components/auth/SocialSignIn";
import { isOAuthProviderId, orderedProviders, type OAuthProviderId } from "@/lib/auth/providers";
import { useCachedQuery } from "@/lib/cache/query";

/**
 * Settings → Account: the sign-in rows.
 *
 * Lists every way into this account (email + password, GitHub, Google, ...),
 * connects another provider to it (Supabase manual identity linking), and
 * disconnects one as long as another remains. An account created through a
 * provider can add a password; one that has a password changes it through
 * the emailed reset link, so the change always proves ownership of the email.
 *
 * Same-email accounts link automatically (once email confirmation is on);
 * this list is how someone attaches a provider whose email differs.
 */

const LINK_RESULTS: Record<string, string> = {
  taken: "That account is already connected to a different Mahayuddh account. Sign in with it to use that account, or disconnect it there first.",
  cancelled: "Connecting was cancelled. Nothing changed.",
  failed: "Couldn't connect that account. Try again.",
};

async function fetchEnabledProviders(): Promise<OAuthProviderId[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } });
  if (!res.ok) return [];
  const body = (await res.json()) as { external?: Record<string, unknown> };
  const external = body.external ?? {};
  return orderedProviders(Object.keys(external).filter((k) => external[k] === true));
}

function identityDetail(i: UserIdentity): string | null {
  const d = (i.identity_data ?? {}) as Record<string, unknown>;
  const handle = d.user_name ?? d.preferred_username;
  if (typeof handle === "string" && handle) return `@${handle}`;
  return typeof d.email === "string" ? d.email : null;
}

/** Leaves for the provider's own page, and comes back to these settings. Answers only when it couldn't. */
export async function startLinking(provider: OAuthProviderId): Promise<string | null> {
  const back = `/settings?linked=${provider}`;
  const { error } = await createClient().auth.linkIdentity({
    provider,
    options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(back)}` },
  });
  if (!error) return null;
  return /manual linking/i.test(error.message)
    ? "Connecting another account isn't switched on yet."
    : `Couldn't start connecting ${providerLabel(provider)}. Try again.`;
}

export function SignInMethods() {
  const { user } = useAuth();
  const [identities, setIdentities] = useState<UserIdentity[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmUnlink, setConfirmUnlink] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [password, setPassword] = useState("");

  const enabled = useCachedQuery(["auth-providers"], fetchEnabledProviders, { freshForMs: 10 * 60_000 });

  const loadIdentities = useCallback(async () => {
    const { data, error } = await createClient().auth.getUserIdentities();
    setIdentities(error ? [] : (data?.identities ?? []));
  }, []);

  useEffect(() => {
    if (user) void loadIdentities();
  }, [user, loadIdentities]);

  // Result of a connect round trip (?linked=<provider> or ?link_error=<reason>),
  // read once and removed from the address bar.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linked = params.get("linked");
    const linkError = params.get("link_error");
    if (!linked && !linkError) return;
    if (linked && isOAuthProviderId(linked)) {
      setMessage({ tone: "ok", text: `${providerLabel(linked)} is connected. You can sign in with it from now on.` });
    } else if (linkError) {
      setMessage({ tone: "error", text: LINK_RESULTS[linkError] ?? LINK_RESULTS.failed });
    }
    params.delete("linked");
    params.delete("link_error");
    const q = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${q ? `?${q}` : ""}#account`);
    document.getElementById("account")?.scrollIntoView({ block: "start" });
  }, []);

  if (!user || identities === null) {
    return <p className="py-3.5 text-sm text-text-secondary">Loading sign-in methods…</p>;
  }

  const linkedProviders = new Set(identities.map((i) => i.provider));
  const hasPassword = linkedProviders.has("email");
  const connectable = (enabled.data ?? []).filter((p) => !linkedProviders.has(p));
  const oauthCount = identities.filter((i) => i.provider !== "email").length;
  const canUnlink = identities.length > 1;

  const connect = async (provider: OAuthProviderId) => {
    setMessage(null);
    setBusy(`connect:${provider}`);
    const problem = await startLinking(provider);
    if (problem) {
      setBusy(null);
      setMessage({ tone: "error", text: problem });
    }
  };

  const unlink = async (identity: UserIdentity) => {
    setMessage(null);
    setBusy(`unlink:${identity.identity_id}`);
    const { error } = await createClient().auth.unlinkIdentity(identity);
    setBusy(null);
    setConfirmUnlink(null);
    if (error) {
      setMessage({ tone: "error", text: "Couldn't disconnect it. Try again." });
      return;
    }
    const label = isOAuthProviderId(identity.provider) ? providerLabel(identity.provider) : identity.provider;
    setMessage({ tone: "ok", text: `${label} is disconnected.` });
    await loadIdentities();
  };

  const setNewPassword = async () => {
    if (password.length < 8) {
      setMessage({ tone: "error", text: "Use at least 8 characters." });
      return;
    }
    setBusy("password");
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(null);
    if (error) {
      setMessage({
        tone: "error",
        // Supabase asks for this when the last sign-in is more than a day old.
        text: error.code === "reauthentication_needed" ? "For your safety, sign out and in again, then set the password." : "Couldn't set the password. Try a different one.",
      });
      return;
    }
    setPassword("");
    setPasswordOpen(false);
    setMessage({ tone: "ok", text: `Password set. You can sign in with ${user.email} and this password too.` });
    await loadIdentities();
  };

  const sendReset = async () => {
    if (!user.email) return;
    setBusy("reset");
    const { error } = await createClient().auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
    });
    setBusy(null);
    setMessage(
      error
        ? { tone: "error", text: "Couldn't send the link right now. Wait a minute and try again." }
        : { tone: "ok", text: `A link to change your password was sent to ${user.email}. It works once and expires soon.` }
    );
  };

  return (
    <>
      {identities.map((identity) => {
        const isEmail = identity.provider === "email";
        const known = isOAuthProviderId(identity.provider);
        const Mark = known ? PROVIDER_MARKS[identity.provider as OAuthProviderId] : null;
        const label = isEmail ? "Email and password" : known ? providerLabel(identity.provider as OAuthProviderId) : identity.provider;
        const detail = isEmail ? user.email ?? null : identityDetail(identity);
        const confirming = confirmUnlink === identity.identity_id;
        return (
          <SettingsRow
            key={identity.identity_id}
            label={
              <span className="flex items-center gap-2">
                {Mark && <Mark className="h-4 w-4 shrink-0" />}
                {label}
              </span>
            }
            caption={detail ? `Sign-in method: ${detail}` : "Sign-in method"}
          >
            {!isEmail && canUnlink && (
              confirming ? (
                <>
                  <button
                    type="button"
                    onClick={() => void unlink(identity)}
                    disabled={busy !== null}
                    className={`${outlineAction} border-error/40 text-error`}
                  >
                    {busy === `unlink:${identity.identity_id}` ? "Disconnecting…" : "Disconnect"}
                  </button>
                  <button type="button" onClick={() => setConfirmUnlink(null)} className={outlineAction}>
                    Keep
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmUnlink(identity.identity_id)}
                  disabled={busy !== null}
                  className={outlineAction}
                  aria-label={`Disconnect ${label}`}
                >
                  Disconnect
                </button>
              )
            )}
          </SettingsRow>
        );
      })}

      {connectable.length > 0 && (
        <SettingsRow label="Connect another way to sign in">
          {connectable.map((p) => {
            const Mark = PROVIDER_MARKS[p];
            return (
              <button
                key={p}
                type="button"
                onClick={() => void connect(p)}
                disabled={busy !== null}
                className={outlineAction}
                aria-label={`Connect ${providerLabel(p)}`}
              >
                <Mark className="h-4 w-4" />
                {busy === `connect:${p}` ? "Opening…" : providerLabel(p)}
              </button>
            );
          })}
        </SettingsRow>
      )}

      {hasPassword ? (
        <SettingsRow label="Password" caption="We email you a link to change it.">
          <button type="button" onClick={() => void sendReset()} disabled={busy !== null} className={outlineAction}>
            {busy === "reset" ? "Sending…" : "Change password"}
          </button>
        </SettingsRow>
      ) : passwordOpen ? (
        <form
          className="flex flex-wrap items-center gap-2 py-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            void setNewPassword();
          }}
        >
          <input
            type="password"
            autoComplete="new-password"
            aria-label="New password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            autoFocus
            className="h-11 w-full min-w-0 rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary sm:w-72 md:h-10"
          />
          <Button type="submit" variant="primary" loading={busy === "password"} className="h-11 md:h-10">
            Set password
          </Button>
          <button type="button" onClick={() => setPasswordOpen(false)} className={outlineAction}>
            Cancel
          </button>
        </form>
      ) : (
        oauthCount > 0 && (
          <SettingsRow label="Password" caption="Add one to sign in with your email too.">
            <button type="button" onClick={() => setPasswordOpen(true)} className={outlineAction}>
              Set a password
            </button>
          </SettingsRow>
        )
      )}

      {message && (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          className={`py-2.5 text-sm leading-5 ${message.tone === "error" ? "text-error" : "text-verified"}`}
        >
          {message.text}
        </p>
      )}
    </>
  );
}
