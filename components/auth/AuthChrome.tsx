import React from "react";
import { CircleAlert, CircleCheck, Eye, EyeOff } from "lucide-react";
import { Wordmark } from "@/components/landing/Brand";
import { cn } from "@/lib/utils";

/**
 * Shared chrome for the signed-out account pages (/login, /auth/*): the logo,
 * then one narrow sheet on the desk. Phones start at the top, so the keyboard
 * never hides the field being typed into. These pages render without the app shell.
 */
export function AuthFrame({
  intro,
  children,
}: {
  /** Lines between the logo and the sheet. */
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-canvas px-4 pb-12 pt-6 text-text-primary md:justify-center md:py-16">
      <div className="w-full max-w-[440px]">
        <div className="mb-5 text-center">
          <Wordmark size="lg" textClassName="text-2xl" className="min-h-[44px]" />
          {intro}
        </div>
        {children}
      </div>
    </main>
  );
}

/** The sheet the form is written on. */
export function AuthCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("w-full rounded-lg border border-hairline-strong bg-surface px-4 py-6 shadow-lifted sm:px-8", className)}>
      {children}
    </div>
  );
}

/** The heading at the top of an account sheet. */
export const authHeadingCls = "font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary";

/** Error / success notice. Render inside a persistent aria-live region. */
export function AuthAlert({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: React.ReactNode;
}) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck;
  return (
    <div
      className={cn(
        "flex items-start gap-2 text-sm leading-5",
        tone === "error" ? "text-error" : "text-verified"
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Eye toggle inside a password input. Keeps a 44px hit area on touch. */
export function PasswordToggle({
  shown,
  onToggle,
}: {
  shown: boolean;
  onToggle: () => void;
}) {
  const Icon = shown ? EyeOff : Eye;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={shown}
      aria-label={shown ? "Hide password" : "Show password"}
      title={shown ? "Hide password" : "Show password"}
      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-text-tertiary transition-colors hover:text-text-primary"
    >
      <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden />
    </button>
  );
}

export const authInputCls =
  "w-full h-11 rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-disabled focus:border-pattern focus:shadow-[0_0_0_2px_var(--color-pattern-tint)] focus:outline-hidden";

export const authLabelCls = "mb-1.5 block text-sm font-semibold text-text-primary";
