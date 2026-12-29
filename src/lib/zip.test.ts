import { test } from "node:test";
import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { zipChunks } from "./zip.ts";

test("zipChunks writes a directory that points at every file", async () => {
  const files = [{ name: "01-a.jpg", data: Buffer.from("first") }, { name: "02-ł.png", data: Buffer.from("second one") }];
  const chunks: Buffer[] = [];
  for await (const chunk of zipChunks((async function* () { yield* files; })())) chunks.push(chunk);
  const zip = Buffer.concat(chunks);

  const end = zip.length - 22;
  assert.equal(zip.readUInt32LE(end), 0x06054b50);
  assert.equal(zip.readUInt16LE(end + 10), files.length);
  let entry = zip.readUInt32LE(end + 16);
  assert.equal(entry + zip.readUInt32LE(end + 12), end);
  for (const { name, data } of files) {
    assert.equal(zip.readUInt32LE(entry), 0x02014b50);
    // Unix origin and a readable mode, or unzip garbles Polish names
    assert.equal(zip[entry + 5], 3);
    assert.equal(zip.readUInt32LE(entry + 38) >>> 16, 0o100644);
    assert.equal(zip.readUInt32LE(entry + 16), crc32(data));
    const nameLength = zip.readUInt16LE(entry + 28);
    assert.equal(zip.toString("utf8", entry + 46, entry + 46 + nameLength), name);
    const local = zip.readUInt32LE(entry + 42);
    assert.equal(zip.readUInt32LE(local), 0x04034b50);
    const start = local + 30 + nameLength;
    assert.deepEqual(zip.subarray(start, start + zip.readUInt32LE(entry + 24)), data);
    entry += 46 + nameLength;
  }
});
