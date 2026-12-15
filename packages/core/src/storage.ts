// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Capture (city-note-capture)
// @feature Map And List Browsing (browse-map-and-list)
// Photo storage in an S3-compatible bucket (Hetzner Object Storage; ADR 0007). Object keys are
// derived only from the City Note id, never from anything the client sends.
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  NoSuchKey,
  NotFound,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import type { Readable } from 'node:stream';
import type { CommonEnv } from './env';

export const VARIANT_WIDTHS = [320, 800, 1600] as const;
export type VariantWidth = (typeof VARIANT_WIDTHS)[number];

export const ORIGINAL_EXTS = ['jpg', 'png', 'heic', 'webp'] as const;
export type OriginalExt = (typeof ORIGINAL_EXTS)[number];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export class StorageKeyError extends Error {
  override name = 'StorageKeyError';
}

function checkId(id: string): string {
  if (!UUID.test(id)) throw new StorageKeyError(`not a City Note id: ${JSON.stringify(id)}`);
  return id;
}

export function isVariantWidth(w: number): w is VariantWidth {
  return (VARIANT_WIDTHS as readonly number[]).includes(w);
}

/** `notes/{id}/original.{ext}`: private, never served publicly. */
export function originalKey(id: string, ext: OriginalExt): string {
  if (!(ORIGINAL_EXTS as readonly string[]).includes(ext)) {
    throw new StorageKeyError(`unsupported original extension: ${JSON.stringify(ext)}`);
  }
  return `notes/${checkId(id)}/original.${ext}`;
}

/** `notes/{id}/w{320|800|1600}.webp`: the only objects public routes may read. */
export function variantKey(id: string, width: number): string {
  if (!isVariantWidth(width)) throw new StorageKeyError(`not a variant width: ${width}`);
  return `notes/${checkId(id)}/w${width}.webp`;
}

/** L1 needs PNG/JPEG (Jev rejects WebP), so ingest also keeps one JPEG rendition. */
export function analysisJpegKey(id: string): string {
  return `notes/${checkId(id)}/analysis.jpg`;
}

export type StorageConfig = Pick<
  CommonEnv,
  | 'S3_ENDPOINT'
  | 'S3_REGION'
  | 'S3_ACCESS_KEY_ID'
  | 'S3_SECRET_ACCESS_KEY'
  | 'S3_BUCKET_PHOTOS'
  | 'S3_FORCE_PATH_STYLE'
>;

export function createStorage(cfg: StorageConfig) {
  const client = new S3Client({
    endpoint: cfg.S3_ENDPOINT,
    region: cfg.S3_REGION,
    forcePathStyle: cfg.S3_FORCE_PATH_STYLE,
    credentials: { accessKeyId: cfg.S3_ACCESS_KEY_ID, secretAccessKey: cfg.S3_SECRET_ACCESS_KEY },
  });
  const Bucket = cfg.S3_BUCKET_PHOTOS;

  return {
    client,
    async put(
      key: string,
      body: Buffer | Uint8Array | Readable,
      contentType: string,
      contentLength?: number,
    ) {
      await client.send(
        new PutObjectCommand({
          Bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          ContentLength: contentLength,
        }),
      );
    },
    /** Removes an object; removing one that is not there is not an error. */
    async delete(key: string) {
      await client.send(new DeleteObjectCommand({ Bucket, Key: key }));
    },
    /** Returns null when the object does not exist. */
    async get(
      key: string,
    ): Promise<{ body: Readable; contentType?: string; contentLength?: number } | null> {
      try {
        const res = await client.send(new GetObjectCommand({ Bucket, Key: key }));
        return {
          body: res.Body as Readable,
          contentType: res.ContentType,
          contentLength: res.ContentLength,
        };
      } catch (err) {
        if (err instanceof NoSuchKey || err instanceof NotFound) return null;
        throw err;
      }
    },
    async getBuffer(key: string): Promise<Buffer | null> {
      const obj = await this.get(key);
      if (!obj) return null;
      const chunks: Buffer[] = [];
      for await (const c of obj.body) chunks.push(Buffer.from(c as Uint8Array));
      return Buffer.concat(chunks);
    },
    async exists(key: string): Promise<boolean> {
      try {
        await client.send(new HeadObjectCommand({ Bucket, Key: key }));
        return true;
      } catch (err) {
        if (err instanceof NotFound || err instanceof NoSuchKey) return false;
        if ((err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode === 404)
          return false;
        throw err;
      }
    },
  };
}

export type Storage = ReturnType<typeof createStorage>;
