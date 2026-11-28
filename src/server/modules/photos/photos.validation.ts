import {
  PHOTO_CONTENT_TYPE,
  PHOTO_MAX_BYTES,
  PHOTO_MAX_PER_PROPERTY,
} from "@shared/constants";
import { ValidationError } from "../../http/errors";

const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

/** Verifica magic bytes RIFF....WEBP. */
export function isWebpMagic(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  for (let i = 0; i < 4; i++) {
    if (bytes[i] !== RIFF[i]) return false;
  }
  for (let i = 0; i < 4; i++) {
    if (bytes[8 + i] !== WEBP[i]) return false;
  }
  return true;
}

export async function assertValidWebpFile(file: File): Promise<ArrayBuffer> {
  if (file.type !== PHOTO_CONTENT_TYPE) {
    throw new ValidationError(`Tipo não permitido: ${file.type || "desconhecido"}`);
  }
  if (file.size > PHOTO_MAX_BYTES) {
    throw new ValidationError(`Arquivo maior que 5 MB: ${file.name}`);
  }
  if (file.size === 0) {
    throw new ValidationError(`Arquivo vazio: ${file.name}`);
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (!isWebpMagic(bytes)) {
    throw new ValidationError(`Arquivo não é WebP válido: ${file.name}`);
  }
  return buffer;
}

export function assertPhotoQuota(existingCount: number, incomingCount: number): void {
  if (existingCount + incomingCount > PHOTO_MAX_PER_PROPERTY) {
    throw new ValidationError(
      `Limite de ${PHOTO_MAX_PER_PROPERTY} fotos por imóvel`,
    );
  }
}

export { PHOTO_MAX_PER_PROPERTY, PHOTO_MAX_BYTES, PHOTO_CONTENT_TYPE };
