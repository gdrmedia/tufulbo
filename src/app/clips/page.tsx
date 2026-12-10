import Link from "next/link";
import clsx from "clsx";
import { Film, Upload } from "lucide-react";
import { PageHeader } from "@/components/ui/page";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CITIES } from "@/lib/cities";
import { listClips } from "@/lib/clips/queries";
import { ClipCard } from "@/components/clips/clip-card";

export const metadata = { title: "Clips" };
export const dynamic = "force-dynamic";

export default async function ClipsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const city = typeof sp.city === "string" ? sp.city : undefined;
  const sort = sp.sort === "views" ? "views" : "newest";
  const rows = listClips({ city, sort });
  const link = (patch: { city?: string; sort?: string }) => {
    const p = new URLSearchParams();
    const next = { city, sort: sort === "views" ? "views" : undefined, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/clips?${s}` : "/clips";
  };
  const chip = (active: boolean) =>
    clsx(
      "inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
      active ? "border-brand-dark bg-brand-dark text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    );

  return (
    <>
      <PageHeader
        title="Clips"
        text="Pickup game highlights from across Texas."
        action={
          <ButtonLink href="/clips/new">
            <Upload className="size-4" aria-hidden="true" /> Upload clip
          </ButtonLink>
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
        <nav aria-label="Sort" className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 -my-1 py-1.5">
          <Link href={link({ sort: undefined })} className={chip(sort === "newest")} aria-current={sort === "newest" ? "page" : undefined}>
            Newest
          </Link>
          <Link href={link({ sort: "views" })} className={chip(sort === "views")} aria-current={sort === "views" ? "page" : undefined}>
            Most viewed
          </Link>
        </nav>
        <nav aria-label="City" className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 -my-1 py-1.5">
          <Link href={link({ city: undefined })} className={chip(!city)} aria-current={!city ? "page" : undefined}>
            All cities
          </Link>
          {CITIES.map((c) => (
            <Link key={c.slug} href={link({ city: c.slug })} className={chip(city === c.slug)} aria-current={city === c.slug ? "page" : undefined}>
              {c.name}
            </Link>
          ))}
        </nav>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          icon={<Film />}
          title="No clips here yet"
          text="Be the first to share a highlight."
          action={<ButtonLink href="/clips/new">Upload clip</ButtonLink>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((r) => (
            <ClipCard key={r.clip.id} row={r} />
          ))}
        </div>
      )}
    </>
  );
}
