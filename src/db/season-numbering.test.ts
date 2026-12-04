import { test } from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import { numberSeasons } from "./season-numbering.ts";

const schema = `
  CREATE TABLE seasons (id INTEGER PRIMARY KEY, media_id INTEGER, season_number INTEGER);
  CREATE TABLE sessions (id INTEGER PRIMARY KEY, season_id INTEGER, start_date TEXT);
`;
const numbers = (db: Database.Database) =>
  db.prepare(`SELECT id, season_number FROM seasons ORDER BY id`).all();

test("numberSeasons numbers hand-added parts in reading order, so a cycle import matches them", () => {
  const db = new Database(":memory:");
  db.exec(schema + `
    INSERT INTO seasons VALUES (1, 1, NULL), (2, 1, NULL), (3, 1, NULL);
    INSERT INTO sessions VALUES (1, 2, '2021-01-01'), (2, 1, '2021-02-01');
  `);
  assert.equal(numberSeasons(db, 1, false), true);
  assert.deepEqual(numbers(db), [
    { id: 1, season_number: 2 }, { id: 2, season_number: 1 }, { id: 3, season_number: 3 },
  ]);
});

test("numberSeasons changes nothing when a number would clash", () => {
  const db = new Database(":memory:");
  db.exec(schema + `INSERT INTO seasons VALUES (1, 1, NULL), (2, 1, 1);`);
  assert.equal(numberSeasons(db, 1, false), false);
  assert.deepEqual(numbers(db), [{ id: 1, season_number: null }, { id: 2, season_number: 1 }]);
});
