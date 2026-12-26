import React from "react";
import { MARK_SHAPES } from "@/components/landing/Brand";
import { ems, legible, shorten } from "@/lib/pictureText";
import type { Rewind } from "@/lib/rewind";
import { SHAPES, type Shape } from "./shapes";
import { tick, underline } from "./strokes";
import { fitted, MONTHS, parts, questionLabel, sayDays } from "./words";

const PEN = "#2b4bb8";
const INK = "#1f2533";
const RED = "#b3293a";
const QUIET = "#585f6e";

const LEFT = 150;
const RIGHT = 70;
const svg = (w: number, h: number, body: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;

const pen = { fontFamily: "Pen", color: PEN } as const;

/** One page of the notebook with the whole year on it. Drawn on the server, sent only to the person it belongs to. */
export function Picture({ r, shape, host }: { r: Rewind; shape: Shape; host: string }) {
  const { width, height } = SHAPES[shape];
  const story = shape === "story";
  /** The ruling. Everything sits on it. */
  const line = story ? 60 : 52;
  // Phones cover the top and bottom of a story with their own buttons, so the words stay clear of both.
  const head = story ? 225 : 122;
  const top = head + line;
  const cell = (width - LEFT - RIGHT) / 31;
  const x = (d: number) => LEFT + (d - 1) * cell;

  const paper =
    Array.from({ length: Math.ceil((height - head) / line) }, (_, i) => `<path d="M0 ${head + i * line}H${width}" stroke="${PEN}" stroke-opacity="${i ? 0.17 : 0.4}" stroke-width="2"/>`).join("") +
    `<path d="M${LEFT - 32} 0V${height}" stroke="${RED}" stroke-opacity=".4" stroke-width="2.5"/>`;

  // The register starts the month they joined; the lines that frees go to the subjects.
  const first = parts(r.from)[1];
  const months = MONTHS.slice(first - 1);
  const base = (m: number) => (m - first + 1) * line;
  const gridH = months.length * line + 30;
  const gridTop = top + 5 * line;
  const subjects = r.topics.slice(0, Math.max(0, 12 - months.length - 2));

  const dots = months
    .map((_, i) =>
      Array.from({ length: new Date(Date.UTC(r.year, first + i, 0)).getUTCDate() }, (_, k) => {
        const key = `${r.year}-${String(first + i).padStart(2, "0")}-${String(k + 1).padStart(2, "0")}`;
        return key < r.from ? "" : `M${(x(k + 1) + 8).toFixed(1)} ${base(first + i) - 20}h.1`;
      }).join("")
    )
    .join("");
  const ticks = Object.keys(r.days)
    .map((k) => {
      const [, m, d] = parts(k);
      return tick(x(d), base(m) - 13, m * 40 + d, 2.9);
    })
    .join("");
  const run = r.longestRun && r.longestRun.days >= 3 ? r.longestRun : null;
  let runLine = "";
  if (run) {
    const [, m1, d1] = parts(run.from);
    const [, m2, d2] = parts(run.to);
    for (let m = m1; m <= m2; m++) {
      const a = m === m1 ? d1 : 1;
      const b = m === m2 ? d2 : new Date(Date.UTC(r.year, m, 0)).getUTCDate();
      runLine += `<path transform="translate(${x(a) - 2} ${base(m) - 5})" d="${underline((b - a + 1) * cell, m)}"/>`;
    }
  }
  const register =
    `<path d="${dots}" stroke="#6d7280" stroke-opacity=".5" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="${ticks}" fill="none" stroke="${PEN}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<g fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round">${runLine}</g>`;

  const facts: [string, string][] = [
    ...(run ? [["Longest run", `${run.days} days`] as [string, string]] : []),
    ...(r.solved.total ? [["Questions solved", String(r.solved.total)] as [string, string]] : []),
    ...(r.question ? [[questionLabel(r.question), r.question.title] as [string, string]] : r.lessons ? [["Lessons read", String(r.lessons)] as [string, string]] : []),
  ];
  const room = width - LEFT - RIGHT;
  const name = shorten(legible(r.name) ?? "I", 12);
  const size = Math.min(story ? 94 : 86, room / ems(`${name} showed up`));
  // Text sits in the middle of its line box; this puts it on the ruling at any size.
  const wordsTop = head + line * 2 - size * 0.4345 - 4;
  const afterGrid = gridTop + months.length * line + line * 0.5;
  const row = { display: "flex", alignItems: "flex-end", height: line, fontSize: 36, lineHeight: `${line - 6}px` } as const;

  return (
    <div style={{ width, height, display: "flex", position: "relative", background: "#fbfaf7", fontFamily: "Sans", color: INK }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" width={width} height={height} src={svg(width, height, paper)} style={{ position: "absolute", left: 0, top: 0 }} />

      <div style={{ position: "absolute", left: LEFT, right: RIGHT, top: head - 82, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 32, color: QUIET }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Book", fontSize: 40, letterSpacing: -0.8, color: INK }}>
          <svg width="46" height="46" viewBox="0 0 64 64">
            {MARK_SHAPES}
          </svg>
          Mahayuddh
        </div>
        <div style={{ display: "flex" }}>
          Year&nbsp;<span style={pen}>{r.year}</span>
        </div>
      </div>

      <div style={{ position: "absolute", left: LEFT, right: RIGHT, top: wordsTop, display: "flex", flexDirection: "column", fontFamily: "Book", fontSize: size, lineHeight: `${line * 2}px`, letterSpacing: -2 }}>
        {/* Words that may wrap would push the lines under them off the ruling. */}
        <div style={{ display: "flex", whiteSpace: "nowrap" }}>
          <span style={{ ...pen, marginRight: size * 0.24 }}>{name}</span>
          showed up
        </div>
        <div style={{ display: "flex", whiteSpace: "nowrap" }}>
          <span style={{ marginRight: size * 0.24 }}>on</span>
          <span style={{ ...pen, borderBottom: `4px solid ${INK}`, height: line * 1.72 }}>{sayDays(r.present)}</span>.
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, top: gridTop, width, height: gridH, display: "flex" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={width} height={gridH} src={svg(width, gridH, register)} />
        {months.map((m, i) => (
          <div key={m} style={{ position: "absolute", left: 0, width: LEFT - 48, top: (i + 1) * line - 42, display: "flex", justifyContent: "flex-end", fontSize: 28, color: QUIET }}>
            {m.slice(0, 3)}
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: LEFT, right: RIGHT, top: afterGrid, display: "flex", flexDirection: "column" }}>
        {subjects.map((t) => (
          <div key={t.name} style={row}>
            <span style={{ width: 560 }}>{t.name}</span>
            <span style={{ ...pen, fontSize: 42 }}>{t.solved}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" width={44} height={44} src={svg(44, 44, `<path d="${tick(8, 22, t.name.length, 4)}" transform="translate(0 4)" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)} style={{ marginLeft: 14, marginBottom: 6 }} />
          </div>
        ))}
        {subjects.length > 0 && <div style={{ display: "flex", height: line }} />}
        {facts.map(([k, v]) => {
          const value = fitted(v, room - 320, 42, 30);
          return (
            <div key={k} style={row}>
              <span style={{ width: 320 }}>{k}</span>
              <span style={{ ...pen, fontSize: value.size, whiteSpace: "nowrap" }}>{value.text}</span>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", right: RIGHT - 14, top: top + line * 2.2, display: "flex", padding: 7, border: `2.5px solid ${PEN}`, borderRadius: 24, transform: "rotate(-9deg)", opacity: 0.88 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: story ? "14px 30px 12px" : "9px 24px 7px", border: `6px solid ${PEN}`, borderRadius: 18, fontFamily: "Book", color: PEN }}>
          <span style={{ fontSize: story ? 32 : 28, lineHeight: story ? "38px" : "32px" }}>Promoted to</span>
          <span style={{ fontSize: story ? 76 : 64, lineHeight: story ? "78px" : "64px", letterSpacing: -2 }}>{r.year + 1}</span>
        </div>
      </div>

      <div style={{ position: "absolute", left: LEFT, right: RIGHT, bottom: story ? 340 : 26, display: "flex", justifyContent: "space-between", fontSize: 32, lineHeight: "40px", color: QUIET }}>
        <span>Learn DSA from zero, with your friends</span>
        <span>{host}</span>
      </div>
    </div>
  );
}
