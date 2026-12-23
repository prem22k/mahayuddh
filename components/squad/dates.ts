/** Three-letter months, so September reads "Sep" (en-GB ICU says "Sept"). */
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Midday on the calendar day, so a date-only string never slips a day by zone. */
function calendarDay(iso: string): Date {
  return new Date(`${iso.slice(0, 10)}T12:00:00`);
}

/** "3 Oct" */
export function formatDayMonth(iso: string): string {
  const d = calendarDay(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** "9 Oct 2026" */
export function formatDayMonthYear(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "5–11 Oct", or "28 Sep – 4 Oct" across a month boundary. */
export function formatWeekRange(startIso: string, endIso: string): string {
  const a = calendarDay(startIso);
  const b = calendarDay(endIso);
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`
    : `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]}`;
}
