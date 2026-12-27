import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export const useReducedMotion = () =>
  useSyncExternalStore(
    (f) => {
      const q = window.matchMedia(QUERY);
      q.addEventListener("change", f);
      return () => q.removeEventListener("change", f);
    },
    () => window.matchMedia(QUERY).matches,
    () => false
  );
