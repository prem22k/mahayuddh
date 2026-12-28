import { drawBoard } from "@/components/cards/board";
import light from "@/components/cards/board-light.webp";
import plates from "@/components/cards/board-plates.webp";
import wood from "@/components/cards/board-wood.webp";
import { drawNews } from "@/components/cards/news";
import paper from "@/components/cards/newsprint.jpg";
import type { Rewind } from "@/lib/rewind";
import { boardCaption, newsCaption } from "@/lib/yearCaption";
import { headlineFor, pickFor } from "@/lib/personal";
import { boardOf, newsOf, type BoardWords, type NewsWords } from "@/lib/yearCards";
import type { Card } from "./Finale";
import type { Drawn } from "./StoryCard";

type DrawnCard = Omit<Card, "file"> & { drawn: Drawn };

const sayBoard = (w: BoardWords) => `A cricket scoreboard. ${w.name}, ${w.runs} not out: ${w.runs} ${w.counts}. ${w.rows.map((r) => `${r.label}, ${r.plain}, ${r.value}`).join(". ")}.`;
const sayNews = (w: NewsWords) => `A newspaper, The Mahayuddh Daily. ${w.headline}. ${w.under} ${w.stories.map((t) => `${t.number} ${t.head}. ${t.text}`).join(" ")}`;

const BOARD_PHOTOS = { wood: wood.src, plates: plates.src, light: light.src };
const NEWS_PHOTOS = { paper: paper.src };

/** What the boards are painted (none: the photo's own green), and the page round them. */
const PAINTS = [
  { table: "#141a17" },
  { paint: "#2f4a86", table: "#12172a" },
  { paint: "#8a3a36", table: "#22110f" },
  { paint: "#7d5a34", table: "#1e160d" },
];
/** The table under the newspaper (none: the photo's own yellow), and the same colour for the page. */
const TABLES = [{ page: "#fbc02d" }, { table: "#2b6bd8", page: "#b2c4e4" }, { table: "#e0483c", page: "#e4b5b1" }, { table: "#1f9d68", page: "#84e4bc" }];
const BOARD_LINES = { questions: ["Every question you solved is a run.", "One question, one run. Still batting.", "Not out, and the pitch is yours."], days: ["Every day you practised is a run.", "One day, one run. Still batting.", "Not out, and the pitch is yours."] };
const NEWS_LINES = ["Every word of it is true.", "Hot off the press, and all of it true.", "Our reporter checked it twice.", "You made the front page."];

/** The two cards that are drawings on a photo. A year with nothing in it has neither. */
export function drawnCards(r: Rewind, weeks: number[], address: string): { board: DrawnCard | null; news: DrawnCard | null } {
  const { paint, table: round } = pickFor(r, "paint", PAINTS);
  const { table, page } = pickFor(r, "table", TABLES);
  const score = boardOf(r, address);
  const board = score && { ...score, paint };
  const front = newsOf(r, weeks, new Date(), address);
  const news = front && { ...front, headline: headlineFor(r, front.headline), table };
  return {
    board: board && {
      id: "board",
      name: "Scoreboard",
      line: pickFor(r, "score", BOARD_LINES[board.counts.startsWith("day") ? "days" : "questions"]),
      colours: { table: round, print: "#f4efe2" },
      label: sayBoard(board),
      moves: 1600,
      caption: boardCaption(r.year, board),
      drawn: { photos: BOARD_PHOTOS, draw: (ctx, art, since) => drawBoard(ctx, board, art, since) },
    },
    news: news && {
      id: "news",
      name: "Front page",
      line: pickFor(r, "press", NEWS_LINES),
      colours: { table: page, print: "#1f2533" },
      label: sayNews(news),
      moves: 900,
      caption: newsCaption(r.year, news),
      drawn: { photos: NEWS_PHOTOS, draw: (ctx, art, since) => drawNews(ctx, news, art, since) },
    },
  };
}
