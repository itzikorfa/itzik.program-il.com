// Builds the 1200x630 share-preview card (public/og.png) from the about page photo.
// Usage: node scripts/make-og.mjs [image=public/images/portrait.webp]   (run npm run portrait first)
import sharp from 'sharp';

const input = process.argv[2] ?? 'public/images/portrait.webp';
const W = 1200, H = 630, PHOTO = 630;
// The grayscale cutout, on the card's dark background (its transparent parts show the card).
const face = await sharp(input).resize(PHOTO - 40, PHOTO - 40).png().toBuffer();

const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W - PHOTO}" height="${H}">
  <style>text{font-family:Menlo,'DejaVu Sans Mono',monospace}</style>
  <text x="40" y="200" fill="#7ee787" font-size="26">$ whoami</text>
  <text x="40" y="270" fill="#ffa657" font-size="40" font-weight="bold">Yizhak (Itzik)</text>
  <text x="40" y="320" fill="#ffa657" font-size="40" font-weight="bold">Orfanian</text>
  <text x="40" y="385" fill="#c9d1d9" font-size="24">Senior Software Developer</text>
  <text x="40" y="420" fill="#c9d1d9" font-size="24">Cloud Security &amp; AI</text>
  <text x="40" y="520" fill="#79c0ff" font-size="22">itzik.program-il.com</text>
</svg>`;

await sharp({ create: { width: W, height: H, channels: 3, background: '#0d1117' } })
  .composite([
    { input: face, left: 30, top: 40 },
    { input: Buffer.from(text), left: PHOTO, top: 0 },
  ])
  .png()
  .toFile('public/og.png');
console.log('wrote public/og.png');
