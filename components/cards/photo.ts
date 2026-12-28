const loading = new Map<string, Promise<HTMLImageElement>>();

/** A photo, fetched once for the whole page. One that failed is asked for again next time. */
export function loadPhoto(src: string): Promise<HTMLImageElement> {
  let photo = loading.get(src);
  if (!photo) {
    photo = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        loading.delete(src);
        reject(new Error("A photo didn't load."));
      };
      img.src = src;
    });
    loading.set(src, photo);
  }
  return photo;
}

/**
 * Waits for the first typeface in a list, which is ours. Next.js puts a stand-in after it, made from
 * a font that Android doesn't have, and asking for that one fails even when ours is there.
 * Without ours the picture is drawn in the next one: better than no picture.
 */
export const loadFace = (size: string, families: string) => document.fonts.load(`${size} ${families.split(",")[0]}`).catch(() => []);

export const canvasOf = (width: number, height: number) => Object.assign(document.createElement("canvas"), { width, height });

/** Some browsers hand a page noise instead of the pixels it drew, so a file made from them would be ruined. */
export function readsBack(): boolean {
  const ctx = canvasOf(8, 8).getContext("2d");
  if (!ctx) return false;
  ctx.fillStyle = "#2b4bb8";
  ctx.fillRect(0, 0, 8, 8);
  const [r, g, b] = ctx.getImageData(4, 4, 1, 1).data;
  return Math.abs(r - 43) + Math.abs(g - 75) + Math.abs(b - 184) <= 12;
}

/** Whether a drawing came out as nothing at all: clear, or one flat colour. A phone short of memory can do that without a word. */
export function isBlank(canvas: HTMLCanvasElement): boolean {
  const ctx = readsBack() ? canvasOf(8, 8).getContext("2d") : null;
  if (!ctx) return false;
  ctx.drawImage(canvas, 0, 0, 8, 8);
  const { data } = ctx.getImageData(0, 0, 8, 8);
  return data.every((v, i) => v === data[i % 4]);
}

/** Asks again twice, a little later each time: a phone's connection comes and goes. */
export async function again<T>(ask: () => Promise<T>, waits = [800, 2500]): Promise<T> {
  try {
    return await ask();
  } catch (e) {
    if (!waits.length) throw e;
    await new Promise((rest) => setTimeout(rest, waits[0]));
    return again(ask, waits.slice(1));
  }
}

export const jpegOf = async (canvas: HTMLCanvasElement, name: string): Promise<File | null> => {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.9));
  return blob && new File([blob], name, { type: "image/jpeg" });
};

/** Puts a picture on the clipboard, ready to paste into a post. False where the browser won't. */
export async function copyPicture(file: File): Promise<boolean> {
  if (!readsBack()) return false;
  // A clipboard takes only PNG. Safari wants to be asked during the click, so it is given the promise of one.
  const png = async () => {
    const photo = await createImageBitmap(file);
    const canvas = canvasOf(photo.width, photo.height);
    canvas.getContext("2d")!.drawImage(photo, 0, 0);
    return new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("No picture."))), "image/png"));
  };
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png() })]);
    return true;
  } catch {
    return false;
  }
}
