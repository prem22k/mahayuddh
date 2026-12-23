import { Skeleton } from "@/components/ui/States";
import { sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonHeading, SkeletonLine } from "./parts";

/** /practice/[slug]/compare while it loads: heading, table of times, two write-ups. */
export function CompareSkeleton() {
  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-5">
      <LoadingStatus label="Loading comparison" />
      <SkeletonHeading crumb="w-40" title="w-2/3 max-w-md" titleLine="h-10" subtitle="w-48" />
      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted" aria-hidden>
        <div className={cn("space-y-4", sheetPad)}>
          <Repeat count={4}>{(i) => <SkeletonLine key={i} className="h-9" width={i ? "w-full" : "w-40"} />}</Repeat>
        </div>
        <div className="grid border-t border-hairline-strong md:grid-cols-2">
          <Repeat count={2}>
            {(i) => (
              <div key={i} className={cn("space-y-3", sheetPad)}>
                <SkeletonLine className="h-7" bar="h-4" width="w-32" />
                <SkeletonLine />
                <SkeletonLine width="w-2/3" />
                <Skeleton className="h-32 w-full rounded-md" />
              </div>
            )}
          </Repeat>
        </div>
      </div>
    </div>
  );
}
