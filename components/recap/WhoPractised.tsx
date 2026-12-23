"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { profileHref } from "@/lib/profiles/username";
import { cn } from "@/lib/utils";

/**
 * Per-member solves for a season, most first (the order the result already
 * sorts in). The viewer's own row is highlighted.
 */
export function WhoPractised({ members }: { members: { username: string; solves: number }[] }) {
  const { profile } = useAuth();
  const me = profile?.username ?? null;
  return (
    <table className="w-full table-fixed text-left text-[15px]">
      <thead className="border-b border-hairline-strong text-sm text-text-secondary">
        <tr>
          <th scope="col" className="py-2 font-semibold">Member</th>
          <th scope="col" className="w-20 py-2 text-right font-semibold">Solves</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-hairline border-b border-hairline">
        {members.map((m, i) => {
          const you = me != null && m.username === me;
          return (
            <tr key={`${m.username}-${i}`} className={cn(you && "bg-primary-tint")}>
              <td className="truncate pr-3">
                <Link
                  href={profileHref(m.username)}
                  className="inline-flex min-h-[44px] max-w-full items-center font-semibold text-pattern underline-offset-[3px] hover:underline"
                >
                  <span className="truncate">@{m.username}</span>
                </Link>
                {you && <span className="ml-2 text-sm">You</span>}
              </td>
              <td className="py-3 text-right tnum">{m.solves}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
