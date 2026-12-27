import { useStoredState } from "@/hooks/useStoredState";
import { graphemes } from "@/lib/pictureText";

/** As many letters as fit on the spine. */
const LONGEST = 24;
export const cleanName = (raw: string) => graphemes(raw.replace(/\s+/g, " ").trimStart()).slice(0, LONGEST).join("");
const parse = (raw: string | null) => (raw == null ? null : cleanName(raw));

/** The name a visitor gave their book. It stays in their browser until they sign up. */
export const useBookName = () => useStoredState("mahayuddh:book-name", "", parse);

export const SIGNUP = "/login?mode=signup";
