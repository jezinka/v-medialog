import { test } from "node:test";
import assert from "node:assert/strict";
import { isYoutubeUrl } from "./youtube.ts";

test("only https links to YouTube are accepted", () => {
  for (const ok of ["https://www.youtube.com/channel/UCbY2IhK3PIxEnmcRbItBORw", "https://youtube.com/@swiatusy", "https://m.youtube.com/@x"]) assert.ok(isYoutubeUrl(ok), ok);
  for (const bad of ["javascript:alert(1)//youtube.com", "http://www.youtube.com/@x", "https:youtube.com/@x", "https://youtube.com@example.org/", "https://youtube.com.example.org/@x", "https://example.org/youtube.com", "www.youtube.com/@x", "", null, 5]) assert.ok(!isYoutubeUrl(bad), String(bad));
});
