"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ModalShell } from "@/components/ui/ModalShell";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ErrorCard, Skeleton } from "@/components/ui/States";
import { useFocusInside } from "@/hooks/useFocusInside";
import { track } from "@/lib/analytics";
import { SHAPES, type Shape } from "./shapes";
import { gold } from "./Rewind";

const OPTIONS = [
  { value: "story", label: "Story" },
  { value: "post", label: "Post" },
] as const;

type Loaded = { file: File; url: string } | "failed";

/** The year as a picture: seen first, then shared or saved. It never gets a public address. */
export function SavePicture({ year }: { year: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={gold} onClick={() => setOpen(true)}>
        Save picture
      </button>
      {open && <Dialog year={year} onClose={() => setOpen(false)} />}
    </>
  );
}

function Dialog({ year, onClose }: { year: number; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useFocusInside(box);
  const [shape, setShape] = useState<Shape>("story");
  const [pictures, setPictures] = useState<Partial<Record<Shape, Loaded>>>({});
  const [note, setNote] = useState("");
  const picture = pictures[shape];

  useEffect(() => {
    if (picture) return;
    let gone = false;
    (async () => {
      const res = await fetch(`/api/rewind/picture?shape=${shape}`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      if (gone) return;
      const file = new File([blob], `mahayuddh-${year}-${shape}.png`, { type: "image/png" });
      setPictures((p) => ({ ...p, [shape]: { file, url: URL.createObjectURL(file) } }));
    })().catch(() => !gone && setPictures((p) => ({ ...p, [shape]: "failed" })));
    return () => {
      gone = true;
    };
  }, [picture, shape, year]);

  const ready = picture && picture !== "failed" ? picture : null;
  // A phone's own share sheet reaches Instagram, WhatsApp and LinkedIn, and can save too.
  const canShare = !!ready && window.matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: [ready.file] });
  const { width, height } = SHAPES[shape];

  const share = async () => {
    track("share_clicked", { artifact: "rewind", via: "share", shape });
    try {
      await navigator.share({ files: [ready!.file] });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote("Couldn't open sharing. Press and hold the picture to save it.");
    }
  };

  return (
    // The page behind turns on taps and arrow keys, so neither gets out of here.
    <div ref={box} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onKeyDown={(e) => e.key !== "Escape" && e.key !== "Tab" && e.stopPropagation()}>
      <ModalShell label="Your year in one picture" onClose={onClose} variant="sheet" maxWidthClass="max-w-sm">
        <h2 className="type-title text-text-primary">Your year in one picture</h2>
        <p className="mt-1 text-[15px] leading-6 text-text-secondary">
          {shape === "story" ? "Tall, for Instagram and WhatsApp status." : "Shorter, for LinkedIn and Instagram posts."} Only you can see it until you share it.
        </p>
        <SegmentedControl label="Shape" options={OPTIONS} value={shape} onChange={setShape} className="mt-4 h-auto w-fit md:h-11" />
        <div className="mt-4 flex h-[min(50vh,480px)] items-center justify-center">
          {picture === "failed" ? (
            <ErrorCard message="Couldn't draw the picture." onRetry={() => setPictures((p) => ({ ...p, [shape]: undefined }))} />
          ) : ready ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={ready.url} width={width} height={height} alt={`${year} on one notebook page: your days, your questions and your report`} className="h-full w-auto select-auto border border-hairline-strong" />
          ) : (
            <Skeleton className={shape === "story" ? "aspect-[9/16] h-full" : "aspect-[4/5] h-full"} />
          )}
        </div>
        <div className="mt-5 flex items-center gap-2">
          {canShare ? (
            <Button className="h-11" onClick={share}>
              Share
            </Button>
          ) : (
            <a href={ready?.url} download={ready?.file.name} aria-disabled={!ready} onClick={() => ready && track("share_clicked", { artifact: "rewind", via: "save", shape })} className={gold.replace("h-12", "h-11")}>
              Save
            </a>
          )}
          <Button variant="ghost" className="h-11" onClick={onClose}>
            Close
          </Button>
        </div>
        <p role="status" className="mt-3 text-sm leading-5 text-text-secondary empty:hidden">
          {note}
        </p>
      </ModalShell>
    </div>
  );
}
