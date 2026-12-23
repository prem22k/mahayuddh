import { Skeleton } from "@/components/ui/States";
import { ruled, sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * Profile & settings (/profile) while auth resolves. Shared by
 * app/profile/loading.tsx and the page: the title, the contents list and the
 * ruled rows of the first tab.
 */

function Row() {
  return (
    <div className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <SkeletonLine className="h-6" width="w-28" />
        <SkeletonLine className="h-5" bar="h-2.5" width="w-52 max-w-full" />
      </div>
      <Skeleton className="h-11 w-24 rounded-md md:h-9" />
    </div>
  );
}

/** The squad rows, inside the Squads section. */
export function ProfileSquadsSkeleton() {
  return (
    <div className="divide-y divide-hairline" aria-hidden>
      <Repeat count={2}>{(i) => <Row key={i} />}</Repeat>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px] pb-8 md:pb-16">
      <LoadingStatus label="Loading your profile" />
      <SkeletonLine className="h-[34px] md:h-[41px]" bar="h-7" width="w-72 max-w-full" />
      <div className="mt-5 rounded-lg border border-hairline-strong bg-surface shadow-lifted lg:grid lg:grid-cols-[232px_minmax(0,1fr)]" aria-hidden>
        <div className="flex gap-2 overflow-hidden border-b border-hairline px-4 py-2 sm:px-8 lg:flex-col lg:rounded-l-lg lg:border-b-0 lg:border-r lg:border-hairline-strong lg:bg-surface-raised lg:py-6 lg:pl-4 lg:pr-4">
          <Repeat count={5}>{(i) => <Skeleton key={i} className="h-11 w-24 shrink-0 rounded-md lg:w-full" />}</Repeat>
        </div>
        <div className={cn("min-w-0", sheetPad, "lg:px-10")}>
          <SkeletonLine className="h-7" bar="h-5" width="w-24" />
          <div className={cn(ruled, "mt-4")}>
            <div className="flex items-center gap-4 py-4">
              <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
              <div>
                <SkeletonLine className="h-6" width="w-32" />
                <SkeletonLine className="h-5" bar="h-2.5" width="w-44" />
              </div>
            </div>
            <Repeat count={3}>{(i) => <Row key={i} />}</Repeat>
          </div>
        </div>
      </div>
    </div>
  );
}
