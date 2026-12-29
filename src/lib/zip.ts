import { crc32 } from "node:zlib";

export interface ZipFile { name: string; data: Buffer }

/** Yields an uncompressed ZIP archive (images do not shrink) piece by piece, so only the current file is held in memory. */
// ponytail: plain ZIP32, up to 65 535 files and 4 GB; switch to ZIP64 past that
export async function* zipChunks(files: AsyncIterable<ZipFile>): AsyncGenerator<Buffer> {
  const centralDirectory: Buffer[] = [];
  let count = 0;
  let offset = 0;

  for await (const { name, data } of files) {
    const filename = Buffer.from(name);
    const checksum = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(filename.length, 26);
    yield Buffer.concat([local, filename, data]);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(0x0314, 4); // made on Unix: unzip garbles UTF-8 names marked as MS-DOS
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(filename.length, 28);
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38); // Unix mode: a regular file, rw-r--r--
    central.writeUInt32LE(offset, 42);
    centralDirectory.push(central, filename);
    offset += local.length + filename.length + data.length;
    count++;
  }

  const directory = Buffer.concat(centralDirectory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(count, 8);
  end.writeUInt16LE(count, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  yield Buffer.concat([directory, end]);
}
