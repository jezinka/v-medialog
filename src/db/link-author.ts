import type Database from "better-sqlite3";
import { authorRole } from "../lib/utils.ts";

/**
 * Links media that has an author but no people yet to the person of that name, creating the person when missing.
 * Touches nothing else of the media. Takes the db handle so db/index.ts can use it without a circular import.
 */
export function linkAuthor(db: Database.Database, mediaId: number) {
  const media = db.prepare(
    `SELECT author, media_type FROM media WHERE id=? AND NOT EXISTS (SELECT 1 FROM media_persons WHERE media_id=media.id)`
  ).get(mediaId) as { author: string | null; media_type: string } | undefined;
  const name = media?.author?.trim();
  if (!media || !name) return;

  const person = db.prepare(`SELECT id FROM persons WHERE name=?`).get(name) as { id: number } | undefined;
  const personId = person?.id ?? db.prepare(`INSERT INTO persons (name) VALUES (?)`).run(name).lastInsertRowid;
  db.prepare(`INSERT INTO media_persons (media_id, person_id, role, display_order) VALUES (?, ?, ?, 0)`)
    .run(mediaId, personId, authorRole(media.media_type));
}

/** After a type change, moves the link of the author the media had `before` it to the role of the current type. */
export function updateAuthorRole(db: Database.Database, mediaId: number, before: { author: string | null; media_type: string }) {
  const media = db.prepare(`SELECT media_type FROM media WHERE id=?`).get(mediaId) as { media_type: string } | undefined;
  if (!media || !before.author) return;
  db.prepare(`UPDATE media_persons SET role=? WHERE media_id=? AND role=? AND person_id=(SELECT id FROM persons WHERE name=?)`)
    .run(authorRole(media.media_type), mediaId, authorRole(before.media_type), before.author.trim());
}

/** Links all media still without people, and fixes people saved as directors of records and podcasts. */
export function linkMissingAuthors(db: Database.Database) {
  db.transaction(() => {
    db.exec(`
      UPDATE media_persons SET role='artist'
      WHERE role IN ('director', 'author') AND media_id IN (SELECT id FROM media WHERE media_type='record');
      UPDATE media_persons SET role='author'
      WHERE role='director' AND media_id IN (SELECT id FROM media WHERE media_type='podcast')
    `);
    const rows = db.prepare(`
      SELECT id FROM media WHERE trim(coalesce(author, '')) <> ''
        AND NOT EXISTS (SELECT 1 FROM media_persons WHERE media_id=media.id)
    `).all() as { id: number }[];
    for (const { id } of rows) linkAuthor(db, id);
  }).immediate();
}
