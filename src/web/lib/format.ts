import { PROPERTY_STATUS_LABELS } from "@shared/constants";
import type {
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
} from "@shared/dto";

const typeLabels: Record<PropertyType, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  terreno: "Terreno",
  comercial: "Comercial",
};

const purposeLabels: Record<PropertyPurpose, string> = {
  venda: "à venda",
  aluguel: "para alugar",
};

const statusLabels: Record<PropertyStatus, string> = {
  ...PROPERTY_STATUS_LABELS,
};

export function formatPrice(value: number, purpose: PropertyPurpose): string {
  const formatted = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
  return purpose === "aluguel" ? `${formatted}/mês` : formatted;
}

export function propertyTag(property: {
  type: PropertyType;
  purpose: PropertyPurpose;
}): string {
  return `${typeLabels[property.type]} ${purposeLabels[property.purpose]}`;
}

export function typeLabel(type: PropertyType): string {
  return typeLabels[type];
}

export function purposeLabel(purpose: PropertyPurpose): string {
  return purpose === "venda" ? "Venda" : "Aluguel";
}

export function statusLabel(status: PropertyStatus): string {
  return statusLabels[status];
}

export function mediaUrl(r2Key: string): string {
  return `/media/${r2Key.split("/").map(encodeURIComponent).join("/")}`;
}

export function specsLine(property: {
  bedrooms: number;
  bathrooms: number;
  areaM2: number;
  type: PropertyType;
}): string {
  const parts: string[] = [];
  if (property.type !== "terreno" && property.bedrooms > 0) {
    parts.push(
      `${property.bedrooms} ${property.bedrooms === 1 ? "quarto" : "quartos"}`,
    );
  }
  if (property.type !== "terreno" && property.bathrooms > 0) {
    parts.push(
      `${property.bathrooms} ${property.bathrooms === 1 ? "banheiro" : "banheiros"}`,
    );
  }
  parts.push(`${formatArea(property.areaM2)}`);
  return parts.join(" · ");
}

export function formatArea(area: number): string {
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(area)} m²`;
}

export function whatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
