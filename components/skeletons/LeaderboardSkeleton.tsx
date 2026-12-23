import { ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import { Skeleton } from "@/components/ui/States";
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

/** The whole /leaderboard route. */
export function LeaderboardSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px]">
      <LoadingStatus label="Loading leaderboard" />
      <div className="-mb-px flex items-end gap-1 md:gap-1.5 md:pl-6" aria-hidden>
        <Repeat count={3}>{(i) => <Skeleton key={i} className="h-11 w-28 rounded-b-none md:h-14" />}</Repeat>
      </div>
      <div className={sheetCls} aria-hidden>
        <div className="flex flex-col gap-3 border-b border-hairline-strong px-4 py-5 sm:px-8 md:flex-row md:justify-between">
          <Skeleton className="h-11 w-52 rounded-md" />
          <Skeleton className="h-11 w-full rounded-md md:w-64" />
        </div>
        <div className={sheetPad}>
          <BoardRowsSkeleton />
        </div>
      </div>
    </div>
  );
}
