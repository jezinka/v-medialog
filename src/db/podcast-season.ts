import type Database from "better-sqlite3";

/**
 * Season a session starting on `date` belongs to. A podcast's seasons are years, so its sessions go to the season
 * of their year, whichever one was asked for; it is created when missing (an empty season asked for is renumbered instead).
 * Other media keep `seasonId`.
 */
export function sessionSeasonId(db: Database.Database, seasonId: number, date: string): number {
  const podcast = db.prepare(
    `SELECT m.id FROM seasons s JOIN media m ON m.id = s.media_id WHERE s.id=? AND m.media_type='podcast'`
  ).get(seasonId) as { id: number } | undefined;
  if (!podcast) return seasonId;
  const year = Number(date.slice(0, 4));
  const existing = db.prepare(`SELECT id FROM seasons WHERE media_id=? AND season_number=? ORDER BY id`).get(podcast.id, year) as { id: number } | undefined;
  if (existing) return existing.id;
  const renumbered = db.prepare(
    `UPDATE seasons SET season_number=? WHERE id=? AND NOT EXISTS (SELECT 1 FROM sessions WHERE season_id=seasons.id)`
  ).run(year, seasonId).changes;
  if (renumbered) return seasonId;
  return Number(db.prepare(`INSERT INTO seasons (media_id, season_number, want_to_watch) VALUES (?, ?, 0)`).run(podcast.id, year).lastInsertRowid);
}
