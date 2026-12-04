// Square site icons from the shield logo. Run from the repo root after the
// logo changes:  node scripts/make-icons.mjs
//
// Why square files at all: Google shows a site's icon next to its search
// results only if the favicon is square (1:1). public/bipe-logo.svg is
// 2162×2497, so until Dec 2026 bipe.ac.in results showed a generic globe.
// The page header and footer keep using the SVG; these files are only the
// browser, search-result, home-screen and logo-markup icons.
//
//   public/favicon.ico           16, 32, 48 px (PNG images in an ICO)
//   public/icon-192.png          transparent, for the web app manifest
//   public/icon-512.png          transparent, manifest + Organization logo
//   public/apple-touch-icon.png  180 px on white (iOS fills transparency black)

import fs from "node:fs";
import sharp from "sharp";

const SVG = "public/bipe-logo.svg";

// The shield fills `fill` of the square's height, centred; the rest is padding.
async function square(size, { fill, background = { r: 0, g: 0, b: 0, alpha: 0 } }) {
  const shield = await sharp(SVG).resize({ height: Math.round(size * fill), kernel: "lanczos3" }).png().toBuffer();
  const { width, height } = await sharp(shield).metadata();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: shield, left: Math.round((size - width) / 2), top: Math.round((size - height) / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

// An ICO holding PNG images: ICONDIR, one 16-byte ICONDIRENTRY per image,
// then the PNGs. Every current browser and Google's favicon fetcher read it.
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // width (0 = 256)
    e.writeUInt8(size >= 256 ? 0 : size, 1); // height
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

const icoImages = [];
for (const size of [16, 32, 48]) icoImages.push({ size, png: await square(size, { fill: 0.96 }) });
const files = {
  "public/favicon.ico": ico(icoImages),
  "public/icon-192.png": await square(192, { fill: 0.9 }),
  "public/icon-512.png": await square(512, { fill: 0.9 }),
  "public/apple-touch-icon.png": await square(180, { fill: 0.8, background: { r: 255, g: 255, b: 255, alpha: 1 } }),
};
for (const [file, data] of Object.entries(files)) {
  fs.writeFileSync(file, data);
  console.log(`${file}  ${data.length} bytes`);
}
