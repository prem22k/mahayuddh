"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { createSquad, joinSquad, createSquadGoal } from "@/lib/data/squads";
import { logFeedEvent } from "@/lib/data/feed";
import { dataErrorMessage } from "@/lib/data/errors";
import { inviteCodeIn } from "@/lib/inviteCode";
import { track } from "@/lib/analytics";

const inputCls =
  "min-h-[44px] w-full min-w-0 rounded-md border border-hairline-strong bg-well px-3.5 py-2.5 text-[15px] leading-6 text-text-primary placeholder:text-text-tertiary";
const labelCls = "flex min-w-0 flex-col gap-1 text-sm font-semibold leading-5 text-text-primary";

function FormError({ message }: { message: string | null }) {
  return message ? (
    <p role="alert" className="text-[15px] leading-6 text-error">
      {message}
    </p>
  ) : null;
}

/** onDone gets the new squad's id once it exists. */
export function CreateSquadForm({ onDone, primary = true }: { onDone: (id: string) => Promise<void>; primary?: boolean }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const squad = await createSquad({ name: name.trim(), description: description.trim() || undefined });
      track("squad_created", { via: "squad_page", squad_id: squad.id });
      setName("");
      setDescription("");
      await onDone(squad.id);
    } catch (err) {
      setError(dataErrorMessage(err, "Couldn't create squad. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className={labelCls}>
        Squad name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required className={inputCls} />
      </label>
      <label className={labelCls}>
        What are you preparing for? (optional)
        <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} className={inputCls} />
      </label>
      <FormError message={error} />
      <Button type="submit" variant={primary ? "primary" : "secondary"} loading={busy} className="min-h-[44px] self-start">
        Create squad
      </Button>
    </form>
  );
}

export function JoinSquadForm({ onDone }: { onDone: (id: string) => Promise<void> }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const { squad } = await joinSquad(code, null);
      track("invite_opened", { squad_id: squad.id });
      track("squad_joined", { via: "code", squad_id: squad.id });
      setCode("");
      await onDone(squad.id);
    } catch (err) {
      setError(dataErrorMessage(err, "Couldn't join squad. Check the code."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className={labelCls}>
        Invite code
        <input
          value={code}
          onChange={(e) => setCode(inviteCodeIn(e.target.value))}
          required
          autoCapitalize="characters"
          autoComplete="off"
          className={`${inputCls} tnum`}
        />
      </label>
      <FormError message={error} />
      <Button type="submit" variant="secondary" loading={busy} className="min-h-[44px] self-start">
        Join squad
      </Button>
    </form>
  );
}

export function GoalForm({ squadId, onSaved }: { squadId: string; onSaved: () => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("50");
  const [pattern, setPattern] = useState("");
  const [deadline, setDeadline] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await createSquadGoal({
        squad_id: squadId,
        title,
        target_count: parseInt(target, 10) || 50,
        pattern: pattern || undefined,
        deadline: deadline || undefined,
      });
      logFeedEvent({
        eventType: "squad_milestone",
        squadId,
        metadata: { kind: "goal_set", title },
      }).catch(() => {});
      await onSaved();
    } catch (err) {
      setError(dataErrorMessage(err, "Couldn't create goal. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className={labelCls}>
        Goal
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Solve 50 graph questions"
          maxLength={120}
          required
          className={inputCls}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={labelCls}>
          Solves needed
          <input value={target} onChange={(e) => setTarget(e.target.value)} type="number" min={1} max={10000} className={`${inputCls} tnum`} />
        </label>
        <label className={labelCls}>
          Pattern (optional)
          <input value={pattern} onChange={(e) => setPattern(e.target.value)} className={inputCls} />
        </label>
      </div>
      <label className={labelCls}>
        Deadline (optional)
        <input value={deadline} onChange={(e) => setDeadline(e.target.value)} type="date" className={inputCls} />
      </label>
      <FormError message={error} />
      <Button type="submit" loading={busy} className="min-h-[44px]">
        Set goal
      </Button>
    </form>
  );
}
