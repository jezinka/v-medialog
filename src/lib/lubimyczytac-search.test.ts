import { test } from "node:test";
import assert from "node:assert/strict";
import { firstSearchResultUrl } from "./lubimyczytac-search.ts";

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
