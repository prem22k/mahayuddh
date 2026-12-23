import { ruled } from "@/components/ui/Paper";
import { Skeleton } from "@/components/ui/States";
import { LoadingStatus } from "./parts";

/** Arena (/home) while today's question loads: the same open book, unwritten. */
export function ArenaSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px]">
      <LoadingStatus label="Loading today's question" />
      <div className="overflow-hidden rounded-lg border border-hairline-strong bg-surface shadow-lifted" aria-hidden>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_336px]">
          <div className="flex min-h-[360px] flex-col justify-center gap-6 px-4 py-7 sm:px-8 lg:px-10 lg:py-11">
            <Skeleton className="h-5 w-72 max-w-full" />
            <div>
              <Skeleton className="h-10 w-4/5" />
              <Skeleton className="mt-3 h-5 w-52" />
            </div>
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-12 w-60" />
          </div>
          <div className="border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 lg:border-l lg:border-t-0 lg:px-7 lg:py-9">
            <Skeleton className="h-6 w-36 bg-surface-overlay" />
            <div className={`mt-3 ${ruled}`}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="py-3.5">
                  <Skeleton className="h-5 w-3/4 bg-surface-overlay" />
                  <Skeleton className="mt-1.5 h-4 w-1/2 bg-surface-overlay" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
