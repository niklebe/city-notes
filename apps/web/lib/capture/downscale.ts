// @feature City Note Capture (city-note-capture)
// Downscale on the phone to at most 2048 px on the long edge before upload (about 1 MB), well
// within Cloudflare's request limits. If the browser cannot decode the file (e.g. HEIC outside
// Safari) the original is uploaded as is; the server accepts it up to 15 MB.
export const MAX_EDGE_PX = 2048;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp'];

export function isAcceptedImage(file: { type: string; name: string }): boolean {
  if (ACCEPTED_TYPES.includes(file.type)) return true;
  // Some Android pickers report HEIC with an empty type.
  return file.type === '' && /\.(heic|heif)$/i.test(file.name);
}

export function fitWithin(width: number, height: number, max = MAX_EDGE_PX) {
  const long = Math.max(width, height);
  if (long <= max) return { width, height, scaled: false };
  const k = max / long;
  return { width: Math.round(width * k), height: Math.round(height * k), scaled: true };
}

export async function downscaleImage(file: Blob, max = MAX_EDGE_PX): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return file;
  }
  const { width, height, scaled } = fitWithin(bitmap.width, bitmap.height, max);
  if (!scaled && file.type === 'image/jpeg') {
    bitmap.close();
    return file;
  }
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.convertToBlob({ type: 'image/jpeg', quality: 0.85 });
}
