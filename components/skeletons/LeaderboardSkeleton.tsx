import { ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import { Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat } from "./parts";

/** Table rows while standings load. */
export function BoardRowsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={ruled} aria-hidden>
      <Repeat count={count}>
        {(i) => (
          <div key={i} className="flex h-16 items-center gap-4">
            <Skeleton className="h-5 w-6" />
            <div className="min-w-0 flex-1">
              <Skeleton className={`h-5 ${["w-28", "w-24", "w-32", "w-20"][i % 4]}`} />
            </div>
            <Skeleton className="h-5 w-12" />
          </div>
        )}
      </Repeat>
    </div>
  );
}

/** The line about you, with its button. */
export function AboutYouSkeleton() {
  return (
    <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between" aria-hidden>
      <div className="w-full space-y-2">
        <Skeleton className="h-[68px] w-full max-w-72 sm:h-[34px]" />
        <Skeleton className="h-5 w-full max-w-56" />
      </div>
      <Skeleton className="h-11 w-40 shrink-0 rounded-md" />
    </div>
  );
}

/** The whole /leaderboard route. */
export function LeaderboardSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px]">
      <LoadingStatus label="Loading leaderboard" />
      <div className="-mb-px flex items-end gap-1 md:gap-1.5 md:pl-6" aria-hidden>
        <Repeat count={2}>{(i) => <Skeleton key={i} className="h-11 w-28 rounded-b-none md:h-14" />}</Repeat>
      </div>
      <div className={cn(sheetCls, "xl:grid xl:grid-cols-[minmax(0,1fr)_320px]")} aria-hidden>
        <div className={cn(sheetPad, "min-w-0")}>
          <AboutYouSkeleton />
          <Skeleton className="mb-3 mt-6 h-11 w-56 rounded-md" />
          <BoardRowsSkeleton />
        </div>
        <div className="space-y-4 border-t border-hairline-strong px-4 py-6 sm:px-8 md:py-8 xl:border-l xl:border-t-0 xl:px-6">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  );
}
