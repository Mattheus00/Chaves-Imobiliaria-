import {
  PHOTO_MAX_WIDTH,
  PHOTO_THUMB_MAX_WIDTH,
  PHOTO_WEBP_QUALITY,
} from "@shared/constants";

export type ConvertToWebpOptions = {
  maxWidth?: number;
  quality?: number;
};

async function renderToWebpBlob(
  file: Blob,
  maxWidth: number,
  quality: number,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });

  try {
    const scale = Math.min(1, maxWidth / bitmap.width);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    if (typeof OffscreenCanvas !== "undefined") {
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas não suportado");
      ctx.drawImage(bitmap, 0, 0, width, height);
      return canvas.convertToBlob({ type: "image/webp", quality });
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas não suportado");
    ctx.drawImage(bitmap, 0, 0, width, height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Falha ao gerar WebP"))),
        "image/webp",
        quality,
      );
    });
  } finally {
    bitmap.close();
  }
}

/** Converte JPEG/PNG/WebP para WebP, redimensionando sem ampliar. */
export async function convertToWebp(
  file: Blob,
  options: ConvertToWebpOptions = {},
): Promise<Blob> {
  const maxWidth = options.maxWidth ?? PHOTO_MAX_WIDTH;
  const quality = options.quality ?? PHOTO_WEBP_QUALITY;
  return renderToWebpBlob(file, maxWidth, quality);
}

export type WebpPair = {
  full: Blob;
  thumb: Blob;
};

/** Gera versão full (1600px) e thumb (480px). */
export async function convertToWebpPair(file: Blob): Promise<WebpPair> {
  const [full, thumb] = await Promise.all([
    convertToWebp(file, {
      maxWidth: PHOTO_MAX_WIDTH,
      quality: PHOTO_WEBP_QUALITY,
    }),
    convertToWebp(file, {
      maxWidth: PHOTO_THUMB_MAX_WIDTH,
      quality: PHOTO_WEBP_QUALITY,
    }),
  ]);
  return { full, thumb };
}
