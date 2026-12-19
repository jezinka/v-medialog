export interface ShelfItem {
  /** One spine per season: a comic volume, a series season, a book (re-reads of it share the season) */
  seasonId: number;
  mediaId: number;
  title: string;
  /** Volume / season number, only when several of the title's seasons stand on the shelf */
  part: number | null;
  author: string | null;
  mediaType: string;
  coverUrl: string | null;
  /** First session of the season in the shown period, YYYY-MM-DD */
  date: string;
}

export type ShelfSort = "date" | "title" | "author";

export const SHELVES = [
  { key: "book", label: "📚 Książki", types: ["book"] },
  { key: "comic", label: "📖 Komiksy", types: ["comic"] },
  { key: "movie", label: "🎬 Filmy", types: ["movie", "cartoon"] },
  { key: "series", label: "📺 Seriale", types: ["series", "anime"] },
  { key: "record", label: "🎵 Płyty", types: ["record"] },
];

export const SHELF_TYPES = SHELVES.flatMap((s) => s.types);

interface ShelfSession {
  seasonId: number; seasonNumber: number | null; mediaId: number; title: string;
  author: string | null; mediaType: string; coverUrl: string | null; startDate: string;
}

/** One item per season (re-reads collapse), dated by its earliest session; parts are numbered when a title has several. */
export function shelfItems(sessions: ShelfSession[]): ShelfItem[] {
  const bySeason = new Map<number, ShelfSession>();
  for (const s of sessions) {
    if (!SHELF_TYPES.includes(s.mediaType)) continue;
    const seen = bySeason.get(s.seasonId);
    if (!seen || s.startDate < seen.startDate) bySeason.set(s.seasonId, s);
  }
  const perMedia = new Map<number, number>();
  for (const s of bySeason.values()) perMedia.set(s.mediaId, (perMedia.get(s.mediaId) ?? 0) + 1);
  return [...bySeason.values()].map((s) => ({
    seasonId: s.seasonId, mediaId: s.mediaId, title: s.title, author: s.author, mediaType: s.mediaType, coverUrl: s.coverUrl,
    part: perMedia.get(s.mediaId)! > 1 ? s.seasonNumber : null,
    date: s.startDate,
  }));
}

const pl = (a: string, b: string) => a.localeCompare(b, "pl", { sensitivity: "base" });
// ponytail: last word of the first author ("Ursula K. Le Guin" sorts under "Guin"); store a sort name if that bites
const surname = (author: string) => author.split(",")[0].trim().split(/\s+/).pop() ?? "";

/** Sorted copy; by author means by surname, titles without an author last, ties fall back to title, then volume. */
export function sortShelf(items: ShelfItem[], by: ShelfSort): ShelfItem[] {
  return [...items].sort((a, b) => compare(a, b, by) || (a.part ?? 0) - (b.part ?? 0));
}

function compare(a: ShelfItem, b: ShelfItem, by: ShelfSort): number {
  if (by === "date") return a.date.localeCompare(b.date) || pl(a.title, b.title);
  if (by === "author") {
    if (!a.author !== !b.author) return a.author ? -1 : 1;
    return pl(surname(a.author ?? ""), surname(b.author ?? "")) || pl(a.author ?? "", b.author ?? "") || pl(a.title, b.title);
  }
  return pl(a.title, b.title);
}
