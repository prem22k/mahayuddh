"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * Closes something small that is open over the page: on a press anywhere else, on Escape, on the browser's Back, and when
 * the keyboard moves out of it. A button outside `root` that opens it names it in `aria-controls`, and still toggles it.
 *
 * It listens to the page instead of laying a see-through sheet over it. The header is blurred, and "fixed" inside a
 * blurred element covers that element only, so a press on the page never reached such a sheet.
 */
export function useCloseOutside(root: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const opener = () =>
      root.current?.querySelector<HTMLElement>("[aria-expanded]") ??
      (root.current?.id ? document.querySelector<HTMLElement>(`[aria-controls="${root.current.id}"]`) : null);
    const onOutside = (e: Event) => {
      const at = e.target as Node;
      if (!root.current?.contains(at) && !opener()?.contains(at)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const button = opener();
      close();
      button?.focus();
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", close);
    };
  }, [root, open, close]);
}

/** A menu and its button. Put `root` on the element that holds both. */
export function useMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useCloseOutside(root, open, () => setOpen(false));
  return { open, setOpen, root };
}
