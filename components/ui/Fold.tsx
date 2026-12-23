import React from "react";
import { ChevronDown } from "lucide-react";

/** A line that opens to show what's under it. */
export function Fold({ label, open, children }: { label: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group/fold rounded-md border border-hairline-strong">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-[15px] font-semibold leading-6 text-pattern [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open/fold:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
      </summary>
      <div className="border-t border-hairline px-4 py-3.5">{children}</div>
    </details>
  );
}
