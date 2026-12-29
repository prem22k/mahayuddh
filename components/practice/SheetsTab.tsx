"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreateListModal } from "@/components/modals/CreateListModal";
import { ElsewhereLog } from "@/components/practice/ElsewhereLog";
import { SheetIntro } from "@/components/practice/PracticeTabs";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { Progress, ruled, SheetHeading, sheetPad } from "@/components/ui/Paper";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { getAllLists, getSquadLists, type SquadList } from "@/lib/data/sheets";
import { getPinnedSheetProgress, PINNED_SHEETS } from "@/lib/data/sheetProgress";

const squadNames = (l: SquadList) => new Intl.ListFormat("en").format(l.squads.map((s) => s.name));

function ListRow({ slug, title, about, children }: { slug: string; title: string; about?: string | null; children?: React.ReactNode }) {
  return (
    <li>
      <Link href={`/sheets/${slug}`} className="group grid items-center gap-x-8 gap-y-2 py-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <span className="min-w-0">
          <span className="block text-base font-semibold leading-6 text-text-primary group-hover:text-pattern">{title}</span>
          {about && <span className="block text-sm leading-5 text-text-secondary">{about}</span>}
        </span>
        {children}
      </Link>
    </li>
  );
}

/** Ready-made lists with how far you are, your own lists, then questions solved on other sites. */
export function SheetsTab() {
  const { user } = useAuth();
  const router = useRouter();
  const invalidate = useInvalidate();
  const [creating, setCreating] = useState(false);
  // Counts come from the list itself and your own solved marks; when they can't be read the row shows none.
  const { data } = useCachedQuery(user ? ["pinned-sheet-progress"] : null, () => getPinnedSheetProgress(user!.id), { freshForMs: 5 * 60_000 });
  const mine = useCachedQuery(user ? ["my-lists"] : null, async () => (await getAllLists()).filter((l) => l.created_by === user!.id)).data;
  const shared = useCachedQuery(user ? ["squad-lists"] : null, getSquadLists).data ?? [];
  const fromSquads = shared.filter((l) => l.created_by !== user?.id);
  return (
    <>
      <SheetIntro>Well-known question lists. A question you solve anywhere on Mahayuddh is ticked off in every list it&apos;s on.</SheetIntro>
      <div className={sheetPad}>
        <ul className={ruled}>
          {PINNED_SHEETS.map((s) => {
            const p = data?.[s.slug];
            return (
              <ListRow key={s.slug} {...s}>
                {p && (
                  <span className="flex items-center gap-3">
                    <Progress value={p.solved} total={p.total} label={`${s.title} progress`} className="flex-1" />
                    <span className="w-[74px] text-right text-sm leading-5 text-text-secondary tnum">
                      {p.solved} of {p.total}
                    </span>
                  </span>
                )}
              </ListRow>
            );
          })}
        </ul>
      </div>
      {fromSquads.length > 0 && (
        <div className={`border-t border-hairline-strong ${sheetPad}`}>
          <SheetHeading title="From your squads" note="Lists your squad mates shared. Open one to see who solved what." />
          <ul className={`mt-4 ${ruled}`}>
            {fromSquads.map((l) => (
              <ListRow key={l.id} slug={l.slug} title={l.title} about={l.description}>
                <span className="text-sm leading-5 text-text-secondary [overflow-wrap:anywhere] sm:text-right">
                  {l.by}, {squadNames(l)}
                </span>
              </ListRow>
            ))}
          </ul>
        </div>
      )}
      {user && (
        <div className={`border-t border-hairline-strong ${sheetPad}`}>
          <SheetHeading
            title="Your own lists"
            note="Put the questions you want to do together, from any site, like the ones your college asks."
            aside={
              <Button variant="secondary" className="h-11 md:h-10" onClick={() => setCreating(true)}>
                Make a list
              </Button>
            }
          />
          {mine && mine.length > 0 && (
            <ul className={`mt-4 ${ruled}`}>
              {mine.map((l) => {
                const found = shared.find((s) => s.id === l.id);
                return (
                  <ListRow key={l.id} slug={l.slug} title={l.title} about={l.description}>
                    {found && <span className="text-sm leading-5 text-text-secondary [overflow-wrap:anywhere] sm:text-right">Shared with {squadNames(found)}</span>}
                  </ListRow>
                );
              })}
            </ul>
          )}
          <CreateListModal
            isOpen={creating}
            onClose={() => setCreating(false)}
            onSaved={(slug) => {
              void invalidate("my-lists");
              router.push(`/sheets/${slug}`);
            }}
          />
        </div>
      )}
      <div className={`border-t border-hairline-strong ${sheetPad}`}>
        <ElsewhereLog />
      </div>
    </>
  );
}
