export interface ShelfItem {
  mediaId: number;
  title: string;
  author: string | null;
  mediaType: string;
  /** First session of the title in the shown period, YYYY-MM-DD */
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

/** One item per title (re-reads and seasons collapse), dated by its earliest session. */
export function shelfItems(sessions: { mediaId: number; title: string; author: string | null; mediaType: string; startDate: string }[]): ShelfItem[] {
  const byMedia = new Map<number, ShelfItem>();
  for (const s of sessions) {
    if (!SHELF_TYPES.includes(s.mediaType)) continue;
    const seen = byMedia.get(s.mediaId);
    if (!seen || s.startDate < seen.date) {
      byMedia.set(s.mediaId, { mediaId: s.mediaId, title: s.title, author: s.author, mediaType: s.mediaType, date: s.startDate });
    }
  }
  return [...byMedia.values()];
}

const pl = (a: string, b: string) => a.localeCompare(b, "pl", { sensitivity: "base" });
// ponytail: last word of the first author ("Ursula K. Le Guin" sorts under "Guin"); store a sort name if that bites
const surname = (author: string) => author.split(",")[0].trim().split(/\s+/).pop() ?? "";

/** Sorted copy; by author means by surname, titles without an author last, ties fall back to title. */
export function sortShelf(items: ShelfItem[], by: ShelfSort): ShelfItem[] {
  return [...items].sort((a, b) => {
    if (by === "date") return a.date.localeCompare(b.date) || pl(a.title, b.title);
    if (by === "author") {
      if (!a.author !== !b.author) return a.author ? -1 : 1;
      return pl(surname(a.author ?? ""), surname(b.author ?? "")) || pl(a.author ?? "", b.author ?? "") || pl(a.title, b.title);
    }
    return pl(a.title, b.title);
  });
}
