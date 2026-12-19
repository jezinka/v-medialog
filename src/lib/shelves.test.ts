import { test } from "node:test";
import assert from "node:assert/strict";
import { shelfItems, sortShelf } from "./shelves.ts";

const s = (mediaId: number, title: string, startDate: string, author: string | null = null, mediaType = "book") =>
  ({ mediaId, title, author, mediaType, startDate });

test("a title read twice is one item dated by its first session; other types are left out", () => {
  const items = shelfItems([s(1, "B", "2026-05-01"), s(1, "B", "2026-02-01"), s(2, "Gra", "2026-01-01", null, "game")]);
  assert.deepEqual(items.map((i) => [i.mediaId, i.date]), [[1, "2026-02-01"]]);
});

test("sorting by author goes by surname", () => {
  const items = [s(1, "A", "2026-01-01", "Alan Rickman"), s(2, "B", "2026-01-01", "Cal Newport, Ktoś Inny")].map((i) => ({ ...i, date: i.startDate }));
  assert.deepEqual(sortShelf(items, "author").map((i) => i.title), ["B", "A"]);
});

test("sorting by title, author (missing last) and date", () => {
  const items = [s(1, "Żółw", "2026-03-01", "Adamska"), s(2, "Ala", "2026-01-01"), s(3, "Łąka", "2026-02-01", "Zieliński")]
    .map((i) => ({ ...i, date: i.startDate }));
  assert.deepEqual(sortShelf(items, "title").map((i) => i.title), ["Ala", "Łąka", "Żółw"]);
  assert.deepEqual(sortShelf(items, "author").map((i) => i.title), ["Żółw", "Łąka", "Ala"]);
  assert.deepEqual(sortShelf(items, "date").map((i) => i.title), ["Ala", "Łąka", "Żółw"]);
});
