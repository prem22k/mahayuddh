"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { copyText } from "@/lib/clipboard";
import { outsideLink } from "@/lib/inAppBrowser";
import { cn } from "@/lib/utils";
import { OAUTH_PROVIDERS, type OAuthProviderId } from "@/lib/auth/providers";
import { PROVIDER_MARKS } from "@/components/auth/ProviderMarks";

const LABEL = Object.fromEntries(OAUTH_PROVIDERS.map((p) => [p.id, p.label])) as Record<
  OAuthProviderId,
  string
>;

export function providerLabel(id: OAuthProviderId): string {
  return LABEL[id];
}

/** Why Google is missing inside another app's browser, and the way back to it. */
function OpenInBrowser({ app }: { app: string }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const outside = outsideLink(navigator.userAgent, window.location.href) !== null;
  return (
    <div>
      <p className="text-[15px] leading-6 text-text-secondary">
        Google doesn&apos;t let you sign in from inside {app}. {outside ? "Open this page in your browser, or use your email below." : "Use your email below, or open this page in your browser."}
      </p>
      {outside && (
        <Button
          type="button"
          variant="secondary"
          size="full"
          className="mt-3 h-11"
          onClick={() => window.location.assign(outsideLink(navigator.userAgent, window.location.href)!)}
        >
          Open in my browser
        </Button>
      )}
      <Button
        type="button"
        variant="secondary"
        size="full"
        className="mt-3 h-11"
        onClick={async () => setCopied(await copyText(window.location.href))}
      >
        {copied ? "Link copied" : "Copy link"}
      </Button>
      <p role="status" className="mt-2 text-sm leading-5 text-text-secondary empty:hidden">
        {copied === true && "Open your browser and paste it there."}
        {copied === false && "Couldn't copy it. The app's menu can open this page in your browser."}
      </p>
    </div>
  );
}

/**
 * The quick ways in, above the email form: quiet outlined buttons, the lines
 * that go with them (children), then an "or use email" rule.
 *
 * Layout follows the count: one provider gets a full-width "Continue with X";
 * two share a row; three or more sit in a three-column grid of mark + name
 * (two columns below 390px, where three would truncate "LinkedIn"), so six
 * providers are two or three tidy rows at every width down to 320px. Each button is
 * 44px tall and announces "Continue with <Provider>".
 *
 * While one provider is redirecting, it shows a spinner and every button is
 * disabled, so a double tap can't start two flows.
 */
export function SocialSignIn({
  providers,
  app,
  busy,
  onSelect,
  children,
}: {
  providers: OAuthProviderId[];
  /** The app whose browser the page is open in, or null. */
  app: string | null;
  busy: OAuthProviderId | null;
  onSelect: (id: OAuthProviderId) => void;
  children?: React.ReactNode;
}) {
  if (providers.length === 0) return children;
  const noGoogle = app !== null && providers.includes("google");
  const shown = noGoogle ? providers.filter((id) => id !== "google") : providers;
  const single = shown.length === 1;

  return (
    <div className="space-y-4">
      {noGoogle && <OpenInBrowser app={app} />}
      <div
        className={cn(
          "grid gap-2 empty:hidden",
          single ? "grid-cols-1" : shown.length === 2 ? "grid-cols-2" : "grid-cols-2 min-[390px]:grid-cols-3"
        )}
      >
        {shown.map((id) => {
          const Mark = PROVIDER_MARKS[id];
          const isBusy = busy === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              disabled={busy !== null}
              aria-label={`Continue with ${LABEL[id]}`}
              aria-busy={isBusy || undefined}
              className={cn(
                "inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-md border border-hairline-strong px-2 text-sm font-semibold text-text-primary transition-colors",
                "hover:bg-surface-raised",
                "disabled:cursor-not-allowed disabled:opacity-60"
              )}
            >
              {isBusy ? (
                <Spinner size="sm" />
              ) : (
                <Mark className="h-[18px] w-[18px] shrink-0" />
              )}
              <span className="truncate">{single ? `Continue with ${LABEL[id]}` : LABEL[id]}</span>
            </button>
          );
        })}
      </div>
      {children}
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-hairline" />
        <span className="text-sm text-text-secondary">or use email</span>
        <span className="h-px flex-1 bg-hairline" />
      </div>
    </div>
  );
}
