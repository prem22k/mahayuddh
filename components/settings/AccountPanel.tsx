"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { ModalShell } from "@/components/ui/ModalShell";
import { SettingsRow, SettingsSection, outlineAction } from "@/components/settings/SettingsCard";
import { SignInMethods } from "@/components/profile/SignInMethods";
import { replayTour } from "@/components/tour/replay";
import { createClient } from "@/lib/supabase/client";

export function AccountPanel() {
  const { user, profile, session, signOut } = useAuth();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteNeedsReauth, setDeleteNeedsReauth] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);
  const [tourError, setTourError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("delete") === "1") {
      setDeleteOpen(true);
      window.history.replaceState(null, "", `${window.location.pathname}?tab=account${window.location.hash}`);
    }
  }, []);

  useEffect(() => {
    if (!deleteOpen) {
      setDeleteConfirm("");
      setDeleting(false);
      setDeleteError(null);
      setDeleteNeedsReauth(false);
    }
  }, [deleteOpen]);

  // Global sign-out through the same route the password-recovery flow uses.
  // A failed revoke keeps this session and says so; it never claims the other
  // devices were signed out.
  const handleRevokeAll = async () => {
    if (!session) return;
    setRevoking(true);
    setRevokeError(null);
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
      setRevokeError("Couldn't sign out your other devices, so they're still signed in. Try again.");
      setRevoking(false);
      return;
    }
    await signOut();
  };

  const displayName = profile?.username ?? "You";
  const email = user?.email ?? "";
  const emailConfirmed = !!user?.email_confirmed_at;

  const canDelete =
    Boolean(displayName.trim()) &&
    deleteConfirm.trim().toLowerCase() === displayName.trim().toLowerCase();

  const handleDeleteAccount = async () => {
    if (deleting) return;
    setDeleting(true);
    setDeleteError(null);
    setDeleteNeedsReauth(false);

    let shouldResetDeleting = true;
    try {
      const { data } = await createClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setDeleteError("Couldn't delete your account. Try again.");
        return;
      }

      const res = await fetch("/api/auth/account", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ confirm: deleteConfirm.trim() }),
      });

      const body = (await res.json().catch(() => ({}))) as {
        deleted?: boolean;
        error?: string;
        reauth?: boolean;
      };

      if (res.status === 200 && body.deleted) {
        shouldResetDeleting = false;
        await createClient().auth.signOut().catch(() => {});
        window.location.replace("/login?notice=account_deleted");
        return;
      }

      if (res.status === 401 && body.reauth) {
        setDeleteNeedsReauth(true);
        setDeleteError(body.error ?? "For your safety, sign in again, then delete your account.");
        return;
      }

      setDeleteError(body.error ?? "Couldn't delete your account. Try again.");
    } catch {
      setDeleteError("Couldn't delete your account. Try again.");
    } finally {
      if (shouldResetDeleting) {
        setDeleting(false);
      }
    }
  };

  return (
    <div>
      <SettingsSection id="account" title="Account" note="How you sign in to Mahayuddh.">
        <SettingsRow label="Email address" caption={email || "None"}>
          {email && emailConfirmed && <span className="text-sm text-verified">Confirmed</span>}
        </SettingsRow>
        <SignInMethods />
        <SettingsRow label="Walkthrough" caption={tourError ?? "A short tour of Home, Practice, your squad and the feed."}>
          <button
            type="button"
            onClick={() => {
              setTourError(null);
              replayTour().catch(() => setTourError("Couldn't restart the tour. Try again."));
            }}
            className={outlineAction}
          >
            Replay the tour
          </button>
        </SettingsRow>
        <SettingsRow label="Signed in on this device">
          <button type="button" onClick={() => void signOut()} className={outlineAction}>
            Sign out
          </button>
        </SettingsRow>
        <SettingsRow label="Every device" caption="End every session, including this one.">
          <button type="button" onClick={() => setRevokeOpen(true)} className={outlineAction}>
            Sign out everywhere
          </button>
        </SettingsRow>
        <SettingsRow label="Delete account" caption="This permanently deletes your profile. It can't be undone.">
          <Button variant="danger" onClick={() => setDeleteOpen(true)} className="h-11 md:h-9">
            Delete account
          </Button>
        </SettingsRow>
      </SettingsSection>

      {revokeOpen && (
        <ModalShell
          label="Sign out everywhere"
          variant="sheet"
          zIndexClass="z-300"
          onClose={() => {
            if (!revoking) setRevokeOpen(false);
          }}
          maxWidthClass="max-w-[480px]"
          panelClassName="max-md:pt-8"
        >
          <h2 className="type-title text-text-primary">Sign out everywhere?</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            This ends every session on every device, including this one. You&apos;ll sign in
            again here afterwards.
          </p>
          {revokeError && (
            <p role="alert" className="mt-3 rounded-lg bg-error-tint p-3 text-sm leading-5 text-error">
              {revokeError}
            </p>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 md:flex-row md:justify-end">
            <Button
              variant="ghost"
              onClick={() => setRevokeOpen(false)}
              disabled={revoking}
              className="min-h-[44px]"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => void handleRevokeAll()}
              loading={revoking}
              className="min-h-[44px]"
            >
              Sign out everywhere
            </Button>
          </div>
        </ModalShell>
      )}

      {deleteOpen && (
        <ModalShell
          label="Delete account"
          variant="sheet"
          zIndexClass="z-300"
          onClose={() => {
            if (!deleting) setDeleteOpen(false);
          }}
          maxWidthClass="max-w-[480px]"
          panelClassName="max-md:pt-8"
        >
          <h2 className="type-title text-text-primary">Delete account?</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            This permanently deletes your profile, solves, battles, notes, approaches and posts, and removes you from your squads. Squads where you&apos;re the only member are deleted too. This can&apos;t be undone.
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            <label htmlFor="delete-confirm-input" className="text-sm text-text-secondary">
              Type <span className="break-all font-semibold text-text-primary">{displayName}</span> to confirm
            </label>
            <input
              id="delete-confirm-input"
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              aria-label="Type your name to confirm"
              autoComplete="off"
              className="h-11 md:h-10 w-full rounded-md border border-hairline bg-well px-3 text-sm text-text-primary"
              disabled={deleting}
              onKeyDown={(e) => {
                if (e.key === "Enter" && canDelete && !deleting && !deleteNeedsReauth) {
                  e.preventDefault();
                  void handleDeleteAccount();
                }
              }}
            />
            {deleteError && (
              <p role="alert" className="text-sm text-error">
                {deleteError}
              </p>
            )}
          </div>
          <div className="mt-5 flex flex-col-reverse gap-2 md:flex-row md:justify-end">
            <Button
              variant="ghost"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
              className="min-h-[44px]"
            >
              Keep my account
            </Button>
            {deleteNeedsReauth ? (
              <Button
                variant="primary"
                onClick={async () => {
                  // Not useAuth().signOut: it navigates to /login itself and
                  // would race this redirect, losing ?next.
                  await createClient().auth.signOut().catch(() => {});
                  window.location.assign(`/login?next=${encodeURIComponent("/settings?delete=1")}`);
                }}
                className="min-h-[44px]"
              >
                Sign in again
              </Button>
            ) : (
              <Button
                variant="danger"
                onClick={() => void handleDeleteAccount()}
                loading={deleting}
                disabled={!canDelete || deleting}
                className="min-h-[44px]"
              >
                Delete my account
              </Button>
            )}
          </div>
        </ModalShell>
      )}
    </div>
  );
}
