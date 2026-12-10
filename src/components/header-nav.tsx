"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ChevronDown, Menu, Plus, X } from "lucide-react";
import { NAV_LINKS, NEW_GAME_HREF } from "@/lib/nav";
import { buttonClasses } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { signOut } from "@/lib/session-actions";

type HeaderUser = { displayName: string; avatarColor: string } | null;

/** Avatar button with a small dropdown: Tickets, Sign out. Closes on Escape and outside click. */
function UserMenu({ user }: { user: NonNullable<HeaderUser> }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      if (root.current && e.relatedTarget && !root.current.contains(e.relatedTarget as Node)) setOpen(false);
    };
    const el = root.current;
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    el?.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      el?.removeEventListener("focusout", onFocusOut);
    };
  }, [open]);

  const item = "flex h-10 w-full items-center rounded-md px-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-100";
  return (
    <div ref={root} className="relative hidden sm:block">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Account menu for ${user.displayName}`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-lg px-2 hover:bg-gray-100"
      >
        <Avatar user={user} size="sm" />
        <span className="hidden max-w-28 truncate text-sm font-medium text-gray-800 xl:inline">{user.displayName}</span>
        <ChevronDown className="size-4 text-gray-500" aria-hidden="true" />
      </button>
      {open ? (
        <div className="absolute right-0 z-50 mt-1 w-44 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
          <Link href="/tickets" className={item} onClick={() => setOpen(false)}>
            Tickets
          </Link>
          <form action={signOut}>
            <button type="submit" className={item}>
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export function HeaderNav({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav className="hidden items-center justify-center gap-1 lg:flex" aria-label="Main">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive(l.href) ? "page" : undefined}
            className={clsx(
              "rounded-lg px-3 py-2 text-[15px] font-medium transition-colors",
              isActive(l.href) ? "bg-green-50 text-brand-dark" : "text-gray-800 hover:bg-gray-100",
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center justify-end gap-2">
        <Link href={NEW_GAME_HREF} className={buttonClasses("primary", "md", "max-sm:hidden")}>
          <Plus className="size-5" /> Armar un Fulbo
        </Link>
        <span className="sm:hidden">
          <Link href={NEW_GAME_HREF} aria-label="Armar un Fulbo" className={buttonClasses("primary", "md", "size-10 !px-0")}>
            <Plus className="size-5" />
          </Link>
        </span>
        {user ? (
          <UserMenu user={user} />
        ) : (
          <Link href="/signin" className={buttonClasses("secondary", "md", "max-sm:hidden")}>
            Sign in
          </Link>
        )}
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg text-gray-800 hover:bg-gray-100 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open ? (
        <div className="absolute inset-x-0 top-full border-b border-gray-200 bg-white p-3 shadow-lg lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={clsx(
                  "rounded-lg px-3 py-3 text-base font-medium",
                  isActive(l.href) ? "bg-green-50 text-brand-dark" : "text-gray-800 hover:bg-gray-100",
                )}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href={NEW_GAME_HREF}
              onClick={() => setOpen(false)}
              className={buttonClasses("primary", "lg", "mt-2")}
            >
              <Plus className="size-5" /> Armar un Fulbo
            </Link>
            {user ? (
              <form action={signOut} className="mt-3 flex items-center justify-between px-3">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Avatar user={user} size="sm" /> {user.displayName}
                </span>
                <button type="submit" className="text-sm text-gray-600 underline">
                  Sign out
                </button>
              </form>
            ) : (
              <Link
                href="/signin"
                onClick={() => setOpen(false)}
                className={buttonClasses("secondary", "lg", "mt-2")}
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      ) : null}
    </>
  );
}
