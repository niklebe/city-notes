// @feature City Note Analysis (city-note-analysis)
// Test helper: synthetic street-like JPEGs, deterministic per seed, with EXIF (including GPS)
// so tests can check that public variants strip it.
import sharp from 'sharp';

/** mulberry32: a tiny seeded PRNG, so each seed draws an unrelated scene. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function svg(seed: number, w: number, h: number): Buffer {
  const r = rng(seed);
  const c = () => Math.floor(r() * 255);
  const shapes = Array.from({ length: 30 }, () =>
    r() < 0.5
      ? `<circle cx="${r() * w}" cy="${r() * h}" r="${20 + r() * w * 0.12}" fill="rgb(${c()},${c()},${c()})"/>`
      : `<rect x="${r() * w}" y="${r() * h}" width="${40 + r() * w * 0.3}" height="${40 + r() * h * 0.3}" fill="rgb(${c()},${c()},${c()})"/>`,
  ).join('');
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="rgb(${c()},${c()},${c()})"/>${shapes}<text x="80" y="${h / 2}" font-size="${w / 10}">ΛΑΚΟΥΒΑ ${seed}</text></svg>`,
  );
}

export async function testPhoto(
  seed = 1,
  opts: { width?: number; height?: number; brightness?: number; quality?: number } = {},
): Promise<Buffer> {
  const { width = 2000, height = 1500, brightness = 1, quality = 90 } = opts;
  return sharp(svg(seed, width, height))
    .modulate({ brightness })
    .jpeg({ quality })
    .withExif({
      IFD0: { Make: 'TestPhone', Model: 'Capture 1' },
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '37/1 58/1 0/1' },
    })
    .toBuffer();
}
