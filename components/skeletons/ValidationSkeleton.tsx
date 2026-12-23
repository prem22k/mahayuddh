import { Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/utils";
import { sheetPad } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * Quality gates (/validation). ValidationBoardSkeleton is the page's first-read
 * branch, ValidationStatusSkeleton holds the status line's slot, and
 * ValidationSkeleton is the whole route (loading.tsx, and while auth resolves).
 */
export function ValidationStatusSkeleton() {
  return (
    <div aria-hidden>
      <SkeletonLine className="h-6" bar="h-3" width="w-3/4" />
    </div>
  );
}

/** The gates and review tables, as ruled rows. */
export function ValidationBoardSkeleton() {
  return (
    <>
      <LoadingStatus label="Reading the gates" />
      <Repeat count={2}>
        {(section) => (
          <div key={section} className={cn(sheetPad, "border-t border-hairline-strong")} aria-hidden>
            <SkeletonLine className="h-7" bar="h-4" width="w-40" />
            <div className="mt-4 divide-y divide-hairline border-y border-hairline">
              <Repeat count={4}>
                {(i) => (
                  <div key={i} className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <SkeletonLine className="h-6" bar="h-3" width="w-40" />
                      <SkeletonLine className="h-5" bar="h-2.5" width="w-3/4" />
                    </div>
                    <Skeleton className="h-5 w-12" />
                  </div>
                )}
              </Repeat>
            </div>
          </div>
        )}
      </Repeat>
    </>
  );
}

/** The whole route: title, then the sheet. */
export function ValidationSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px] pb-12">
      <div aria-hidden className="mb-4">
        <SkeletonLine className="h-[44px] md:h-5" bar="h-3" width="w-12" />
        <SkeletonLine className="h-[42px] md:h-[51px]" bar="h-7" width="w-52" />
      </div>
      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">
        <div className={sheetPad} aria-hidden>
          <SkeletonLine className="h-6" bar="h-3" width="w-full max-w-xl" />
          <Skeleton className="mt-4 h-11 w-full rounded-md md:w-[240px]" />
        </div>
        <ValidationBoardSkeleton />
      </div>
    </div>
  );
}
