import { here, withPostHog } from "./client.ts";

/** Failures the page expects and answers for itself: a daily limit, a rule we wrote, something that's there already, no such row. */
const EXPECTED = new Set(["54000", "P0001", "23505", "PGRST116"]);

/**
 * What went wrong with a request, in words that hold nothing private, or null
 * when nothing did. The database's own words are kept only where they name a
 * table or a function; other messages can repeat what a person typed.
 */
export function failureOf(method: string, address: string, status: number, body: string): string | null {
  const path = new URL(address, "https://x.invalid").pathname;
  const [, db] = path.match(/^\/rest\/v1\/(.+)/) ?? [];
  // Signed out in another tab, or the session ran out.
  if (status < 400 || status === 401 || (!db && (status < 500 || !/^\/(api|auth|storage)\//.test(path)))) return null;
  // An id, an invite code or a name can stand in any other part.
  const plain = db ?? path.split("/").map((part) => (/^[a-z0-9-]{0,24}$/.test(part) && !/\d{2}/.test(part) ? part : ":id")).join("/");
  let error: { code?: unknown; message?: unknown } = {};
  try {
    error = JSON.parse(body) ?? {};
  } catch {}
  const code = db ? String(error.code ?? "") : "";
  if (EXPECTED.has(code)) return null;
  const words = /^(42|PGRST2)/.test(code) ? ` ${String(error.message ?? "")}` : "";
  return `${method} ${plain} failed: ${status}${code && ` ${code}`}${words}`.trim();
}

const told = new Set<string>();
/** Tells PostHog about something that didn't work while the page carried on. Once a visit for each `what`, which is also how they are grouped. */
export function reportFailure(what: string, cause?: unknown) {
  if (told.has(what)) return;
  told.add(what);
  const error = Object.assign(new Error(what, { cause }), { name: "Failure" });
  const where = here();
  withPostHog((posthog) => posthog.captureException(error, { ...where, $exception_fingerprint: what }));
}

/** Hears about every request of ours that fails, whatever the page then does about it. */
export function watchRequests() {
  const send = window.fetch;
  window.fetch = async (input, init) => {
    const res = await send(input, init);
    if (res.status >= 400) {
      const copy = res.clone();
      const method = init?.method ?? (input instanceof Request ? input.method : "GET");
      void copy
        .text()
        .then((body) => {
          const what = failureOf(method.toUpperCase(), copy.url, copy.status, body);
          if (what) reportFailure(what);
        })
        .catch(() => {});
    }
    return res;
  };
}
