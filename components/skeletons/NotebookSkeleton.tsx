import { Skeleton } from "@/components/ui/States";
import { ruled, sheetCls } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonLine, SkeletonTabs } from "./parts";

/** /notebook while loading: tabs, then the open book (list on the left, note on the right). */
export function NotebookSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px]">
      <LoadingStatus label="Loading notebook" />
      <SkeletonTabs count={4} />
      <div className={cn(sheetCls, "lg:grid lg:min-h-[520px] lg:grid-cols-[320px_minmax(0,1fr)]")} aria-hidden>
        <div className="px-4 py-5 lg:rounded-bl-lg lg:border-r lg:border-hairline-strong lg:bg-surface-raised">
          <Skeleton className="h-11 w-full rounded-md md:h-10" />
          <Skeleton className="mt-3 h-11 w-full rounded-md md:h-10" />
          <div className={cn(ruled, "mt-3")}>
            <Repeat count={4}>
              {(i) => (
                <div key={i} className="py-3">
                  <SkeletonLine className="h-6" bar="h-4" width={i % 2 ? "w-1/2" : "w-3/4"} />
                  <SkeletonLine className="h-5" bar="h-3" width="w-2/5" />
                </div>
              )}
            </Repeat>
          </div>
        </div>
        <div className="hidden px-10 py-8 lg:block">
          <SkeletonLine className="h-8" bar="h-6" width="w-2/3" />
          <SkeletonLine className="mt-1 h-5" bar="h-3" width="w-48" />
          <div className="mt-5 space-y-2 border-t border-hairline pt-5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
