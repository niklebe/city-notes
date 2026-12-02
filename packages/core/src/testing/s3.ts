// @feature Platform Infrastructure (platform-infrastructure)
// Integration-test helper: an S3 gateway container (stand-in for Hetzner) with one bucket.
import { CreateBucketCommand } from '@aws-sdk/client-s3';
import { GenericContainer, Wait } from 'testcontainers';
import { createStorage, type StorageConfig } from '../storage';

export async function startS3(bucket = 'city-notes-test') {
  const container = await new GenericContainer('versity/versitygw:v1.11.0')
    .withEnvironment({
      ROOT_ACCESS_KEY_ID: 'test',
      ROOT_SECRET_ACCESS_KEY: 'test-secret',
      VGW_REGION: 'fsn1',
    })
    .withCommand(['--port', ':9000', 'posix', '/tmp'])
    .withExposedPorts(9000)
    .withWaitStrategy(Wait.forListeningPorts())
    .start();
  const cfg: StorageConfig = {
    S3_ENDPOINT: `http://${container.getHost()}:${container.getMappedPort(9000)}`,
    S3_REGION: 'fsn1',
    S3_ACCESS_KEY_ID: 'test',
    S3_SECRET_ACCESS_KEY: 'test-secret',
    S3_BUCKET_PHOTOS: bucket,
    S3_FORCE_PATH_STYLE: true,
  };
  const storage = createStorage(cfg);
  await storage.client.send(new CreateBucketCommand({ Bucket: bucket }));
  return { container, cfg, storage, stop: () => container.stop() };
}
