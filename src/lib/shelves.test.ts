import { test } from "node:test";
import assert from "node:assert/strict";
import { shelfItems, sortShelf, type ShelfItem } from "./shelves.ts";

const s = (seasonId: number, mediaId: number, startDate: string, seasonNumber: number | null = null, mediaType = "book") =>
  ({ seasonId, mediaId, seasonNumber, title: `T${mediaId}`, author: null, mediaType, coverUrl: null, startDate });

const item = (title: string, date: string, author: string | null = null, part: number | null = null): ShelfItem =>
  ({ seasonId: 0, mediaId: 0, title, part, author, mediaType: "book", coverUrl: null, date });

test("a season read twice is one item dated by its first session; other types are left out", () => {
  const items = shelfItems([s(10, 1, "2026-05-01"), s(10, 1, "2026-02-01"), s(20, 2, "2026-01-01", null, "game")]);
  assert.deepEqual(items.map((i) => [i.seasonId, i.date, i.part]), [[10, "2026-02-01", null]]);
});

test("each volume of a title is its own numbered item", () => {
  const items = shelfItems([s(11, 1, "2026-06-17", 1, "comic"), s(12, 1, "2026-06-18", 2, "comic"), s(30, 3, "2026-01-01", 1, "comic")]);
  assert.deepEqual(items.map((i) => [i.seasonId, i.part]), [[11, 1], [12, 2], [30, null]]);
});

test("sorting by author goes by surname", () => {
  const items = [item("A", "2026-01-01", "Alan Rickman"), item("B", "2026-01-01", "Cal Newport, Ktoś Inny")];
  assert.deepEqual(sortShelf(items, "author").map((i) => i.title), ["B", "A"]);
});

test("sorting by title, author (missing last) and date; volumes of a title in order", () => {
  const items = [item("Żółw", "2026-03-01", "Adamska"), item("Ala", "2026-01-01"), item("Łąka", "2026-02-01", "Zieliński")];
  assert.deepEqual(sortShelf(items, "title").map((i) => i.title), ["Ala", "Łąka", "Żółw"]);
  assert.deepEqual(sortShelf(items, "author").map((i) => i.title), ["Żółw", "Łąka", "Ala"]);
  assert.deepEqual(sortShelf(items, "date").map((i) => i.title), ["Ala", "Łąka", "Żółw"]);
  const vols = [item("Berserk", "2026-01-01", null, 3), item("Berserk", "2026-01-01", null, 1), item("Berserk", "2026-01-01", null, 2)];
  assert.deepEqual(sortShelf(vols, "title").map((i) => i.part), [1, 2, 3]);
});
