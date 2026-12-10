import Link from "next/link";
import { NAV_LINKS } from "@/lib/nav";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>TuFulbo. Soccer for Texas. Find a game. Make a pick. Win tickets.</p>
        <ul className="flex flex-wrap gap-x-2">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex h-10 items-center px-2 hover:text-brand-dark">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
