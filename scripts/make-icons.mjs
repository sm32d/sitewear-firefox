// Builds the extension icons. Usage: npm run icons
//   16 and 32 px come from assets/icon-small.svg (heavier strokes, no fine detail, so they stay clear)
//   48, 96 and 128 px come from assets/icon-source.webp (the full-detail artwork)
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SOURCE = "assets/icon-source.webp";
const SMALL = "assets/icon-small.svg";
const OUT = "public/icons";
const FROM_SVG = [16, 32];
const FROM_ART = [48, 96, 128];
// Space around the artwork, as a share of the icon.
const PADDING = { 48: 0.06, 96: 0.08, 128: 0.08 };

mkdirSync(OUT, { recursive: true });
const clear = { r: 0, g: 0, b: 0, alpha: 0 };

for (const size of FROM_SVG) {
  // Rasterize at 8x, then reduce, for clean edges.
  await sharp(SMALL, { density: 72 * 8 })
    .resize(size, size, { kernel: "lanczos3" })
    .png({ compressionLevel: 9 })
    .toFile(`${OUT}/icon-${size}.png`);
  console.log(`icon-${size}.png from ${SMALL}`);
}

// Cut away the empty border so the artwork, not the margin, fills the icon.
const trimmed = await sharp(SOURCE).ensureAlpha().trim({ threshold: 10 }).png().toBuffer();
for (const size of FROM_ART) {
  const pad = Math.round(size * PADDING[size]);
  const inner = size - pad * 2;
  const art = await sharp(trimmed).resize(inner, inner, { fit: "contain", background: clear, kernel: "lanczos3" }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: clear } })
    .composite([{ input: art, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toFile(`${OUT}/icon-${size}.png`);
  console.log(`icon-${size}.png from ${SOURCE} (padding ${pad}px)`);
}
