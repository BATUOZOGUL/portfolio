import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "quiet" | "danger";
type Size = "regular" | "small";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-accent text-accent-contrast hover:bg-[color-mix(in_oklab,var(--accent)_86%,var(--ink))]",
  secondary:
    "border border-line-strong text-ink hover:border-ink-soft hover:bg-surface-hover",
  quiet: "text-ink-soft hover:bg-surface-hover hover:text-ink",
  danger: "border border-line-strong text-bad hover:border-bad",
};

const SIZES: Record<Size, string> = {
  regular: "min-h-11 px-5 text-[0.9375rem]",
  small: "min-h-9 px-3 text-sm",
};

/** Shared by buttons and by links that look like buttons. */
export function buttonClass(
  variant: Variant = "primary",
  size: Size = "regular",
  className?: string,
): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors duration-150",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "primary",
  size = "regular",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      {...props}
    />
  );
}
