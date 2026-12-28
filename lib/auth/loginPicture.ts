import type { User } from "@supabase/supabase-js";
import { validateAvatarUrl } from "../security/urls.ts";

/** The picture that came with a Google or GitHub sign-in, if there is one we can show. */
export function loginPicture(user: Pick<User, "user_metadata" | "identities">): { url: string; from: string } | null {
  for (const data of [user.user_metadata, ...(user.identities ?? []).map((i) => i.identity_data)]) {
    const { url } = validateAvatarUrl(data?.avatar_url || data?.picture);
    if (url) return { url, from: url.includes("googleusercontent.com") ? "Google" : url.includes("githubusercontent.com") ? "GitHub" : "sign-in" };
  }
  return null;
}
