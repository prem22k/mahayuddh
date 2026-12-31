/** The address that opens "New challenge" with this question, its level and, if you solved it on the clock, the time to beat. */
export function challengeHref(q: { slug: string; title: string; difficulty?: string; sec?: number | null }): string {
  const params = new URLSearchParams({ problem: q.slug, title: q.title });
  if (q.difficulty) params.set("difficulty", q.difficulty);
  if (q.sec != null) params.set("time", String(q.sec));
  return `/challenges?${params}`;
}
