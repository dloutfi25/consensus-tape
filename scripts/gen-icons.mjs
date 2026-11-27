// Generates PNG icons without dependencies: a "ticker tape" glyph on navy.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";

function crc32(buf) {
  let c,
    crc = ~0;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return ~crc >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, maskable) {
  const px = Buffer.alloc(size * size * 4);
  const bg = [11, 18, 32];
  const pad = maskable ? 0.2 : 0.1;
  // three bars of a balanced "consensus" chart plus a line
  const bars = [
    { x: 0.24, h: 0.3, c: [96, 165, 250] },
    { x: 0.44, h: 0.5, c: [52, 211, 153] },
    { x: 0.64, h: 0.4, c: [251, 191, 36] },
  ];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const fx = x / size,
        fy = y / size;
      let col = bg;
      const inner = fx > pad && fx < 1 - pad && fy > pad && fy < 1 - pad;
      if (inner) col = [17, 27, 46];
      for (const b of bars) {
        const top = 0.78 - b.h * (1 - pad * 0.5);
        if (fx >= b.x && fx < b.x + 0.12 && fy >= top && fy < 0.78) col = b.c;
      }
      if (fy >= 0.8 && fy < 0.83 && fx > 0.2 && fx < 0.8) col = [226, 232, 240];
      const o = (y * size + x) * 4;
      px[o] = col[0];
      px[o + 1] = col[1];
      px[o + 2] = col[2];
      px[o + 3] = 255;
    }
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

mkdirSync("public", { recursive: true });
writeFileSync("public/icon-192.png", png(192, false));
writeFileSync("public/icon-512.png", png(512, false));
writeFileSync("public/icon-maskable-512.png", png(512, true));
writeFileSync("public/apple-touch-icon.png", png(180, true));
console.log("icons written");
