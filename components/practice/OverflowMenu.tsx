"use client";

import React, { useEffect, useRef, useState } from "react";
import { Ellipsis } from "lucide-react";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useFocusInside } from "@/hooks/useFocusInside";
import { cn } from "@/lib/utils";

export interface OverflowItem {
  label: string;
  onSelect: () => void;
}

/**
 * The ⋯ button: a small menu for secondary actions, so a row or header keeps
 * its main buttons only. Closes on outside click, Escape, and after a choice.
 */
export function OverflowMenu({
  items,
  label = "More actions",
  className,
}: {
  items: OverflowItem[];
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-md border border-hairline bg-surface-raised text-text-secondary transition-colors hover:border-hairline-strong hover:text-text-primary md:h-10 md:w-10 md:bg-transparent",
          className
        )}
      >
        <Ellipsis className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </button>
      {open && <Panel items={items} label={label} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** Mounted only while open: focus goes to the first item, and back to the button when it closes. */
function Panel({ items, label, onClose }: { items: OverflowItem[]; label: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useFocusInside(box);
  useEscapeKey(true, onClose);

  return (
    <div
      ref={box}
      role="menu"
      aria-label={label}
      onKeyDown={(e) => {
        const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        if (!by) return;
        e.preventDefault();
        const all = Array.from(e.currentTarget.querySelectorAll("button"));
        all[(all.indexOf(document.activeElement as HTMLButtonElement) + by + all.length) % all.length]?.focus();
      }}
      className="popover-panel absolute right-0 top-full z-30 mt-2 min-w-[180px] origin-top-right p-1"
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            item.onSelect();
          }}
          className="flex min-h-[44px] w-full items-center rounded-sm px-3 text-left text-sm font-medium leading-5 text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary md:min-h-9"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
