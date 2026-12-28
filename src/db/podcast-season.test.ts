import { test } from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import { sessionSeasonId } from "./podcast-season.ts";

function open(mediaType: string) {
  const db = new Database(":memory:");
  db.exec(`
    CREATE TABLE media (id INTEGER PRIMARY KEY, media_type TEXT);
    CREATE TABLE seasons (id INTEGER PRIMARY KEY, media_id INTEGER, season_number INTEGER, want_to_watch INTEGER);
    CREATE TABLE sessions (id INTEGER PRIMARY KEY, season_id INTEGER, start_date TEXT);
    INSERT INTO media VALUES (1, '${mediaType}'), (2, 'podcast');
    INSERT INTO seasons VALUES (10, 1, 2020, 0), (11, 1, 2021, 0), (20, 2, 2026, 0);
    INSERT INTO sessions VALUES (1, 10, '2020-05-01'), (2, 11, '2021-05-01');
  `);
  return db;
}
const seasons = (db: Database.Database) => db.prepare(`SELECT id, season_number FROM seasons WHERE media_id=1 ORDER BY id`).raw().all();

test("a podcast's session goes to the season of its year, created once", () => {
  const db = open("podcast");
  assert.equal(sessionSeasonId(db, 10, "2021-12-31"), 11);
  const created = sessionSeasonId(db, 10, "2026-01-02"); // not the 2026 season of another podcast
  assert.equal(sessionSeasonId(db, 11, "2026-03-01"), created);
  assert.deepEqual(seasons(db), [[10, 2020], [11, 2021], [created, 2026]]);
});

test("an empty season asked for becomes the year's season, so a first season made as no. 1 doesn't linger", () => {
  const db = open("podcast");
  db.exec(`DELETE FROM sessions WHERE season_id=11; UPDATE seasons SET season_number=1 WHERE id=11`);
  assert.equal(sessionSeasonId(db, 11, "2026-01-02"), 11);
  assert.deepEqual(seasons(db), [[10, 2020], [11, 2026]]);
});

test("other media keep the season asked for", () => {
  const db = open("series");
  assert.equal(sessionSeasonId(db, 10, "2026-01-02"), 10);
  assert.deepEqual(seasons(db), [[10, 2020], [11, 2021]]);
});
