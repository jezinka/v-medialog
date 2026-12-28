import { MOVIE_TYPES } from "./utils.ts";

export interface ShelfItem {
  /** One spine per numbered season (a comic volume, a series season); re-reads and re-watches, which add unnumbered seasons, share one */
  key: string;
  mediaId: number;
  title: string;
  /** Volume / season number, only when several of the title's seasons stand on the shelf */
  part: number | null;
  /** Podcasts: "2020–2026" when the shown sessions span several years */
  years: string | null;
  author: string | null;
  mediaType: string;
  coverUrl: string | null;
  discontinued: boolean;
  /** Watched with the child: such spines stand on their own shelf */
  withChild: boolean;
  /** Seen in the cinema at least once */
  cinema: boolean;
  universeId: number | null;
  universeName: string | null;
  /** First session of the season in the shown period, YYYY-MM-DD */
  date: string;
}

export type ShelfSort = "date" | "title" | "author";

export const SHELVES = [
  { key: "book", label: "📚 Książki", types: ["book"] },
  { key: "comic", label: "📖 Komiksy", types: ["comic"] },
  { key: "movie", label: "🎬 Filmy", types: MOVIE_TYPES },
  { key: "series", label: "📺 Seriale", types: ["series"] },
  { key: "anime", label: "🎌 Anime", types: ["anime"] },
  { key: "child", label: "👶 Z dzieckiem", types: [] as string[] },
  { key: "play", label: "🎭 Sztuki teatralne", types: ["play"] },
  { key: "game", label: "🎮 Gry", types: ["game"] },
  { key: "podcast", label: "🎙️ Podcasty", types: ["podcast"] },
  { key: "record", label: "🎵 Płyty", types: ["record"] },
];

export const SHELF_TYPES = SHELVES.flatMap((s) => s.types);

/** The shelf a spine stands on: anything watched with the child has its own, the rest go by kind. */
export const shelfOf = (i: { mediaType: string; withChild: boolean }) =>
  i.withChild ? "child" : SHELVES.find((s) => s.types.includes(i.mediaType))?.key;

/** Films seen in the cinema: the "Kino" tile and its shelf */
export const isCinema = (i: { mediaType: string; cinema: boolean }) => i.cinema && MOVIE_TYPES.includes(i.mediaType);

interface ShelfSession {
  seasonId: number; seasonNumber: number | null; mediaId: number; title: string;
  author: string | null; mediaType: string; coverUrl: string | null; startDate: string; discontinued?: boolean | null;
  withChild?: boolean | number | null;
  cinema?: boolean | number | null;
  universeId?: number | null;
  universeName?: string | null;
}

/** One item per numbered season or per title (a podcast's seasons are years, so it stands once, with their range; and apart for sessions with the child), dated by its earliest session; parts are numbered when a title has several. */
export function shelfItems(sessions: ShelfSession[]): ShelfItem[] {
  const byKey = new Map<string, ShelfSession>();
  const cinema = new Set<string>();
  const lastYear = new Map<string, string>();
  for (const s of sessions) {
    if (!SHELF_TYPES.includes(s.mediaType)) continue;
    // Films and podcasts never come in volumes: their seasons are only separate watches, or years
    const number = MOVIE_TYPES.includes(s.mediaType) || s.mediaType === "podcast" ? null : s.seasonNumber;
    // Watched both alone and with the child: one spine on each shelf
    const key = `${s.mediaId}:${number ?? ""}${s.withChild ? ":child" : ""}`;
    if (s.cinema) cinema.add(key);
    const year = s.startDate.slice(0, 4);
    if (year > (lastYear.get(key) ?? "")) lastYear.set(key, year);
    const seen = byKey.get(key);
    if (!seen || s.startDate < seen.startDate) byKey.set(key, { ...s, seasonNumber: number });
  }
  // Distinct season numbers per title: the same season on the child shelf too is not a second part
  const perMedia = new Map<number, Set<number | null>>();
  for (const s of byKey.values()) perMedia.set(s.mediaId, (perMedia.get(s.mediaId) ?? new Set()).add(s.seasonNumber));
  return [...byKey].map(([key, s]) => ({
    key, mediaId: s.mediaId, title: s.title, author: s.author, mediaType: s.mediaType, coverUrl: s.coverUrl, discontinued: !!s.discontinued,
    withChild: !!s.withChild, cinema: cinema.has(key),
    universeId: s.universeId ?? null, universeName: s.universeName ?? null,
    part: perMedia.get(s.mediaId)!.size > 1 ? s.seasonNumber : null,
    years: s.mediaType === "podcast" && lastYear.get(key) !== s.startDate.slice(0, 4) ? `${s.startDate.slice(0, 4)}–${lastYear.get(key)}` : null,
    date: s.startDate,
  }));
}

/** Spines for a single shelf (all together, or the cinema): a title watched alone and with the child stands once. */
export const mergedShelfItems = (sessions: ShelfSession[]) => shelfItems(sessions.map((s) => ({ ...s, withChild: false })));

// Punctuation ignored, so „Lalka” files under L, where its letter tag says it is
const pl = (a: string, b: string) => a.localeCompare(b, "pl", { sensitivity: "base", ignorePunctuation: true });
// ponytail: last word of the first author ("Ursula K. Le Guin" sorts under "Guin"); store a sort name if that bites
const surname = (author: string) => author.split(",")[0].trim().split(/\s+/).pop() ?? "";

/** The index letter a spine files under: the title's, or the author's surname's; digits and symbols („÷”, „+”) file under "#", as they sort before letters. None when sorted by date or without an author. */
export function shelfLetter(item: ShelfItem, by: ShelfSort): string | null {
  const text = by === "title" ? item.title : by === "author" && item.author ? surname(item.author) : null;
  // First character that is not punctuation, space or invisible (zero-width, soft hyphen): those the sort ignores, symbols it does not
  const c = text?.match(/[^\p{P}\s\p{Cf}]/u)?.[0];
  if (!c) return null;
  return /\p{L}/u.test(c) ? c.toLocaleUpperCase("pl") : "#";
}

/** Where a new letter starts, so a letter tag shows once per run ("É" files with "E", as the sort does). */
export const startsLetter = (letter: string | null, previous: string | null) =>
  letter != null && (previous == null || pl(letter, previous) !== 0);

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

/** A session belongs to the years it starts and ends in, as on the log. */
export const inYear = (s: { startDate: string; endDate: string | null }, year: number) =>
  s.startDate.startsWith(String(year)) || !!s.endDate?.startsWith(String(year));

/** Years that have sessions, newest first. */
export function sessionYears(sessions: { startDate: string; endDate: string | null }[]): number[] {
  const years = new Set<number>();
  for (const s of sessions) {
    years.add(Number(s.startDate.slice(0, 4)));
    if (s.endDate) years.add(Number(s.endDate.slice(0, 4)));
  }
  return [...years].sort((a, b) => b - a);
}

/** One shelf per universe, by name, with every kind of title in it; titles outside a universe are left out. */
export function universeShelves(items: ShelfItem[]): { id: number; name: string; items: ShelfItem[] }[] {
  const byId = new Map<number, { id: number; name: string; items: ShelfItem[] }>();
  for (const i of items) {
    if (i.universeId == null) continue;
    const shelf = byId.get(i.universeId) ?? { id: i.universeId, name: i.universeName ?? "", items: [] };
    shelf.items.push(i);
    byId.set(i.universeId, shelf);
  }
  return [...byId.values()].sort((a, b) => pl(a.name, b.name));
}
