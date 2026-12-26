/** A story fills a phone; a post is the tallest shape LinkedIn and Instagram show whole. */
export const SHAPES = { story: { width: 1080, height: 1920 }, post: { width: 1080, height: 1350 } } as const;
export type Shape = keyof typeof SHAPES;
