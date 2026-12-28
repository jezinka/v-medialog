"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import CoverImg from "./CoverImg";
import { SHELVES, isCinema, mergedShelfItems, shelfItems, shelfLetter, shelfOf, sortShelf, startsLetter, universeShelves, type ShelfItem, type ShelfSort } from "@/lib/shelves";
import { TV_TYPES } from "@/lib/utils";

const SORTS: [ShelfSort, string][] = [["date", "Data"], ["title", "Tytuł"], ["author", "Autor"]];
/** Space for the tallest spine; a plank is drawn under every row of spines */
const ROW_PX = 210;
const PLANK_PX = 12;
/** Width of a letter tag on the plank (min-w-5) */
const TAG_PX = 20;
const shelfBg: CSSProperties = {
  background: `repeating-linear-gradient(to bottom, transparent 0 ${ROW_PX}px, #8b5a2b ${ROW_PX}px ${ROW_PX + PLANK_PX}px)`,
};

/** Stable pseudo-random number per title, so a spine keeps its colour and size between visits */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Lightness picked so every hue keeps WCAG 4.5:1 with its text: white on 30%, near-black on 70%
function spineStyle(item: ShelfItem): CSSProperties {
  const h = hash(item.title);
  const hue = h % 360;
  switch (item.mediaType) {
    case "book":
      return { width: 24 + (h % 17), height: 150 + (h >>> 4) % 50, background: `hsl(${hue} 40% 30%)`, color: "#fff", borderRadius: 2 };
    case "comic":
      return { width: 13 + (h % 7), height: 180 + (h >>> 4) % 20, background: `hsl(${hue} 80% 70%)`, color: "#111", borderRadius: 1 };
    case "game": // Console game case: the same red plastic for every title
      return { width: 15, height: 165, background: "hsl(0 75% 38%)", color: "#fff", borderRadius: 2 };
    case "play": // Theatre programme: a thin paper booklet
      return { width: 12, height: 150, background: `hsl(${hue} 30% 85%)`, color: "#111", borderRadius: 1 };
    case "podcast": // Cassette case
      return {
        width: 15, height: 150, color: "#111", borderRadius: 1,
        background: `linear-gradient(to right, rgba(255,255,255,.6), rgba(255,255,255,.2) 40%, rgba(255,255,255,.5)), hsl(${hue} 45% 70%)`,
        border: "1px solid #9ca3af",
      };
    case "record": // CD jewel case: clear plastic over a printed inlay
      return {
        width: 17, height: 125, color: "#111", borderRadius: 1,
        background: `linear-gradient(to right, rgba(255,255,255,.7), rgba(255,255,255,.2) 40%, rgba(255,255,255,.6)), hsl(${hue} 55% 75%)`,
        border: "1px solid #9ca3af",
      };
    default: // DVD case: dark plastic with a coloured label strip
      return {
        width: 26, height: 190, color: "#fff", borderRadius: 3,
        background: `linear-gradient(to right, #111 0 3px, hsl(${hue} 50% 30%) 3px calc(100% - 3px), #111 calc(100% - 3px))`,
      };
  }
}

function Spine({ item, letter, onOpen }: { item: ShelfItem; letter: string | null; onOpen: (mediaId: number) => void }) {
  const title = item.part == null ? item.title : `${item.title} ${TV_TYPES.includes(item.mediaType) ? "S" : ""}${item.part}`;
  const label = title + (item.years ? ` (${item.years})` : "") + (item.author ? ` — ${item.author}` : "") + (item.discontinued ? " (porzucone)" : "");
  // Rendered only on hover or focus: a hidden <img> still downloads, and a full shelf has hundreds
  const [showCover, setShowCover] = useState(false);
  // Escape hides it without moving the pointer (WCAG 1.4.13)
  useEffect(() => {
    if (!showCover) return;
    const hide = (e: KeyboardEvent) => { if (e.key === "Escape") setShowCover(false); };
    window.addEventListener("keydown", hide);
    return () => window.removeEventListener("keydown", hide);
  }, [showCover]);
  return (
    <div
      className="relative flex items-end shrink-0" style={{ height: ROW_PX + PLANK_PX, paddingBottom: PLANK_PX }}
      onMouseEnter={() => setShowCover(true)} onMouseLeave={() => setShowCover(false)}
      onFocus={() => setShowCover(true)} onBlur={() => setShowCover(false)}
    >
      {letter && (
        // Index tag on the plank where a new letter starts
        <span aria-hidden className="absolute z-10 left-0 -bottom-1 min-w-5 h-5 px-1 rounded bg-blue-700 text-white text-xs font-bold leading-5 text-center shadow pointer-events-none">
          {letter}
        </span>
      )}
      {showCover && item.coverUrl && (
        <div className="absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-1 pointer-events-none">
          <CoverImg src={item.coverUrl} alt="" width={112} height={168} className="w-28 h-auto max-w-none rounded shadow-lg border border-gray-200" />
        </div>
      )}
      <button
        onClick={() => onOpen(item.mediaId)}
        title={label}
        aria-label={label}
        style={{ ...spineStyle(item), writingMode: "vertical-rl" }}
        className="flex items-center justify-between gap-1 overflow-hidden px-0.5 py-2 text-[10px] leading-none shadow-[inset_-2px_0_3px_rgba(0,0,0,.25)] hover:-translate-y-1 transition-transform"
      >
        <span className="font-semibold truncate">{title}</span>
        {item.years && <span className="font-normal shrink-0 mb-1">{item.years}</span>}
        {/* No room for both: with a range of years the author is left to the tooltip */}
        {item.author && !item.years && <span className="font-normal truncate shrink-[2]">{item.author}</span>}
      </button>
    </div>
  );
}

function Shelf({ label, items, sort, onSort, onOpen }: {
  label: string; items: ShelfItem[]; sort?: ShelfSort; onSort?: (s: ShelfSort) => void; onOpen: (mediaId: number) => void;
}) {
  // A letter tag where each letter starts. A tag is TAG_PX wide: on narrow spines it waits for the first
  // spine of its letter far enough from the previous tag (a letter that never gets room goes without).
  // ponytail: widths are summed across row wraps, so a new row's first spine may wait needlessly
  const tags: (string | null)[] = [];
  let sinceTag = Infinity;
  let pending: string | null = null;
  items.forEach((i, n) => {
    const letter = sort ? shelfLetter(i, sort) : null;
    if (startsLetter(letter, n && sort ? shelfLetter(items[n - 1], sort) : null)) pending = letter;
    const show = pending != null && letter != null && sinceTag >= TAG_PX;
    tags.push(show ? pending : null);
    if (show) { pending = null; sinceTag = 0; }
    sinceTag += Number(spineStyle(i).width);
  });
  return (
    <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-semibold text-gray-900 text-sm">{label} <span className="text-gray-400 font-normal">{items.length}</span></h2>
        {onSort && (
          <label className="text-xs text-gray-500 flex items-center gap-1">
            Sortuj
            <select value={sort} onChange={(e) => onSort(e.target.value as ShelfSort)} className="border border-gray-200 rounded px-1 py-0.5">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="flex flex-wrap px-2 bg-amber-50/40" style={shelfBg}>
        {items.map((i, n) => <Spine key={i.key} item={i} letter={tags[n]} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

/** Logged titles as spines on shelves, one shelf per kind or all together by date. */
export default function ShelfView({ items, only = null, onOpen }: {
  items: Parameters<typeof shelfItems>[0];
  /** Show just this shelf: a shelf key, or "cinema" for films seen in the cinema */
  only?: string | null;
  onOpen: (mediaId: number) => void;
}) {
  const [together, setTogether] = useState(false);
  const [byUniverse, setByUniverse] = useState(false);
  const [sorts, setSorts] = useState<Record<string, ShelfSort>>({});
  const all = useMemo(() => shelfItems(items), [items]);
  const merged = useMemo(() => mergedShelfItems(items), [items]);

  // Universe shelves take every kind (one spine per title, with or without the child); the rest stay on their kind's shelf
  const showUniverses = byUniverse && !together && only == null;
  const universes = showUniverses ? universeShelves(merged) : [];
  const outside = (list: ShelfItem[]) => showUniverses ? list.filter((i) => i.universeId == null) : list;
  const shelves = (only == null ? SHELVES : only === "cinema" ? [{ key: "cinema", label: "🎟️ Kino" }] : SHELVES.filter((s) => s.key === only))
    .map(({ key, label }) => ({ key, label, items: outside(key === "cinema" ? merged.filter(isCinema) : all.filter((i) => shelfOf(i) === key)) }))
    .filter((s) => s.items.length > 0);

  // Same test as the render below: a tile filter overrides "together"
  if (together && only == null ? merged.length === 0 : universes.length === 0 && shelves.length === 0) {
    return <p className="text-sm text-gray-400 py-8 text-center">Nic nie stoi na półkach w tym okresie</p>;
  }

  const sorted = (key: string, label: string, list: ShelfItem[], fallback: ShelfSort) => {
    const sort = sorts[key] ?? fallback;
    return <Shelf key={key} label={label} items={sortShelf(list, sort)} sort={sort}
      onSort={(s) => setSorts((p) => ({ ...p, [key]: s }))} onOpen={onOpen} />;
  };

  return (
    <div className="space-y-4">
      {only == null && (
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={together} onChange={(e) => setTogether(e.target.checked)} />
            Wszystko na jednej półce (wg daty)
          </label>
          <label className="flex items-center gap-2 has-disabled:opacity-60">
            <input type="checkbox" checked={byUniverse} disabled={together} onChange={(e) => setByUniverse(e.target.checked)} />
            Uniwersa na osobnych półkach
          </label>
        </div>
      )}
      {together && only == null ? (
        <Shelf label="Wszystko" items={sortShelf(merged, "date")} onOpen={onOpen} />
      ) : (
        <>
          {/* A universe reads best in the order it was taken in */}
          {universes.map((u) => sorted(`u${u.id}`, `🌌 ${u.name}`, u.items, "date"))}
          {shelves.map(({ key, label, items }) => sorted(key, label, items, "title"))}
        </>
      )}
    </div>
  );
}
