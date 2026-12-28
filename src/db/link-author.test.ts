import { test } from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import { linkAuthor, linkMissingAuthors, updateAuthorRole } from "./link-author.ts";

function testDb() {
  const db = new Database(":memory:");
  db.exec(`
    CREATE TABLE media (id INTEGER PRIMARY KEY, author TEXT, media_type TEXT, genres TEXT, release_year INTEGER);
    CREATE TABLE persons (id INTEGER PRIMARY KEY, name TEXT UNIQUE);
    CREATE TABLE media_persons (id INTEGER PRIMARY KEY, media_id INTEGER, person_id INTEGER, role TEXT, character_name TEXT, display_order INTEGER);
    INSERT INTO persons VALUES (1, 'Queen');
    INSERT INTO media VALUES
      (1, ' Queen ', 'record', '["Rock"]', 1977),
      (2, 'Queen', 'record', NULL, NULL),
      (3, 'Olga Tokarczuk', 'book', NULL, NULL),
      (4, ' ', 'record', NULL, NULL),
      (5, NULL, 'record', NULL, NULL);
  `);
  return db;
}
const links = (db: Database.Database) => db.prepare(
  `SELECT mp.media_id, p.name, mp.role FROM media_persons mp JOIN persons p ON p.id=mp.person_id ORDER BY mp.media_id`
).all();

test("linkAuthor reuses the person of that name and keeps the record's year and genres", () => {
  const db = testDb();
  linkAuthor(db, 1);
  linkAuthor(db, 1);
  assert.deepEqual(links(db), [{ media_id: 1, name: "Queen", role: "artist" }]);
  assert.deepEqual(db.prepare(`SELECT genres, release_year FROM media WHERE id=1`).get(), { genres: '["Rock"]', release_year: 1977 });
});

test("linkMissingAuthors links what is unlinked and fixes the role on records only", () => {
  const db = testDb();
  db.exec(`
    INSERT INTO persons VALUES (2, 'Reżyser');
    INSERT INTO media VALUES (6, 'Ktoś inny', 'movie', NULL, NULL);
    INSERT INTO media_persons VALUES (1, 2, 1, 'director', NULL, 0), (2, 6, 2, 'director', NULL, 0);
  `);
  linkMissingAuthors(db);
  linkMissingAuthors(db);
  assert.deepEqual(links(db), [
    { media_id: 1, name: "Queen", role: "artist" },
    { media_id: 2, name: "Queen", role: "artist" },
    { media_id: 3, name: "Olga Tokarczuk", role: "author" },
    { media_id: 6, name: "Reżyser", role: "director" },
  ]);
});

test("linkMissingAuthors turns a podcast's director into its author", () => {
  const db = testDb();
  db.exec(`
    INSERT INTO media VALUES (6, 'Queen', 'podcast', NULL, NULL);
    INSERT INTO media_persons VALUES (1, 6, 1, 'director', NULL, 0);
  `);
  linkMissingAuthors(db);
  assert.deepEqual(links(db).at(-1), { media_id: 6, name: "Queen", role: "author" });
});

test("updateAuthorRole follows a changed type for the author only, also when the author changed with it", () => {
  const db = testDb();
  db.exec(`
    INSERT INTO persons VALUES (2, 'Ktoś inny');
    INSERT INTO media_persons VALUES (1, 1, 1, 'author', NULL, 0), (2, 1, 2, 'author', NULL, 1);
  `);
  db.exec(`UPDATE media SET author='Queen (zespół)' WHERE id=1`);
  updateAuthorRole(db, 1, { author: " Queen ", media_type: "book" });
  assert.deepEqual(db.prepare(`SELECT person_id, role FROM media_persons ORDER BY id`).all(), [
    { person_id: 1, role: "artist" }, { person_id: 2, role: "author" },
  ]);
});
