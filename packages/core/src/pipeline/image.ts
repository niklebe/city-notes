// @feature City Note Analysis (city-note-analysis)
// L0 image work, no model calls: public WebP variants (EXIF stripped), the analysis JPEG the
// models see, a 64-bit perceptual hash for near-duplicates, and cheap quality flags.
import sharp, { type Sharp } from 'sharp';
import { VARIANT_WIDTHS, type VariantWidth } from '../storage';

/** Longest side of the JPEG sent to L1/L2 (TypeSafe and Claude both accept up to 1568 px). */
export const ANALYSIS_MAX_SIDE = 1568;
/** Hamming distance (of 64 bits) at or below which two photos count as near-identical. */
export const PHASH_MAX_DISTANCE = 10;
/** Mean luminance (0..255) below which a photo is flagged too dark. */
export const DARK_MEAN = 40;
/**
 * Standard deviation of the Laplacian (512 px wide greyscale) below which a photo is flagged too
 * blurry. Sharp street photos measured 34-74; the same photos blurred (sigma 6 at 1568 px) ~4.
 */
export const BLUR_LAPLACIAN_STDEV = 6;

export type QualityFlag = 'too-dark' | 'too-blurry';

export class UnreadablePhotoError extends Error {
  override name = 'UnreadablePhotoError';
}

/** Decode once, apply the EXIF orientation, and fail clearly on files sharp cannot read. */
async function normalised(original: Buffer): Promise<Sharp> {
  try {
    const img = sharp(original, { failOn: 'error' }).rotate();
    await img.clone().metadata();
    // metadata() only reads headers; force a decode so corrupt or unsupported data fails here.
    await img.clone().resize(8, 8, { fit: 'fill' }).raw().toBuffer();
    return img;
  } catch (err) {
    throw new UnreadablePhotoError(`photo cannot be decoded: ${(err as Error).message}`);
  }
}

export type IngestImages = {
  variants: Record<VariantWidth, Buffer>;
  analysisJpeg: Buffer;
  phash: bigint;
  qualityFlags: QualityFlag[];
};

export async function processPhoto(original: Buffer): Promise<IngestImages> {
  const img = await normalised(original);
  const variants = {} as Record<VariantWidth, Buffer>;
  for (const w of VARIANT_WIDTHS) {
    // sharp writes no metadata unless asked (keepMetadata/withExif), so EXIF and GPS are dropped.
    variants[w] = await img
      .clone()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();
  }
  const analysisJpeg = await img
    .clone()
    .resize(ANALYSIS_MAX_SIDE, ANALYSIS_MAX_SIDE, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  const [phash, qualityFlags] = await Promise.all([
    perceptualHash(analysisJpeg),
    qualityOf(analysisJpeg),
  ]);
  return { variants, analysisJpeg, phash, qualityFlags };
}

const N = 32;
const COS: number[][] = Array.from({ length: 8 }, (_, u) =>
  Array.from({ length: N }, (_, x) => Math.cos(((2 * x + 1) * u * Math.PI) / (2 * N))),
);

/**
 * DCT perceptual hash: 32×32 greyscale, keep the 8×8 lowest frequencies, one bit per coefficient
 * above their median (the DC term excluded from the median). Signed, to fit Postgres bigint.
 */
export async function perceptualHash(image: Buffer): Promise<bigint> {
  const px = await sharp(image).greyscale().resize(N, N, { fit: 'fill' }).raw().toBuffer();
  const coeffs: number[] = [];
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      let sum = 0;
      for (let y = 0; y < N; y++) {
        const cu = COS[u]![y]!;
        for (let x = 0; x < N; x++) sum += cu * COS[v]![x]! * px[y * N + x]!;
      }
      coeffs.push(sum);
    }
  }
  const sorted = coeffs.slice(1).sort((a, b) => a - b);
  const median = (sorted[31]! + sorted[32]!) / 2;
  let h = 0n;
  for (const c of coeffs) h = (h << 1n) | (c > median ? 1n : 0n);
  return BigInt.asIntN(64, h);
}

export function hammingDistance(a: bigint, b: bigint): number {
  let x = BigInt.asUintN(64, a ^ b);
  let n = 0;
  while (x) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
}

export async function qualityOf(image: Buffer): Promise<QualityFlag[]> {
  const { data, info } = await sharp(image)
    .greyscale()
    .resize({ width: 512, withoutEnlargement: true })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  let sum = 0;
  for (let i = 0; i < data.length; i++) sum += data[i]!;
  let s = 0;
  let s2 = 0;
  let n = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const v = data[i - 1]! + data[i + 1]! + data[i - w]! + data[i + w]! - 4 * data[i]!;
      s += v;
      s2 += v * v;
      n++;
    }
  }
  const flags: QualityFlag[] = [];
  if (sum / data.length < DARK_MEAN) flags.push('too-dark');
  const mean = s / n;
  if (Math.sqrt(s2 / n - mean * mean) < BLUR_LAPLACIAN_STDEV) flags.push('too-blurry');
  return flags;
}
