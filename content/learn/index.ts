import type { LearnTrack } from "./types.ts";
import { basics } from "./basics/index.ts";
import { sql } from "./sql/index.ts";

export const TRACKS: LearnTrack[] = [basics, sql];
