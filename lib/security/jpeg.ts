/** An uploaded picture is this many pixels wide and high: three times the largest we show. */
export const PICTURE_SIDE = 256;

/**
 * The size a JPEG says it is, or null when the bytes aren't one. A tiny file can
 * claim to be 65,535 pixels each way and choke whoever opens it.
 */
export function jpegSize(b: Uint8Array): { width: number; height: number } | null {
  if (b[0] !== 0xff || b[1] !== 0xd8 || b[b.length - 2] !== 0xff || b[b.length - 1] !== 0xd9) return null;
  for (let i = 2; i + 8 < b.length; i += 2 + ((b[i + 2] << 8) | b[i + 3])) {
    const kind = b[i + 1];
    if (b[i] !== 0xff || kind < 0xc0) return null;
    if (kind <= 0xcf && kind !== 0xc4 && kind !== 0xc8 && kind !== 0xcc) return { height: (b[i + 5] << 8) | b[i + 6], width: (b[i + 7] << 8) | b[i + 8] };
  }
  return null;
}
