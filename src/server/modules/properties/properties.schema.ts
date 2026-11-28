import { z } from "zod";
import {
  propertyInputSchema,
  propertyTypeSchema,
  purposeSchema,
  statusSchema,
  type PropertyInput,
} from "@shared/property-schema";

export {
  propertyInputSchema,
  propertyTypeSchema,
  purposeSchema,
  statusSchema,
  type PropertyInput,
};

export const statusUpdateSchema = z.object({
  status: statusSchema,
  csrfToken: z.string().min(10),
});

export const featuredUpdateSchema = z.object({
  featured: z.boolean(),
  csrfToken: z.string().min(10),
});

export const filterSchema = z.object({
  type: z.union([propertyTypeSchema, z.literal("")]).optional(),
  purpose: z.union([purposeSchema, z.literal("")]).optional(),
  neighborhood: z.string().trim().max(120).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
  q: z.string().trim().max(120).optional(),
});
