import { NextRequest, NextResponse } from "next/server";
import { downloadCover } from "@/lib/covers";
import { decodeHtmlEntities } from "@/lib/html-entities";
import { firstSearchResultUrl, parseLcInput } from "@/lib/lubimyczytac-search";

export interface LubimyczytacData {
  title: string;
  original_title: string | null;
  author: string | null;
  cover_url: string | null;
  description: string | null;
}

function extractMeta(html: string, property: string): string | null {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, "i");
  const m = re.exec(html) ?? new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, "i").exec(html);
  return m ? decodeHtmlEntities(m[1]) : null;
}

function extractBookJsonLd(html: string): Record<string, unknown> | null {
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    try {
      const obj = JSON.parse(m[1]) as Record<string, unknown>;
      if (obj["@type"] === "Book") return obj;
    } catch {
      // skip malformed blocks
    }
  }
  return null;
}

function extractOriginalTitle(html: string): string | null {
  const re = /Tytu[łl]\s+oryginalny[\s\S]{0,120}?<dd[^>]*>([\s\S]*?)<\/dd>/i;
  const m = re.exec(html);
  if (!m) return null;
  return m[1].replace(/<[^>]+>/g, "").trim() || null;
}

async function fetchPage(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; MediaLog/1.0)",
      "Accept-Language": "pl,en;q=0.9",
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

export async function POST(req: NextRequest) {
  let url: string;
  try {
    ({ url } = await req.json() as { url: string });
  } catch {
    return NextResponse.json({ error: "Nieprawidłowe żądanie" }, { status: 400 });
  }

  const input = url?.trim();
  if (!input) {
    return NextResponse.json({ error: "Podaj link do lubimyczytac.pl albo tytuł" }, { status: 400 });
  }
  const parsed = parseLcInput(input);
  if (!parsed) {
    return NextResponse.json({ error: "Podaj link do lubimyczytac.pl" }, { status: 400 });
  }

  let html: string;
  try {
    let bookUrl: string;
    if ("link" in parsed) {
      bookUrl = parsed.link;
    } else {
      // ponytail: first search result, like the TMDB title fill; add a picker if it is often wrong
      const found = firstSearchResultUrl(
        await fetchPage(`https://lubimyczytac.pl/szukaj/ksiazki?phrase=${encodeURIComponent(input)}`),
      );
      if (!found) return NextResponse.json({ error: `Nie znaleziono "${input}"` }, { status: 404 });
      bookUrl = found;
    }
    html = await fetchPage(bookUrl);
  } catch (e) {
    return NextResponse.json({ error: `Błąd pobierania strony: ${(e as Error).message}` }, { status: 502 });
  }

  const jsonLd = extractBookJsonLd(html);

  const title: string =
    (jsonLd?.["name"] as string | undefined) ||
    extractMeta(html, "og:title")?.split("|")[0].trim() ||
    "";

  if (!title) {
    return NextResponse.json({ error: "Nie znaleziono tytułu na stronie" }, { status: 422 });
  }

  const authorRaw =
    (jsonLd?.["author"] as { name?: string } | undefined)?.name ||
    extractMeta(html, "books:author") ||
    null;

  const externalCoverUrl =
    // schema.org `image` may also be an ImageObject or an array; only a plain URL is used
    (typeof jsonLd?.["image"] === "string" ? jsonLd["image"] : undefined) ||
    extractMeta(html, "og:image") ||
    null;

  // Download cover locally so it survives if lubimyczytac goes down
  const cover_url = externalCoverUrl ? await downloadCover(externalCoverUrl) : null;

  const description =
    (jsonLd?.["description"] as string | undefined) ||
    extractMeta(html, "og:description") ||
    null;

  const originalTitle = extractOriginalTitle(html);

  const data: LubimyczytacData = {
    title,
    original_title: originalTitle,
    author: authorRaw ?? null,
    cover_url,
    description: description ? decodeHtmlEntities(description).slice(0, 1000) : null,
  };

  return NextResponse.json(data);
}
