import { useSyncExternalStore } from "react";

/** A phone's keyboard shortens what can be seen of the page but not the page. Zooming in does too, and doesn't count. */
const isOpen = () => {
  const view = window.visualViewport;
  return !!view && view.scale < 1.05 && view.height < document.documentElement.clientHeight - 100;
};

export const useKeyboardOpen = () =>
  useSyncExternalStore(
    (f) => {
      window.visualViewport?.addEventListener("resize", f);
      return () => window.visualViewport?.removeEventListener("resize", f);
    },
    isOpen,
    () => false
  );
