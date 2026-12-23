"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

/**
 * Stitch "Own profile" state: a quiet note that this is the public view, with
 * a way to the settings page that edits it. Only the owner sees it.
 */
export function OwnerNotice({ userId }: { userId: string }) {
  const { user } = useAuth();
  if (!user || user.id !== userId) return null;
  return (
    <p className="text-sm leading-5 text-text-secondary">
      This is how others see your page.{" "}
      <Link
        href="/profile"
        className="inline-flex min-h-[44px] items-center font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0"
      >
        Edit profile
      </Link>
    </p>
  );
}
