"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

/**
 * The proof page's one gold action. A visitor goes to sign-up with ?next=
 * back to the proof; a member is already signed in, so sending them through
 * /login would just bounce them back here — they go straight to the question.
 */
export function TryProblemLink({
  slug,
  signupHref,
  className,
}: {
  slug: string;
  /** Visitor destination: sign-up carrying ?next= back to this proof. */
  signupHref: string;
  className?: string;
}) {
  const { user } = useAuth();
  return (
    <Link
      href={user ? `/practice/${encodeURIComponent(slug)}` : signupHref}
      className={cn(
        "inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-[15px] font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed",
        className
      )}
    >
      Try this question
    </Link>
  );
}
