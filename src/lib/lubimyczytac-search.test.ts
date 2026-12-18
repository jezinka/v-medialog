import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLcInput, parseSearchResults } from "./lubimyczytac-search.ts";

const card = (id: number, title: string, authors: string) => `<div
class="book-card book-card--l "
id="listBookElement${id}"><img class="book-card__cover-image" src="https://s.lubimyczytac.pl/upload/books/${id}/170x243.jpg"
alt="x" /></form></div><div class="book-card__info-box"><a class="book-card__title" title="${title}" href="/ksiazka/${id}/x"
data-promooffer-ga-id=""> ${title} </a><div class="book-card__author">${authors}</div><div class="book-card__detail">`;

test("parseSearchResults lists result cards and skips promo links", () => {
  const html = `<a href="https://lubimyczytac.pl/ksiazka/5262053/pan-darek">promo</a>
    ${card(138913, "Wiedźmin", '<a href="/autor/1">Andrzej Sapkowski</a>')}
    ${card(4811730, "Wiedźmin. Szpony i kły", '<a href="/autor/2">Andrzej W. Sawicki</a>, <a href="/autor/3">Przemysław Gul</a>')}`;
  assert.deepEqual(parseSearchResults(html), [
    { url: "https://lubimyczytac.pl/ksiazka/138913/x", title: "Wiedźmin", author: "Andrzej Sapkowski",
      cover_url: "https://s.lubimyczytac.pl/upload/books/138913/170x243.jpg" },
    { url: "https://lubimyczytac.pl/ksiazka/4811730/x", title: "Wiedźmin. Szpony i kły", author: "Andrzej W. Sawicki, Przemysław Gul",
      cover_url: "https://s.lubimyczytac.pl/upload/books/4811730/170x243.jpg" },
  ]);
});

test("parseSearchResults returns nothing when there are no results", () => {
  assert.deepEqual(parseSearchResults("<div>Brak wyników</div>"), []);
});

test("parseLcInput tells links, titles and foreign links apart", () => {
  assert.deepEqual(parseLcInput("Wiedźmin"), { title: "Wiedźmin" });
  assert.deepEqual(parseLcInput("https://lubimyczytac.pl/ksiazka/1/x"), { link: "https://lubimyczytac.pl/ksiazka/1/x" });
  assert.deepEqual(parseLcInput("www.lubimyczytac.pl/ksiazka/1/x"), { link: "https://www.lubimyczytac.pl/ksiazka/1/x" });
  assert.equal(parseLcInput("http://localhost:3000/x?lubimyczytac.pl"), null);
  assert.equal(parseLcInput("https://lubimyczytac.pl.evil.com/x"), null);
});
