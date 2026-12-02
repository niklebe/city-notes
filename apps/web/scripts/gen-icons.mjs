// @feature City Note Capture (city-note-capture)
// Generates the PWA icons in public/icons from one SVG. Run: pnpm --filter @city-notes/web gen:icons
import sharp from 'sharp';

// A cracked-pavement tile with a pothole: accent ground, a dark hole, a white crack.
const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${pad ? 0 : 96}" fill="#c2410c"/>
  <g transform="translate(256 256) scale(${pad ? 0.72 : 1}) translate(-256 -256)">
    <ellipse cx="256" cy="300" rx="150" ry="78" fill="#1b1b1a"/>
    <ellipse cx="256" cy="288" rx="118" ry="52" fill="#3a3935"/>
    <path d="M150 120 L210 190 L188 228 L248 262" stroke="#fbfaf7" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M362 130 L318 186 L340 214" stroke="#fbfaf7" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

const out = new URL('../public/icons/', import.meta.url).pathname;
await sharp(Buffer.from(svg(false)))
  .resize(192)
  .png()
  .toFile(`${out}icon-192.png`);
await sharp(Buffer.from(svg(false)))
  .resize(512)
  .png()
  .toFile(`${out}icon-512.png`);
await sharp(Buffer.from(svg(true)))
  .resize(512)
  .png()
  .toFile(`${out}maskable-512.png`);
await sharp(Buffer.from(svg(true)))
  .resize(180)
  .png()
  .toFile(`${out}apple-touch-icon.png`);
console.log('icons written');
