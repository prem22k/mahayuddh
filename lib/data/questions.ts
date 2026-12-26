import { MAX_KEYS, type QuestionPage, type QuestionRow } from "@/lib/questions";

export type QuestionResult = QuestionPage & { solvedKeys: string[]; partial: boolean };

export async function getQuestionPage(params: string): Promise<QuestionResult> {
  // A dropped connection rejects with the browser's own words, which the page would show.
  const res = await fetch(`/api/questions?${params}`).catch(() => null);
  const body = await res?.json().catch(() => null);
  if (!res?.ok || !body) throw new Error(res?.status === 400 && body?.error ? body.error : "Couldn't load the questions. Try again.");
  return body as QuestionResult;
}

/**
 * The first `pages` pages as one list.
 * shortcut: asks for every shown page again on "show more"; fetch only the new one if people page deep.
 */
export async function getQuestions(params: string, pages = 1): Promise<QuestionResult> {
  const all = await Promise.all(
    Array.from({ length: pages }, (_, i) => getQuestionPage(`${params}${params ? "&" : ""}page=${i + 1}`))
  );
  return { ...all[0], rows: all.flatMap((p) => p.rows), solvedKeys: all.flatMap((p) => p.solvedKeys) };
}

/** The library's rows for these keys, in the same order. Keys it doesn't know are left out. */
export async function getQuestionsByKeys(keys: string[]): Promise<QuestionRow[]> {
  const groups = Array.from({ length: Math.ceil(keys.length / MAX_KEYS) }, (_, i) => keys.slice(i * MAX_KEYS, (i + 1) * MAX_KEYS));
  const all = await Promise.all(
    groups.map(async (group) => {
      const res = await fetch(`/api/questions?keys=${group.join(",")}`);
      const body = await res.json().catch(() => null);
      if (!res.ok || !body) throw new Error("Couldn't load the questions. Try again.");
      return body.rows as QuestionRow[];
    })
  );
  return all.flat();
}
