"use client";

import { useEffect, type RefObject } from "react";

/** ModalShell closes on Esc; keeping the keyboard inside a dialog, and giving focus back after, is this. */
export function useFocusInside(box: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const items = () => Array.from(box.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const all = items();
      const at = all.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      all[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus();
    };
  }, [box]);
}
