import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/** The approach sheet's shape: title and author, the idea, ruled rows, actions. */
export function ApproachSheetSkeleton() {
  return (
    <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted" aria-hidden>
      <div className="space-y-3 px-4 py-6 sm:px-8 md:py-8">
        <SkeletonLine className="h-10" bar="h-7" width="w-64 max-w-full" />
        <SkeletonLine className="h-6" bar="h-3" width="w-48" />
        <SkeletonLine className="h-8" bar="h-3" width="w-56 max-w-full" />
      </div>
      <div className="border-t border-hairline-strong px-4 py-5 sm:px-8 md:py-6">
        <SkeletonLine className="h-7" bar="h-4" width="w-24" />
        <SkeletonLine className="mt-3 h-[30px]" bar="h-4" width="w-full" />
        <SkeletonLine className="h-[30px]" bar="h-4" width="w-3/5" />
      </div>
      <div className="border-t border-hairline-strong px-4 py-5 sm:px-8 md:py-6">
        <SkeletonLine className="h-7" bar="h-4" width="w-32" />
        <div className="mt-3 divide-y divide-hairline border-y border-hairline">
          <Repeat count={3}>
            {(i) => (
              <div key={i} className="py-3">
                <SkeletonLine className="h-6" bar="h-3" width={i % 2 ? "w-2/3" : "w-1/2"} />
              </div>
            )}
          </Repeat>
        </div>
      </div>
    </div>
  );
}

/** /approach/[id] while the write-up loads. */
export function ApproachSkeleton() {
  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-4">
      <LoadingStatus label="Loading approach" />
      <SkeletonLine className="min-h-[44px] md:min-h-0" width="w-64 max-w-full" />
      <ApproachSheetSkeleton />
    </div>
  );
}
