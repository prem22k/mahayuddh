import type { getServiceClient } from "@/lib/supabase/service";

/** The storage bucket people's own pictures are in. */
export const PICTURES = "avatars";

/** Deletes the file behind a profile picture, when it is one of ours. */
export async function deletePicture(supabase: NonNullable<ReturnType<typeof getServiceClient>>, url: string | null) {
  const file = url?.match(/\/storage\/v1\/object\/public\/avatars\/([0-9a-f-]{36}\.jpg)$/)?.[1];
  if (file) await supabase.storage.from(PICTURES).remove([file]);
}
