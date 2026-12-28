import { pickFor } from "../../lib/personal.ts";
import { solvedCount, type Rewind } from "../../lib/rewind.ts";
import { sayDays } from "@/components/rewind/words";

/** What is said to be going on while the cards are made, each person with their own nonsense. The numbers in it are theirs. */
export function jobsFor(r: Rewind): string[] {
  const days = sayDays(r.present);
  // LeetCode didn't answer this time: then there is no scoreboard for days alone.
  const runs = (solvedCount(r) || (r.leetcode === "failed" ? 0 : r.present)).toLocaleString("en-IN");
  const say = (what: string, ...list: string[]) => pickFor(r, what, list);
  return [
    say("counting", `Counting your ${days}`, `Counting ${days}, twice`, `Counting ${days} on fingers`),
    say("tailor", "Asking a tailor for a colour", "Fighting over the colour", "Holding cloth up to the light", "Ironing the cover"),
    say("naming", "Arguing about the title", "Throwing out nine bad titles", "Asking a librarian for a title", "Reading titles out loud"),
    ...(runs === "0" ? [] : [say("scorer", "Waking up the scorer", `Nailing ${runs} to the board`, `Shouting "${runs}" at the scorer`, "Looking for the ladder")]),
    say("printer", "Warming up the printing press", "Begging for the front page", "Chasing the paper boy", "Yelling stop the press"),
    say("drying", "Blowing on the ink", "Waiting for the glue to dry", "Dusting off the crumbs", "Checking the spelling"),
  ];
}
