import { Skeleton } from "@/components/ui/States";
import { sheetCls } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/** The sheet of /contests: the site filter, the next one, then ruled rows. */
export function ContestsSheetSkeleton() {
  return (
    <div className={`${sheetCls} rounded-lg`} aria-hidden>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-hairline-strong px-4 py-3 sm:px-8">
        <Skeleton className="h-11 w-32 md:h-10" />
        <SkeletonLine className="h-6 w-40" width="w-full" />
      </div>
      <div className="px-4 py-6 sm:px-8 md:py-8">
        <SkeletonLine className="h-9" bar="h-6" width="w-4/5 max-w-md" />
        <SkeletonLine className="mt-2 h-6" width="w-3/4 max-w-sm" />
        <Skeleton className="mt-5 h-12 w-56" />
      </div>
      <div className="divide-y divide-hairline border-t border-hairline-strong">
        <Repeat count={4}>
          {(i) => (
            <div key={i} className="flex gap-3 px-4 py-3 sm:px-8 md:pl-[248px]">
              <SkeletonLine className="h-6 w-[68px] shrink-0" width="w-14" />
              <div className="min-w-0 flex-1">
                <SkeletonLine className="h-6" width={i % 2 ? "w-1/2" : "w-2/3"} />
                <SkeletonLine className="h-5" bar="h-2.5" width="w-2/5" />
              </div>
              <Skeleton className="h-11 w-11 shrink-0" />
            </div>
          )}
        </Repeat>
      </div>
    </div>
  );
}

/** The whole /contests route. */
export function ContestsSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4">
      <LoadingStatus label="Loading contests" />
      <SkeletonLine className="h-[34px] md:hidden" bar="h-7" width="w-40" />
      <ContestsSheetSkeleton />
    </div>
  );
}
