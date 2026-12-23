import { Skeleton } from "@/components/ui/States";
import { ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonLine, SkeletonTabs } from "./parts";

/** /sheets/[slug] while the list loads: heading and progress, tabs, then the sheet of topics. */
export function SheetSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px] space-y-5">
      <LoadingStatus label="Loading list" />
      <div aria-hidden>
        <SkeletonLine className="h-5" bar="h-3" width="w-32" />
        <SkeletonLine className="h-[34px]" bar="h-7" width="w-56 max-w-full" />
        <SkeletonLine className="mt-2 h-5" bar="h-3.5" width="w-80 max-w-full" />
        <Skeleton className="mt-2 h-1.5 max-w-[420px] rounded-full" />
      </div>
      <div aria-hidden>
        <SkeletonTabs />
        <div className={cn(sheetCls, sheetPad)}>
          <div className="flex flex-col gap-3 md:flex-row md:justify-between">
            <Skeleton className="h-11 rounded-md md:h-10 md:w-[320px]" />
            <Skeleton className="h-11 w-64 rounded-md md:h-8" />
          </div>
          <div className={cn(ruled, "mt-5")}>
            <Repeat count={7}>
              {(i) => (
                <div key={i} className="flex min-h-[56px] items-center justify-between gap-3">
                  <SkeletonLine className="h-6 flex-1" bar="h-4" width={i % 2 ? "w-40" : "w-56"} />
                  <SkeletonLine className="h-4 w-12" bar="h-3" />
                </div>
              )}
            </Repeat>
          </div>
        </div>
      </div>
    </div>
  );
}
