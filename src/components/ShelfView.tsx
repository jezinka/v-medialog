"use client";
import { useMemo, useState, type CSSProperties } from "react";
import { SHELVES, shelfItems, sortShelf, type ShelfItem, type ShelfSort } from "@/lib/shelves";

const SORTS: [ShelfSort, string][] = [["date", "Data"], ["title", "Tytuł"], ["author", "Autor"]];
/** Space for the tallest spine; a plank is drawn under every row of spines */
const ROW_PX = 210;
const PLANK_PX = 12;
const shelfBg: CSSProperties = {
  background: `repeating-linear-gradient(to bottom, transparent 0 ${ROW_PX}px, #8b5a2b ${ROW_PX}px ${ROW_PX + PLANK_PX}px)`,
};

/** Stable pseudo-random number per title, so a spine keeps its colour and size between visits */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function spineStyle(item: ShelfItem): CSSProperties {
  const h = hash(item.title);
  const hue = h % 360;
  // Yellow to cyan stay light even when darkened, so white text on them is unreadable
  const ink = hue >= 45 && hue < 200 ? "#111" : "#fff";
  switch (item.mediaType) {
    case "book":
      return { width: 24 + (h % 17), height: 150 + (h >>> 4) % 50, background: `hsl(${hue} 40% 38%)`, color: ink, borderRadius: 2 };
    case "comic":
      return { width: 13 + (h % 7), height: 180 + (h >>> 4) % 20, background: `hsl(${hue} 75% 52%)`, color: ink, borderRadius: 1 };
    case "record": // CD jewel case: clear plastic over a printed inlay
      return {
        width: 17, height: 125, color: "#111", borderRadius: 1,
        background: `linear-gradient(to right, rgba(255,255,255,.7), rgba(255,255,255,.2) 40%, rgba(255,255,255,.6)), hsl(${hue} 55% 75%)`,
        border: "1px solid #9ca3af",
      };
    default: // DVD case: dark plastic with a coloured label strip
      return {
        width: 26, height: 190, color: ink, borderRadius: 3,
        background: `linear-gradient(to right, #111 0 3px, hsl(${hue} 50% 35%) 3px calc(100% - 3px), #111 calc(100% - 3px))`,
      };
  }
}

function Spine({ item, onOpen }: { item: ShelfItem; onOpen: (mediaId: number) => void }) {
  const label = item.author ? `${item.title} — ${item.author}` : item.title;
  return (
    <div className="flex items-end shrink-0" style={{ height: ROW_PX + PLANK_PX, paddingBottom: PLANK_PX }}>
      <button
        onClick={() => onOpen(item.mediaId)}
        title={label}
        aria-label={label}
        style={{ ...spineStyle(item), writingMode: "vertical-rl" }}
        className="flex items-center justify-between gap-1 overflow-hidden px-0.5 py-2 text-[10px] leading-none shadow-[inset_-2px_0_3px_rgba(0,0,0,.25)] hover:-translate-y-1 transition-transform"
      >
        <span className="font-semibold truncate">{item.title}</span>
        {item.author && <span className="opacity-80 truncate shrink-[2]">{item.author}</span>}
      </button>
    </div>
  );
}

function Shelf({ label, items, sort, onSort, onOpen }: {
  label: string; items: ShelfItem[]; sort?: ShelfSort; onSort?: (s: ShelfSort) => void; onOpen: (mediaId: number) => void;
}) {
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
        {items.map((i) => <Spine key={i.mediaId} item={i} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

/** The year's books, comics, films, series and records as spines on shelves, one shelf per kind or all together by date. */
export default function ShelfView({ items, onOpen }: {
  items: { mediaId: number; title: string; author: string | null; mediaType: string; startDate: string }[];
  onOpen: (mediaId: number) => void;
}) {
  const [together, setTogether] = useState(false);
  const [sorts, setSorts] = useState<Record<string, ShelfSort>>({});
  const all = useMemo(() => shelfItems(items), [items]);

  if (all.length === 0) return <p className="text-sm text-gray-400 py-8 text-center">Nic jeszcze nie stoi na półkach w tym roku</p>;

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={together} onChange={(e) => setTogether(e.target.checked)} />
        Wszystko na jednej półce (wg daty)
      </label>
      {together ? (
        <Shelf label="Wszystko" items={sortShelf(all, "date")} onOpen={onOpen} />
      ) : SHELVES.map(({ key, label, types }) => {
        const shelf = all.filter((i) => types.includes(i.mediaType));
        if (shelf.length === 0) return null;
        const sort = sorts[key] ?? "title";
        return <Shelf key={key} label={label} items={sortShelf(shelf, sort)} sort={sort}
          onSort={(s) => setSorts((p) => ({ ...p, [key]: s }))} onOpen={onOpen} />;
      })}
    </div>
  );
}
