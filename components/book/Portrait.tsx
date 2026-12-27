"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** How I Learned to Code, by `name`: their own book, as a small picture. What draws it loads by itself, after the page. */
export function BookPortrait({ name, className }: { name: string; className?: string }) {
  const place = useRef<HTMLDivElement>(null);
  const sign = useRef<Promise<(name: string) => void> | null>(null);
  useEffect(() => {
    sign.current ??= import("./blue").then((m) => m.portrait(place.current!));
    void sign.current.then((put) => put(name)).catch(() => {});
  }, [name]);
  return <div ref={place} aria-hidden className={cn("relative shrink-0", className)} />;
}
