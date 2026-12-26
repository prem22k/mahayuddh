"use client";

import React, { useEffect, useState } from "react";

let show: (text: string) => void = () => {};

/** Say in one line what just happened. It stays when the row or page that asked for it is gone. */
export const toast = (text: string) => show(text);

/** Mounted once, in the root layout. The status box is always there, or a screen reader misses the first line. */
export function Toast() {
  const [line, setLine] = useState<{ text: string } | null>(null);

  useEffect(() => {
    show = (text) => setLine({ text });
  }, []);

  useEffect(() => {
    if (!line) return;
    const t = setTimeout(() => setLine(null), 5000);
    return () => clearTimeout(t);
  }, [line]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(64px+12px+56px+env(safe-area-inset-bottom))] z-160 flex justify-center md:bottom-24"
    >
      {line && (
        <p className="rounded-lg border border-hairline-strong bg-surface px-4 py-3 text-sm font-medium text-text-primary shadow-lifted transition-[opacity,translate] duration-[240ms] ease-out starting:translate-y-2 starting:opacity-0">
          {line.text}
        </p>
      )}
    </div>
  );
}
