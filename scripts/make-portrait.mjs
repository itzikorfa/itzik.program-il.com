// Builds the about page photo (public/images/portrait.webp): the person cut out of the photo, in grayscale,
// shoulders fading out at the bottom. The photo itself stays out of git; only the result is committed.
// Usage: node scripts/make-portrait.mjs <photo> [left top size]
//   left/top/size: the square to keep, in photo pixels (defaults fit the 2048x2048 profile photo).
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [photo, leftArg, topArg, sizeArg] = process.argv.slice(2);
if (!photo) { console.error('usage: node scripts/make-portrait.mjs <photo> [left top size]'); process.exit(2); }
const crop = { left: Number(leftArg ?? 330), top: Number(topArg ?? 90), width: Number(sizeArg ?? 1380), height: Number(sizeArg ?? 1380) };
const SIZE = 480; // shown at up to 220px; 2x for sharp screens
const OUT = 'public/images/portrait.webp';

const dir = mkdtempSync(join(tmpdir(), 'portrait-'));
try {
  const maskFile = join(dir, 'mask.png');
  execFileSync('swift', ['scripts/subject-mask.swift', photo, maskFile], { stdio: 'inherit' });

  const grey = await sharp(photo).extract(crop).greyscale().normalise().linear(1.08, -6)
    .resize(SIZE, SIZE, { kernel: 'lanczos3' }).extractChannel(0).raw().toBuffer();
  const mask = await sharp(maskFile).extract(crop).resize(SIZE, SIZE).extractChannel(0).raw().toBuffer();

  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    const fade = y > SIZE * 0.82 ? Math.max(0, 1 - (y - SIZE * 0.82) / (SIZE * 0.18)) : 1;
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      rgba.fill(grey[i], i * 4, i * 4 + 3);
      rgba[i * 4 + 3] = Math.round(mask[i] * fade);
    }
  }
  await sharp(rgba, { raw: { width: SIZE, height: SIZE, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(OUT);
  console.log(`wrote ${OUT}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
