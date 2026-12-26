/** The tabs of /settings and which one an address opens. Settings used to live at /profile, so old links are read with this too. */
export const SETTINGS_TABS = [
  ["you", "You"],
  ["practice", "Practice"],
  ["notifications", "Notifications"],
  ["privacy", "Privacy"],
  ["account", "Account"],
] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number][0];

/** Section ids other pages link to, and the tab each one is on. */
const SECTION_TAB = new Map<string, SettingsTab>([
  ["overview", "you"],
  ["squads", "you"],
  ["practice", "practice"],
  ["leetcode", "practice"],
  ["sites", "practice"],
  ["notifications", "notifications"],
  ["privacy", "privacy"],
  ["account", "account"],
]);

/** Null when the address names no tab. */
export function settingsTab(search: string, hash: string): SettingsTab | null {
  const q = new URLSearchParams(search);
  const named = SETTINGS_TABS.find(([t]) => t === q.get("tab"))?.[0];
  if (named) return named;
  if (q.has("delete") || q.has("linked") || q.has("link_error")) return "account";
  return SECTION_TAB.get(hash.slice(1)) ?? null;
}
