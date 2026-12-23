import React from "react";
import Link from "next/link";

/** Where this page sits, each step a link. The page's own title follows as the heading, so it isn't repeated here. */
export function Crumbs({ trail }: { trail: [label: string, href: string][] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm font-medium leading-5 text-text-secondary">
        {trail.map(([label, href], i) => (
          <li key={href} className="flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="text-text-tertiary">
                /
              </span>
            )}
            <Link href={href} className="inline-flex min-h-[44px] items-center underline-offset-[3px] transition-colors hover:text-text-primary hover:underline md:min-h-0">
              {label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
