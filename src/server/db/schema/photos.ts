import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { properties } from "./properties";

export const propertyPhotos = sqliteTable("property_photos", {
  id: text("id").primaryKey(),
  propertyId: text("property_id")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),
  r2Key: text("r2_key").notNull(),
  position: integer("position").notNull().default(0),
  isCover: integer("is_cover", { mode: "boolean" }).notNull().default(false),
});

export type PropertyPhoto = typeof propertyPhotos.$inferSelect;
export type PropertyPhotoInsert = typeof propertyPhotos.$inferInsert;
