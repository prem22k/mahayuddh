import { Skeleton } from "@/components/ui/States";
import { sheetCls } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonHeading, SkeletonLine } from "./parts";

/** Ruled notification rows, while the history loads. */
export function NotificationRowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-hairline" aria-hidden>
      <Repeat count={count}>
        {(i) => (
          <div key={i} className="flex gap-3 px-4 py-3 sm:px-8">
            <Skeleton className="mt-2 h-2 w-2 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <SkeletonLine className="h-6" width={i % 2 ? "w-1/2" : "w-2/3"} />
              <SkeletonLine className="h-5" bar="h-2.5" width="w-4/5" />
            </div>
            <SkeletonLine className="h-6" bar="h-2.5" width="w-6" />
          </div>
        )}
      </Repeat>
    </div>
  );
}

/** The whole /notifications route. */
export function NotificationsSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-reading flex-col gap-4">
      <LoadingStatus label="Loading notifications" />
      <SkeletonHeading crumb="w-14" title="w-52" subtitle="w-72 max-w-full" />
      <div className={`${sheetCls} rounded-lg`} aria-hidden>
        <div className="px-4 pt-4 sm:px-8">
          <SkeletonLine className="h-7" bar="h-4" width="w-20" />
        </div>
        <NotificationRowsSkeleton count={4} />
      </div>
    </div>
  );
}
