import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeHtmlEntities } from "./html-entities.ts";

test("decodes named, numeric and double-encoded entities", () => {
  assert.equal(decodeHtmlEntities("koleżanka &ndash; niesłysząca"), "koleżanka – niesłysząca");
  assert.equal(decodeHtmlEntities("a &amp;ndash; b &#039;c&#x27; &oacute;"), "a – b 'c' ó");
  assert.equal(decodeHtmlEntities("&unknown; & zostaje"), "&unknown; & zostaje");
});
