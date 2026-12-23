import { ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import { Skeleton } from "@/components/ui/States";
import { LoadingStatus, Repeat } from "./parts";

/** Challenge rows (ChallengeRow) while the inbox loads. */
export function ChallengeListSkeleton() {
  return (
    <div className={ruled} aria-hidden>
      <Repeat count={4}>
        {(i) => (
          <div key={i} className="flex flex-col gap-3 py-3.5 md:flex-row md:items-center md:gap-6">
            <div className="min-w-0 flex-1">
              <Skeleton className={i % 2 ? "h-6 w-1/2" : "h-6 w-2/3"} />
              <Skeleton className="mt-1.5 h-4 w-3/4" />
            </div>
            <Skeleton className="h-11 w-40 rounded-md md:h-10" />
          </div>
        )}
      </Repeat>
    </div>
  );
}

/** The whole /challenges route: tabs, the strip with the new-challenge button, rows. */
export function ChallengesSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px]">
      <LoadingStatus label="Loading challenges" />
      <div className="-mb-px flex items-end gap-1 md:gap-1.5 md:pl-6" aria-hidden>
        <Repeat count={4}>{(i) => <Skeleton key={i} className="h-11 w-24 rounded-b-none md:h-14" />}</Repeat>
      </div>
      <div className={sheetCls} aria-hidden>
        <div className="flex flex-col gap-4 border-b border-hairline-strong px-4 py-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-6 w-80 max-w-full" />
          <Skeleton className="h-11 w-40 rounded-md" />
        </div>
        <div className={sheetPad}>
          <ChallengeListSkeleton />
        </div>
      </div>
    </div>
  );
}
