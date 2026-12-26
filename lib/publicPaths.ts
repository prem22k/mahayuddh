/**
 * The pages a signed-out visitor may open. Everything else needs an account and
 * goes to /login?next=, which names what they came for (lib/door.ts).
 *
 * One list for two readers: the middleware lets these through without a
 * session, and the app shell uses it while auth is still resolving to decide
 * whether to draw the signed-in chrome.
 *
 * /login, /auth/* and /api/* are handled separately by the middleware.
 */
const OPEN = new Set([
  // Where share links and the root send a stranger.
  "/welcome",
  // Readable before anyone signs up: the signup form and the footer link them.
  "/privacy",
  "/terms",
  // The service worker falls back to it with no network or a dead primary.
  "/offline",
  // Crawlers must get these, not a login form.
  "/sitemap.xml",
  "/robots.txt",
]);

export function isPublicSharePath(pathname: string): boolean {
  // Link preview pictures: scrapers never carry a session.
  return OPEN.has(pathname) || pathname.endsWith("/opengraph-image") || pathname.endsWith("/twitter-image");
}
