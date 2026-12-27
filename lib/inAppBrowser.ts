// The names each app's own browser adds to its user agent. Messenger's also
// carries Facebook's, so it comes first.
const APPS: [RegExp, string][] = [
  [/\bInstagram\b/, "Instagram"],
  [/\bBarcelona\b/, "Threads"],
  [/FBAN\/Messenger|FB_IAB\/(MESSENGER|Orca)/, "Messenger"],
  [/\bFB(AN|AV|_IAB)\//, "Facebook"],
  [/LinkedInApp/, "LinkedIn"],
  [/\bSnapchat\b/, "Snapchat"],
  [/Twitter for iP|TwitterAndroid/, "X"],
  [/\bTelegram-Android\b/, "Telegram"],
  [/\b(WAiOS|WA4A)\//, "WhatsApp"],
  // Any other Android app. An iPhone one looks the same as our own home-screen app.
  [/; wv\)/, "another app"],
];

/**
 * The app whose built-in browser this is, or null in a real browser. Google
 * refuses to sign anyone in there:
 * https://developers.google.com/identity/protocols/oauth2/policies#browsers
 */
export function inAppBrowser(userAgent: string): string | null {
  return APPS.find(([mark]) => mark.test(userAgent))?.[1] ?? null;
}

/**
 * An address that opens `page` in the person's own browser from inside another
 * app, or null. Android only, and only Instagram: LinkedIn's browser is reported
 * to hang on these. Try an app on a real phone before adding it here.
 */
export function outsideLink(userAgent: string, page: string): string | null {
  if (!/Android/.test(userAgent) || inAppBrowser(userAgent) !== "Instagram") return null;
  const { host, pathname, search } = new URL(page);
  return `intent://${host}${pathname}${search}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(page)};end`;
}
