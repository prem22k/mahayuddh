"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { settingsTab } from "@/lib/settingsTabs";

/** Sends an old settings link (/profile#leetcode) on to /settings. The server never sees the part after the #. */
export function OldSettingsLink() {
  const router = useRouter();
  useEffect(() => {
    const send = () => {
      const { search, hash } = window.location;
      if (settingsTab(search, hash)) router.replace(`/settings${search}${hash}`);
    };
    send();
    // An old bookmark opened from the profile itself changes only the hash.
    window.addEventListener("hashchange", send);
    return () => window.removeEventListener("hashchange", send);
  }, [router]);
  return null;
}
