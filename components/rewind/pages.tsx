import React from "react";
import { solvedCount, type Rewind } from "@/lib/rewind";
import { cn } from "@/lib/utils";
import { LEFT, LINE, RIGHT, type Spread } from "./Book";
import { beats, Pen, Stroke } from "./ink";
import { ring, tick, underline, wobble } from "./strokes";
import { dayName, DAYS, fitted, listed, many, MONTHS, parts, questionLabel, spent } from "./words";
import s from "./rewind.module.css";

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** The printed gap in a sentence. The pen fills it once the drawing has made the case. */
export function Blank({ children, at = 8, then }: { children: React.ReactNode; at?: number; then?: string }) {
  return (
    <span className="whitespace-nowrap">
      <span className={s.blank}>
        <Pen at={at} dur={1.2}>
          {children}
        </Pen>
      </span>
      {then}
    </span>
  );
}

export const Say = ({ children }: { children: React.ReactNode }) => <h2 className={s.say}>{children}</h2>;
export const Note = ({ children, at = 10.5 }: { children: React.ReactNode; at?: number }) => (
  <p className={s.note}>
    <Pen at={at} dur={2}>
      {children}
    </Pen>
  </p>
);

/** Where a drawing starts, counted in lines from the top of the page. */
export function Figure({ from, lines, w, label, children }: { from: number; lines: number; w: number; label: string; children: React.ReactNode }) {
  return (
    <div role="img" aria-label={label} className={s.figure} style={{ marginTop: from * LINE, height: lines * LINE, width: w }}>
      {children}
    </div>
  );
}

/** One line of a drawing that is written from left to right. */
export function Row({ y, w, lines = 1, at, dur, children }: { y: number; w: number; lines?: number; at: number; dur: number; children: React.ReactNode }) {
  return (
    <svg className={cn(s.row, s.sweep)} style={{ top: y, ...beats(at, dur) }} width={w} height={lines * LINE + 8} viewBox={`0 0 ${w} ${lines * LINE + 8}`} aria-hidden>
      {children}
    </svg>
  );
}

export const Print = ({ x, y, end, children, className }: { x: number; y: number; end?: boolean; children: React.ReactNode; className?: string }) => (
  <text x={x} y={y} textAnchor={end ? "end" : undefined} className={cn(s.print, className)}>
    {children}
  </text>
);

/* ── 1. The attendance register ── */

function Attendance({ r, w }: { r: Rewind; w: number }) {
  const wide = w > 400;
  const total = wide ? 34 : 0;
  const cell = (w - LEFT - RIGHT - total) / 31;
  const x = (d: number) => LEFT + (d - 1) * cell;
  const step = (wide ? 2 : 1) * LINE;
  /** The line a month is written on. Row 0 has the day numbers. */
  const base = (m: number) => LINE + m * step;
  const [, fromMonth, fromDay] = parts(r.from);
  const lastDay = Object.keys(r.days).sort().at(-1) ?? r.from;
  const { run, busiest } = highlights(r);
  const lines = base(12) / LINE;

  // The months with ticks fill in over the first two bars, however few they are.
  const months = [...new Set(Object.keys(r.days).map((k) => parts(k)[1]))].sort((a, b) => a - b);
  const each = Math.min(3, 6 / months.length);

  const runPieces: { m: number; a: number; b: number }[] = [];
  if (run) {
    const [, m1, d1] = parts(run.from);
    const [, m2, d2] = parts(run.to);
    for (let m = m1; m <= m2; m++) runPieces.push({ m, a: m === m1 ? d1 : 1, b: m === m2 ? d2 : new Date(Date.UTC(r.year, m, 0)).getUTCDate() });
  }

  return (
    <Figure from={1} lines={lines} w={w} label={`Attendance register for ${r.year}. Present on ${many(r.present, "day")}.`}>
      <svg className={s.row} width={w} height={lines * LINE} viewBox={`0 0 ${w} ${lines * LINE}`} aria-hidden>
        {[1, 5, 10, 15, 20, 25, 30].map((d) => (
          <Print key={d} x={x(d)} y={LINE - 6} className={s.small}>
            {d}
          </Print>
        ))}
        {MONTHS.map((name, i) => (
          <Print key={name} x={36} y={base(i + 1) - 5} end className={s.small}>
            {name.slice(0, 3)}
          </Print>
        ))}
        {/* A dot for every day of the year so far: an empty box, not a mark against anyone. */}
        <path
          className={s.dots}
          d={MONTHS.map((_, i) =>
            Array.from({ length: new Date(Date.UTC(r.year, i + 1, 0)).getUTCDate() }, (_, k) => {
              const key = `${r.year}-${String(i + 1).padStart(2, "0")}-${String(k + 1).padStart(2, "0")}`;
              if (key < r.from || (r.soFar && key > lastDay)) return "";
              return `M${(x(k + 1) + 3).toFixed(1)} ${base(i + 1) - 8}h0`;
            }).join("")
          ).join("")}
        />
        {(fromMonth > 1 || fromDay > 7) && (
          <g>
            <path className={s.pencil} d={`M${LEFT} ${base(1) - 14}L${fromMonth > 1 ? w - RIGHT - total : x(fromDay) - 6} ${base(Math.max(1, fromMonth - 1)) - 4}`} />
            {fromMonth > 3 && (
              <g transform={`translate(${LEFT + (w - LEFT - RIGHT - total) / 2} ${(base(1) + base(fromMonth - 1)) / 2 - 9})`}>
                <rect x={-58} y={-12} width={116} height={24} className={s.patch} />
                <text textAnchor="middle" y={5} className={s.pencilText}>
                  not joined yet
                </text>
              </g>
            )}
          </g>
        )}
      </svg>
      {months.map((m, i) => {
        const days = Object.keys(r.days).filter((k) => parts(k)[1] === m);
        return (
          <Row key={m} y={base(m) - LINE - 4} w={w} at={1 + i * each} dur={each + 0.2}>
            <path className={s.ticks} strokeWidth={wide ? 2 : 1.7} d={days.map((k) => tick(x(parts(k)[2]), LINE - (wide ? 6 : 4), m * 40 + parts(k)[2], wide ? 1.5 : 1)).join("")} />
            {wide && (
              <text x={w - RIGHT} y={LINE - 1} textAnchor="end" className={s.penText}>
                {days.length}
              </text>
            )}
          </Row>
        );
      })}
      <svg className={s.row} width={w} height={lines * LINE + 10} viewBox={`0 0 ${w} ${lines * LINE + 10}`} aria-hidden>
        {runPieces.map((p, i) => (
          <g key={p.m} transform={`translate(${x(p.a) - 1} ${base(p.m) - 2})`}>
            <Stroke red d={underline((p.b - p.a + 1) * cell, p.m)} at={10 + i * 0.5} />
          </g>
        ))}
        {busiest && (
          <g transform={`translate(${x(parts(busiest.on)[2]) - 5} ${base(parts(busiest.on)[1]) - (wide ? 27 : 23)})`}>
            <Stroke red d={ring(wide ? 23 : 17, wide ? 30 : 23, 7)} at={12.5} dur={0.8} width={1.6} />
          </g>
        )}
      </svg>
    </Figure>
  );
}

/** What the teacher would underline: a real run, a real busy day. */
const highlights = (r: Rewind) => ({
  run: r.longestRun && r.longestRun.days >= 3 ? r.longestRun : null,
  busiest: r.busiest && r.busiest.count >= 3 ? r.busiest : null,
});

function AttendanceNotes({ r }: { r: Rewind }) {
  const { run, busiest } = highlights(r);
  const month = run && parts(run.from)[1] === parts(run.to)[1] ? ` in ${MONTHS[parts(run.from)[1] - 1]}` : "";
  return (
    <>
      {run && (
        <p>
          <Pen red at={11} dur={1.6}>
            {run.days} days in a row{month}
          </Pen>
        </p>
      )}
      {busiest && (
        <p>
          <Pen red at={13.4} dur={2}>
            {busiest.count} questions on {dayName(busiest.on)}
          </Pen>
        </p>
      )}
      <p className={s.source}>{r.leetcode === "yes" ? "Days from LeetCode and Mahayuddh" : r.leetcode === "unproven" ? "Days from LeetCode" : "Days on Mahayuddh"}</p>
    </>
  );
}

/* ── 2. The timetable ── */

function Timetable({ r, w }: { r: Rewind; w: number }) {
  const wide = w > 400;
  const step = wide ? 3 : 2;
  const size = wide ? 1.35 : 1;
  const top = Math.max(...r.weekdays);
  const start = LEFT + (wide ? 116 : 98);
  const pitch = Math.min(34 * size, (w - RIGHT - start) / Math.ceil(top / 5));
  const gap = Math.min(6 * size, (pitch * 0.72) / 3.4);
  const tall = 16 * size;
  return (
    <Figure from={wide ? 2 : 1} lines={7 * step} w={w} label={DAYS.map((d, i) => `${d} ${r.weekdays[i]}`).join(", ")}>
      {DAYS.map((name, i) => {
        const n = r.weekdays[i];
        const best = n === top;
        const line = step * LINE - 1; // the ruled line this day sits on
        return (
          <React.Fragment key={name}>
            <svg className={s.row} style={{ top: i * step * LINE }} width={w} height={step * LINE} viewBox={`0 0 ${w} ${step * LINE}`} aria-hidden>
              {best && <rect className={s.band} style={beats(9 + i * 0.2, 1)} x={LEFT - 6} y={line - 19 * size} width={w - LEFT - RIGHT + 10} height={17 * size} rx={2} />}
              <Print x={LEFT} y={line - 5} className={wide ? s.bigger : undefined}>
                {name}
              </Print>
            </svg>
            {n > 0 && (
              <Row y={i * step * LINE + 4} w={w} lines={step} at={1 + i * 0.75} dur={Math.min(2, 0.5 + n * 0.06)}>
                <path
                  className={s.ticks}
                  strokeWidth={wide ? 2 : 1.7}
                  d={Array.from({ length: n }, (_, k) => {
                    const j = k % 5;
                    const gx = start + Math.floor(k / 5) * pitch;
                    const seed = i * 90 + k;
                    return j < 4
                      ? `M${(gx + j * gap + wobble(seed, 0.5)).toFixed(1)} ${(line - 4 - tall + wobble(seed + 1, 1)).toFixed(1)}l${wobble(seed + 2, 1).toFixed(1)} ${(tall + wobble(seed + 3, 1)).toFixed(1)}`
                      : `M${(gx - gap * 0.7).toFixed(1)} ${(line - 4 - tall * 0.2).toFixed(1)}l${(gap * 4.4).toFixed(1)} ${(-tall * 0.6 + wobble(seed, 1)).toFixed(1)}`;
                  }).join("")}
                />
              </Row>
            )}
          </React.Fragment>
        );
      })}
    </Figure>
  );
}

/* ── 3. The marks sheet ── */

export function Marks({ topics, total, w }: { topics: Rewind["topics"]; total: number; w: number }) {
  const wide = w > 400;
  const step = wide ? 3 : 2;
  const shown = topics.length > 7 ? topics.slice(0, 6) : topics;
  const rest = total - shown.reduce((n, t) => n + t.solved, 0);
  const rows = rest > 0 ? [...shown, { name: "Others", solved: rest }] : shown;
  const best = topics[0].solved >= 3 && topics[0].solved > (topics[1]?.solved ?? 0);
  const right = w - RIGHT - 4;
  const line = step * LINE - 1;
  return (
    <Figure from={wide ? 2 : 1} lines={rows.length * step + 1} w={w} label={rows.map((t) => `${t.name} ${t.solved}`).join(", ")}>
      <svg className={s.row} width={w} height={LINE} viewBox={`0 0 ${w} ${LINE}`} aria-hidden>
        <Print x={LEFT} y={LINE - 6} className={s.small}>
          Subject
        </Print>
        <Print x={right} y={LINE - 6} end className={s.small}>
          Solved
        </Print>
      </svg>
      {rows.map((t, i) => (
        <React.Fragment key={t.name}>
          <svg className={s.row} style={{ top: LINE + i * step * LINE }} width={w} height={step * LINE} viewBox={`0 0 ${w} ${step * LINE}`} aria-hidden>
            {i === 0 && best && <rect className={s.band} style={beats(10, 1)} x={LEFT - 6} y={line - 20} width={w - LEFT - RIGHT + 10} height={18} rx={2} />}
            <Print x={LEFT} y={line - 5} className={cn(i === 0 && best && s.strong, wide && s.bigger)}>
              {t.name}
            </Print>
          </svg>
          <Row y={LINE + i * step * LINE} w={w} lines={step} at={1 + i * 0.8} dur={0.6}>
            <text x={right - 28} y={line - 5} textAnchor="end" className={cn(s.penText, s.large)}>
              {t.solved}
            </text>
            <path className={cn(s.ticks, s.red)} strokeWidth={2} d={tick(right - 15, line - 9, i * 7, 1.7)} />
          </Row>
        </React.Fragment>
      ))}
      {best && (
        <div className={s.praise} style={{ top: step === 3 ? 16 : 6, right: RIGHT + 60 }}>
          <Pen red at={12} dur={1}>
            V. Good
          </Pen>
          <svg width={64} height={12} viewBox="0 0 64 12" aria-hidden>
            <Stroke red d={underline(60, 3, 3)} at={13} dur={0.4} width={1.6} />
            <Stroke red d={underline(54, 9, 8)} at={13.4} dur={0.4} width={1.6} />
          </svg>
        </div>
      )}
    </Figure>
  );
}

/* ── 4. The question ── */

function QuestionPaper({ r, w }: { r: Rewind; w: number }) {
  const wide = w > 400;
  const step = wide ? 3 : 2;
  const q = r.question!;
  const story = q.story;
  const lines: { on: string; ok: boolean; text: string }[] = [
    ...(story.kind === "tries" ? story.misses.slice(-3).map((on) => ({ on, ok: false, text: "not yet" })) : []),
    { on: story.solvedOn, ok: true, text: "sec" in story && story.sec ? `in ${spent(story.sec)}` : "solved" },
  ];
  // The title takes one or two rows of two lines, its level the next one.
  const long = q.title.length > (wide ? 24 : 19);
  const head = long ? 5 : 4;
  const line = step * LINE - 1;
  const mark = LEFT + (wide ? 146 : 116);
  return (
    <Figure from={2} lines={head + lines.length * step} w={w} label={`${q.title}, ${q.level}. ${lines.map((l) => `${dayName(l.on)}: ${l.text}`).join(". ")}`}>
      <p className={cn(s.question, wide && s.questionWide)} style={{ left: LEFT, right: RIGHT }}>
        <span className={s.qno}>Q.</span>
        <span className={s.circled}>
          {q.title}
          <svg className={s.ringBox} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <Stroke red d={ring(100, 100, 3)} at={7.5} dur={1.4} width={2} length={(q.title.length * (wide ? 40 : 32) + 260) * (long ? 0.8 : 1)} />
          </svg>
        </span>
      </p>
      <p className={s.level} style={{ left: LEFT + (wide ? 50 : 46), top: (head - 1) * LINE - 5 }}>
        {q.level}
      </p>
      {lines.map((l, i) => (
        // Misses in the first two bars, a held breath, then the solve on the downbeat.
        <Row key={l.on + i} y={(head + i * step) * LINE} w={w} lines={step} at={l.ok ? 8 : 1 + i * 2} dur={1.4}>
          <text x={LEFT} y={line - 5} className={cn(s.penText, s.large)}>
            {dayName(l.on)}
          </text>
          <path
            className={cn(s.ticks, s.red)}
            strokeWidth={2.4}
            d={
              l.ok
                ? tick(mark, line - 11, 5, 2.5)
                : `M${mark} ${line - 19}l${12 + wobble(i, 1)} ${13 + wobble(i + 4, 1)}M${mark + 12} ${line - 20}l${-12 + wobble(i + 2, 1)} ${14 + wobble(i + 9, 1)}`
            }
          />
          <text x={mark + (l.ok ? 28 : 24)} y={line - 5} className={cn(s.penText, s.large, s.red)}>
            {l.text}
          </text>
        </Row>
      ))}
    </Figure>
  );
}

function questionWords(r: Rewind): React.ReactNode {
  const q = r.question!;
  const st = q.story;
  if (st.kind === "tries") {
    const n = st.misses.length + 1;
    return (
      <Say>
        <Blank then=",">{n <= 10 ? NUMBERS[n] : n} tries</Blank> then you got it.
      </Say>
    );
  }
  if (st.kind === "long")
    return (
      <Say>
        You stayed with one for <Blank then=".">{spent(st.sec)}</Blank>
      </Say>
    );
  if (st.kind === "hard")
    return (
      <Say>
        You solved a <Blank>Hard</Blank> one.
      </Say>
    );
  return (
    <Say>
      It started on <Blank then=".">{dayName(st.solvedOn)}</Blank>
    </Say>
  );
}

/* ── 5. The slam book ── */

export interface Slip {
  name: string;
  /** The second line: its printed words, and what the pen writes after them. */
  field: string;
  value: string;
}

/** Slips of paper taped in, one for each friend. */
export function Slips({ slips, w }: { slips: Slip[]; w: number }) {
  const wide = w > 400;
  const few = slips.length <= 4;
  const room = w - LEFT - RIGHT;
  const slip = { w: room * (wide ? 0.72 : 0.88), h: (wide ? (few ? 5 : 4) : few ? 4 : 3) * LINE };
  const lines = wide ? 24 : few ? 17 : 19;
  const step = Math.min(slip.h + (wide ? 34 : 12), (lines * LINE - 6) / slips.length);
  // Everyone is in before the pen fills the sentence.
  const gap = Math.min(1.75, 6.6 / slips.length);
  const line = (field: string, value: string, size: number, at: number) => {
    const fit = fitted(value, slip.w - 32 - field.length * 7, size, 13);
    return (
      <span className={s.slipLine}>
        {field}{" "}
        <Pen at={at} dur={0.7}>
          <span style={{ fontSize: fit.size }}>{fit.text}</span>
        </Pen>
      </span>
    );
  };
  return (
    <Figure from={wide ? 2 : 1} lines={lines} w={w} label={slips.map((f) => `${f.name}. ${f.field} ${f.value}`).join(". ")}>
      {slips.map((f, i) => (
        <div
          key={f.name + i}
          className={cn(s.slip, s.appear, !wide && !few && s.slipSmall)}
          style={{
            ...beats(1 + i * gap, 0.5),
            width: slip.w,
            height: slip.h,
            left: LEFT + (i % 2 ? room - slip.w : 4),
            top: 8 + i * step,
            rotate: `${[-2.2, 1.6, -1.1, 2.4][i % 4]}deg`,
          }}
        >
          <span className={s.tape} style={{ left: `${(few ? [38, 56, 44, 30] : [70, 62, 66, 58])[i % 4]}%`, rotate: `${[-4, 3, 5, -3][i % 4]}deg` }} />
          {line("Name", f.name, 22, 1.4 + i * gap)}
          {line(f.field, f.value, 18, 2.1 + i * gap)}
        </div>
      ))}
    </Figure>
  );
}

/* ── 6. The report card ── */

export function reportRows(r: Rewind): [string, string][] {
  const solved = solvedCount(r);
  const rows: ([string, string] | null)[] = [
    ["Days present", String(r.present)],
    r.longestRun && r.longestRun.days >= 2 ? ["Longest run", many(r.longestRun.days, "day")] : null,
    solved ? ["Questions solved", String(solved)] : null,
    // One question in each of six subjects has no best one.
    solved && r.topics[0]?.solved >= 2 ? ["Best subject", r.topics[0].name] : null,
    r.question ? [questionLabel(r.question), r.question.title] : null,
    r.lessons ? ["Lessons read", String(r.lessons)] : null,
  ];
  return rows.filter((x) => x !== null);
}

function Stamp({ year, at, size }: { year: number; at: number; size: number }) {
  return (
    <div className={s.stamp} style={{ ...beats(at, 0.45), zoom: size }} aria-hidden>
      <span>Promoted to</span>
      <b>{year + 1}</b>
    </div>
  );
}

/** A long title takes the line above as well. */
function inTwo(text: string, fits: number): string[] {
  if (text.length <= fits) return [text];
  const cut = text.lastIndexOf(" ", fits);
  if (cut < 1) return [`${text.slice(0, fits - 1)}…`];
  const rest = text.slice(cut + 1);
  return [text.slice(0, cut), rest.length > fits ? `${rest.slice(0, fits - 1).trimEnd()}…` : rest];
}

export function ReportCard({ rows, remark, year, w }: { rows: [string, string][]; remark: string; year: number; w: number }) {
  const wide = w > 400;
  const step = wide ? 3 : 2;
  const end = rows.length * step;
  const line = step * LINE - 1;
  return (
    <Figure from={wide ? 2 : 0} lines={end + 8} w={w} label={rows.map(([k, v]) => `${k}: ${v}`).join(". ")}>
      {rows.map(([k, v], i) => (
        <React.Fragment key={k}>
          <svg className={s.row} style={{ top: i * step * LINE }} width={w} height={step * LINE} viewBox={`0 0 ${w} ${step * LINE}`} aria-hidden>
            <Print x={LEFT} y={line - 5} className={wide ? s.bigger : undefined}>
              {k}
            </Print>
          </svg>
          <Row y={i * step * LINE} w={w} lines={step} at={1 + i * 0.75} dur={0.7}>
            {inTwo(v, wide ? 24 : 17).map((words, j, all) => (
              <text key={j} x={LEFT + (wide ? 172 : 140)} y={line - 5 - (all.length - 1 - j) * (wide ? LINE : 17)} className={cn(s.penText, (wide || all.length === 1) && s.large)}>
                {words}
              </text>
            ))}
          </Row>
        </React.Fragment>
      ))}
      {!wide && (
        <div className={s.remarks} style={{ left: LEFT, right: RIGHT, top: (end + 1) * LINE + 5 }}>
          <Remarks>{remark}</Remarks>
        </div>
      )}
      <div className={s.stampBox} style={wide ? { right: 30, top: (end + 1.2) * LINE } : { right: 16, top: (end + 5) * LINE }}>
        <Stamp year={year} at={12} size={wide ? 1.35 : 1} />
      </div>
    </Figure>
  );
}

export function Remarks({ children }: { children: string }) {
  return (
    <>
      <p>
        <span className={s.field}>Remarks</span>{" "}
        <Pen red at={6} dur={2.5} className={s.flow}>
          {children}
        </Pen>
      </p>
      <p>
        <span className={s.field}>Class teacher</span>{" "}
        <Pen at={9.5} dur={1} className={s.flow}>
          Sarathi
        </Pen>
      </p>
    </>
  );
}

export const ReportHead = ({ name, year }: { name: string; year: number }) => (
  <>
    <Say>Report card</Say>
    <p className={s.fields}>
      Name <span className={s.inked}>{name}</span> Year <span className={s.inked}>{year}</span>
    </p>
  </>
);

/** Where every notebook ends: the pen is on it, and there is one thing to do. */
export const blankPage = (year: number, note: string, action: React.ReactNode): Spread => ({
  key: "next",
  beats: 0,
  say: (
    <>
      <Say>Page 1 of {year + 1} is blank.</Say>
      <Note at={2}>{note}</Note>
      <div className={s.action}>{action}</div>
    </>
  ),
});

/* ── The whole notebook ── */

export function personalSpreads(r: Rewind, solveToday: React.ReactNode): Spread[] {
  const spreads: (Spread | false)[] = [
    r.present > 0 && {
      key: "attendance",
      beats: 16,
      say: (
        <Say>
          You showed up on <Blank then=".">{many(r.present, "day")}</Blank>
        </Say>
      ),
      aside: <AttendanceNotes r={r} />,
      figure: (w) => <Attendance r={r} w={w} />,
    },
    r.present >= 7 && {
      key: "timetable",
      beats: 16,
      say: (
        <Say>
          <Blank>{listed(DAYS.filter((_, i) => r.weekdays[i] === Math.max(...r.weekdays)).slice(0, 2))}</Blank>{" "}
          {r.weekdays.filter((n) => n === Math.max(...r.weekdays)).length > 1 ? "were your days." : "was your day."}
        </Say>
      ),
      figure: (w) => <Timetable r={r} w={w} />,
    },
    solvedCount(r) >= 3 &&
      r.topics.length > 0 && {
        key: "marks",
        beats: 16,
        say: (
          <Say>
            You solved <Blank then=".">{many(r.solved.total, "question")}</Blank>
          </Say>
        ),
        figure: (w) => <Marks topics={r.topics} total={r.solved.total} w={w} />,
      },
    !!r.question && { key: "question", beats: 16, say: questionWords(r), figure: (w) => <QuestionPaper r={r} w={w} /> },
    !!r.squad?.friends.length && {
      key: "friends",
      beats: 16,
      say: (
        <Say>
          You didn&apos;t do it <Blank then=".">alone</Blank>
        </Say>
      ),
      figure: (w) => <Slips slips={r.squad!.friends.slice(0, 4).map((f) => ({ name: f.name, field: "Days together", value: String(f.together) }))} w={w} />,
    },
    // Four beats to read the stamp, then the notebook closes and gets its cover (Finale.tsx).
    r.present > 0 && {
      key: "report",
      beats: 20,
      say: <ReportHead name={r.name} year={r.year} />,
      leftOnly: <Remarks>{r.remark}</Remarks>,
      figure: (w) => <ReportCard rows={reportRows(r)} remark={r.remark} year={r.year} w={w} />,
    },
    r.present === 0 && blankPage(r.year, "The first line is yours.", solveToday),
  ];
  return spreads.filter((x) => x !== false);
}

