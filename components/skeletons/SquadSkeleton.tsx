import { Skeleton } from "@/components/ui/States";
import { ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/** InviteLink while the referral link is made: copy + share, then link activity. */
export function InviteLinkSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="flex items-stretch gap-2">
        <Skeleton className="h-11 flex-1 rounded-md" />
        <Skeleton className="h-11 w-20 shrink-0 rounded-md" />
      </div>
      <SkeletonLine className="h-5" bar="h-3" width="w-44" />
    </div>
  );
}

/**
 * Squad hub (/squad) while the squad loads: folder tabs, the sheet's name
 * strip, then the Today tab (streak and week table, links on the side page).
 */
export function SquadSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px]">
      <LoadingStatus label="Loading squad" />
      <div aria-hidden>
        <div className="flex items-end gap-1 md:gap-1.5 md:pl-6">
          <Repeat count={3}>
            {(i) => <Skeleton key={i} className="h-[52px] flex-1 rounded-b-none rounded-t-lg md:w-32 md:flex-none" />}
          </Repeat>
        </div>
        <div className={sheetCls}>
          <div className="border-b border-hairline-strong px-4 py-5 sm:px-8">
            <SkeletonLine className="h-[34px] md:h-10" bar="h-7" width="w-56 max-w-full" />
            <SkeletonLine className="mt-1 h-5" bar="h-3" width="w-64 max-w-full" />
          </div>
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className={sheetPad}>
              <SkeletonLine className="h-7" bar="h-4" width="w-48" />
              <SkeletonLine className="mt-1 h-6" bar="h-3" width="w-72 max-w-full" />
              <div className={`mt-5 ${ruled}`}>
                <Repeat count={4}>
                  {(i) => (
                    <div key={i} className="flex items-center justify-between gap-4 py-3">
                      <SkeletonLine className="h-5" bar="h-3" width="w-24" />
                      <Skeleton className="h-3 w-48 max-w-[55%] rounded-xs" />
                    </div>
                  )}
                </Repeat>
              </div>
              <Skeleton className="mt-6 h-12 w-52 rounded-md" />
            </div>
            <div className="border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 md:py-8 lg:border-l lg:border-t-0 lg:px-6">
              <SkeletonLine className="mb-3 h-7" bar="h-4" width="w-40" />
              <div className={ruled}>
                <Repeat count={2}>
                  {(i) => (
                    <div key={i} className="py-3">
                      <SkeletonLine className="h-6" bar="h-3" width="w-32" />
                    </div>
                  )}
                </Repeat>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
