import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'illustrations');
const SRC_DIR = process.argv[2];

if (!SRC_DIR) {
  console.error('Usage: node scripts/process-illustrations.mjs <source-images-dir>');
  process.exit(1);
}

const ASSETS = [
  { out: 'hand-0.webp', src: 'hand_0_1798107768404.jpg', w: 256, h: 256 },
  { out: 'hand-1.webp', src: 'hand_1_1798107754061.jpg', w: 256, h: 256 },
  { out: 'hand-2.webp', src: 'hand_2_1798107756466.jpg', w: 256, h: 256 },
  { out: 'hand-3.webp', src: 'hand_3_1798107740217.jpg', w: 256, h: 256 },
  { out: 'hand-4.webp', src: 'hand_4_1798107744820.jpg', w: 256, h: 256 },
  // Flip hand-5 horizontally so thumb is on the left, matching hand-0..hand-4 handedness
  { out: 'hand-5.webp', src: 'hand_5_1798107736982.jpg', w: 256, h: 256, flop: true },
  { out: 'die-1.webp', src: 'die_1_1798107764332.jpg', w: 256, h: 256 },
  { out: 'die-2.webp', src: 'die_2_1798107770173.jpg', w: 256, h: 256 },
  { out: 'die-3.webp', src: 'die_3_1798107749695.jpg', w: 256, h: 256 },
  { out: 'die-4.webp', src: 'die_4_1798107748199.jpg', w: 256, h: 256 },
  { out: 'die-5.webp', src: 'die_5_1798107753982.jpg', w: 256, h: 256 },
  { out: 'die-6.webp', src: 'die_6_1798107770865.jpg', w: 256, h: 256 },
  { out: 'train-engine.webp', src: 'train_engine_1798107744014.jpg', w: 280, h: 220 },
  { out: 'thumbs-up.webp', src: 'thumbs_up_1798107739189.jpg', w: 256, h: 256 },
];

/**
 * Removes connected exterior near-white background via BFS flood-fill
 * seeded from image borders, keeping interior whites (die face, smoke puffs,
 * badge ring) 100% opaque.
 */
function removeExteriorWhite(data, width, height) {
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const isBgLike = (idx) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return minC >= 225 && maxC - minC <= 22;
  };

  const enqueue = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    if (!isBgLike(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % width;
    const y = (idx - x) / width;
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  // Soft 1-pixel anti-alias fringe cleanup around newly transparent pixels
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (data[idx * 4 + 3] === 0) continue;
      const p = idx * 4;
      const minC = Math.min(data[p], data[p + 1], data[p + 2]);
      if (minC < 200) continue;
      const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
      if (maxC - minC > 26) continue;
      const touchesTransparent =
        data[((y - 1) * width + x) * 4 + 3] === 0 ||
        data[((y + 1) * width + x) * 4 + 3] === 0 ||
        data[(y * width + (x - 1)) * 4 + 3] === 0 ||
        data[(y * width + (x + 1)) * 4 + 3] === 0;
      if (touchesTransparent) {
        data[p + 3] = Math.round(data[p + 3] * Math.max(0, (240 - minC) / 40));
      }
    }
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const asset of ASSETS) {
    const srcPath = path.join(SRC_DIR, asset.src);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing source image: ${srcPath}`);
    }

    let pipeline = sharp(srcPath).ensureAlpha();
    if (asset.flop) {
      pipeline = pipeline.flop();
    }

    const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
    removeExteriorWhite(data, info.width, info.height);

    const trimmed = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .trim({ threshold: 10 })
      .png()
      .toBuffer();

    const fitW = asset.w - 12;
    const fitH = asset.h - 12;
    const resized = await sharp(trimmed)
      .resize(fitW, fitH, { fit: 'inside', withoutEnlargement: false })
      .toBuffer();

    const outPath = path.join(OUT_DIR, asset.out);
    await sharp({
      create: {
        width: asset.w,
        height: asset.h,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: resized, gravity: 'center' }])
      .webp({ quality: 90, alphaQuality: 92 })
      .toFile(outPath);

    const stat = fs.statSync(outPath);
    console.log(`Processed ${asset.out} (${asset.w}x${asset.h}, ${(stat.size / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
