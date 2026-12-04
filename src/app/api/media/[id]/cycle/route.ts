import { NextRequest, NextResponse } from "next/server";
import { sqlite } from "@/db";
import { downloadCover } from "@/lib/covers";
import { numberSeasons } from "@/db/season-numbering";
import { parseRouteId, jsonError } from "@/lib/api-helpers";
import { BOOK_TYPES } from "@/lib/utils";
import { cycleId, parseCycleVolumes, type CycleVolume } from "@/lib/lubimyczytac-cycle";

const MAX_PAGES = 20; // 20 volumes a page; ponytail: raise if a cycle ever has more than 400

/** All volumes of a cycle, via the endpoint behind the page's "load more" list (JSON: { data: { content, left } }). */
async function fetchCycleVolumes(serieId: number): Promise<CycleVolume[]> {
  const volumes: CycleVolume[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await fetch("https://lubimyczytac.pl/series/getMoreBooks", {
      method: "POST",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MediaLog/1.0)",
        "X-Requested-With": "XMLHttpRequest",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        page: String(page), listId: "seriesFilteredList", serieId: String(serieId),
        viewType: "cykle", phrase: "", sortBy: "kolejnosc-cyklu",
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json() as { data?: { content?: string; left?: number } };
    volumes.push(...parseCycleVolumes(data?.content ?? ""));
    if (!data?.left) return volumes;
  }
  console.warn(`[cycle] ${serieId}: stopped after ${MAX_PAGES} pages, some volumes left out`);
  return volumes;
}

/**
 * POST /api/media/:id/cycle  { url }  — adds every volume of a lubimyczytac.pl cycle as a part
 * (numbered by volume, with its cover). Volumes whose number is already a part only get a missing cover.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const mediaId = await parseRouteId(params);
    const { url } = await request.json() as { url?: string };
    const serieId = cycleId(url ?? "");
    if (!serieId) return jsonError("Podaj link do cyklu na lubimyczytac.pl (…/cykl/…)", 400);

    const media = sqlite.prepare(`SELECT media_type FROM media WHERE id=?`).get(mediaId) as { media_type: string } | undefined;
    if (!media) return jsonError("Media not found", 404);
    if (!BOOK_TYPES.includes(media.media_type)) return jsonError("Cykle są tylko dla książek i komiksów", 400);

    let volumes: CycleVolume[];
    try {
      volumes = await fetchCycleVolumes(serieId);
    } catch (e) {
      return jsonError(`Błąd pobierania cyklu: ${(e as Error).message}`, 502);
    }
    if (volumes.length === 0) return jsonError("Nie znaleziono tomów w cyklu", 422);

    // Parts added by hand have no number: number them as shown (1, 2, …) so they match volumes
    if (!sqlite.transaction(() => numberSeasons(sqlite, mediaId, false))()) {
      return jsonError("Części mają kolidujące numery — popraw je ręcznie przed importem cyklu", 409);
    }
    const partCovers = new Map(
      (sqlite.prepare(`SELECT season_number, cover_url FROM seasons WHERE media_id=?`)
        .all(mediaId) as { season_number: number; cover_url: string | null }[]).map((s) => [s.season_number, s.cover_url]),
    );

    // Only missing covers, one at a time (outside the transaction, which must stay synchronous)
    const covers = new Map<number, string | null>();
    for (const v of volumes) {
      if (v.coverUrl && !covers.has(v.number) && !partCovers.get(v.number)) {
        covers.set(v.number, await downloadCover(v.coverUrl));
      }
    }

    const result = sqlite.transaction(() => {
      const insert = sqlite.prepare(`INSERT INTO seasons (media_id, season_number, cover_url, want_to_watch)
        SELECT ?, ?, ?, 0 WHERE NOT EXISTS (SELECT 1 FROM seasons WHERE media_id=? AND season_number=?)`);
      const setCover = sqlite.prepare(`UPDATE seasons SET cover_url=? WHERE media_id=? AND season_number=? AND cover_url IS NULL`);
      let added = 0;
      for (const v of volumes) {
        const cover = covers.get(v.number) ?? null;
        added += insert.run(mediaId, v.number, cover, mediaId, v.number).changes;
        if (cover) setCover.run(cover, mediaId, v.number);
      }
      return { added, total: volumes.length };
    })();

    return NextResponse.json(result);
  } catch (error) {
    console.error("cycle import error:", error);
    return jsonError("Błąd importu cyklu", 500);
  }
}
