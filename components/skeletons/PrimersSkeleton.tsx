import { Skeleton } from "@/components/ui/States";
import { LoadingStatus } from "./parts";

/** /primers/[slug] while the lesson loads: title, level tabs, the sheet and the contents list. */
export function PrimerSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px] lg:grid lg:grid-cols-[minmax(0,776px)_208px] lg:justify-center lg:gap-10">
      <LoadingStatus label="Loading lesson" />
      <div className="flex min-w-0 flex-col gap-6" aria-hidden>
        <Skeleton className="h-4 w-56" />
        <div>
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="mt-3 h-4 w-64" />
        </div>
        <div>
          <Skeleton className="h-14 w-full max-w-[420px] rounded-b-none md:ml-6" />
          <div className="flex flex-col gap-10 rounded-b-lg border border-hairline-strong bg-surface px-4 py-8 shadow-lifted sm:px-8 md:rounded-lg md:px-12 md:py-12">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="h-6 w-52" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="hidden flex-col gap-3 lg:flex" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-4 w-36" />
        ))}
      </div>
    </div>
  );
}
