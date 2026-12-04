import { NextRequest, NextResponse } from "next/server";
import { sqlite } from "@/db";
import { downloadCover } from "@/lib/covers";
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
    if (!data?.left) break;
  }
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

    // Covers are downloaded before the transaction (it must stay synchronous)
    const covers = await Promise.all(volumes.map((v) => (v.coverUrl ? downloadCover(v.coverUrl) : null)));

    const result = sqlite.transaction(() => {
      const existing = new Map(
        (sqlite.prepare(`SELECT id, season_number, cover_url FROM seasons WHERE media_id=? AND season_number IS NOT NULL`)
          .all(mediaId) as { id: number; season_number: number; cover_url: string | null }[])
          .map((s) => [s.season_number, s]),
      );
      const insert = sqlite.prepare(`INSERT INTO seasons (media_id, season_number, cover_url, want_to_watch) VALUES (?, ?, ?, 0)`);
      const setCover = sqlite.prepare(`UPDATE seasons SET cover_url=? WHERE id=?`);
      let added = 0;
      volumes.forEach((v, i) => {
        const s = existing.get(v.number);
        if (!s) {
          insert.run(mediaId, v.number, covers[i]);
          existing.set(v.number, { id: -1, season_number: v.number, cover_url: covers[i] });
          added++;
        } else if (!s.cover_url && covers[i] && s.id > 0) {
          setCover.run(covers[i], s.id);
        }
      });
      return { added, total: volumes.length };
    })();

    return NextResponse.json(result);
  } catch (error) {
    console.error("cycle import error:", error);
    return jsonError("Błąd importu cyklu", 500);
  }
}
