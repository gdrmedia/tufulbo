import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";

export function Card({
  className,
  children,
  tone = "white",
}: {
  className?: string;
  children: ReactNode;
  tone?: "white" | "cream";
}) {
  return (
    <section
      className={clsx(
        "rounded-xl border shadow-card",
        tone === "white" ? "border-gray-200 bg-white" : "border-gold/25 bg-cream",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Card title row: icon + title on the left, optional "View all" link on the right. */
export function CardHeader({
  icon,
  title,
  href,
  linkLabel = "View all",
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  href?: string;
  linkLabel?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("flex items-center justify-between gap-3 px-4 pt-4 pb-2", className)}>
      <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
        {icon ? <span className="text-brand [&>svg]:size-5">{icon}</span> : null}
        {title}
      </h2>
      {action ??
        (href ? (
          <Link href={href} className="text-sm text-gray-500 hover:text-brand-dark">
            {linkLabel}
          </Link>
        ) : null)}
    </div>
  );
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("px-4 pb-4", className)}>{children}</div>;
}
