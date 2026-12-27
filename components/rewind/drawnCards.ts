import { drawBoard } from "@/components/cards/board";
import light from "@/components/cards/board-light.webp";
import plates from "@/components/cards/board-plates.webp";
import wood from "@/components/cards/board-wood.webp";
import { drawNews } from "@/components/cards/news";
import paper from "@/components/cards/newsprint.jpg";
import type { Rewind } from "@/lib/rewind";
import { boardCaption, newsCaption } from "@/lib/yearCaption";
import { boardOf, newsOf, type BoardWords, type NewsWords } from "@/lib/yearCards";
import type { Card } from "./Finale";
import type { Drawn } from "./StoryCard";

type DrawnCard = Omit<Card, "file"> & { drawn: Drawn };

const sayBoard = (w: BoardWords) => `A cricket scoreboard. ${w.name}, ${w.runs} not out: ${w.runs} ${w.counts}. ${w.rows.map((r) => `${r.label}, ${r.plain}, ${r.value}`).join(". ")}.`;
const sayNews = (w: NewsWords) => `A newspaper, The Mahayuddh Daily. ${w.headline}. ${w.under} ${w.stories.map((t) => `${t.number} ${t.head}. ${t.text}`).join(" ")}`;

const BOARD_PHOTOS = { wood: wood.src, plates: plates.src, light: light.src };
const NEWS_PHOTOS = { paper: paper.src };

/** The two cards that are drawings on a photo. A year with nothing in it has neither. */
export function drawnCards(r: Rewind, weeks: number[], address: string): { board: DrawnCard | null; news: DrawnCard | null } {
  const board = boardOf(r, address);
  const news = newsOf(r, weeks, new Date(), address);
  return {
    board: board && {
      id: "board",
      name: "Scoreboard",
      line: board.counts.startsWith("day") ? "Every day you practised is a run." : "Every question you solved is a run.",
      colours: { table: "#141a17", print: "#f4efe2" },
      label: sayBoard(board),
      moves: 1600,
      caption: boardCaption(r.year, board),
      drawn: { photos: BOARD_PHOTOS, draw: (ctx, art, since) => drawBoard(ctx, board, art, since) },
    },
    news: news && {
      id: "news",
      name: "Front page",
      line: "Every word of it is true.",
      colours: { table: "#fbc02d", print: "#1f2533" },
      label: sayNews(news),
      moves: 900,
      caption: newsCaption(r.year, news),
      drawn: { photos: NEWS_PHOTOS, draw: (ctx, art, since) => drawNews(ctx, news, art, since) },
    },
  };
}
