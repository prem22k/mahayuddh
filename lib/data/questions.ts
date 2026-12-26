import type { QuestionPage } from "@/lib/questions";

export type QuestionResult = QuestionPage & { solvedKeys: string[]; partial: boolean };

export async function getQuestionPage(params: string): Promise<QuestionResult> {
  const res = await fetch(`/api/questions?${params}`);
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(res.status === 400 && body?.error ? body.error : "Couldn't load the questions. Try again.");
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
