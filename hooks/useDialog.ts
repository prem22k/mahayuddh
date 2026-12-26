"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useFocusInside } from "./useFocusInside";

/** Dialogs on screen, oldest first. Only the last one hears the keyboard. */
const stack: object[] = [];

export const isDialogOpen = () => stack.length > 0;

/**
 * What every dialog does, for as long as it is on screen: Escape and the
 * browser's Back close it, the keyboard stays inside and goes back afterwards,
 * and the page behind does not scroll.
 */
export function useDialog(box: RefObject<HTMLElement | null>, onClose: () => void) {
  const [me] = useState(() => ({}));
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    stack.push(me);
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stack.at(-1) === me) close.current();
    };
    const onBack = () => close.current();
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onBack);
    return () => {
      stack.splice(stack.indexOf(me), 1);
      if (stack.length === 0) document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onBack);
    };
  }, [me]);

  useFocusInside(box, () => stack.at(-1) === me);
}
