import { test } from "node:test";
import assert from "node:assert/strict";
import { cycleId, parseCycleVolumes } from "./lubimyczytac-cycle.ts";

const card = (tom: string, img = "https://s.lubimyczytac.pl/upload/books/1/1/111-170x243.jpg") => `
<div class="book-card book-card--l  " data-book-id="1">
  <img class="book-card__cover-image" src="${img}" alt="x" />
  <a class="book-card__title" title="Krew na szlaku #1" href="/ksiazka/1/x">Krew na szlaku #1</a>
  <a class="book-card__highlighted book-card__highlighted--link" href="/cykl/45054/krew-na-szlaku">
    Krew na szlaku (tom
    ${tom})
  </a>
</div>`;

test("cycleId reads the id from a cycle link", () => {
  assert.equal(cycleId("https://lubimyczytac.pl/cykl/45054/krew-na-szlaku"), 45054);
  assert.equal(cycleId("https://lubimyczytac.pl/ksiazka/5101814/krew-na-szlaku-1"), null);
});

test("parseCycleVolumes takes the volume number and a larger cover", () => {
  assert.deepEqual(parseCycleVolumes(card("1") + card("12")), [
    { number: 1, coverUrl: "https://s.lubimyczytac.pl/upload/books/1/1/111-352x500.jpg" },
    { number: 12, coverUrl: "https://s.lubimyczytac.pl/upload/books/1/1/111-352x500.jpg" },
  ]);
});

test("parseCycleVolumes skips cards without a whole volume number", () => {
  assert.deepEqual(parseCycleVolumes(card("1-2") + "<p>no cards</p>"), []);
});
