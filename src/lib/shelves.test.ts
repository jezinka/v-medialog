import { test } from "node:test";
import assert from "node:assert/strict";
import { inYear, isCinema, mergedShelfItems, sessionYears, shelfItems, shelfLetter, shelfOf, sortShelf, startsLetter, universeShelves, type ShelfItem } from "./shelves.ts";

const s = (seasonId: number, mediaId: number, startDate: string, seasonNumber: number | null = null, mediaType = "book") =>
  ({ seasonId, mediaId, seasonNumber, title: `T${mediaId}`, author: null, mediaType, coverUrl: null, startDate });

const item = (title: string, date: string, author: string | null = null, part: number | null = null): ShelfItem =>
  ({ key: title, mediaId: 0, title, part, years: null, author, mediaType: "book", coverUrl: null, discontinued: false, withChild: false, cinema: false, universeId: null, universeName: null, date });

test("re-reads and re-watches are one item dated by the first, even as separate seasons; unknown types are left out", () => {
  const items = shelfItems([
    s(10, 1, "2026-05-01"), s(11, 1, "2026-02-01"),
    s(20, 2, "2026-03-01", 1, "movie"), s(21, 2, "2026-04-01", 2, "movie"),
    s(30, 3, "2026-01-01", null, "unknown"),
  ]);
  assert.deepEqual(items.map((i) => [i.mediaId, i.date, i.part]), [[1, "2026-02-01", null], [2, "2026-03-01", null]]);
});

test("each volume of a title is its own numbered item", () => {
  const items = shelfItems([s(11, 1, "2026-06-17", 1, "comic"), s(12, 1, "2026-06-18", 2, "comic"), s(30, 3, "2026-01-01", 1, "comic")]);
  assert.deepEqual(items.map((i) => [i.mediaId, i.part]), [[1, 1], [1, 2], [3, null]]);
});

test("a podcast stands once with the range of its years; no range within one year", () => {
  const sessions = [s(12, 1, "2023-05-01", 2023, "podcast"), s(11, 1, "2020-02-01", 2020, "podcast"), s(13, 1, "2026-01-01", 2026, "podcast"), s(20, 2, "2021-01-01", 2021, "podcast"), s(20, 2, "2021-03-01", 2021, "podcast")];
  assert.deepEqual(shelfItems(sessions).map((i) => [i.mediaId, i.part, i.years, i.date]), [[1, null, "2020–2026", "2020-02-01"], [2, null, null, "2021-01-01"]]);
  assert.deepEqual(shelfItems(sessions.slice(0, 1)).map((i) => i.years), [null]);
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

test("years with sessions, newest first; a session spanning New Year counts in both", () => {
  const sessions = [{ startDate: "2024-12-30", endDate: "2025-01-02" }, { startDate: "2026-03-01", endDate: null }];
  assert.deepEqual(sessionYears(sessions), [2026, 2025, 2024]);
  assert.deepEqual([2024, 2025, 2026].map((y) => inYear(sessions[0], y)), [true, true, false]);
});

test("sessions with the child make their own spine on the child shelf; the same film alone stays on the film shelf", () => {
  const items = shelfItems([
    { ...s(1, 1, "2026-01-01", null, "movie"), withChild: 1 },
    { ...s(2, 1, "2026-02-01", null, "movie"), withChild: 0 },
  ]);
  assert.deepEqual(items.map((i) => [shelfOf(i), i.date]), [["child", "2026-01-01"], ["movie", "2026-02-01"]]);
});

test("a single season watched both alone and with the child gets no number on either spine", () => {
  const items = shelfItems([
    { ...s(1, 1, "2026-01-01", 1, "series"), withChild: 1 },
    { ...s(1, 1, "2026-02-01", 1, "series"), withChild: 0 },
  ]);
  assert.deepEqual(items.map((i) => [shelfOf(i), i.part]), [["child", null], ["series", null]]);
});

test("a film is a cinema one when any of its watches was in the cinema", () => {
  const items = shelfItems([
    { ...s(1, 1, "2026-01-01", null, "movie"), cinema: 0 },
    { ...s(2, 1, "2026-02-01", null, "movie"), cinema: 1 },
    { ...s(3, 2, "2026-03-01", null, "movie"), cinema: 0 },
  ]);
  assert.deepEqual(items.map((i) => [i.mediaId, isCinema(i)]), [[1, true], [2, false]]);
});

test("a film seen in the cinema alone and with the child is one cinema spine once merged", () => {
  const sessions = [
    { ...s(1, 1, "2026-01-01", null, "movie"), cinema: 1, withChild: 1 },
    { ...s(2, 1, "2026-02-01", null, "movie"), cinema: 1, withChild: 0 },
  ];
  assert.equal(shelfItems(sessions).filter(isCinema).length, 2);
  assert.deepEqual(mergedShelfItems(sessions).filter(isCinema).map((i) => [i.mediaId, i.date]), [[1, "2026-01-01"]]);
});

test("index letters: title or author surname, digits as #, none by date or without author", () => {
  assert.equal(shelfLetter(item("„łąka”", "2026-01-01"), "title"), "Ł");
  assert.equal(shelfLetter(item("1670", "2026-01-01"), "title"), "#");
  assert.equal(shelfLetter(item("÷ (Deluxe)", "2026-01-01"), "title"), "#");
  assert.equal(shelfLetter(item("+", "2026-01-01"), "title"), "#");
  assert.equal(shelfLetter(item("\u200bZero", "2026-01-01"), "title"), "Z");
  assert.equal(shelfLetter(item("Ala", "2026-01-01", "Neil Gaiman"), "author"), "G");
  assert.equal(shelfLetter(item("Ala", "2026-01-01"), "author"), null);
  assert.equal(shelfLetter(item("Ala", "2026-01-01", "Neil Gaiman"), "date"), null);
  assert.deepEqual(["E", "É", "F", null].map((l, i, a) => startsLetter(l, i ? a[i - 1] : null)), [true, false, true, false]);
});

test("a title in quotes sorts under its first letter, so letter tags run in order", () => {
  const items = ["Lis", "„Lalka”", "Ala", "...i inne", "Zorro"].map((t) => item(t, "2026-01-01"));
  const sorted = sortShelf(items, "title");
  assert.deepEqual(sorted.map((i) => shelfLetter(i, "title")), ["A", "I", "L", "L", "Z"]);
  assert.deepEqual(sorted.map((i, n) => startsLetter(shelfLetter(i, "title"), n ? shelfLetter(sorted[n - 1], "title") : null)),
    [true, true, true, false, true]);
});

test("symbol titles sort before digits and share their # tag", () => {
  const sorted = sortShelf(["11", "Abstrakt", "÷ (Deluxe)", "+", "1989"].map((t) => item(t, "2026-01-01")), "title");
  assert.deepEqual(sorted.map((i) => shelfLetter(i, "title")), ["#", "#", "#", "#", "A"]);
});

test("a shelf per universe, by name, mixing kinds; titles outside a universe stay out", () => {
  const items = shelfItems([
    { ...s(1, 1, "2026-01-01", 1, "comic"), universeId: 7, universeName: "Berserk" },
    { ...s(2, 2, "2026-02-01", 1, "anime"), universeId: 7, universeName: "Berserk" },
    { ...s(3, 3, "2026-03-01", null, "movie"), universeId: 5, universeName: "Alien" },
    s(4, 4, "2026-04-01"),
  ]);
  assert.deepEqual(universeShelves(items).map((u) => [u.name, u.items.map((i) => i.mediaType)]),
    [["Alien", ["movie"]], ["Berserk", ["comic", "anime"]]]);
});
