"use client";

import { useMemo, useState } from "react";
import ShelfView from "@/components/ShelfView";
import { inYear, sessionYears } from "@/lib/shelves";
import { BOOK_TYPES, MOVIE_TYPES } from "@/lib/utils";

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
}

function groupByTitle(items: MediaItem[]): MediaItem[] {
  const map = new Map<string, MediaItem[]>();
  for (const item of items) {
    const key = `${item.title}__${item.mediaType}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(item);
  }
  return Array.from(map.values()).map((group) => {
    const first = group[0];
    const startDate = group.reduce((min, item) => item.startDate < min ? item.startDate : min, first.startDate);
    const allHaveEnd = group.every((item) => item.endDate != null);
    const endDate = allHaveEnd
      ? group.reduce((max, item) => item.endDate! > max ? item.endDate! : max, first.endDate!)
      : null;
    return { ...first, startDate, endDate };
  });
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
  const grouped = useMemo(() => groupByTitle(filtered), [filtered]);
  const count = (types: string[]) => grouped.filter((i) => types.includes(i.mediaType)).length;
  const counters = [
    { label: "Książek", count: count(BOOK_TYPES), always: true },
    { label: "Filmów", count: count(MOVIE_TYPES), always: true },
    { label: "Seriali", count: count(["series"]), always: true },
    { label: "🎌 Anime", count: count(["anime"]) },
    { label: "🎟️ Kino", count: grouped.filter((i) => MOVIE_TYPES.includes(i.mediaType) && i.cinema).length },
    { label: "🎭 Teatr", count: count(["play"]) },
    { label: "🎮 Gier", count: count(["game"]) },
    { label: "🎙️ Podcastów", count: count(["podcast"]) },
    { label: "🎵 Płyt", count: count(["record"]) },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-2 mb-4" role="group" aria-label="Okres">
          <h3 className="text-lg font-semibold text-gray-900 mr-2">Statystyki</h3>
          <button onClick={() => setPicked(null)} aria-pressed={year == null} className={pill(year == null)}>Wszystko</button>
          {years.map((y) => (
            <button key={y} onClick={() => setPicked(y)} aria-pressed={year === y} className={pill(year === y)}>{y}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {counters.filter(({ count, always }) => always || count > 0).map(({ label, count }) => (
            <div key={label} className="flex-1 min-w-[70px] bg-gray-50 rounded-xl px-2 py-2 text-center">
              <div className="text-xl font-bold text-gray-900">{count}</div>
              <div className="text-xs text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </div>
      <ShelfView items={filtered} onOpen={onOpen} />
    </div>
  );
}
