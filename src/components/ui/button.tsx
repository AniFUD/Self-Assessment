import * as React from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "chip"
  | "chip-active";

export type ButtonSize = "sm" | "md" | "chip";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-800 text-white uppercase tracking-[0.02em] hover:bg-brand-900 disabled:opacity-50",
  secondary:
    "bg-surface-subtle text-neutral-900 hover:bg-surface-muted disabled:opacity-50",
  outline:
    "bg-surface border border-border-subtle text-neutral-700 uppercase tracking-[0.02em] hover:bg-surface-subtle disabled:opacity-50",
  ghost:
    "bg-transparent text-neutral-600 hover:bg-surface-subtle hover:text-neutral-900 disabled:opacity-50",
  chip:
    "bg-surface border border-border-subtle text-neutral-700 hover:border-brand-700/40 hover:bg-chip-active-bg",
  "chip-active":
    "bg-chip-active-bg border border-chip-active-border text-brand-800 hover:bg-brand-50",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-4 py-2 rounded-[4px] text-[14px] font-medium leading-none",
  md: "h-10 px-4 py-3 rounded-[6px] text-[14px] font-medium leading-none",
  chip: "h-7 pl-2 pr-2.5 py-1.5 rounded-[4px] text-[14px] font-medium leading-none gap-1",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = "primary", size = "sm", type = "button", className = "", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={`inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      />
    );
  },
);
