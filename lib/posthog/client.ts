import type { PostHog } from "posthog-js";
import { posthogConfig } from "./config.ts";

/**
 * The PostHog library is loaded after the page is usable (instrumentation-client.ts),
 * so nothing else may import it. Ask for it here.
 */

type Run = (posthog: PostHog) => void;
let library: PostHog | undefined;
const waiting: Run[] = [];

/** Runs `run` now, or when the library arrives, in the order asked. Nothing happens without PostHog. */
export function withPostHog(run: Run) {
  if (library) run(library);
  else if (posthogConfig()) waiting.push(run);
}

export function postHogArrived(posthog: PostHog) {
  library = posthog;
  for (const run of waiting.splice(0)) run(posthog);
}

/** The page something happened on, noted now because it may be sent later. */
export const here = () => ({ $current_url: location.href, $pathname: location.pathname });
