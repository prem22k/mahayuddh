import { Skeleton } from "@/components/ui/States";
import { ruled, sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/** /patterns/[topic]: crumbs and heading, then the sheet of questions. */
export function PatternHubSkeleton() {
  return (
    <div className="mx-auto max-w-[880px] space-y-5">
      <LoadingStatus label="Loading pattern" />
      <div aria-hidden>
        <SkeletonLine className="h-5" bar="h-3" width="w-20" />
        <SkeletonLine className="h-[34px]" bar="h-7" width="w-56 max-w-full" />
        <SkeletonLine className="mt-1 h-6" bar="h-3.5" width="w-96 max-w-full" />
      </div>
      <div className={cn("rounded-lg border border-hairline-strong bg-surface shadow-lifted", sheetPad)} aria-hidden>
        <SkeletonLine className="h-7" bar="h-5" width="w-36" />
        <Skeleton className="mt-4 h-11 w-72 max-w-full rounded-md md:h-8" />
        <div className={cn(ruled, "mt-4")}>
          <Repeat count={6}>
            {(i) => (
              <div key={i} className="flex min-h-[60px] items-center gap-3">
                <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
                <SkeletonLine className="h-6 flex-1" bar="h-4" width={i % 2 ? "w-1/3" : "w-1/2"} />
                <SkeletonLine className="h-4 w-12" bar="h-3" />
              </div>
            )}
          </Repeat>
        </div>
      </div>
    </div>
  );
}
