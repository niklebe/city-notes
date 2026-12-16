// @feature City Note Analysis (city-note-analysis)
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { blurImages, type BlurRect } from './blur-photo';

const W = 1600;
const H = 1200;
// A sharp black-and-white stripe patch (stands in for a plate's characters) on a smooth gradient.
const PATCH = { left: 600, top: 500, width: 320, height: 160 };

async function photo(): Promise<Buffer> {
  const px = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const inPatch =
        x >= PATCH.left &&
        x < PATCH.left + PATCH.width &&
        y >= PATCH.top &&
        y < PATCH.top + PATCH.height;
      const v = inPatch ? (Math.floor(x / 16) % 2 ? 255 : 0) : Math.round((x / W) * 200);
      px.fill(v, (y * W + x) * 3, (y * W + x) * 3 + 3);
    }
  return sharp(px, { raw: { width: W, height: H, channels: 3 } })
    .jpeg({ quality: 95 })
    .toBuffer();
}

/** Standard deviation of the grey values in a region given as fractions of the image. */
async function stdev(image: Buffer, r: BlurRect): Promise<number> {
  const { width, height } = await sharp(image).metadata();
  const region = {
    left: Math.round(r.x * width!),
    top: Math.round(r.y * height!),
    width: Math.round(r.w * width!),
    height: Math.round(r.h * height!),
  };
  // stats() would describe the whole input, so read the extracted pixels and measure them here.
  const px = await sharp(image).extract(region).greyscale().raw().toBuffer();
  let sum = 0;
  let sq = 0;
  for (const v of px) {
    sum += v;
    sq += v * v;
  }
  const mean = sum / px.length;
  return Math.sqrt(sq / px.length - mean * mean);
}

describe('blurImages', () => {
  it('leaves nothing readable in the marked area of the original, any variant or the analysis JPEG', async () => {
    const source = await photo();
    const rect: BlurRect = {
      x: PATCH.left / W,
      y: PATCH.top / H,
      w: PATCH.width / W,
      h: PATCH.height / H,
    };
    const untouched: BlurRect = { x: 0.05, y: 0.05, w: 0.2, h: 0.2 };
    expect(await stdev(source, rect)).toBeGreaterThan(100); // the stripes are there to hide

    const out = await blurImages(source, [rect]);
    const outputs = {
      original: out.original,
      analysis: out.images.analysisJpeg,
      ...Object.fromEntries(Object.entries(out.images.variants).map(([w, b]) => [`w${w}`, b])),
    };
    for (const [name, image] of Object.entries(outputs)) {
      expect(await stdev(image, rect), name).toBeLessThan(25);
      const before = await stdev(source, untouched);
      expect(Math.abs((await stdev(image, untouched)) - before), name).toBeLessThan(4);
    }
    expect((await sharp(out.original).metadata()).exif).toBeUndefined();
  });
});
