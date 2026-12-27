"use client";

import React, { useMemo } from "react";
import { StampedCover } from "@/components/cover/StampedCover";
import { lookOf, sayCover, yearPlate, type CoverYear } from "@/components/cover/year";

/** Someone else's year, lying on the page. */
export function SharedCover({ year, host, className }: { year: CoverYear; host: string; className?: string }) {
  const plate = useMemo(() => yearPlate(year, "book", host), [year, host]);
  return <StampedCover plate={plate} look={lookOf(year)} view="book" label={sayCover(year)} className={className} />;
}
