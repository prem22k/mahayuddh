"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/landing/Brand";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

const RETRY_DELAYS = [5, 10, 20];

export default function OfflinePage() {
  // Same test AppShell uses: signed in, this renders inside the shell (which
  // already carries the brand), so the page's own top bar would be a second one.
  const { user } = useAuth();
  const backupUrl = process.env.NEXT_PUBLIC_BACKUP_URL;
  const [attempts, setAttempts] = useState(0);
  const [countdown, setCountdown] = useState(RETRY_DELAYS[0]);
  const [primaryBack, setPrimaryBack] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkPrimary = useCallback(async () => {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      const body = (await res.json().catch(() => null)) as {
        db?: string;
      } | null;
      if (res.ok && body?.db === "up") {
        setPrimaryBack(true);
        if (timerRef.current) clearInterval(timerRef.current);
        return true;
      }
    } catch {
      // Network or parse failure counts as a failed retry.
    }
    setAttempts((a) => a + 1);
    return false;
  }, []);

  useEffect(() => {
    void checkPrimary();
  }, [checkPrimary]);

  useEffect(() => {
    if (primaryBack) return;
    const delay = RETRY_DELAYS[Math.min(attempts, RETRY_DELAYS.length - 1)];
    setCountdown(delay);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          void checkPrimary();
          return RETRY_DELAYS[Math.min(attempts + 1, RETRY_DELAYS.length - 1)];
        }
        return c - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [attempts, primaryBack, checkPrimary]);

  const showBackup = attempts >= 2 && !!backupUrl;

  const linkCls = "inline-flex min-h-[44px] items-center justify-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline";

  return (
    <div className={cn("flex flex-col items-center justify-center bg-canvas px-4 py-12 text-text-primary", user ? "min-h-[70vh]" : "min-h-screen")}>
      {!user && <Wordmark size="lg" className="mb-5 min-h-[44px]" textClassName="text-2xl" />}
      <div className="w-full max-w-[520px] rounded-lg border border-hairline-strong bg-surface px-4 py-6 shadow-lifted sm:px-8 md:py-8">
        <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em]">{primaryBack ? "You're back online" : "You're offline"}</h1>
        <p className="mt-2 text-[15px] leading-6 text-text-secondary">
          {primaryBack
            ? "The primary server is back. Reload to continue where you left off."
            : "This page needs a connection. A question timer that's already running keeps counting on this device."}
        </p>

        <div className="mt-6 flex flex-col items-stretch gap-x-5 gap-y-2 sm:flex-row sm:flex-wrap sm:items-center">
          <Button variant="primary" size="lg" className="h-11" onClick={() => window.location.reload()}>
            {primaryBack ? "Back to the primary server" : "Try again"}
          </Button>
          {showBackup && (
            <a href={backupUrl} className={linkCls}>
              Open backup server
            </a>
          )}
          <Link href="/home" className={linkCls}>
            Back to Home
          </Link>
        </div>
        {showBackup && (
          <p className="mt-2 text-sm leading-5 text-text-secondary">
            The backup needs about a minute to wake up, and you will need to sign in again.
          </p>
        )}

        <p
          role={primaryBack ? "status" : undefined}
          className={cn(
            "-mx-4 mt-6 border-t border-hairline px-4 pt-3 text-sm tnum sm:-mx-8 sm:px-8",
            primaryBack ? "text-verified" : "text-text-tertiary"
          )}
        >
          {primaryBack ? (
            "Primary server is reachable"
          ) : (
            <>
              Retrying the primary server in {countdown}s · attempt {attempts + 1}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
