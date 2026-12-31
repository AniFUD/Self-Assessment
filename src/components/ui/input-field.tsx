"use client";

import * as React from "react";

export interface InputFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  id: string;
  label: string;
  currencyUnit?: string;
  required?: boolean;
  error?: string;
  labelAction?: React.ReactNode;
}

export function InputField({
  id,
  label,
  currencyUnit,
  required = false,
  error,
  labelAction,
  className = "",
  type = "text",
  ...inputProps
}: InputFieldProps) {
  const errorId = error ? `${id}-error` : undefined;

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
          id={id}
          type={type}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId}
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
