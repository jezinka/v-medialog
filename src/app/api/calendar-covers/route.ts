import { NextRequest, NextResponse } from "next/server";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { COVERS_DIR } from "@/lib/covers";
import { zipChunks, type ZipFile } from "@/lib/zip";
import { sqlite } from "@/db";

export const runtime = "nodejs";

/** With a media type the cover goes to that type's folder, without one to the top of the archive. */
type Cover = { title: string; cover_url: string; media_type?: string };

const FOLDERS: Record<string, string> = {
  book: "Książki", comic: "Komiksy", movie: "Filmy", cartoon: "Filmy animowane", series: "Seriale", anime: "Anime",
  play: "Sztuki teatralne", game: "Gry", podcast: "Podcasty", record: "Płyty",
};

function extension(url: string, contentType?: string | null): string {
  if (contentType?.includes("png")) return ".png";
  if (contentType?.includes("webp")) return ".webp";
  if (contentType?.includes("avif")) return ".avif";
  if (contentType?.includes("gif")) return ".gif";
  const match = url.match(/\.(jpe?g|png|webp|avif|gif)(?:\?|$)/i);
  return match ? `.${match[1].toLowerCase().replace("jpeg", "jpg")}` : ".jpg";
}

async function coverData(coverUrl: string): Promise<{ data: Buffer; extension: string }> {
  if (coverUrl.startsWith("/api/covers/") || coverUrl.startsWith("/covers/")) {
    const filename = coverUrl.replace(/^\/(?:api\/)?covers\//, "");
    if (!filename || filename.includes("/") || filename.includes("..")) throw new Error("Nieprawidłowa lokalna okładka");
    const path = join(COVERS_DIR, filename);
    if (!existsSync(path)) throw new Error("brak pliku okładki");
    return { data: readFileSync(path), extension: extension(filename) };
  }

  const url = new URL(coverUrl);
  if (url.protocol !== "https:") throw new Error("Okładka musi używać HTTPS");
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Nie udało się pobrać okładki (${response.status})`);
  const data = Buffer.from(await response.arrayBuffer());
  if (data.length === 0 || data.length > 10 * 1024 * 1024) throw new Error("Nieprawidłowy rozmiar okładki");
  return { data, extension: extension(coverUrl, response.headers.get("content-type")) };
}

/** Reads the covers a few at a time; the ones that fail are listed in a text file at the end. */
async function* coverFiles(covers: Cover[]): AsyncGenerator<ZipFile> {
  const digits = Math.max(2, String(covers.length).length);
  const counts = new Map<string, number>(); // files are numbered within their folder
  const failed: string[] = [];
  for (let start = 0; start < covers.length; start += 8) {
    const batch = covers.slice(start, start + 8);
    const results = await Promise.allSettled(batch.map((cover) => coverData(cover.cover_url)));
    for (const [i, result] of results.entries()) {
      const { title, media_type } = batch[i];
      const folder = media_type ? `${FOLDERS[media_type] ?? "Inne"}/` : "";
      const number = (counts.get(folder) ?? 0) + 1;
      counts.set(folder, number);
      const place = `${folder}${String(number).padStart(digits, "0")}`;
      if (result.status === "rejected") {
        failed.push(`${place} ${title}: ${result.reason instanceof Error ? result.reason.message : "nieznany błąd"}`);
        continue;
      }
      const safeTitle = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80) || "okladka";
      yield { name: `${place}-${safeTitle}${result.value.extension}`, data: result.value.data };
    }
  }
  if (failed.length > 0) yield { name: "brakujace-okladki.txt", data: Buffer.from(failed.join("\n")) };
}

/** Covers of one month's calendar, given by its seasons. */
function monthCovers(seasonIds: number[]): Cover[] {
  return sqlite.prepare(`
    SELECT m.title, COALESCE(sn.cover_url, m.cover_url) AS cover_url
    FROM seasons sn
    JOIN media m ON m.id = sn.media_id
    WHERE sn.id IN (${seasonIds.map(() => "?").join(",")})
      AND COALESCE(sn.cover_url, m.cover_url) IS NOT NULL
  `).all(...seasonIds) as Cover[];
}

/** Covers of everything logged in a year (null: ever), oldest first; seasons sharing the title's cover give it once. */
function periodCovers(year: string | null): Cover[] {
  return sqlite.prepare(`
    SELECT m.title, m.media_type, COALESCE(sn.cover_url, m.cover_url) AS cover_url
    FROM sessions se
    JOIN seasons sn ON sn.id = se.season_id
    JOIN media m ON m.id = sn.media_id
    WHERE sn.want_to_watch = 0
      AND COALESCE(sn.cover_url, m.cover_url) IS NOT NULL
      ${year ? "AND (substr(se.start_date,1,4) = ? OR substr(se.end_date,1,4) = ?)" : ""}
    GROUP BY m.id, COALESCE(sn.cover_url, m.cover_url)
    ORDER BY MIN(se.start_date), m.title
  `).all(...(year ? [year, year] : [])) as Cover[];
}

/**
 * GET /api/calendar-covers?year=2026&month=3&season_ids=1,2   (a month of the calendar)
 * GET /api/calendar-covers?year=2026                          (everything logged in a year)
 * GET /api/calendar-covers?all=1                              (everything logged)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");
  const seasonIds = [...new Set(
    (searchParams.get("season_ids") ?? "").split(",").map(Number).filter((id) => Number.isSafeInteger(id) && id > 0)
  )];
  const byMonth = month != null || searchParams.has("season_ids");
  if (year == null ? byMonth || !searchParams.has("all") : !/^\d{4}$/.test(year)) {
    return NextResponse.json({ error: "Nieprawidłowy okres" }, { status: 400 });
  }
  if (byMonth && (seasonIds.length === 0 || seasonIds.length > 31 || !/^\d{1,2}$/.test(month ?? ""))) {
    return NextResponse.json({ error: "Nieprawidłowe dane miesiąca" }, { status: 400 });
  }

  try {
    const covers = byMonth ? monthCovers(seasonIds) : periodCovers(year);
    if (covers.length === 0) return NextResponse.json({ error: "Brak okładek do pobrania" }, { status: 404 });

    const period = [year ?? "wszystkie", month?.padStart(2, "0")].filter(Boolean).join("-");
    // Sent as it is read: all years together are too much to hold in memory
    const chunks = zipChunks(coverFiles(covers));
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const { done, value } = await chunks.next();
        if (done) controller.close();
        else controller.enqueue(value);
      },
      async cancel() {
        await chunks.return(undefined);
      },
    });
    return new NextResponse(body, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="okladki-${period}.zip"`,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Nie udało się przygotować archiwum okładek" }, { status: 500 });
  }
}
