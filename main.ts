// news-image-20261203 — one poster of Thursday 3 December 2026 world news.
// Drawn deterministically in pure Node 22 (stdlib only, no network, no
// external assets, no system fonts) as a 1024x1024 PNG: own zlib + CRC32
// encoder and a hand-built 5x7 bitmap font render every pixel you see.
import * as fs from "node:fs";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

// ---- palette ----
const INK = [16, 24, 40];
const PAPER = [248, 246, 238];
const NAVY = [13, 32, 61];
const GOLD = [212, 160, 44];
const RED = [176, 42, 42];
const BLUE = [36, 90, 158];
const TEAL = [18, 122, 110];
const GREEN = [46, 125, 62];
const ORANGE = [198, 102, 24];
const PURPLE = [96, 62, 142];
const WHITE = [255, 255, 255];
const GREY = [90, 98, 112];
const LIGHT = [232, 230, 222];

// ---- pixel buffer ----
const px = new Uint8Array(W * H * 3);
function set(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: number[]) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
}
function circle(cx: number, cy: number, r: number, c: number[]) {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= r * r) set(x, y, c);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, c: number[]) {
  const dx = x1 - x0, dy = y1 - y0;
  const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= n; i++)
    set(Math.round(x0 + (dx * i) / n), Math.round(y0 + (dy * i) / n), c);
}
function thickLine(x0: number, y0: number, x1: number, y1: number, t: number, c: number[]) {
  const dx = x1 - x0, dy = y1 - y0;
  const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
  const r = Math.floor(t / 2);
  for (let i = 0; i <= n; i++) {
    const cx = Math.round(x0 + (dx * i) / n), cy = Math.round(y0 + (dy * i) / n);
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) set(cx + a, cy + b, c);
  }
}

// ---- 5x7 bitmap font (each row a 5-bit value, MSB = left column) ----
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  ":": [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  "-": [0, 0, 0, 0x0e, 0, 0, 0],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0, 0x04],
  "%": [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "/": [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  "+": [0, 0x04, 0x04, 0x0e, 0x04, 0x04, 0],
  "=": [0, 0, 0x1f, 0, 0x1f, 0, 0],
  "•": [0, 0x04, 0x0e, 0x0e, 0x0e, 0x04, 0],
};
function textWidth(s: string, sc: number): number {
  return s.length * 6 * sc - sc;
}
function drawText(x: number, y: number, s: string, sc: number, c: number[]) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = FONT[ch] ?? FONT["?"];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r] & (1 << (4 - col)))
          rect(cx + col * sc, y + r * sc, sc, sc, c);
    cx += 6 * sc;
  }
}
function drawTextCentered(x0: number, x1: number, y: number, s: string, sc: number, c: number[]) {
  const w = textWidth(s, sc);
  drawText(x0 + Math.floor((x1 - x0 - w) / 2), y, s, sc, c);
}
// Wrap words to lines of at most maxChars characters.
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (!cur) { cur = w; continue; }
    if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---- story icons (drawn in a 76x76 box at x,y) ----
function iconFlags(x: number, y: number, c1: number[], c2: number[]) {
  thickLine(x + 12, y + 8, x + 12, y + 66, 3, INK);
  thickLine(x + 58, y + 8, x + 58, y + 66, 3, INK);
  rect(x + 14, y + 10, 30, 20, c1);
  rect(x + 28, y + 34, 30, 20, c2);
  circle(x + 29, y + 20, 5, WHITE);
  circle(x + 43, y + 44, 5, WHITE);
}
function iconScales(x: number, y: number, c: number[]) {
  thickLine(x + 38, y + 6, x + 38, y + 62, 4, INK);
  thickLine(x + 10, y + 16, x + 66, y + 16, 4, INK);
  thickLine(x + 10, y + 16, x + 4, y + 40, 3, INK);
  thickLine(x + 10, y + 16, x + 16, y + 40, 3, INK);
  thickLine(x + 66, y + 16, x + 60, y + 40, 3, INK);
  thickLine(x + 66, y + 16, x + 72, y + 40, 3, INK);
  line(x + 2, y + 40, x + 18, y + 40, c);
  line(x + 58, y + 40, x + 74, y + 40, c);
  rect(x + 26, y + 62, 24, 5, INK);
  circle(x + 38, y + 10, 4, c);
}
function iconBoat(x: number, y: number, c: number[]) {
  // hull
  for (let i = 0; i < 46; i++) {
    const yy = y + 34 + Math.floor(i * 0.12);
    for (let j = y + 20; j <= yy; j++) set(x + 14 + i, j, c);
  }
  thickLine(x + 37, y + 20, x + 37, y + 4, 3, INK);
  rect(x + 39, y + 6, 20, 12, RED);
  // waves
  for (let i = 0; i < 76; i += 2) {
    const yy = y + 58 + Math.round(4 * Math.sin(i / 9));
    set(x + i, yy, BLUE); set(x + i, yy + 1, BLUE);
  }
  for (let i = 0; i < 76; i += 2) {
    const yy = y + 68 + Math.round(3 * Math.sin(i / 7 + 2));
    set(x + i, yy, BLUE);
  }
}
function iconBlast(x: number, y: number, c: number[]) {
  rect(x + 10, y + 34, 20, 34, INK);
  rect(x + 36, y + 24, 18, 44, INK);
  rect(x + 58, y + 42, 12, 26, INK);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    set(x + 15 + i * 4, y + 40 + j * 6, GOLD);
    set(x + 41 + i * 4, y + 30 + j * 6, GOLD);
  }
  // blast star above
  const cx = x + 44, cy = y + 12;
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    line(cx, cy, Math.round(cx + 16 * Math.cos(ang)), Math.round(cy + 16 * Math.sin(ang)), c);
  }
  circle(cx, cy, 6, c);
}
function iconParliament(x: number, y: number, c: number[]) {
  // dome
  for (let r = 0; r < 18; r++) {
    const w = Math.round(26 * Math.sqrt(1 - (r / 18) * (r / 18)));
    for (let i = -w; i <= w; i++) set(x + 38 + i, y + 20 - r, c);
  }
  rect(x + 12, y + 22, 52, 6, c);
  rect(x + 14, y + 28, 6, 34, INK);
  rect(x + 28, y + 28, 6, 34, INK);
  rect(x + 42, y + 28, 6, 34, INK);
  rect(x + 56, y + 28, 6, 34, INK);
  rect(x + 8, y + 62, 60, 6, INK);
  rect(x + 36, y + 0, 4, 6, GOLD);
}
function iconQuake(x: number, y: number, c: number[]) {
  // seismograph zigzag: walk the trace point by point from the left edge.
  let qx = x + 4, qy = y + 26;
  const pts: [number, number][] = [[4, 26], [16, 26], [22, 8], [28, 46], [34, 14], [40, 40], [46, 26], [60, 26], [66, 12], [72, 26]];
  for (const [a, b] of pts) { thickLine(qx, qy, x + a, y + b, 3, c); qx = x + a; qy = y + b; }
  // cracked ground
  thickLine(x + 6, y + 56, x + 24, y + 66, 3, INK);
  thickLine(x + 24, y + 66, x + 34, y + 58, 3, INK);
  thickLine(x + 34, y + 58, x + 52, y + 68, 3, INK);
  thickLine(x + 52, y + 68, x + 70, y + 58, 3, INK);
}

// ---- stories: verified 3 December 2026 news ----
type Story = { tag: string; title: string; sub: string; color: number[]; icon: (x: number, y: number) => void };
const STORIES: Story[] = [
  {
    tag: "CHINA - NORTH KOREA",
    title: "XI MEETS KIM IN BEIJING",
    sub: "Kim's first state visit to China. Xi pledges closer ties.",
    color: RED,
    icon: (x, y) => iconFlags(x, y, RED, GOLD),
  },
  {
    tag: "UNITED NATIONS  •  LEBANON",
    title: "UN: WAR CRIMES IN LEBANON",
    sub: "UN probe finds grounds to believe Israel may have committed war crimes.",
    color: BLUE,
    icon: (x, y) => iconScales(x, y, BLUE),
  },
  {
    tag: "MAURITANIA  •  WEST AFRICA",
    title: "224 DEAD AS BOAT CAPSIZES",
    sub: "Migrant boat sinks off Mauritania. At least 224 reported dead.",
    color: TEAL,
    icon: (x, y) => iconBoat(x, y, TEAL),
  },
  {
    tag: "UKRAINE  •  KYIV",
    title: "RUSSIAN STRIKES HIT KYIV",
    sub: "24 killed in missile and drone attacks. German embassy damaged.",
    color: ORANGE,
    icon: (x, y) => iconBlast(x, y, ORANGE),
  },
  {
    tag: "INDIA  •  NEW DELHI",
    title: "INDIA PASSES DELIMITATION BILLS",
    sub: "Lok Sabha votes 363 to 166. Parliament expansion clears hurdle.",
    color: GREEN,
    icon: (x, y) => iconParliament(x, y, GREEN),
  },
  {
    tag: "MEXICO  •  LATIN AMERICA",
    title: "6.8 QUAKE RATTLES MEXICO",
    sub: "Strong tremor in southern Mexico. Felt in Mexico City.",
    color: PURPLE,
    icon: (x, y) => iconQuake(x, y, PURPLE),
  },
];

// ---- compose ----
// The day this poster sums up, shown in the header and the footer alike.
const DAY_LINE = "THURSDAY 3 DECEMBER 2026";
const FOOTER_LINE = "NEWS OF THURSDAY 3 DECEMBER 2026  •  MAKE.FUN";
rect(0, 0, W, H, PAPER);
// header band
rect(0, 0, W, 168, NAVY);
rect(0, 164, W, 4, GOLD);
drawTextCentered(0, W, 26, "THE WORLD IN ONE DAY", 3, GOLD);
drawTextCentered(0, W, 66, DAY_LINE, 6, WHITE);
drawTextCentered(0, W, 124, "SIX STORIES FROM SIX CORNERS OF THE WORLD", 2, [200, 205, 215]);

// panels: 2 cols x 3 rows
const PX = [16, 528];
const PY = [184, 448, 712];
const PW = 480, PH = 248;
STORIES.forEach((s, i) => {
  const x = PX[i % 2], y = PY[Math.floor(i / 2)];
  rect(x, y, PW, PH, WHITE);
  rect(x, y, PW, 8, s.color);
  // thin border
  rect(x, y, PW, 2, LIGHT); rect(x, y + PH - 2, PW, 2, LIGHT);
  rect(x, y, 2, PH, LIGHT); rect(x + PW - 2, y, 2, PH, LIGHT);
  // icon
  s.icon(x + 18, y + 52);
  // tag
  drawText(x + 112, y + 24, s.tag, 2, s.color);
  // title (scale 3, up to 2 lines)
  const tLines = wrap(s.title, 21);
  tLines.slice(0, 2).forEach((ln, k) => drawText(x + 112, y + 52 + k * 26, ln, 3, INK));
  // sub (scale 2, up to 3 lines)
  const sLines = wrap(s.sub, 32);
  sLines.slice(0, 3).forEach((ln, k) => drawText(x + 18, y + 148 + k * 20, ln, 2, GREY));
  // number badge
  circle(x + PW - 30, y + 30, 15, s.color);
  drawText(x + PW - 35, y + 21, String(i + 1), 2, WHITE);
});

// footer
rect(0, 976, W, 48, NAVY);
drawTextCentered(0, W, 993, FOOTER_LINE, 2, WHITE);

// ---- PNG encode (filter 0 rows, zlib deflate, CRC32) ----
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const idat = zlib.deflateSync(raw, { level: 9 });
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", idat),
  chunk("IEND", Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(`${outDir}/entry.png`, png);
console.log(`wrote ${outDir}/entry.png ${png.length} bytes ${W}x${H}`);
