import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Where to go after "Code from zero": questions that are no bigger than its lessons. */
export function EasyStartRow({ count }: { count: number }) {
  return (
    <Link href="/practice/all?topic=easy-start" className="group flex min-h-[52px] items-center justify-between gap-4 py-3.5 font-sans">
      <span className="min-w-0">
        <span className="block text-base font-semibold leading-6 text-text-primary group-hover:text-pattern tnum">{count.toLocaleString("en-US")} tiny questions</span>
        <span className="block text-[15px] leading-6 text-text-secondary">On AtCoder you read the input and print the answer, just like in these lessons.</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-text-tertiary" strokeWidth={1.75} aria-hidden />
    </Link>
  );
}
