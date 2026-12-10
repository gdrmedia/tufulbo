import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { Logo } from "@/components/ui/logo";
import { HeaderNav } from "@/components/header-nav";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[auto_1fr] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="TuFulbo home">
          <Logo />
        </Link>
        <HeaderNav user={user ? { displayName: user.displayName, avatarColor: user.avatarColor } : null} />
      </div>
    </header>
  );
}
