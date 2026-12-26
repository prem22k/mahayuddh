/**
 * A background photo in two formats, for an inline style. Not written in a
 * stylesheet: the build rewrites image-set() there and loses the addresses.
 */
export const either = (avif: { src: string }, webp: { src: string }) => `image-set(url("${avif.src}") type("image/avif"), url("${webp.src}") type("image/webp"))`;
