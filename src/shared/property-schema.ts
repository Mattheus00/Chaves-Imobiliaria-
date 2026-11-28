import { z } from "zod";
import {
  PROPERTY_PURPOSES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
} from "./constants";

export const propertyTypeSchema = z.enum(PROPERTY_TYPES, {
  errorMap: () => ({ message: "Tipo de imóvel inválido" }),
});
export const purposeSchema = z.enum(PROPERTY_PURPOSES, {
  errorMap: () => ({ message: "Finalidade inválida" }),
});
export const statusSchema = z.enum(PROPERTY_STATUSES, {
  errorMap: () => ({ message: "Status inválido" }),
});

export const propertyInputSchema = z.object({
  title: z
    .string({ required_error: "Informe o título" })
    .trim()
    .min(3, "Título deve ter ao menos 3 caracteres")
    .max(160, "Título muito longo"),
  description: z
    .string({ required_error: "Informe a descrição" })
    .trim()
    .min(10, "Descrição deve ter ao menos 10 caracteres")
    .max(8000, "Descrição muito longa"),
  type: propertyTypeSchema,
  purpose: purposeSchema,
  price: z.coerce
    .number({ invalid_type_error: "Informe um preço válido" })
    .positive("Preço deve ser maior que zero")
    .max(1_000_000_000, "Preço inválido"),
  neighborhood: z
    .string({ required_error: "Informe o bairro" })
    .trim()
    .min(2, "Bairro muito curto")
    .max(120, "Bairro muito longo"),
  city: z
    .string({ required_error: "Informe a cidade" })
    .trim()
    .min(2, "Cidade muito curta")
    .max(120, "Cidade muito longa"),
  bedrooms: z.coerce
    .number({ invalid_type_error: "Quartos inválidos" })
    .int("Quartos deve ser um número inteiro")
    .min(0, "Quartos não pode ser negativo")
    .max(50),
  bathrooms: z.coerce
    .number({ invalid_type_error: "Banheiros inválidos" })
    .int("Banheiros deve ser um número inteiro")
    .min(0, "Banheiros não pode ser negativo")
    .max(50),
  parking: z.coerce
    .number({ invalid_type_error: "Vagas inválidas" })
    .int("Vagas deve ser um número inteiro")
    .min(0, "Vagas não pode ser negativo")
    .max(50),
  areaM2: z.coerce
    .number({ invalid_type_error: "Informe a área" })
    .positive("Área deve ser maior que zero")
    .max(1_000_000, "Área inválida"),
  status: statusSchema.default("available"),
  featured: z
    .union([
      z.boolean(),
      z.literal("true"),
      z.literal("false"),
      z.literal("on"),
      z.literal(""),
    ])
    .transform((v) => v === true || v === "true" || v === "on")
    .default(false),
  slug: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z
      .string()
      .trim()
      .min(2, "Slug muito curto")
      .max(180, "Slug muito longo")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug deve conter apenas letras minúsculas, números e hífens",
      )
      .optional(),
  ),
});

export type PropertyInput = z.infer<typeof propertyInputSchema>;

/** Extrai a primeira mensagem de erro por campo. */
export function fieldErrorsFromZod(
  fieldErrors: Record<string, string[] | undefined>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, messages] of Object.entries(fieldErrors)) {
    const msg = messages?.[0];
    if (msg) out[key] = msg;
  }
  return out;
}
