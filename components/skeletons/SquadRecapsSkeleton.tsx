import { Skeleton } from "@/components/ui/States";
import { sheetCls } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * Weekly recaps list (/squad/[id]/recaps) while it loads. Shared by the
 * route's loading.tsx and the page's own loading branch.
 */
export function SquadRecapsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[760px] pb-8">
      <LoadingStatus label="Loading recaps" />
      <div aria-hidden>
        <SkeletonLine className="h-11 md:h-5" bar="h-3" width="w-24" />
        <div className={`${sheetCls} mt-2`}>
          <div className="px-4 py-6 sm:px-8 md:py-8">
            <SkeletonLine className="h-[34px] md:h-10" bar="h-7" width="w-56" />
            <SkeletonLine className="mt-2 h-6" bar="h-3.5" width="w-4/5" />
            <Skeleton className="mt-5 h-12 w-full rounded-md sm:w-56" />
          </div>
          <div className="border-t border-hairline-strong px-4 py-6 sm:px-8">
            <SkeletonLine className="h-7" bar="h-5" width="w-32" />
            <div className="mt-3 divide-y divide-hairline border-y border-hairline">
              <Repeat count={3}>
                {(i) => (
                  <div key={i} className="py-3">
                    <SkeletonLine className="h-6" bar="h-3.5" width="w-40" />
                    <SkeletonLine className="h-5" bar="h-3" width="w-3/4" />
                  </div>
                )}
              </Repeat>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
