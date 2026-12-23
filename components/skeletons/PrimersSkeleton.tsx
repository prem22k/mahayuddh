import { Skeleton } from "@/components/ui/States";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/** Section heading in primer pages: text-lg on a 26px line. */
function SectionHeading({ width }: { width: string }) {
  return <SkeletonLine className="h-[26px]" bar="h-4" width={width} />;
}

/**
 * /primers/[slug] while the primer loads: the reading column (breadcrumb,
 * jump chips on phones, header, the first sections) and the contents rail.
 */
export function PrimerSkeleton() {
  return (
    <div className="mx-auto max-w-[960px] lg:grid lg:grid-cols-[minmax(0,680px)_224px] lg:justify-center lg:gap-12">
      <LoadingStatus label="Loading lesson" />
      <div className="flex max-w-reading flex-col gap-8 md:gap-10" aria-hidden>
        <div className="flex flex-col gap-3">
          <SkeletonLine className="min-h-[44px] md:min-h-0" width="w-40" />
          <div className="-mx-4 flex items-center gap-2 overflow-hidden border-y border-hairline px-4 py-1 lg:hidden">
            <SkeletonLine className="h-4 w-9 shrink-0" bar="h-2.5" />
            <Repeat count={4}>
              {(i) => (
                <div key={i} className="flex min-h-[44px] shrink-0 items-center">
                  <Skeleton className="h-8 w-28 rounded-full" />
                </div>
              )}
            </Repeat>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-b border-hairline pb-8">
          <Skeleton className="h-6 w-24 rounded-xs" />
          <SkeletonLine className="h-[35px] md:h-[46px]" bar="h-7 md:h-9" width="w-4/5" />
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <SkeletonLine className="h-4" bar="h-2.5" width="w-56" />
            <div className="flex gap-2">
              <Skeleton className="h-11 w-44 rounded-md md:h-9" />
              <Skeleton className="h-11 w-20 rounded-md md:h-9" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <SectionHeading width="w-44" />
          <div className="mt-1 flex flex-col gap-2.5">
            <Repeat count={3}>
              {(i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg border border-hairline bg-surface p-3.5">
                  <Skeleton className="h-6 w-6 shrink-0 rounded-xs" />
                  <div className="flex-1 pt-0.5">
                    <SkeletonLine className="h-6" bar="h-3.5" width="w-full" />
                    <SkeletonLine className="h-6" bar="h-3.5" width={i === 1 ? "w-1/2" : "w-3/4"} />
                  </div>
                </div>
              )}
            </Repeat>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <SectionHeading width="w-36" />
          <div className="flex flex-col gap-2">
            <SkeletonLine className="h-6" bar="h-3.5" width="w-full" />
            <SkeletonLine className="h-6" bar="h-3.5" width="w-11/12" />
            <SkeletonLine className="h-6" bar="h-3.5" width="w-2/3" />
          </div>
        </div>
      </div>

      <div className="hidden lg:block" aria-hidden>
        <div className="flex flex-col gap-3">
          <SkeletonLine className="h-4" bar="h-2.5" width="w-24" />
          <div className="flex flex-col gap-2 border-l border-hairline pl-2">
            <Repeat count={6}>
              {(i) => <SkeletonLine key={i} className="h-7" bar="h-3" width={["w-32", "w-24", "w-20", "w-28"][i % 4]} />}
            </Repeat>
          </div>
        </div>
      </div>
    </div>
  );
}
