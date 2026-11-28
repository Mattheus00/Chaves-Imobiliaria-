import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const properties = sqliteTable("properties", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type", {
    enum: ["casa", "apartamento", "terreno", "comercial"],
  }).notNull(),
  purpose: text("purpose", { enum: ["venda", "aluguel"] }).notNull(),
  price: real("price").notNull(),
  neighborhood: text("neighborhood").notNull(),
  city: text("city").notNull(),
  bedrooms: integer("bedrooms").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(0),
  parking: integer("parking").notNull().default(0),
  areaM2: real("area_m2").notNull(),
  status: text("status", {
    enum: ["draft", "available", "reserved", "sold", "rented"],
  })
    .notNull()
    .default("available"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export type Property = typeof properties.$inferSelect;
export type PropertyInsert = typeof properties.$inferInsert;
