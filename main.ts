// news-image-20261203 — poster of Thursday 3 December 2026.
// Draws a deterministic 1024x1024 PNG with its own encoder and 5x7 bitmap font.
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

const PAPER: number[] = [247, 243, 234];
const INK: number[] = [26, 26, 26];
const NAVY: number[] = [20, 38, 74];
const GOLD: number[] = [212, 175, 55];
const WHITE: number[] = [255, 255, 255];
const MUTED: number[] = [90, 90, 90];
const PANEL_LINE: number[] = [216, 210, 196];
const ACCENTS: number[][] = [
  [179, 38, 30],
  [29, 78, 216],
  [14, 116, 144],
  [180, 83, 9],
  [21, 128, 61],
  [124, 58, 237],
];

// 5x7 bitmap font, one glyph per character: 7 rows of 5 bits.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
};

// ---------- canvas ----------
const px = new Uint8Array(W * H * 3);

function fillAll(c: number[]): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
}

function setPix(x: number, y: number, c: number[]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: number[]): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPix(xx, yy, c);
  }
}

function strokeRect(x: number, y: number, w: number, h: number, c: number[]): void {
  fillRect(x, y, w, 1, c);
  fillRect(x, y + h - 1, w, 1, c);
  fillRect(x, y, 1, h, c);
  fillRect(x + w - 1, y, 1, h, c);
}

function fillCircle(cx: number, cy: number, r: number, c: number[]): void {
  for (let yy = cy - r; yy <= cy + r; yy++) {
    const dx = Math.floor(Math.sqrt(r * r - (yy - cy) * (yy - cy)));
    for (let xx = cx - dx; xx <= cx + dx; xx++) setPix(xx, yy, c);
  }
}

function drawLine(x0: number, y0: number, x1: number, y1: number, c: number[]): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    setPix(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function fillTriangle(
  x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[],
): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d;
      const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) setPix(x, y, c);
    }
  }
}

// ---------- text ----------
function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: number[]): void {
  const up = s.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = FONT[ch] || FONT[" "];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r][col] === "1") fillRect(cx + col * scale, y + r * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------- PNG encoder ----------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePng(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- icons (drawn in a 60x60 box at bx, by) ----------
function drawIcon(kind: string, bx: number, by: number, c: number[]): void {
  if (kind === "meet") {
    fillCircle(bx + 22, by + 28, 13, c);
    fillCircle(bx + 38, by + 28, 13, c);
    drawLine(bx + 8, by + 52, bx + 52, by + 52, c);
  } else if (kind === "scales") {
    drawLine(bx + 30, by + 6, bx + 30, by + 50, c);
    drawLine(bx + 10, by + 12, bx + 50, by + 12, c);
    fillTriangle(bx + 10, by + 12, bx + 2, by + 30, bx + 18, by + 30, c);
    fillTriangle(bx + 50, by + 12, bx + 42, by + 30, bx + 58, by + 30, c);
  } else if (kind === "boat") {
    drawLine(bx + 30, by + 8, bx + 30, by + 34, c);
    drawLine(bx + 30, by + 8, bx + 48, by + 32, c);
    drawLine(bx + 30, by + 32, bx + 48, by + 32, c);
    drawLine(bx + 10, by + 38, bx + 50, by + 38, c);
    drawLine(bx + 10, by + 38, bx + 16, by + 48, c);
    drawLine(bx + 50, by + 38, bx + 44, by + 48, c);
    drawLine(bx + 16, by + 48, bx + 44, by + 48, c);
    drawLine(bx + 4, by + 54, bx + 14, by + 50, c);
    drawLine(bx + 14, by + 50, bx + 24, by + 54, c);
    drawLine(bx + 24, by + 54, bx + 34, by + 50, c);
    drawLine(bx + 34, by + 50, bx + 44, by + 54, c);
    drawLine(bx + 44, by + 54, bx + 54, by + 50, c);
  } else if (kind === "burst") {
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      drawLine(
        bx + 30, by + 28,
        bx + 30 + Math.round(24 * Math.cos(a)),
        by + 28 + Math.round(24 * Math.sin(a)),
        c,
      );
    }
    fillCircle(bx + 30, by + 28, 6, c);
  } else if (kind === "ballot") {
    strokeRect(bx + 12, by + 16, 36, 32, c);
    drawLine(bx + 20, by + 34, bx + 27, by + 42, c);
    drawLine(bx + 27, by + 42, bx + 42, by + 22, c);
  } else if (kind === "quake") {
    const pts: number[][] = [
      [4, 30], [14, 30], [19, 14], [24, 44], [29, 22], [34, 38], [39, 30], [56, 30],
    ];
    for (let i = 0; i + 1 < pts.length; i++) {
      drawLine(bx + pts[i][0], by + pts[i][1], bx + pts[i + 1][0], by + pts[i + 1][1], c);
    }
  }
}

// ---------- stories ----------
type Story = { headline: string; body: string; icon: string };

const STORIES: Story[] = [
  {
    headline: "XI MEETS KIM IN BEIJING",
    body: "Kim Jong Un makes his first state visit to China. Xi pledges closer ties between the two neighbours.",
    icon: "meet",
  },
  {
    headline: "UN: WAR CRIMES IN LEBANON",
    body: "A UN probe finds reasonable grounds to believe Israel may have committed war crimes in Lebanon.",
    icon: "scales",
  },
  {
    headline: "224 DEAD AS BOAT CAPSIZES",
    body: "A migrant boat sinks off Mauritania. At least 224 people are reported dead in the disaster.",
    icon: "boat",
  },
  {
    headline: "RUSSIAN STRIKES HIT KYIV",
    body: "Missile and drone attacks kill 24 in the Ukrainian capital. The German embassy is damaged.",
    icon: "burst",
  },
  {
    headline: "INDIA PASSES DELIMITATION BILLS",
    body: "The Lok Sabha votes 363 to 166 to redraw parliamentary boundaries across the country.",
    icon: "ballot",
  },
  {
    headline: "6.8 QUAKE RATTLES MEXICO",
    body: "A strong tremor shakes southern Mexico and is felt across Mexico City.",
    icon: "quake",
  },
];

// ---------- layout ----------
function drawHeader(): void {
  fillRect(0, 0, W, 150, NAVY);
  const title = "THE WORLD IN ONE DAY";
  drawText((W - textWidth(title, 4)) / 2, 26, title, 4, WHITE);
  const date = "THURSDAY 3 DECEMBER 2026";
  drawText((W - textWidth(date, 3)) / 2, 92, date, 3, GOLD);
  fillRect(0, 150, W, 4, GOLD);
}

function drawPanel(idx: number, s: Story): void {
  const col = idx % 2;
  const row = Math.floor(idx / 2);
  const x = 16 + col * 504;
  const y = 170 + row * 266;
  const w = 488;
  const h = 250;
  const ac = ACCENTS[idx];
  fillRect(x, y, w, h, WHITE);
  strokeRect(x, y, w, h, PANEL_LINE);
  fillRect(x, y, w, 10, ac);
  fillCircle(x + 32, y + 42, 18, ac);
  drawText(x + 26, y + 35, String(idx + 1), 2, WHITE);
  const headLines = wrapText(s.headline, 28);
  headLines.slice(0, 2).forEach((ln, i) => drawText(x + 60, y + 26 + i * 18, ln, 2, INK));
  drawIcon(s.icon, x + w - 80, y + 20, ac);
  fillRect(x + 24, y + 80, w - 48, 2, PANEL_LINE);
  const bodyLines = wrapText(s.body, 36);
  bodyLines.slice(0, 4).forEach((ln, i) => drawText(x + 24, y + 96 + i * 20, ln, 2, INK));
}

function drawFooter(): void {
  fillRect(0, 960, W, 2, PANEL_LINE);
  const f = "SIX STORIES FROM THURSDAY 3 DECEMBER 2026 - MAKE.FUN";
  drawText((W - textWidth(f, 2)) / 2, 982, f, 2, MUTED);
}

// ---------- main ----------
function main(): void {
  fillAll(PAPER);
  drawHeader();
  STORIES.forEach((s, i) => drawPanel(i, s));
  drawFooter();
  const png = encodePng();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "entry.png");
  fs.writeFileSync(outPath, png);
  console.log("wrote " + outPath + " " + png.length + " bytes");
}

main();
