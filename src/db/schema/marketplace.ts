import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const listings = sqliteTable("listings", {
  id: text("id").primaryKey(),
  sellerId: text("seller_id")
    .notNull()
    .references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // "cleats" | "jerseys" | "balls" | "gloves" | "other"
  priceCents: integer("price_cents").notNull(),
  condition: text("condition").notNull(), // "new" | "like_new" | "good" | "fair"
  city: text("city").notNull(), // city slug
  imageUrl: text("image_url"), // /uploads/... ; null = generated SVG placeholder
  sold: integer("sold", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export type Listing = typeof listings.$inferSelect;
