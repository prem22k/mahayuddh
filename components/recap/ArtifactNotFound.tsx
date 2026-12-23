import Link from "next/link";
import { sheetCls, sheetPad } from "@/components/ui/Paper";
import { ArtifactFrame } from "./ArtifactChrome";

/**
 * 404 for a shared link: the thing or its squad is gone. Rendered by the
 * route's not-found boundary, so the response stays a 404.
 */
export function ArtifactNotFound({ heading, body }: { heading: string; body: string }) {
  return (
    <ArtifactFrame signInHref="/login" className="max-w-[560px]">
      <div className={`${sheetCls} ${sheetPad}`}>
        <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em]">{heading}</h1>
        <p className="mt-2 text-[15px] leading-6 text-text-secondary">{body}</p>
        <Link
          href="/"
          className="mt-4 inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
        >
          Go to Mahayuddh
        </Link>
      </div>
    </ArtifactFrame>
  );
}
