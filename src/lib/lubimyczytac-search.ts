import { decodeHtmlEntities } from "./html-entities.ts";

export interface LcCandidate {
  url: string;
  title: string;
  author: string | null;
  cover_url: string | null;
}

/** Book results of a lubimyczytac.pl search page (`/szukaj/ksiazki?phrase=…`), in page order. */
export function parseSearchResults(html: string, limit = 8): LcCandidate[] {
  // Only result cards carry book-card__title; promo/recommendation links elsewhere on the page do not
  return html.split(/class="book-card book-card--/).slice(1).flatMap((card) => {
    const t = /class="book-card__title"\s+title="([^"]*)"\s+href="((?:https:\/\/lubimyczytac\.pl)?\/ksiazka\/\d+[^"]*)"/.exec(card);
    if (!t) return [];
    const author = /class="book-card__author">([\s\S]*?)<\/div>/.exec(card)?.[1].replace(/<[^>]+>/g, "").trim();
    const cover = /book-card__cover-image"\s+src="([^"]+)"/.exec(card)?.[1] ?? null;
    return [{
      url: t[2].startsWith("/") ? `https://lubimyczytac.pl${t[2]}` : t[2],
      title: decodeHtmlEntities(t[1]),
      author: author ? decodeHtmlEntities(author) : null,
      cover_url: cover,
    }];
  }).slice(0, limit);
}

/**
 * What the user typed into the fill: a lubimyczytac.pl link (scheme optional), a title to search,
 * or null for a link to another site (only lubimyczytac.pl pages are fetched).
 */
export function parseLcInput(input: string): { link: string } | { title: string } | null {
  const looksLikeLink = /^https?:\/\//i.test(input) || /^(www\.)?lubimyczytac\.pl\//i.test(input);
  if (!looksLikeLink) return { title: input };
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    const host = url.hostname.toLowerCase();
    return host === "lubimyczytac.pl" || host.endsWith(".lubimyczytac.pl") ? { link: url.href } : null;
  } catch {
    return null;
  }
}
