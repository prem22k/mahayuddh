"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { canvasOf, readsBack } from "@/components/cards/photo";
import { Avatar } from "@/components/ui/Avatar";
import { loginPicture } from "@/lib/auth/loginPicture";
import { PICTURE_SIDE } from "@/lib/security/jpeg";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const link =
  "inline-flex min-h-[44px] items-center whitespace-nowrap text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline disabled:text-text-tertiary disabled:no-underline md:min-h-0";

/** The middle square of a photo, small. A new file also leaves behind where and when the photo was taken. */
async function squareOf(file: File): Promise<string> {
  const photo = await createImageBitmap(file);
  const side = Math.min(photo.width, photo.height);
  const canvas = canvasOf(PICTURE_SIDE, PICTURE_SIDE);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, PICTURE_SIDE, PICTURE_SIDE);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(photo, (photo.width - side) / 2, (photo.height - side) / 2, side, side, 0, 0, PICTURE_SIDE, PICTURE_SIDE);
  photo.close();
  return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
}

/** Your own picture with the ways to change it. `children` stand beside it, above the buttons. */
export function MyPicture({ name, src, className, children }: { name: string; src: string | null | undefined; className?: string; children?: React.ReactNode }) {
  const { user, refreshProfile } = useAuth();
  const router = useRouter();
  const pick = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState<string | null>();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const now = saved === undefined ? src : saved;
  const login = user && loginPicture(user);

  const save = async (change: () => Promise<{ picture: string } | { use: "login" | "none" }>) => {
    setBusy(true);
    setNote("");
    try {
      const body = JSON.stringify(await change());
      const { data } = await createClient().auth.getSession();
      const res = await fetch("/api/auth/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
        body,
      });
      const answer = (await res.json().catch(() => ({}))) as { avatar_url?: string | null; error?: string };
      if (!res.ok) return setNote(answer.error ?? "Couldn't save your picture. Try again.");
      setSaved(answer.avatar_url ?? null);
      await refreshProfile();
      router.refresh();
    } catch {
      setNote("Couldn't save your picture. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!readsBack()) return setNote("This browser doesn't let a page work with pictures. Try Chrome or Safari.");
    let picture: string;
    try {
      picture = await squareOf(file);
    } catch {
      return setNote("That file didn't open as a picture. Try a JPG or a PNG.");
    }
    await save(async () => ({ picture }));
  };

  return (
    // On a phone the buttons go under the picture, where there is room for them.
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 md:gap-y-1">
      <Avatar name={name} src={now} className={cn("md:row-span-2", busy && "opacity-50", className)} />
      <div className="min-w-0 md:self-end">{children}</div>
      <div className="col-span-2 min-w-0 md:col-span-1 md:self-start">
        <div className="flex flex-wrap items-center gap-x-5">
          <input
            ref={pick}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              // The same file can be picked again.
              e.target.value = "";
            }}
          />
          <button type="button" className={link} disabled={busy} onClick={() => pick.current?.click()}>
            {busy ? "Saving" : now ? "Change picture" : "Add your picture"}
          </button>
          {login && login.url !== now ? (
            <button type="button" className={link} disabled={busy} onClick={() => void save(async () => ({ use: "login" }))}>
              Use my {login.from} picture
            </button>
          ) : (
            now && (
              <button type="button" className={link} disabled={busy} onClick={() => void save(async () => ({ use: "none" }))}>
                Remove
              </button>
            )
          )}
        </div>
        <p role="status" className="text-sm leading-5 text-text-secondary empty:hidden">
          {note}
        </p>
      </div>
    </div>
  );
}
