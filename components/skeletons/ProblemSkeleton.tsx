import { Skeleton } from "@/components/ui/States";
import { sheetCls, sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonHeading, SkeletonLine, SkeletonRow } from "./parts";

/** /practice/[slug] while it loads: heading, the "what next" sheet, then the tabbed sheet. */
export function ProblemSkeleton() {
  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-5">
      <LoadingStatus label="Loading question" />
      <SkeletonHeading crumb="w-40" title="w-2/3 max-w-sm" titleLine="h-10" subtitle="w-64" />
      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted" aria-hidden>
        <div className={cn("flex flex-col gap-4", sheetPad)}>
          <SkeletonLine className="h-7" bar="h-4" width="w-56" />
          <SkeletonLine width="w-2/3" />
          <Skeleton className="h-12 w-full rounded-md sm:w-64" />
          <Skeleton className="h-11 w-full rounded-md" />
        </div>
      </div>
      <div aria-hidden>
        <div className="flex items-end gap-1 md:pl-6">
          <Repeat count={4}>{(i) => <Skeleton key={i} className="h-[52px] flex-1 rounded-t-lg md:w-32 md:flex-none" />}</Repeat>
        </div>
        <div className={cn(sheetCls, sheetPad)}>
          <Repeat count={3}>{(i) => <SkeletonRow key={i} lead={null} trail="h-4 w-12" className="rounded-none border-x-0 border-t-0 bg-transparent px-0 md:px-0" />}</Repeat>
        </div>
      </div>
    </div>
  );
}
