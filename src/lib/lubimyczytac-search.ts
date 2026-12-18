/** Book page link of the first result on a lubimyczytac.pl book search page (`/szukaj/ksiazki?phrase=…`). */
export function firstSearchResultUrl(html: string): string | null {
  // Only result cards carry book-card__title; promo/recommendation links elsewhere on the page do not
  const m = /class="book-card__title"[^>]*href="((?:https:\/\/lubimyczytac\.pl)?\/ksiazka\/\d+[^"]*)"/.exec(html);
  if (!m) return null;
  return m[1].startsWith("/") ? `https://lubimyczytac.pl${m[1]}` : m[1];
}
