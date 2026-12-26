import React from "react";
import type { SquadRewind } from "@/lib/rewind";
import { cn } from "@/lib/utils";
import { LEFT, LINE, RIGHT, type Spread } from "./Book";
import { beats, Pen } from "./ink";
import { Blank, blankPage, Figure, Marks, Print, Remarks, ReportCard, ReportHead, Row, Say, Slips } from "./pages";
import { tick } from "./strokes";
import { dayName, fitted, listed, many, MONTHS, parts } from "./words";
import s from "./rewind.module.css";

/** Rows of the register, in the order people joined: a roll call, not a ranking. */
const ROLL = 8;

const monthOf = (r: SquadRewind) => MONTHS[parts(`${r.bestMonth}-01`)[1] - 1];

/** The best month, the way a class teacher keeps it: a row for each person, a column for each day. */
function Register({ r, w }: { r: SquadRewind; w: number }) {
  const wide = w > 400;
  const [year, month] = parts(`${r.bestMonth}-01`);
  const names = wide ? 116 : 0;
  const start = LEFT + names;
  const cell = (w - start - RIGHT) / new Date(Date.UTC(year, month, 0)).getUTCDate();
  const x = (day: number) => start + (day - 1) * cell;
  const inMonth = (keys: string[]) => keys.filter((k) => k.startsWith(r.bestMonth!)).map((k) => parts(k)[2]);
  // Someone who wasn't there that month isn't marked absent; they are simply not on this page.
  const rows = r.members.map((m) => ({ name: m.name, days: inMonth(Object.keys(m.days)) })).filter((m) => m.days.length);
  const roll = rows.slice(0, ROLL);
  const all = inMonth(r.allPresent);
  const step = wide ? Math.min(3, Math.floor((ROLL * 2 + 6) / roll.length)) : 2;
  const base = (i: number) => LINE + (i + 1) * step * LINE;
  const each = Math.min(1.5, 6 / roll.length);
  return (
    <Figure from={1} lines={2 + roll.length * step} w={w} label={`Register for ${monthOf(r)}. ${roll.map((m) => `${m.name}: ${many(m.days.length, "day")}`).join(". ")}`}>
      <svg className={s.row} width={w} height={base(roll.length - 1) + 4} viewBox={`0 0 ${w} ${base(roll.length - 1) + 4}`} aria-hidden>
        {/* Days everyone came get the highlighter, top to bottom. */}
        {all.map((day, i) => (
          <rect key={day} className={cn(s.band, s.column)} style={beats(9.4 + i * 0.3, 0.8)} x={x(day) - 1} y={LINE - 2} width={Math.min(cell + 1, 13)} height={base(roll.length - 1) - LINE + 2} rx={2} />
        ))}
        {[1, 5, 10, 15, 20, 25, 30].map((day) => (
          <Print key={day} x={x(day)} y={LINE - 6} className={s.small}>
            {day}
          </Print>
        ))}
        {roll.map((m, i) => (
          <path key={i} className={s.dots} d={Array.from({ length: Math.round((w - start - RIGHT) / cell) }, (_, k) => `M${(x(k + 1) + 3).toFixed(1)} ${base(i) - 8}h0`).join("")} />
        ))}
        {rows.length > ROLL && (
          <Print x={LEFT} y={base(roll.length - 1) + LINE - 5} className={s.small}>
            and {rows.length - ROLL} more
          </Print>
        )}
      </svg>
      {roll.map((m, i) => {
        const name = fitted(m.name, wide ? names - 8 : w - LEFT - RIGHT, wide ? 18 : 15, 13);
        return (
          <Row key={i} y={base(i) - 2 * LINE - 4} w={w} lines={2} at={1 + i * each} dur={Math.min(1.4, each + 0.4)}>
            <text x={LEFT} y={wide ? 2 * LINE - 1 : LINE - 2} className={s.penText} style={{ fontSize: name.size }}>
              {name.text}
            </text>
            <path className={s.ticks} strokeWidth={wide ? 2 : 1.7} d={m.days.map((day) => tick(x(day), 2 * LINE - 4, i * 40 + day, wide ? 1.1 : 0.95)).join("")} />
          </Row>
        );
      })}
    </Figure>
  );
}

function RegisterNotes({ r }: { r: SquadRewind }) {
  const all = r.allPresent.filter((k) => k.startsWith(r.bestMonth!));
  const shown = all.slice(-3);
  const day = r.bestDay && r.bestDay.members > 1 ? r.bestDay : null;
  return (
    <>
      {all.length ? (
        <p>
          <Pen red at={11} dur={2} className={s.flow}>
            {all.length > 3 ? `All present on ${all.length} days` : `All present on ${listed(shown.map((k, i) => (i === shown.length - 1 ? dayName(k) : String(parts(k)[2]))))}`}
          </Pen>
        </p>
      ) : (
        day && (
          <p>
            <Pen red at={11} dur={2} className={s.flow}>
              {day.members} of you on {dayName(day.on)}
            </Pen>
          </p>
        )
      )}
      <p className={s.source}>Days on Mahayuddh</p>
    </>
  );
}

function reportRows(r: SquadRewind): [string, string][] {
  const days = new Set(r.members.flatMap((m) => Object.keys(m.days))).size;
  const rows: ([string, string] | null)[] = [
    ["Members", String(r.members.length)],
    ["Days practised", String(days)],
    r.allPresent.length ? ["All present", many(r.allPresent.length, "day")] : null,
    ["Questions solved", String(r.solved)],
    r.topics[0]?.solved >= 2 ? ["Best subject", r.topics[0].name] : null,
    r.duel ? ["Most challenges", `${r.duel.a} and ${r.duel.b}`] : null,
  ];
  return rows.filter((x) => x !== null);
}

/** A squad's year. Only what its members already see of each other, and nothing that singles out who did less. */
export function squadSpreads(r: SquadRewind, action: React.ReactNode): Spread[] {
  const helpers = r.members.filter((m) => m.topTopic).slice(0, 6);
  const together = r.members.length > 1 && r.bestMonth !== null;
  const months = new Set(r.members.flatMap((m) => Object.keys(m.days).map((k) => k.slice(0, 7)))).size;
  const spreads: (Spread | false)[] = [
    together && {
      key: "attendance",
      beats: 16,
      say: (
        <Say>
          {months > 1 ? (
            <>
              <Blank>{monthOf(r)}</Blank> was your best month.
            </>
          ) : (
            <>
              It all began in <Blank then=".">{monthOf(r)}</Blank>
            </>
          )}
        </Say>
      ),
      aside: <RegisterNotes r={r} />,
      figure: (w) => <Register r={r} w={w} />,
    },
    together &&
      r.solved >= 3 &&
      r.topics.length > 0 && {
        key: "marks",
        beats: 16,
        say: (
          <Say>
            Together you solved <Blank then=".">{many(r.solved, "question")}</Blank>
          </Say>
        ),
        figure: (w) => <Marks topics={r.topics} total={r.solved} w={w} />,
      },
    together &&
      helpers.length > 1 && {
        key: "friends",
        beats: 16,
        say: (
          <Say>
            Stuck? Ask <Blank then=".">each other</Blank>
          </Say>
        ),
        figure: (w) => <Slips slips={helpers.map((m) => ({ name: m.name, field: "Good at", value: m.topTopic! }))} w={w} />,
      },
    together && {
      key: "report",
      beats: 0,
      under: true,
      say: <ReportHead name={r.name} year={r.year} />,
      leftOnly: <Remarks>{r.remark}</Remarks>,
      figure: (w) => <ReportCard rows={reportRows(r)} remark={r.remark} year={r.year} w={w} />,
    },
    blankPage(r.year, "Who writes first?", action),
  ];
  return spreads.filter((x) => x !== false);
}
