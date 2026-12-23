"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronDown, RefreshCw } from "lucide-react";
import { Crumbs } from "@/components/learn/Crumbs";
import { SheetHeading, ruled, sheetPad } from "@/components/ui/Paper";
import { ErrorCard } from "@/components/ui/States";
import { cn } from "@/lib/utils";
import {
  ValidationBoardSkeleton,
  ValidationSkeleton,
  ValidationStatusSkeleton,
} from "@/components/skeletons/ValidationSkeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { dataErrorMessage } from "@/lib/data/errors";
import {
  getGateBoard,
  getTestStatus,
  getSquadsForValidation,
  getIsProductAdmin,
  listObservations,
  recordObservation,
  listTriage,
  addTriageFeature,
  decideTriage,
  Observation,
  SquadOption,
} from "@/lib/data/validation";
import {
  GateBoard,
  Gate,
  GateVerdict,
  ObservationCategory,
  OBSERVATION_CATEGORIES,
  OBSERVATION_DAYS,
  REVIEW_QUESTIONS,
  REVIEW_RULE,
  TestStatus,
  TRIAGE_FIELDS,
  TRIAGE_LABELS,
  TriageEntry,
  TriageLabel,
  triageCompleteness,
} from "@/lib/validation/gates";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

/**
 * Internal page. A pass is plain ink, not green: green means a LeetCode-checked
 * solve and nothing else. A fail is red. A gate with nothing to measure says
 * so; it is never drawn as a pass.
 */
const VERDICT_STYLE: Record<GateVerdict, { cls: string; word: string }> = {
  pass: { cls: "font-semibold text-text-primary", word: "Pass" },
  fail: { cls: "font-semibold text-error", word: "Fail" },
  unknown: { cls: "text-text-tertiary", word: "No data" },
};

const inputCls =
  "w-full rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-disabled focus:border-pattern focus:outline-hidden";
const selectCls = cn(inputCls, "h-11 appearance-none pr-9");
const secondaryBtn =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-md border border-hairline-strong px-4 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-raised disabled:cursor-not-allowed disabled:text-text-disabled";
const labelCls = "mb-1.5 block text-sm font-semibold text-text-primary";
const thCls = "py-2 pr-4 text-left text-sm font-semibold text-text-secondary last:pr-0";
const tdCls = "py-3 pr-4 align-top last:pr-0";
const tableCls = "mt-4 w-full border-b border-hairline-strong";

function Verdict({ verdict }: { verdict: GateVerdict }) {
  const style = VERDICT_STYLE[verdict];
  return <span className={cn("whitespace-nowrap text-[15px]", style.cls)}>{style.word}</span>;
}

/** The page's title on the desk, then its one sheet. */
function PageShell({ aside, children }: { aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1040px] pb-12">
      <Crumbs trail={[["Arena", "/home"]]} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-[28px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]">Quality gates</h1>
        {aside}
      </div>
      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">{children}</div>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary"
          strokeWidth={1.5}
          aria-hidden
        />
      </div>
    </div>
  );
}

const NO_SQUADS: SquadOption[] = [];
const NO_OBSERVATIONS: Observation[] = [];
const NO_TRIAGE: TriageEntry[] = [];

export default function ValidationPage() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const [squadId, setSquadId] = useState<string>("");
  const [readAt, setReadAt] = useState<Date | null>(null);

  const adminQuery = useCachedQuery(
    userId ? ["product-admin", userId] : null,
    () => getIsProductAdmin(userId!)
  );

  const squadsQuery = useCachedQuery(
    adminQuery.data === true ? ["squads-for-validation"] : null,
    getSquadsForValidation
  );

  const validationDataQuery = useCachedQuery(
    adminQuery.data === true ? ["validation-board", squadId || null] : null,
    async () => {
      const scope = squadId || null;
      const [b, st, o] = await Promise.all([
        getGateBoard(scope),
        getTestStatus(scope),
        listObservations(scope),
      ]);
      return { board: b, status: st, observations: o };
    }
  );

  const triageQuery = useCachedQuery(
    adminQuery.data === true ? ["list-triage"] : null,
    listTriage
  );

  const squads = squadsQuery.data ?? NO_SQUADS;
  const board = validationDataQuery.data?.board ?? null;
  const status = validationDataQuery.data?.status ?? null;
  const observations = validationDataQuery.data?.observations ?? NO_OBSERVATIONS;
  const triage = triageQuery.data ?? NO_TRIAGE;

  useEffect(() => {
    if (validationDataQuery.data || triageQuery.data) {
      setReadAt(new Date());
    }
  }, [validationDataQuery.data, triageQuery.data]);

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      adminQuery.refresh(),
      validationDataQuery.refresh(),
      triageQuery.refresh(),
      squadsQuery.refresh(),
    ]);
    setReadAt(new Date());
  }, [adminQuery, validationDataQuery, triageQuery, squadsQuery]);

  const handleObservationSaved = useCallback(async () => {
    await validationDataQuery.refresh();
    void invalidate("validation-board");
  }, [validationDataQuery, invalidate]);

  const handleTriageChanged = useCallback(async () => {
    await triageQuery.refresh();
    void invalidate("list-triage");
  }, [triageQuery, invalidate]);

  if (authLoading) return <ValidationSkeleton />;

  if (!user) {
    return (
      <PageShell>
        <p className={cn(sheetPad, "text-[15px] leading-6 text-text-secondary")}>
          Step 27&apos;s gates are read from the database, so this needs an account.{" "}
          <Link href="/login" className="font-semibold text-pattern underline-offset-[3px] hover:underline">
            Sign in
          </Link>
          .
        </p>
      </PageShell>
    );
  }

  if (adminQuery.isLoading) return <ValidationSkeleton />;

  if (adminQuery.error) {
    return (
      <PageShell>
        <div className={sheetPad}>
          <ErrorCard
            message={dataErrorMessage(adminQuery.error, "Couldn't check your access.")}
            onRetry={() => void adminQuery.refresh()}
          />
        </div>
      </PageShell>
    );
  }

  if (adminQuery.data === false) {
    return (
      <PageShell>
        <p className={cn(sheetPad, "text-[15px] leading-6 text-text-secondary")}>
          This page is for the Mahayuddh team. If you&apos;re on the team, ask for access.
        </p>
      </PageShell>
    );
  }

  // First read shows the loader; a refresh keeps the board on screen.
  const firstLoad = (validationDataQuery.isLoading && !board) || (triageQuery.isLoading && !triage);
  const isRefreshing = validationDataQuery.isRefreshing || triageQuery.isRefreshing || squadsQuery.isRefreshing;
  const queryError = validationDataQuery.error || triageQuery.error || squadsQuery.error;
  const error =
    queryError && !board
      ? dataErrorMessage(queryError, "Something went wrong. Retry.")
      : null;

  return (
    <PageShell
      aside={
        <div className="flex items-center gap-1">
          {readAt && (
            <span className="text-sm text-text-tertiary tnum">
              Read {readAt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={firstLoad || isRefreshing}
            aria-label="Read the gates again"
            title="Read the gates again"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface hover:text-text-primary disabled:cursor-wait"
          >
            <RefreshCw className={cn("h-4 w-4", (firstLoad || isRefreshing) && "animate-spin")} strokeWidth={1.5} />
          </button>
        </div>
      }
    >
      <div className={sheetPad}>
        <p className="max-w-[70ch] text-[15px] leading-6 text-text-secondary">
          Live quality gates, observations, triage and review, read from the database. These gates do not
          replace two weeks with real squads. They make the answers that period produces checkable instead
          of remembered.
        </p>
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <ScopePicker squads={squads} value={squadId} onChange={setSquadId} />
          <div className="min-w-0 flex-1">
            {firstLoad ? <ValidationStatusSkeleton /> : <StatusBanner status={status} />}
          </div>
        </div>
        {error && <ErrorCard message={error} onRetry={() => void handleRefresh()} />}
      </div>

      {firstLoad ? (
        <ValidationBoardSkeleton />
      ) : (
        <>
          <GateSection board={board} />
          <ReviewSection board={board} />
          <div className="grid border-t border-hairline-strong lg:grid-cols-2">
            <ObservationSection
              observations={observations}
              squads={squads}
              squadId={squadId}
              onSaved={handleObservationSaved}
            />
            <TriageSection triage={triage} onChanged={handleTriageChanged} />
          </div>
        </>
      )}
    </PageShell>
  );
}

function StatusBanner({ status }: { status: TestStatus | null }) {
  if (!status) return null;
  const rehearsal = !status.started && status.members > 0;
  return (
    <p role="status" className="text-[15px] leading-6 text-text-primary">
      <span className={cn(rehearsal && "box-decoration-clone rounded-xs bg-primary-tint px-1")}>{status.sentence}</span>
    </p>
  );
}

// ── §76 ──────────────────────────────────────────────────────────────────────

function ReviewSection({ board }: { board: GateBoard | null }) {
  if (!board) return null;
  const verdictFor = (gate: ReviewQuestionGate): GateVerdict => {
    if (gate === "qualitative") return "unknown";
    return board.gates.find((g) => g.id === gate)?.verdict ?? "unknown";
  };

  return (
    <section aria-labelledby="review-h" className={cn(sheetPad, "border-t border-hairline-strong")}>
      <SheetHeading id="review-h" title="What this iteration has to answer" note={`§76. ${REVIEW_RULE}`} />
      <table className={tableCls}>
        <thead>
          <tr className="border-b border-hairline-strong">
            <th scope="col" className={thCls}>Question</th>
            <th scope="col" className={cn(thCls, "text-right")}>Result</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {REVIEW_QUESTIONS.map((q) => (
            <tr key={q.id}>
              <td className={tdCls}>
                <p className="text-[15px] font-semibold leading-6 text-text-primary">{q.question}</p>
                <p className="text-sm leading-5 text-text-secondary">{q.note}</p>
              </td>
              <td className={cn(tdCls, "text-right")}>
                <Verdict verdict={verdictFor(q.gate)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

type ReviewQuestionGate = (typeof REVIEW_QUESTIONS)[number]["gate"];

// ── §58 ──────────────────────────────────────────────────────────────────────

function GateSection({ board }: { board: GateBoard | null }) {
  if (!board) return null;

  return (
    <section aria-labelledby="gates-h" className={cn(sheetPad, "border-t border-hairline-strong")}>
      <SheetHeading
        id="gates-h"
        title="Gates"
        note={
          board.empty
            ? "§58. No squad has members yet, so there is nothing to measure. This is the honest “not started” state: it is deliberately not showing five failures."
            : "§58."
        }
        aside={
          !board.empty && (
            <p className="text-sm text-text-secondary tnum">
              {board.passed} pass, {board.failed} fail, {board.unknown} no data
            </p>
          )
        }
      />
      <table className={tableCls}>
        <thead>
          <tr className="border-b border-hairline-strong">
            <th scope="col" className={thCls}>Gate</th>
            <th scope="col" className={cn(thCls, "hidden md:table-cell")}>Measured</th>
            <th scope="col" className={cn(thCls, "text-right")}>Result</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {board.gates.map((g) => (
            <GateRow key={g.id} gate={g} />
          ))}
          {/* The qualitative gate, carried explicitly so its absence from the
              numbers is a decision rather than an oversight. */}
          <tr>
            <td className={tdCls}>
              <p className="text-[15px] font-semibold leading-6 text-text-primary">{board.qualitative.label}</p>
              <p className="text-sm leading-5 text-text-secondary">{board.qualitative.question}</p>
              <p className="mt-1 text-sm leading-5 text-text-tertiary">{board.qualitative.reason}</p>
            </td>
            <td className={cn(tdCls, "hidden md:table-cell")} />
            <td className={cn(tdCls, "whitespace-nowrap text-right text-[15px] text-text-tertiary")}>Human only</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

function GateRow({ gate }: { gate: Gate }) {
  const measured = cn("text-[15px] tnum", gate.measured ? "font-semibold text-text-primary" : "text-text-tertiary");
  return (
    <tr>
      <td className={tdCls}>
        <p className="text-[15px] font-semibold leading-6 text-text-primary">{gate.label}</p>
        <p className="text-sm leading-5 text-text-secondary">{gate.question}</p>
        <p className="mt-1 text-sm leading-5 text-text-tertiary">{gate.cannotTell}</p>
        <p className={cn(measured, "mt-1 md:hidden")}>{gate.measured ?? "Not measured"}</p>
      </td>
      <td className={cn(tdCls, "hidden max-w-[260px] md:table-cell", measured)}>{gate.measured ?? "Not measured"}</td>
      <td className={cn(tdCls, "text-right")}>
        <Verdict verdict={gate.verdict} />
      </td>
    </tr>
  );
}

// ── §59 ──────────────────────────────────────────────────────────────────────

function ObservationSection({
  observations,
  squads,
  squadId,
  onSaved,
}: {
  observations: Observation[];
  squads: SquadOption[];
  squadId: string;
  onSaved: () => Promise<void>;
}) {
  const [category, setCategory] = useState<ObservationCategory>("hesitation");
  const [text, setText] = useState("");
  const [day, setDay] = useState<string>("");
  const [target, setTarget] = useState<string>(squadId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => setTarget(squadId), [squadId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      await recordObservation({
        squad_id: target || null,
        day_number: day ? Number(day) : null,
        category,
        observation: text,
      });
      setText("");
      setMsg("Recorded.");
      await onSaved();
    } catch (e2) {
      setErr(dataErrorMessage(e2, "Something went wrong. Retry."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="obs-h" className={cn(sheetPad, "min-w-0 space-y-5")}>
      <SheetHeading
        id="obs-h"
        title="Log an observation"
        note="§59. What the test depends on: where people stall, what they ignore, what they ask for."
      />

      <table className="w-full border-b border-hairline">
        <tbody className="divide-y divide-hairline border-t border-hairline">
          {OBSERVATION_DAYS.map((d) => (
            <tr key={d.day}>
              <th scope="row" className="w-20 py-2 pr-3 text-left align-top text-sm font-semibold text-text-primary tnum">Day {d.day}</th>
              <td className="py-2 text-sm leading-5 text-text-secondary">{d.question}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <span id="obs-kind" className={labelCls}>
            Kind
          </span>
          <div
            role="radiogroup"
            aria-labelledby="obs-kind"
            className="flex flex-wrap gap-2"
          >
            {OBSERVATION_CATEGORIES.map((c) => {
              const on = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    "min-h-[44px] cursor-pointer rounded-md border px-3 text-sm transition-colors",
                    on
                      ? "border-text-primary bg-primary-tint font-semibold text-text-primary"
                      : "border-hairline-strong text-text-secondary hover:text-text-primary"
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-sm leading-5 text-text-tertiary">
            {OBSERVATION_CATEGORIES.find((c) => c.id === category)?.hint}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField id="obs-day" label="Day" value={day} onChange={setDay}>
            <option value="">Not set</option>
            {OBSERVATION_DAYS.map((d) => (
              <option key={d.day} value={d.day}>
                Day {d.day}
              </option>
            ))}
          </SelectField>
          <SelectField id="obs-squad" label="Squad" value={target} onChange={setTarget}>
            <option value="">Product-level</option>
            {squads.map((s) => (
              <option key={s.squad_id} value={s.squad_id}>
                {s.name}
              </option>
            ))}
          </SelectField>
        </div>

        <div>
          <label htmlFor="obs-text" className={labelCls}>
            What happened
          </label>
          <textarea
            id="obs-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Where they stalled, what they ignored, what they asked for twice…"
            className={cn(inputCls, "resize-none py-2.5")}
          />
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm text-text-tertiary">Appends to the §59 log</span>
          <button type="submit" disabled={saving || text.trim().length === 0} className={secondaryBtn}>
            {saving ? "Saving…" : "Record observation"}
          </button>
        </div>
        {msg && (
          <p role="status" className="text-sm text-text-secondary">
            {msg}
          </p>
        )}
        {err && (
          <p role="alert" className="text-sm text-error">
            {err}
          </p>
        )}
      </form>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[15px] font-semibold text-text-primary">Recent observations</h3>
          <span className="text-sm text-text-tertiary tnum">{observations.length} recorded</span>
        </div>
        {observations.length === 0 ? (
          <p className="mt-2 text-sm leading-5 text-text-secondary">
            Nothing recorded yet. §59 exists because user behaviour outranks founder
            imagination, and nothing has been observed yet.
          </p>
        ) : (
          <ul tabIndex={0} aria-label="Recent observations" className={cn(ruled, "mt-2 max-h-[320px] overflow-y-auto")}>
            {observations.map((o) => {
              const cat = OBSERVATION_CATEGORIES.find((c) => c.id === o.category);
              return (
                <li key={o.id} className="py-3">
                  <p className="break-words text-[15px] leading-6 text-text-primary">{o.observation}</p>
                  <p className="text-sm text-text-tertiary tnum">
                    <span className={cn(o.category === "blocker" && "font-semibold text-error")}>{cat?.label ?? o.category}</span>
                    {o.day_number ? `, day ${o.day_number}` : ""},{" "}
                    <time dateTime={o.created_at}>{new Date(o.created_at).toLocaleDateString()}</time>
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

// ── §60 ──────────────────────────────────────────────────────────────────────

function TriageSection({
  triage,
  onChanged,
}: {
  triage: TriageEntry[];
  onChanged: () => Promise<void>;
}) {
  const [feature, setFeature] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await addTriageFeature(feature);
      setFeature("");
      await onChanged();
    } catch (e2) {
      setErr(dataErrorMessage(e2, "Something went wrong. Retry."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="triage-h" className={cn(sheetPad, "min-w-0 space-y-5 border-t border-hairline-strong bg-surface-raised lg:border-l lg:border-t-0")}>
      <SheetHeading id="triage-h" title="Feature triage" note="§60. Every feature gets a label and nine fields." />
      <div className="space-y-2">
        <p className="text-sm leading-5 text-text-secondary">
          A decision that lives in a wiki gets re-litigated in a meeting instead of being
          read. CORE strengthens the loop · SUPPORT is infrastructure · EXPERIMENT is worth
          testing · FUTURE waits for core validation · KILL adds cost without user value ·
          DUPLICATE is already solved.
        </p>
        <p className="text-sm leading-5 text-text-tertiary">
          Anyone signed in can propose a feature. Assigning the label and the nine fields is
          admin-only, and the save will tell you so rather than appearing to work — a label is
          a commitment, and it is kept in the database so it cannot be skipped around the app.
        </p>
      </div>

      <form onSubmit={add} className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="triage-new" className={labelCls}>
            Add a proposed feature
          </label>
          <input
            id="triage-new"
            value={feature}
            onChange={(e) => setFeature(e.target.value)}
            maxLength={120}
            className={cn(inputCls, "h-11")}
          />
        </div>
        <button type="submit" disabled={busy || feature.trim().length === 0} className={secondaryBtn}>
          {busy ? "Adding…" : "Add"}
        </button>
      </form>
      {err && (
        <p role="alert" className="text-sm text-error">
          {err}
        </p>
      )}

      {triage.length === 0 ? (
        <p className="text-sm leading-5 text-text-secondary">
          The queue is empty. §60 applies to every proposed feature, so an empty queue
          means nothing is currently being argued about.
        </p>
      ) : (
        <ul className={ruled}>
          {triage.map((entry) => (
            <TriageRow key={entry.feature} entry={entry} onChanged={onChanged} />
          ))}
        </ul>
      )}
    </section>
  );
}

function TriageRow({
  entry,
  onChanged,
}: {
  entry: TriageEntry;
  onChanged: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<TriageEntry>(entry);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const completeness = triageCompleteness(draft);

  const save = async () => {
    setSaving(true);
    setErr(null);
    try {
      await decideTriage(draft);
      await onChanged();
    } catch (e) {
      setErr(dataErrorMessage(e, "Something went wrong. Retry."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="space-y-2 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="break-words text-[15px] font-semibold text-text-primary">{entry.feature}</p>
          <p className="text-sm leading-5 text-text-secondary">
            {draft.label ? TRIAGE_LABELS[draft.label] : "No label yet."}
          </p>
        </div>
        <label className="relative shrink-0">
          <span className="sr-only">Label for {entry.feature}</span>
          <select
            value={draft.label ?? ""}
            onChange={(e) =>
              setDraft({ ...draft, label: (e.target.value || null) as TriageLabel | null })
            }
            className="h-11 cursor-pointer appearance-none rounded-md border border-hairline-strong bg-surface pl-3 pr-8 text-sm font-semibold text-text-primary focus:border-pattern focus:outline-hidden"
          >
            <option value="">undecided</option>
            {(Object.keys(TRIAGE_LABELS) as TriageLabel[]).map((l) => (
              <option key={l} value={l} title={TRIAGE_LABELS[l]}>
                {l}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary"
            strokeWidth={1.5}
            aria-hidden
          />
        </label>
      </div>

      <details className="group">
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-pattern [&::-webkit-details-marker]:hidden">
          <ChevronDown
            className="h-3.5 w-3.5 -rotate-90 transition-transform group-open:rotate-0"
            strokeWidth={1.5}
            aria-hidden
          />
          Fields
          <span className={cn("tnum", completeness.ready ? "text-text-primary" : "text-text-tertiary")}>
            {completeness.filled}/{completeness.total}
          </span>
        </summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {TRIAGE_FIELDS.map((f) => (
            <label key={f} className="block text-sm">
              <span className="text-text-secondary">{f}</span>
              <input
                value={(draft as unknown as Record<string, string | null>)[fieldKey(f)] ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    [fieldKey(f)]: e.target.value || null,
                  } as unknown as TriageEntry)
                }
                className={cn(inputCls, "mt-1 h-11 text-sm")}
              />
            </label>
          ))}
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className={secondaryBtn}
        >
          {saving ? "Saving…" : "Save decision"}
        </button>
        {err && <span role="alert" className="text-sm text-error">{err}</span>}
      </div>
    </li>
  );
}

const FIELD_KEYS: Record<(typeof TRIAGE_FIELDS)[number], keyof TriageEntry> = {
  Problem: "problem",
  User: "target_user",
  Behavior: "behaviour",
  "Core-loop link": "core_loop_link",
  Alternative: "alternative",
  Cost: "cost",
  Risk: "risk",
  "Success metric": "success_metric",
  Decision: "decision",
};

function fieldKey(field: (typeof TRIAGE_FIELDS)[number]): keyof TriageEntry {
  return FIELD_KEYS[field];
}

function ScopePicker({
  squads,
  value,
  onChange,
}: {
  squads: SquadOption[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative shrink-0 md:w-[240px]">
      <label className="sr-only" htmlFor="scope">
        Which squads to read
      </label>
      <select id="scope" value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
        <option value="">All squads</option>
        {squads.map((s) => (
          <option key={s.squad_id} value={s.squad_id}>
            {s.name}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary"
        strokeWidth={1.5}
        aria-hidden
      />
    </div>
  );
}
