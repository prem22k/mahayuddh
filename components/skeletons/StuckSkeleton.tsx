import { Skeleton } from "@/components/ui/States";
import { sheetCls } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonHeading, SkeletonLine } from "./parts";

/** StuckBoard while requests load: two tabs, ruled rows and the steps beside them. */
export function StuckBoardSkeleton() {
  return (
    <div aria-hidden>
      <div className="flex items-end gap-1 md:gap-1.5 md:pl-6">
        <Repeat count={2}>{(i) => <Skeleton key={i} className="h-[52px] flex-1 rounded-b-none rounded-t-lg md:w-36 md:flex-none" />}</Repeat>
      </div>
      <div className={`${sheetCls} lg:grid lg:grid-cols-[minmax(0,1fr)_300px]`}>
        <div className="min-w-0 divide-y divide-hairline">
          <Repeat count={3}>
            {(i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-4 sm:px-8">
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1">
                  <SkeletonLine className="h-6" bar="h-3.5" width={i % 2 ? "w-1/2" : "w-2/3"} />
                  <SkeletonLine className="h-5" bar="h-2.5" width="w-44 max-w-full" />
                </div>
                <Skeleton className="h-10 w-16 shrink-0 rounded-md" />
              </div>
            )}
          </Repeat>
        </div>
        <div className="border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 lg:border-l lg:border-t-0 lg:px-6 lg:py-8">
          <SkeletonLine className="h-7" bar="h-4" width="w-32" />
          <div className="mt-3 divide-y divide-hairline border-y border-hairline">
            <Repeat count={4}>
              {(i) => (
                <div key={i} className="py-3">
                  <SkeletonLine className="h-6" width="w-28" />
                  <SkeletonLine className="h-5" bar="h-2.5" width="w-4/5" />
                </div>
              )}
            </Repeat>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The whole /stuck route: breadcrumb heading plus the board. */
export function StuckSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4">
      <LoadingStatus label="Loading requests" />
      <SkeletonHeading crumb="w-20" title="w-56" subtitle="w-72 max-w-full" />
      <StuckBoardSkeleton />
    </div>
  );
}
