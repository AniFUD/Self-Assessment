"use client";

import * as React from "react";
import { formatNumericInputDisplay, stripNumberFormatting } from "@/lib/money";

export interface InputFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  id: string;
  label: string;
  currencyUnit?: string;
  /** Enforces strict numeric-only input with live thousand-separator commas and raw unformatted onChange values. */
  numericFormat?: "decimal" | "integer";
  required?: boolean;
  error?: string;
  labelAction?: React.ReactNode;
}

const ALLOWED_CONTROL_KEYS = new Set([
  "Backspace",
  "Delete",
  "Tab",
  "Escape",
  "Enter",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);

export function InputField({
  id,
  label,
  currencyUnit,
  numericFormat,
  required = false,
  error,
  labelAction,
  className = "",
  type = "text",
  inputMode,
  placeholder,
  value,
  onChange,
  onKeyDown,
  onFocus,
  onMouseUp,
  ...inputProps
}: InputFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const justFocusedRef = React.useRef(false);
  const errorId = error ? `${id}-error` : undefined;

  const resolvedNumericMode: "decimal" | "integer" | null =
    numericFormat ??
    (currencyUnit
      ? "decimal"
      : inputMode === "decimal"
        ? "decimal"
        : inputMode === "numeric"
          ? "integer"
          : null);
  const isNumeric = resolvedNumericMode !== null;
  const allowDecimal = resolvedNumericMode === "decimal";

  const displayValue =
    isNumeric && value !== undefined && value !== null
      ? formatNumericInputDisplay(String(value), allowDecimal)
      : value;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (isNumeric && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const { key } = event;
      if (!ALLOWED_CONTROL_KEYS.has(key) && key.length === 1) {
        const isDigit = key >= "0" && key <= "9";
        const isAllowedDot =
          allowDecimal && key === "." && !event.currentTarget.value.includes(".");
        if (!isDigit && !isAllowedDot) {
          event.preventDefault();
          return;
        }
      }
    }
    onKeyDown?.(event);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!isNumeric) {
      onChange?.(event);
      return;
    }

    const inputEl = event.currentTarget;
    const rawTyped = inputEl.value;
    const selectionEnd = inputEl.selectionEnd ?? rawTyped.length;
    const digitsBeforeCursor = stripNumberFormatting(
      rawTyped.slice(0, selectionEnd),
      allowDecimal,
    ).length;

    const rawSanitized = stripNumberFormatting(rawTyped, allowDecimal);
    const nextFormatted = formatNumericInputDisplay(rawSanitized, allowDecimal);

    // Restore caret position smoothly across live comma insertions/deletions
    if (typeof window !== "undefined" && document.activeElement === inputEl) {
      window.requestAnimationFrame(() => {
        const el = inputRef.current;
        if (!el || document.activeElement !== el) return;
        let seen = 0;
        let nextPos = nextFormatted.length;
        for (let i = 0; i < nextFormatted.length; i += 1) {
          if (nextFormatted[i] !== ",") {
            seen += 1;
          }
          if (seen >= digitsBeforeCursor) {
            nextPos = i + 1;
            break;
          }
        }
        if (digitsBeforeCursor === 0) nextPos = 0;
        try {
          el.setSelectionRange(nextPos, nextPos);
        } catch {
          // Ignore environments that do not support setSelectionRange
        }
      });
    }

    if (onChange) {
      const cleanTarget = Object.create(event.target, {
        value: { value: rawSanitized, enumerable: true },
      }) as HTMLInputElement;
      const cleanEvent = Object.create(event, {
        target: { value: cleanTarget, enumerable: true },
        currentTarget: { value: cleanTarget, enumerable: true },
      }) as React.ChangeEvent<HTMLInputElement>;
      onChange(cleanEvent);
    }
  };

  const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    if (isNumeric && !inputProps.readOnly && event.currentTarget.value.length > 0) {
      justFocusedRef.current = true;
      event.currentTarget.select();
    }
    onFocus?.(event);
  };

  const handleMouseUp = (event: React.MouseEvent<HTMLInputElement>) => {
    if (isNumeric && justFocusedRef.current) {
      justFocusedRef.current = false;
      event.preventDefault();
    }
    onMouseUp?.(event);
  };

  return (
    <div className={`flex w-full flex-col gap-2 ${className}`}>
      <div className="flex w-full items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="flex items-center gap-0.5 text-[14px] font-normal leading-5 text-neutral-600"
        >
          <span>{label}</span>
          {currencyUnit ? <span>({currencyUnit})</span> : null}
          {required ? (
            <span aria-hidden="true" className="text-error">
              *
            </span>
          ) : null}
        </label>
        {labelAction ? <div className="flex shrink-0 items-center">{labelAction}</div> : null}
      </div>

      <div className="flex w-full flex-col gap-2">
        <input
          ref={inputRef}
          id={id}
          type={type}
          inputMode={isNumeric ? "numeric" : inputMode}
          placeholder={placeholder ?? (isNumeric ? "0" : undefined)}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId}
          value={displayValue}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onMouseUp={handleMouseUp}
          onChange={handleChange}
          className={`w-full border-b bg-transparent pb-2 text-[14px] font-medium leading-5 text-neutral-950 placeholder:text-neutral-400 focus:border-brand-700 focus:outline-none ${
            error ? "border-error-strong" : "border-border-subtle"
          }`}
          {...inputProps}
        />
        {error ? (
          <p id={errorId} role="alert" className="text-[12px] leading-[18px] text-error-strong">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
