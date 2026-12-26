"use client";

import { useSyncExternalStore } from "react";
import { rewindSeason, rewindYear } from "@/lib/rewindSeason";

const never = () => () => {};
const read = () => (rewindSeason() ? rewindYear() : null);

/** The year the site points people to around New Year, or null. The server says null: it may have drawn this page weeks ago. */
export const useRewindYear = () => useSyncExternalStore(never, read, () => null);

/** Holds the last year whose report card was reached. */
export const REWIND_SEEN = "mahayuddh_rewind_seen";
