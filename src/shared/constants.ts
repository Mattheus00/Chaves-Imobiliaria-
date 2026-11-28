export const PROPERTY_TYPES = [
  "casa",
  "apartamento",
  "terreno",
  "comercial",
] as const;

export const PROPERTY_PURPOSES = ["venda", "aluguel"] as const;

export const PROPERTY_STATUSES = [
  "draft",
  "available",
  "reserved",
  "sold",
  "rented",
] as const;

/** Statuses ocultos no site público (não listam nem abrem ficha). */
export const HIDDEN_STATUSES = ["draft", "sold", "rented"] as const;

export const PROPERTY_STATUS_LABELS: Record<
  (typeof PROPERTY_STATUSES)[number],
  string
> = {
  draft: "Rascunho",
  available: "Disponível",
  reserved: "Reservado",
  sold: "Vendido",
  rented: "Alugado",
};

/** Limite de upload por arquivo (bytes). */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

/** Quantidade máxima de fotos por imóvel. */
export const PHOTO_MAX_PER_PROPERTY = 40;

/** Largura máxima da foto full (client-side). */
export const PHOTO_MAX_WIDTH = 1600;

/** Largura máxima da miniatura (client-side). */
export const PHOTO_THUMB_MAX_WIDTH = 480;

/** Qualidade WebP (0–1). */
export const PHOTO_WEBP_QUALITY = 0.8;

export const PHOTO_CONTENT_TYPE = "image/webp";

export const SESSION_COOKIE = "chaves_session";
export const SESSION_DAYS = 7;
