import { ruled, sheetPad } from "@/components/ui/Paper";
import { Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

const list = cn(ruled, "mt-3");

/** A profile (/profile and /u/[username]) while the server reads it: the same sheet as ProfileSheet. */
export function PublicProfileSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px]">
      <LoadingStatus label="Loading the profile" />
      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted" aria-hidden>
        <div className={cn(sheetPad, "min-h-[262px] sm:min-h-[228px] md:min-h-[244px]")}>
          <SkeletonLine className="h-[34px] md:h-[41px]" bar="h-7" width="w-56 max-w-full" />
          <SkeletonLine className="mt-3 h-5" width="w-44" />
          <Skeleton className="mt-4 h-11 w-[156px] rounded-md md:h-10 md:w-28" />
        </div>
        <div className="border-t border-hairline-strong xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className={sheetPad}>
            <SkeletonLine className="h-7 md:h-9" bar="h-6" width="w-4/5" />
            <SkeletonLine className="mt-5" bar="h-2.5" />
            <div className="max-w-[640px] divide-y divide-hairline border-y border-hairline">
              <Repeat count={12}>{(i) => <SkeletonLine key={i} bar="h-2.5" width="w-6" />}</Repeat>
            </div>
          </div>
          <div className="rounded-b-lg border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 md:py-8 xl:rounded-bl-none xl:border-l xl:border-t-0 xl:px-6 [&_.skeleton]:bg-surface-overlay">
            <SkeletonLine className="h-7" bar="h-5" width="w-40" />
            <div className={list}>
              <Repeat count={3}>{(i) => <SkeletonLine key={i} className="h-[45px]" />}</Repeat>
            </div>
            <SkeletonLine className="mt-8 h-7" bar="h-5" width="w-36" />
            <div className={list}>
              <Repeat count={2}>{(i) => <SkeletonLine key={i} className="h-[45px]" />}</Repeat>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
