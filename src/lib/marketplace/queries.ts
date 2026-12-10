import "server-only";
import { and, asc, desc, eq, gte, like, lte, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { isCitySlug } from "@/lib/cities";
import { CATEGORIES } from "./constants";

const { listings, users } = schema;

export type ListingFilters = {
  q?: string;
  cat?: string;
  city?: string;
  min?: string;
  max?: string;
  sort?: string;
};

const sellerCols = { displayName: users.displayName, avatarColor: users.avatarColor, handle: users.handle };

export function listListings(f: ListingFilters, limit = 60) {
  const conds = [];
  if (f.cat && CATEGORIES.some((c) => c.value === f.cat)) conds.push(eq(listings.category, f.cat));
  if (f.city && isCitySlug(f.city)) conds.push(eq(listings.city, f.city));
  const q = f.q?.trim().slice(0, 60);
  if (q) {
    const p = `%${q.replace(/[%_]/g, "")}%`;
    conds.push(or(like(listings.title, p), like(listings.description, p))!);
  }
  const min = Number(f.min);
  const max = Number(f.max);
  if (f.min && Number.isFinite(min) && min >= 0) conds.push(gte(listings.priceCents, Math.round(min * 100)));
  if (f.max && Number.isFinite(max) && max >= 0) conds.push(lte(listings.priceCents, Math.round(max * 100)));
  const order =
    f.sort === "price_asc"
      ? [asc(listings.priceCents)]
      : f.sort === "price_desc"
        ? [desc(listings.priceCents)]
        : [desc(listings.createdAt)];
  return db
    .select({ listing: listings, seller: sellerCols })
    .from(listings)
    .innerJoin(users, eq(listings.sellerId, users.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(...order)
    .limit(limit)
    .all();
}

export function getListing(id: string) {
  return db
    .select({ listing: listings, seller: { ...sellerCols, id: users.id, city: users.city, createdAt: users.createdAt } })
    .from(listings)
    .innerJoin(users, eq(listings.sellerId, users.id))
    .where(eq(listings.id, id))
    .get();
}

export function homeListings(n = 2) {
  return db
    .select()
    .from(listings)
    .where(eq(listings.sold, false))
    .orderBy(desc(listings.createdAt))
    .limit(n)
    .all();
}
