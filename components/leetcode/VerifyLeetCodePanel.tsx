"use client";

import React, { useEffect, useState } from "react";
import { Check, ExternalLink } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLeetCodeSynced } from "@/lib/leetcode/useLeetCodeSynced";
import { syncUserProfileStats } from "@/lib/data/profiles";
import {
  startLeetCodeVerification,
  checkLeetCodeVerification,
} from "@/lib/data/leetcodeVerify";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { cn } from "@/lib/utils";

export interface VerifyLeetCodePanelProps {
  handle: string;
  onVerified?: (handle: string) => void;
  collapsed?: boolean;
  className?: string;
}

function formatExpiry(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch {
    return isoString;
  }
}

const quietLink =
  "inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0";

/**
 * Proves the signed-in person controls a LeetCode handle: get a one-time code,
 * paste it into the LeetCode Summary, check. A different handle (or mode)
 * starts a fresh flow, so the state lives in a keyed inner component.
 */
export function VerifyLeetCodePanel(props: VerifyLeetCodePanelProps) {
  return <VerifyLeetCodePanelFlow key={`${props.handle}|${props.collapsed ? 1 : 0}`} {...props} />;
}

function VerifyLeetCodePanelFlow({
  handle,
  onVerified,
  collapsed = false,
  className,
}: VerifyLeetCodePanelProps) {
  const { user } = useAuth();
  const leetcodeSynced = useLeetCodeSynced();

  const [stepState, setStepState] = useState<"idle" | "pending" | "verified">("idle");
  const [isExpanded, setIsExpanded] = useState(!collapsed);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [code, setCode] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [gettingCode, setGettingCode] = useState(false);
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);
  const [idleMessage, setIdleMessage] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [verifiedData, setVerifiedData] = useState<{ handle: string; releasedOther: boolean } | null>(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = setInterval(() => {
      setCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldownSec]);

  const handleVerified = async (vHandle: string, releasedOther: boolean) => {
    track("leetcode_proven");
    setStepState("verified");
    setVerifiedData({ handle: vHandle, releasedOther });
    setAlertError(null);
    setIdleMessage(null);

    if (user?.id) {
      await syncUserProfileStats(user.id, vHandle).catch(() => null);
    }
    await leetcodeSynced().catch(() => null);
    onVerified?.(vHandle);
  };

  const handleGetCode = async () => {
    setGettingCode(true);
    setIdleMessage(null);
    setAlertError(null);

    const res = await startLeetCodeVerification(handle);
    setGettingCode(false);

    if (!res.ok) {
      setIdleMessage(res.error);
      return;
    }

    if (res.status === "verified") {
      await handleVerified(res.handle, res.releasedOther);
      return;
    }

    if (res.status === "pending") {
      setCode(res.code);
      setExpiresAt(res.expiresAt);
      setStepState("pending");
      setStep(1);
    }
  };

  const handleCopy = async () => {
    if (!code) return;
    const ok = await copyText(code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleCheck = async () => {
    if (checking || cooldownSec > 0) return;
    setChecking(true);
    setAlertError(null);

    const res = await checkLeetCodeVerification();
    setChecking(false);

    if (res.ok) {
      if (res.status === "verified") {
        await handleVerified(res.handle, res.releasedOther);
        return;
      }
      if (res.status === "not_found_yet") {
        setAlertError(res.message);
        return;
      }
    } else {
      if (res.httpStatus === 410) {
        setStepState("idle");
        setCode("");
        setExpiresAt("");
        setAlertError(null);
        setIdleMessage("That code expired. Get a new one.");
        return;
      }
      if (res.httpStatus === 429) {
        setCooldownSec(res.retryAfter ?? 6);
        setAlertError(res.error);
        return;
      }
      setAlertError(res.error);
    }
  };

  if (stepState === "verified" && verifiedData) {
    return (
      <div role="status" aria-live="polite" className={className}>
        <p className="flex items-start gap-2 text-[15px] leading-6 text-text-primary">
          <Check className="mt-1 h-4 w-4 shrink-0 text-verified" strokeWidth={2} aria-hidden />
          <span className="min-w-0 break-words">
            Verified. @{verifiedData.handle} is yours. You can delete the code from your LeetCode Summary now.
            {verifiedData.releasedOther && " It was linked to another Mahayuddh account, so we removed it there."}
          </span>
        </p>
      </div>
    );
  }

  if (collapsed && !isExpanded && stepState === "idle") {
    return (
      <div className={className}>
        <div aria-live="polite">
          {idleMessage && (
            <div className="mb-2">
              <FormAlert tone="error">{idleMessage}</FormAlert>
            </div>
          )}
        </div>
        <button type="button" onClick={() => setIsExpanded(true)} className={quietLink}>
          Verify @{handle} is yours
        </button>
      </div>
    );
  }

  if (stepState === "idle") {
    return (
      <div className={cn("space-y-3", className)}>
        <div aria-live="polite">
          {idleMessage && <FormAlert tone="error">{idleMessage}</FormAlert>}
        </div>
        <div>
          <h3 className="break-words text-[15px] font-semibold leading-6 text-text-primary">Prove @{handle} is yours</h3>
          <p className="text-sm leading-5 text-text-secondary">
            Squadmates see a verified mark, and your LeetCode solves count as verified instead of self-reported.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          loading={gettingCode}
          disabled={gettingCode}
          onClick={() => void handleGetCode()}
          className="h-11 md:h-10"
        >
          Get a code
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div aria-live="polite">
        {alertError && <FormAlert tone="error">{alertError}</FormAlert>}
      </div>

      <div aria-live="polite" className="space-y-2">
        <p className="text-sm leading-5 text-text-secondary tnum">Step {step} of 3</p>
        {step === 1 && (
          <>
            <p className="text-[15px] font-semibold leading-6 text-text-primary">Copy this code</p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="break-all rounded-md border border-hairline-strong bg-well px-3 py-2 font-mono text-[15px] font-semibold tracking-wider text-text-primary">
                {code}
              </code>
              <Button type="button" variant="secondary" onClick={() => void handleCopy()} className="h-11 md:h-10">
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-[15px] font-semibold leading-6 text-text-primary">
              Paste it anywhere in your Summary on LeetCode, then click Save there.
            </p>
            <a
              href="https://leetcode.com/profile/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0"
            >
              Open LeetCode settings
              <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </a>
          </>
        )}
        {step === 3 && (
          <p className="text-[15px] font-semibold leading-6 text-text-primary">Saved it? Check now.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {step < 3 ? (
          <Button type="button" onClick={() => setStep(step === 1 ? 2 : 3)} className="h-11 md:h-10">
            Next step
          </Button>
        ) : (
          <Button
            type="button"
            loading={checking}
            disabled={checking || cooldownSec > 0}
            onClick={() => void handleCheck()}
            className="h-11 md:h-10"
          >
            {cooldownSec > 0 ? `Check again in ${cooldownSec}s` : "Check now"}
          </Button>
        )}
        {step > 1 && (
          <button type="button" onClick={() => setStep(step === 3 ? 2 : 1)} className={quietLink}>
            Back
          </button>
        )}
      </div>

      <p className="text-sm leading-5 text-text-secondary">
        Code works until {formatExpiry(expiresAt)}. You can delete it from your Summary once you&apos;re verified.
      </p>
    </div>
  );
}
