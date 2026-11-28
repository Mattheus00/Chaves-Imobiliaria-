import type { FileStorage, PutOptions, StoredObject } from "./storage.interface";

export class R2FileStorage implements FileStorage {
  constructor(private readonly bucket: R2Bucket) {}

  async put(
    key: string,
    data: ArrayBuffer | ArrayBufferView | string | Blob,
    options: PutOptions,
  ): Promise<void> {
    await this.bucket.put(key, data, {
      httpMetadata: { contentType: options.contentType },
      customMetadata: options.customMetadata,
    });
  }

  async get(key: string): Promise<StoredObject | null> {
    const object = await this.bucket.get(key);
    if (!object) return null;

    // Materializa body + metadados em valores POJO. Passar ReadableStream /
    // writeHttpMetadata do R2Object pelo platformProxy do Miniflare dispara
    // DevalueError: "Cannot stringify arbitrary non-POJOs".
    const body = await object.arrayBuffer();
    const contentType =
      object.httpMetadata?.contentType ||
      object.customMetadata?.contentType ||
      "application/octet-stream";

    return {
      body,
      httpEtag: String(object.httpEtag ?? ""),
      contentType: String(contentType),
    };
  }

  async delete(key: string): Promise<void> {
    await this.bucket.delete(key);
  }
}

export function createR2Storage(bucket: R2Bucket): FileStorage {
  return new R2FileStorage(bucket);
}
