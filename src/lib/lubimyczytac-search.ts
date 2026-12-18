/** Book page link of the first result on a lubimyczytac.pl book search page (`/szukaj/ksiazki?phrase=…`). */
export function firstSearchResultUrl(html: string): string | null {
  // Only result cards carry book-card__title; promo/recommendation links elsewhere on the page do not
  const m = /class="book-card__title"[^>]*href="((?:https:\/\/lubimyczytac\.pl)?\/ksiazka\/\d+[^"]*)"/.exec(html);
  if (!m) return null;
  return m[1].startsWith("/") ? `https://lubimyczytac.pl${m[1]}` : m[1];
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
