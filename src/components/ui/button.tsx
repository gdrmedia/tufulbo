import Link from "next/link";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "gold" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return twMerge(
    clsx(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50",
    size === "sm" && "h-8 px-3 text-sm",
    size === "md" && "h-10 px-4 text-sm",
    size === "lg" && "h-12 px-6 text-base",
    variant === "primary" && "bg-brand-dark text-white hover:bg-green-800",
    variant === "secondary" && "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50",
    variant === "outline" && "h-8 border border-[#16a34a] bg-white px-3 text-sm text-[#15803d] hover:bg-green-50",
    variant === "gold" && "bg-gold text-white hover:bg-gold-dark",
    variant === "ghost" && "text-gray-700 hover:bg-gray-100",
    variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
    className,
    ),
  );
}

type Common = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: Common & ComponentProps<typeof Link>) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
