"use client";

import React, { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { startLinking } from "@/components/profile/SignInMethods";
import { authInputCls, authLabelCls } from "@/components/auth/AuthChrome";
import { SettingsRow, SettingsSection, outlineAction } from "@/components/settings/SettingsCard";
import { AccountLook } from "@/components/ui/AccountLook";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { ErrorCard } from "@/components/ui/States";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { copyText } from "@/lib/clipboard";
import { dataErrorMessage } from "@/lib/data/errors";
import { disconnectSite, getMySites, postConnect, SITE_QUERIES, type MySite } from "@/lib/data/siteAccounts";
import { CONNECT_SITES, siteInfo, type ConnectSite } from "@/lib/siteAccounts";
import { cn } from "@/lib/utils";

const count = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "question" : "questions"}`;
const linkCls = "font-semibold text-pattern underline-offset-[3px] hover:underline";
/** The button that opened this is gone, so the keyboard and the screen reader go on from here. */
export const focusOnMount = (el: HTMLElement | null) => el?.focus();

/** Every other site, one row each. */
export function SitesPanel() {
  const { data, error, refresh } = useCachedQuery(["my-sites"], getMySites);
  return (
    <SettingsSection
      id="sites"
      title="Your accounts on other sites"
      note="Connect each one once and its numbers go on your profile. What you solve on Codeforces and AtCoder also ticks itself here and counts for your streak."
    >
      {data ? (
        (Object.keys(CONNECT_SITES) as ConnectSite[]).map((site) => <SiteRow key={site} site={site} mine={data.find((a) => a.site === site)} />)
      ) : error ? (
        <div className="py-3">
          <ErrorCard message={dataErrorMessage(error, "Couldn't load your connected sites.")} onRetry={() => void refresh()} />
        </div>
      ) : (
        <div className="h-[666px]" aria-busy="true" />
      )}
      <GitHubRow />
    </SettingsSection>
  );
}

/** GitHub proves itself: they sign in there once, so there is no code to copy. */
function GitHubRow() {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const login = user?.identities?.find((i) => i.provider === "github")?.identity_data?.user_name as string | undefined;
  return (
    <div>
      <SettingsRow
        label="GitHub"
        caption={
          login ? (
            <>
              <a href={`https://github.com/${encodeURIComponent(login)}`} target="_blank" rel="noopener noreferrer" className={linkCls}>
                {login}
              </a>
              , on your profile. Disconnect it under Account.
            </>
          ) : (
            "Puts your contributions, streak and projects on your profile. You can also sign in with it."
          )
        }
      >
        {user && !login && (
          <Button
            variant="secondary"
            className="h-11 md:h-9"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(await startLinking("github"));
              setBusy(false);
            }}
          >
            Connect
          </Button>
        )}
      </SettingsRow>
      <p role="status" className="pb-4 text-sm leading-5 text-error empty:hidden">
        {error}
      </p>
    </div>
  );
}

function SiteRow({ site, mine }: { site: ConnectSite; mine?: MySite }) {
  const { name, profile, counted, noQuestions } = siteInfo(site);
  const invalidate = useInvalidate();
  const [mode, setMode] = useState<"rest" | "connect" | "disconnect">("rest");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ bad: boolean; text: string } | null>(null);

  const sync = async (after = "") => {
    setBusy(true);
    const reply = await postConnect({ action: "sync", site });
    await invalidate(...SITE_QUERIES);
    setBusy(false);
    if (reply.status === "synced") setMessage({ bad: false, text: (reply.added ? `Added ${count(reply.added)}.` : noQuestions ? "Up to date." : "Nothing new.") + after });
    // Just connected: it worked, only the reading has to wait for the next run.
    else if (after) setMessage({ bad: false, text: `Connected. ${name} is slow right now, so your numbers will show up in a few hours.${after}` });
    else setMessage({ bad: true, text: reply.status === "error" ? reply.error : "That didn't work. Try again." });
  };

  const connected = async (releasedOther: boolean) => {
    setMode("rest");
    setMessage({ bad: false, text: "Connected. Reading your numbers…" });
    await invalidate("my-sites");
    await sync(` You can take the code out of your ${name} profile now.${releasedOther ? " It was connected to another Mahayuddh account, so we removed it there." : ""}`);
  };

  const disconnect = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await disconnectSite(site);
      await invalidate(...SITE_QUERIES);
      setMode("rest");
    } catch (e) {
      setMessage({ bad: true, text: dataErrorMessage(e, "Couldn't disconnect it. Try again.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <SettingsRow
        label={name}
        caption={
          <span className="tnum">
            {mine ? (
              <>
                <a href={profile(mine.handle)} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  {mine.handle}
                </a>
                {noQuestions ? ", on your profile" : mine.synced_at ? `, ${count(mine.solved)} solved` : ", solves not read yet"}
                {mine.rating !== null && `, rating ${mine.rating}`}
              </>
            ) : (
              "Not connected"
            )}
          </span>
        }
      >
        {mine && mode === "rest" && (
          <>
            <Button variant="secondary" onClick={() => void sync()} disabled={busy} className="h-11 md:h-9">
              {busy ? "Reading…" : "Sync now"}
            </Button>
            <button type="button" onClick={() => setMode("disconnect")} disabled={busy} className={outlineAction}>
              Disconnect
            </button>
          </>
        )}
        {!mine && mode === "rest" && (
          <Button
            variant="secondary"
            onClick={() => {
              setMessage(null);
              setMode("connect");
            }}
            className="h-11 md:h-9"
          >
            Connect
          </Button>
        )}
        {!mine && mode === "connect" && (
          <button type="button" onClick={() => setMode("rest")} className={outlineAction}>
            Cancel
          </button>
        )}
      </SettingsRow>
      {!mine && mode === "connect" && <ConnectSteps site={site} onConnected={connected} />}
      {mine && mode === "disconnect" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-4">
          <p ref={focusOnMount} tabIndex={-1} className="max-w-[48ch] text-[15px] leading-6 text-text-primary outline-none">
            Disconnect {name}? {mine.solved > 0 && `Its ${count(mine.solved)} ${mine.solved === 1 ? "leaves" : "leave"} ${counted ? "your profile" : "your streak and progress here"}. `}
            You can connect it again.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" loading={busy} disabled={busy} onClick={() => void disconnect()} className="h-11 md:h-9">
              Disconnect
            </Button>
            <button type="button" onClick={() => setMode("rest")} disabled={busy} className={outlineAction}>
              Keep it
            </button>
          </div>
        </div>
      )}
      <p role="status" className={cn("text-sm leading-5", message && "pb-4", message?.bad ? "text-error" : "text-text-secondary")}>
        {message?.text}
      </p>
    </div>
  );
}

const Step = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <li className="flex gap-3">
    <span className="font-display text-[17px] font-semibold leading-6 text-text-secondary tnum" aria-hidden>
      {n}
    </span>
    <div className="min-w-0 flex-1 space-y-2 text-[15px] leading-6 text-text-primary">{children}</div>
  </li>
);

/** A site can take a minute to show a name that was just saved, so we look again by ourselves for a minute and a half. */
const LOOKS = 11;
const BETWEEN_MS = 8_000;

/** Your username, then the code to put in your profile there, all on one screen. */
function ConnectSteps({ site, onConnected }: { site: ConnectSite; onConnected: (releasedOther: boolean) => Promise<void> }) {
  const { name, edit, on, box, tip } = siteInfo(site);
  const [typed, setTyped] = useState("");
  const [given, setGiven] = useState<{ handle: string; code: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [waiting, setWaiting] = useState(false);
  /** Goes up when they leave or pick another name, which ends the looking. */
  const turn = useRef(0);
  useEffect(
    () => () => {
      turn.current++;
    },
    []
  );

  const ask = async (action: "start" | "check", handle: string) => {
    if (busy) return;
    const mine = ++turn.current;
    setBusy(true);
    setError(null);
    let reply = await postConnect({ action, site, handle });
    for (let look = 1; reply.status === "not_yet" && look < LOOKS && turn.current === mine; look++) {
      setWaiting(true);
      await new Promise((done) => setTimeout(done, BETWEEN_MS));
      if (turn.current === mine) reply = await postConnect({ action, site, handle });
    }
    if (turn.current !== mine) return;
    setWaiting(false);
    setBusy(false);
    if (reply.status === "code") setGiven({ handle: reply.handle, code: reply.code });
    else if (reply.status === "connected") await onConnected(reply.released_other);
    else if (reply.status !== "synced") setError(reply.error);
  };

  if (!given)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask("start", typed);
        }}
        className="space-y-3 pb-5"
        noValidate
      >
        <div>
          <label htmlFor={`${site}-name`} className={authLabelCls}>
            Your {name} username
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={`${site}-name`}
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value);
                setError(null);
              }}
              autoFocus
              maxLength={120}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
              aria-describedby={`${site}-look`}
              className={cn(authInputCls, "sm:max-w-[320px]")}
            />
            <Button type="submit" variant="secondary" loading={busy} disabled={busy || !typed.trim()} className="h-11 shrink-0">
              Next
            </Button>
          </div>
          <AccountLook id={`${site}-look`} site={site} typed={error ? "" : typed} />
        </div>
        {error && <FormAlert tone="error">{error}</FormAlert>}
      </form>
    );

  return (
    <div className="space-y-4 pb-5">
      <p ref={focusOnMount} tabIndex={-1} className="text-[15px] leading-6 text-text-secondary outline-none">
        Now show that {given.handle} is yours. It takes a minute.
      </p>
      <ol className="space-y-4">
        <Step n={1}>
          <p>Copy this code.</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded-md border border-hairline-strong bg-well px-3 py-2 font-mono text-[15px] font-semibold tracking-wider">{given.code}</code>
            <Button
              variant="secondary"
              onClick={async () => {
                if (!(await copyText(given.code))) return;
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
              }}
              className="h-11 md:h-10"
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </Step>
        <Step n={2}>
          <p>
            Open your {name} {on}, {on === "profile" && "press edit, "}put the code in the box called &quot;{box}&quot;, and save.
          </p>
          {tip && <p className="text-text-secondary">{tip}</p>}
          <a href={edit(given.handle)} target="_blank" rel="noopener noreferrer" className={outlineAction}>
            Open {name} {on}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
          </a>
        </Step>
        <Step n={3}>
          <p>Come back here and let us look.</p>
          <Button loading={busy} disabled={busy} onClick={() => void ask("check", given.handle)} className="h-11 md:h-10">
            I&apos;ve saved it
          </Button>
          <p role="status" className="text-sm leading-5 text-text-secondary empty:hidden">
            {waiting && `${name} can take a minute to show it. Leave this open, we keep looking.`}
          </p>
          {error && <FormAlert tone="error">{error}</FormAlert>}
        </Step>
      </ol>
      <div className="text-sm leading-5">
        <p className="max-w-[62ch] text-text-secondary">
          Once it&apos;s connected you can put your old {box.toLowerCase()} back. The code works for a day.
        </p>
        <button type="button" onClick={() => {
            turn.current++;
            setWaiting(false);
            setBusy(false);
            setError(null);
            setGiven(null);
          }} className={cn(linkCls, "inline-flex min-h-[44px] cursor-pointer items-center md:min-h-[32px]")}>
          Not {given.handle}?
        </button>
      </div>
    </div>
  );
}
