"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

const FIELDS = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

/** Keeps the keyboard inside something open over the page, and gives focus back after. Dialogs get this from useDialog. */
export function useFocusInside(box: RefObject<HTMLElement | null>, listening: () => boolean = () => true) {
  // Read while drawing: a field with autoFocus has taken it by the time effects run.
  const [before] = useState(() => (typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null)));
  const isListening = useRef(listening);
  useLayoutEffect(() => {
    isListening.current = listening;
  });
  useEffect(() => {
    const items = () =>
      Array.from(box.current?.querySelectorAll<HTMLElement>(FIELDS) ?? []).filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
    if (!box.current?.contains(document.activeElement)) items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !isListening.current()) return;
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
  }, [box, before]);
}
