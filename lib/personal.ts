/**
 * What makes one person's recap look and read unlike the next one's: picked by
 * their name and the year, so it is theirs every time they open it. Only the
 * wording and the colour are picked. What is said stays true of their year.
 */

export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

/** One of `list`. `what` keeps two picks for the same person from going together. */
export const pickFor = <T>({ name, year }: { name: string; year: number }, what: string, list: readonly T[]): T =>
  list[Math.floor(hashSeed(`${what}|${name}|${year}|${what}`) * list.length) % list.length];

/** Other names for the same kind of year. Each is true whenever the first is. */
const TITLES: Record<string, string[]> = {
  "Chapter One": ["Hello World", "The First Page", "Opening Lines", "It Starts Here", "Warming Up", "To Be Continued", "Once Upon a Loop"],
  "The Night Shift": ["Past My Bedtime", "Lights Still On", "One More Before Bed"],
  "Before Breakfast": ["The Early Shift", "Good Morning Code"],
  "Weekends Only": ["Saturday and Sunday", "Never on a Weekday"],
  "The Weekend Edition": ["Weekend Plans", "Mostly Weekends"],
  "Closed on Sundays": ["Never on a Sunday", "Sundays Off"],
  "Until It Worked": ["One More Try", "Stubborn on Purpose"],
  "Third Time Lucky": ["Third Time's the Charm"],
  "The Hard Way": ["Hard Mode", "Uphill on Purpose"],
  "Even on Holidays": ["Holiday Homework"],
  "One Very Long Day": ["That One Day", "The Big Day"],
  "All or Nothing": ["In Big Bursts", "Go Big or Go Home"],
  "The January Plan": ["New Year New Me", "Resolution Season"],
  "A Strong Start": ["Fast off the Line"],
  "That Summer": ["Summer School", "Homework in the Heat"],
  "That Monsoon": ["The Rainy Season", "Rain Outside Code Inside"],
  "Better Late": ["Late Bloomer", "Fashionably Late"],
  "The Comeback": ["Back for More", "And I'm Back"],
  "Side by Side": ["Study Buddies", "Two of Us"],
  "Theory First": ["Read It First", "The Bookworm"],
  "The Long Run": ["Kept It Going", "Day After Day"],
  "Drop by Drop": ["Slow and Steady", "Little by Little"],
  "Whenever I Could": ["Here and There", "In Between Everything"],
  "Almost Every Day": ["Most Days"],
  "SQL and Other Stories": ["Mostly Tables"],
};
export const titleFor = (who: { name: string; year: number }, title: string) => pickFor(who, "stamp", [title, ...(TITLES[title] ?? [])]);

/** The same news in other words, with the same numbers. */
const HEADLINES: [RegExp, ...string[]][] = [
  [/^(.+) solves (\d[\d,]*), asks for more$/, "$1 solves $2, is not done yet", "$2 down, and $1 wants another", "$1 solves $2, keeps the pen out", "$1 takes on $2, beats every one"],
  [/^(.+) solves the first question, asks for more$/, "One down, and $1 wants another", "$1 solves the first one, keeps the pen out"],
  [/^(\d+ days?) of practice puts? (.+) on (?:the front page|page one)$/, "$2 makes the news with $1 of practice", "Stop the press: $2 has $1 of practice"],
  [/^(.+) has begun$/, "It is official: $1 has begun", "$1 opens the book", "$1 begins, and this paper is watching"],
  [/^(.+) has begun, and has not missed a day$/, "$1 has begun, no day missed so far"],
  [/^(.+) picks the hard ones, solves (\d[\d,]*)$/, "$1 goes looking for trouble, solves $2"],
  [/^(\d[\d,]*) times in (\d+), (.+) sat down to practise$/, "$3 turned up $1 times in $2 to practise"],
  [/^(\d+) days in a row, and (.+) is still going$/, "$2 is on $1 days in a row, and counting"],
  [/^(.+) practises past 10 pm on (\d+) nights, sleeps later$/, "$2 late nights: $1 practises past 10 pm"],
  [/^(.+) practises before 9 am on (\d+) days, by choice$/, "$2 early starts: $1 practises before 9 am"],
  [/^(.+) reads (\d+) lessons, questions to follow$/, "$1 reads $2 lessons, takes the long way in"],
  [/^(.+) presses Submit (\d[\d,]*) times, button survives$/, "$2 times $1 presses Submit, button holds"],
];
/** At most `longest` letters, or the headline stays as it is. */
export function headlineFor(who: { name: string; year: number }, headline: string, longest = 60): string {
  const [pattern, ...others] = HEADLINES.find(([p]) => p.test(headline)) ?? [];
  if (!pattern) return headline;
  return pickFor(who, "headline", [headline, ...others.map((o) => headline.replace(pattern, o)).filter((h) => h.length <= longest)]);
}
