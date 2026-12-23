import { Skeleton } from "@/components/ui/States";
import { ruled, sheetPad } from "@/components/ui/Paper";

/** The sheet under the Practice tabs while a tab loads. */
export default function PracticeLoading() {
  return (
    <div className={sheetPad} role="status" aria-label="Loading">
      <Skeleton className="h-6 w-48" />
      <div className={`mt-4 ${ruled}`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="py-3.5">
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="mt-1.5 h-4 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
