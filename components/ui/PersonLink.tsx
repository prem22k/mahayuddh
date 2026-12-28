import React from "react";
import Link from "next/link";
import { personHref } from "@/lib/profiles/username";
import { cn } from "@/lib/utils";

/** For a name with no other link right above or below it: 44px for a thumb, without moving the line. */
export const tallName = "relative after:absolute after:inset-x-0 after:-inset-y-3 md:after:hidden";

/**
 * A person's name or picture, opening their page. A stand-in name ("Someone") stays plain text.
 *
 * `picture` is for the picture beside a linked name: the Tab key and screen
 * readers skip it, so the person is met once.
 */
export function PersonLink({
  username,
  picture = false,
  className,
  children,
}: {
  username: string | null | undefined;
  picture?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const href = personHref(username);
  const cls = cn(picture && "flex h-fit shrink-0", className);
  if (!href) return <span className={cls}>{children}</span>;
  if (picture) {
    return (
      <Link href={href} tabIndex={-1} aria-hidden className={cn("relative after:absolute after:-inset-1.5 md:after:hidden", cls)}>
        {children}
      </Link>
    );
  }
  return (
    <Link href={href} className={cn("underline-offset-[3px] hover:underline", cls)}>
      {children}
    </Link>
  );
}
