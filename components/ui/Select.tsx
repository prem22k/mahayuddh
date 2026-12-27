import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** A native select drawn like the inputs, the same in every browser. */
export function Select({ label, value, onChange, className, children }: { label: string; value: string; onChange: (value: string) => void; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("relative block min-w-0 sm:w-auto", className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full appearance-none rounded-md border border-hairline-strong bg-well pl-3 pr-9 text-[15px] text-text-primary md:h-10"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" strokeWidth={1.75} aria-hidden />
    </span>
  );
}
