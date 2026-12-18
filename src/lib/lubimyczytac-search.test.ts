import { test } from "node:test";
import assert from "node:assert/strict";
import { firstSearchResultUrl, parseLcInput } from "./lubimyczytac-search.ts";

test("firstSearchResultUrl skips promo links and takes the first result card", () => {
  const html = `
    <a href="https://lubimyczytac.pl/ksiazka/5262053/pan-darek">promo</a>
    <div class="book-card__info-box"><a class="book-card__title" title="Wiedźmin" href="/ksiazka/138913/wiedzmin"
    data-promooffer-ga-id=""> Wiedźmin </a></div>
    <a class="book-card__title" title="Inna" href="/ksiazka/1/inna">Inna</a>`;
  assert.equal(firstSearchResultUrl(html), "https://lubimyczytac.pl/ksiazka/138913/wiedzmin");
});

test("firstSearchResultUrl returns null when there are no results", () => {
  assert.equal(firstSearchResultUrl("<div>Brak wyników</div>"), null);
});

test("parseLcInput tells links, titles and foreign links apart", () => {
  assert.deepEqual(parseLcInput("Wiedźmin"), { title: "Wiedźmin" });
  assert.deepEqual(parseLcInput("https://lubimyczytac.pl/ksiazka/1/x"), { link: "https://lubimyczytac.pl/ksiazka/1/x" });
  assert.deepEqual(parseLcInput("www.lubimyczytac.pl/ksiazka/1/x"), { link: "https://www.lubimyczytac.pl/ksiazka/1/x" });
  assert.equal(parseLcInput("http://localhost:3000/x?lubimyczytac.pl"), null);
  assert.equal(parseLcInput("https://lubimyczytac.pl.evil.com/x"), null);
});
