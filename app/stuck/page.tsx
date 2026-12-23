import { Suspense } from "react";
import { StuckBoard } from "@/components/battle/StuckBoard";
import { Crumbs } from "@/components/learn/Crumbs";
import { StuckBoardSkeleton } from "@/components/skeletons/StuckSkeleton";

export const metadata = {
  title: "Stuck requests | Mahayuddh",
  description: "Help at the level someone asked for, no more.",
};

/**
 * The Stuck ladder surface (09).
 *
 * Reachable from the dock's "Stuck?" button and the feed. Asking for help is
 * a thing you do while solving; this page is where the squad answers.
 */
export default function StuckPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4">
      <Crumbs trail={[["Practice", "/practice"]]} />
      <div>
        <h1 className="font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]">
          Stuck requests
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-text-secondary">Help at the level someone asked for, no more.</p>
      </div>

      <Suspense fallback={<StuckBoardSkeleton />}>
        <StuckBoard />
      </Suspense>
    </div>
  );
}
