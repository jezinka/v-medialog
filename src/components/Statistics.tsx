"use client";

import { useMemo, useState } from "react";
import ShelfView from "@/components/ShelfView";
import { SHELVES, inYear, isCinema, mergedShelfItems, sessionYears, shelfItems, shelfOf } from "@/lib/shelves";

interface MediaItem {
  id: number;
  mediaId: number;
  seasonId: number;
  seasonNumber: number | null;
  title: string;
  author: string | null;
  mediaType: string;
  coverUrl: string | null;
  discontinued: boolean | null;
  startDate: string;
  endDate: string | null;
  cinema?: boolean | number | null;
  withChild?: boolean | number | null;
}

const pill = (on: boolean) =>
  `px-3 py-1 rounded-full text-xs font-medium transition-colors ${on ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`;

/** Counters and shelves for everything logged, or for one year. */
export default function Statistics({ items, onOpen }: { items: MediaItem[]; onOpen: (mediaId: number) => void }) {
  const years = useMemo(() => sessionYears(items), [items]);
  const thisYear = new Date().getFullYear();
  // Open on the current year when it has anything logged
  const [picked, setPicked] = useState<number | null>(years.includes(thisYear) ? thisYear : null);
  // A refetch can leave the picked year without sessions: fall back to everything
  const year = picked != null && years.includes(picked) ? picked : null;

  const filtered = useMemo(() => year == null ? items : items.filter((i) => inYear(i, year)), [items, year]);
  // Counted from the same spines the shelves show, so a tile always matches its shelf
  const spines = useMemo(() => shelfItems(filtered), [filtered]);
  // Same list as the cinema shelf: a film seen there alone and with the child counts once
  const cinemaCount = useMemo(() => mergedShelfItems(filtered).filter(isCinema).length, [filtered]);
  const counters = SHELVES.map(({ key, label }) => ({
    key, label, count: spines.filter((i) => shelfOf(i) === key).length, always: ["book", "movie", "series"].includes(key),
  }));
  counters.splice(SHELVES.findIndex((s) => s.key === "movie") + 1, 0,
    { key: "cinema", label: "🎟️ Kino", count: cinemaCount, always: false });
  // A tile shows only its shelf; clicking it again shows them all
  const [only, setOnly] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-2 mb-4" role="group" aria-label="Okres">
          <h3 className="text-lg font-semibold text-gray-900 mr-2">Statystyki</h3>
          <button onClick={() => setPicked(null)} aria-pressed={year == null} className={pill(year == null)}>Wszystko</button>
          {years.map((y) => (
            <button key={y} onClick={() => setPicked(y)} aria-pressed={year === y} className={pill(year === y)}>{y}</button>
          ))}
          {filtered.some((i) => i.coverUrl) && (
            <a
              href={`/api/calendar-covers?${year == null ? "all=1" : `year=${year}`}`}
              download
              title={year == null ? "Pobierz okładki ze wszystkich lat (ZIP)" : `Pobierz okładki z ${year} roku (ZIP)`}
              className="ml-auto text-xs text-gray-500 hover:text-gray-800"
            >
              ⬇ Okładki
            </a>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {counters.filter(({ key, count, always }) => always || count > 0 || key === only).map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setOnly(only === key ? null : key)}
              aria-pressed={only === key}
              className="group flex-1 min-w-[70px] bg-gray-50 rounded-xl px-2 py-2 text-center hover:bg-gray-100 aria-pressed:bg-gray-900 aria-pressed:hover:bg-gray-800"
            >
              <span className="block text-xl font-bold text-gray-900 group-aria-pressed:text-white">{count}</span>
              <span className="block text-xs text-gray-600 group-aria-pressed:text-gray-200">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <ShelfView items={filtered} only={only} onOpen={onOpen} />
    </div>
  );
}
