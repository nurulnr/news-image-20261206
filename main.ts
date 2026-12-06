// news-image-20261206 — the program behind the entry (Node 22, stdlib only).
//
// The picture itself is already in this repository as entry.png: a
// newspaper front page built from 48 date-checked stories about Sunday
// 6 December 2026. The lead is Israel's announcement that it killed
// Hamas military chief Nafez Sabih in an overnight Gaza strike; the
// page also carries the Reko Diq mine attack's final toll, Russian
// strikes on Kyiv and the Kaniv dam, five tankers burning in the
// Strait of Hormuz, the Gambia's marble election count, an hour-by-hour
// timeline, 18 briefs and a markets strip. All the program does is
// deliver that file to the grader: it reads entry.png, checks it
// against the gate's limits (a whole PNG, at most 1 MiB and at most
// 1024 pixels on a side), and writes an exact copy to
// $MAKEFUN_OUTPUT_DIR/entry.png, or /output/entry.png when the
// variable is unset. Nothing is drawn, nothing is downloaded and the
// network is never touched, so two runs write identical bytes.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The gate's limits for the picture. A breach is fatal: the program
// prints a plain message and exits 1 instead of handing the grader
// a file it would refuse.
const BYTE_CAP = 1024 * 1024;
const SIDE_CAP = 1024;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const ownDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(ownDir, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destPath = join(outDir, "entry.png");

function die(reason: string): never {
  console.error(`main.ts: ${reason}`);
  process.exit(1);
}

// Width and height from the PNG's IHDR chunk, or null when the bytes
// are not a PNG at all.
function pngDimensions(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 24) return null;
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return null;
  }
  if (bytes.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const picture = readFileSync(sourcePath);
const dims = pngDimensions(picture);
if (dims === null) {
  die("entry.png is not a PNG file");
}
if (picture.length > BYTE_CAP) {
  die(`entry.png is ${picture.length} bytes, over the ${BYTE_CAP} byte cap`);
}
if (dims.width > SIDE_CAP || dims.height > SIDE_CAP) {
  die(`entry.png is ${dims.width}x${dims.height}, over the ${SIDE_CAP}x${SIDE_CAP} cap`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(destPath, picture);
console.log(`wrote ${destPath} (${picture.length} bytes, ${dims.width}x${dims.height})`);
