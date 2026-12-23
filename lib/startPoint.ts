import { saveLessonLevel } from "@/components/primers/LevelTabs";

/** Where someone says they're starting from at signup, and the first page that suits them. */
export const START_POINTS = [
  { value: "zero", label: "I've never written code", hint: "Pick a language, then learn it from the first line.", path: "/learn/start" },
  { value: "coder", label: "I can code, but DSA is new to me", hint: "Start with speed and the ready-made tools (STL), then the patterns.", path: "/learn/basics/counting-steps" },
  { value: "solver", label: "I've already solved some questions", hint: "Go straight to the daily problem.", path: null },
] as const;

export type StartPoint = (typeof START_POINTS)[number]["value"];

const KEY = "mahayuddh_start";
const listeners = new Set<() => void>();

/** For useSyncExternalStore: tells open pages when the answer changes. */
export function onStartPoint(changed: () => void) {
  listeners.add(changed);
  return () => void listeners.delete(changed);
}

/** Kept on this device only: it picks a first page and a lesson level, nothing the server needs. */
export function saveStartPoint(start: StartPoint) {
  saveLessonLevel(start === "solver" ? "intermediate" : "beginner");
  try {
    localStorage.setItem(KEY, start);
  } catch {
    // Not remembered; the first page still opens.
  }
  listeners.forEach((f) => f());
}

export function readStartPoint(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
