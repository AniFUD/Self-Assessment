"use client";

import Image from "next/image";
import * as React from "react";

export interface DropdownOption {
  value: string;
  label: string;
}

export interface DropdownFieldProps {
  id: string;
  label: string;
  currencyUnit?: string;
  required?: boolean;
  value: string;
  options: readonly DropdownOption[];
  onChange: (value: string) => void;
  className?: string;
}

export function DropdownField({
  id,
  label,
  currencyUnit,
  required = false,
  value,
  options,
  onChange,
  className = "",
}: DropdownFieldProps) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label
        htmlFor={id}
        className="flex items-center gap-0.5 text-[14px] font-normal leading-5 text-neutral-600 whitespace-nowrap"
      >
        <span>{label}</span>
        {currencyUnit ? <span>({currencyUnit})</span> : null}
        {required ? (
          <span aria-hidden="true" className="text-error">
            *
          </span>
        ) : null}
      </label>

      <div className="relative flex w-full items-center border-b border-border-subtle pb-2">
        <select
          id={id}
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          className="m-0 h-5 w-full cursor-pointer appearance-none bg-transparent p-0 pr-6 text-[14px] font-medium leading-5 text-neutral-950 focus:outline-none"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {/* Official Figma Dropdown Icon (2335ad8daa0ec18a.svg) */}
        <Image
          src="/assets/figma/2335ad8daa0ec18a.svg"
          alt=""
          aria-hidden="true"
          width={14}
          height={14}
          unoptimized
          className="pointer-events-none absolute right-0 top-[3px] h-[14px] w-[14px]"
        />
      </div>
    </div>
  );
}
