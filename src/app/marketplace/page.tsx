import Link from "next/link";
import clsx from "clsx";
import { Plus, Search, ShoppingBag } from "lucide-react";
import { PageHeader } from "@/components/ui/page";
import { ButtonLink, Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { CITIES } from "@/lib/cities";
import { CATEGORIES, SORTS } from "@/lib/marketplace/constants";
import { listListings, type ListingFilters } from "@/lib/marketplace/queries";
import { ListingCard } from "@/components/marketplace/listing-card";

export const metadata = { title: "Marketplace" };
export const dynamic = "force-dynamic";

function href(f: ListingFilters, patch: Partial<ListingFilters>) {
  const next = { ...f, ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `/marketplace?${s}` : "/marketplace";
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const f: ListingFilters = { q: one("q"), cat: one("cat"), city: one("city"), min: one("min"), max: one("max"), sort: one("sort") };
  const rows = listListings(f);
  const filtered = Boolean(f.q || f.cat || f.city || f.min || f.max);

  return (
    <>
      <PageHeader
        title="Marketplace"
        text="Buy and sell soccer gear near you."
        action={
          <ButtonLink href="/marketplace/new">
            <Plus className="size-4" aria-hidden="true" /> Sell gear
          </ButtonLink>
        }
      />

      <nav aria-label="Categories" className="mb-4 flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 -my-1 py-1.5">
        {[{ value: "", label: "All" }, ...CATEGORIES].map((c) => {
          const active = (f.cat ?? "") === c.value;
          return (
            <Link
              key={c.value || "all"}
              href={href(f, { cat: c.value || undefined })}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                active
                  ? "border-brand-dark bg-brand-dark text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
              )}
            >
              {c.label}
            </Link>
          );
        })}
      </nav>

      <form
        method="get"
        action="/marketplace"
        role="search"
        className="mb-6 grid gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-card sm:grid-cols-2 lg:grid-cols-[2fr_1fr_0.7fr_0.7fr_1fr_auto]"
      >
        {f.cat ? <input type="hidden" name="cat" value={f.cat} /> : null}
        <div className="relative">
          <label htmlFor="q" className="sr-only">
            Search gear
          </label>
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-gray-400" aria-hidden="true" />
          <Input id="q" name="q" defaultValue={f.q} placeholder="Search gear" className="pl-9" />
        </div>
        <div>
          <label htmlFor="city" className="sr-only">
            City
          </label>
          <Select id="city" name="city" defaultValue={f.city ?? ""}>
            <option value="">All cities</option>
            {CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="min" className="sr-only">
            Lowest price in dollars
          </label>
          <Input id="min" name="min" type="number" min={0} inputMode="numeric" defaultValue={f.min} placeholder="Min $" />
        </div>
        <div>
          <label htmlFor="max" className="sr-only">
            Highest price in dollars
          </label>
          <Input id="max" name="max" type="number" min={0} inputMode="numeric" defaultValue={f.max} placeholder="Max $" />
        </div>
        <div>
          <label htmlFor="sort" className="sr-only">
            Sort by
          </label>
          <Select id="sort" name="sort" defaultValue={f.sort ?? "newest"}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit">Apply</Button>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag />}
          title="No gear found"
          text={filtered ? "Try a different search or clear the filters." : "Be the first to post something."}
          action={
            filtered ? (
              <ButtonLink href="/marketplace" variant="secondary">
                Clear filters
              </ButtonLink>
            ) : (
              <ButtonLink href="/marketplace/new">Sell gear</ButtonLink>
            )
          }
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500" aria-live="polite">
            {rows.length} {rows.length === 1 ? "listing" : "listings"}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {rows.map(({ listing, seller }) => (
              <ListingCard key={listing.id} listing={listing} seller={seller} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
