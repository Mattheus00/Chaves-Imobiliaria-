export type StoredObject = {
  /** Body already materialized as ArrayBuffer (safe across Miniflare proxy). */
  body: ArrayBuffer;
  httpEtag: string;
  contentType: string;
};

export type PutOptions = {
  contentType: string;
  customMetadata?: Record<string, string>;
};

export interface FileStorage {
  put(
    key: string,
    data: ArrayBuffer | ArrayBufferView | string | Blob,
    options: PutOptions,
  ): Promise<void>;
  get(key: string): Promise<StoredObject | null>;
  delete(key: string): Promise<void>;
}
