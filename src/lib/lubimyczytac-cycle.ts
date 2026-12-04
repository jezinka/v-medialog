/** Reading a lubimyczytac.pl cycle ("cykl") page: one entry per numbered volume. */

export interface CycleVolume {
  number: number;
  coverUrl: string | null;
}

/** Cycle id from a link like https://lubimyczytac.pl/cykl/45054/krew-na-szlaku */
export function cycleId(url: string): number | null {
  const m = /lubimyczytac\.pl\/cykl\/(\d+)/.exec(url);
  return m ? Number(m[1]) : null;
}

/**
 * Volumes from the book cards of a cycle list (HTML of the page or of `/series/getMoreBooks`).
 * Cards without a whole volume number ("tom 1-2", no number) are skipped.
 */
export function parseCycleVolumes(html: string): CycleVolume[] {
  return html.split(/class="book-card book-card--/).slice(1).flatMap((card) => {
    const tom = /\(tom\s*(\d+)\s*\)/.exec(card);
    if (!tom) return [];
    const cover = /book-card__cover-image"\s+src="([^"]+)"/.exec(card)?.[1] ?? null;
    // The list shows 170x243 thumbnails; the same image exists at 352x500
    return [{ number: Number(tom[1]), coverUrl: cover?.replace(/-170x243\./, "-352x500.") ?? null }];
  });
}
