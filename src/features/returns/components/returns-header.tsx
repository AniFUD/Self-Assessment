"use client";

import Image from "next/image";
import Link from "next/link";
import { DropdownField } from "@/components/ui/dropdown-field";
import { formatSignedNairaKobo, type Kobo } from "@/lib/money";
import { FILING_YEARS } from "../fixtures/returns-filing-fixture";

export interface ReturnsHeaderProps {
  year: string;
  onYearChange: (year: string) => void;
  summaryLabel: string;
  summaryKobo: Kobo;
  regimeSubtitle?: string;
  isCredit?: boolean;
  backHref?: string;
}

export function ReturnsHeader({
  year,
  onYearChange,
  summaryLabel,
  summaryKobo,
  regimeSubtitle,
  isCredit = false,
  backHref = "/returns",
}: ReturnsHeaderProps) {
  return (
    <div className="flex w-full shrink-0 flex-col bg-surface">
      <div className="flex h-8 items-center pl-4 pr-6 pt-4">
        <Link
          href={backHref}
          className="inline-flex h-6 items-center gap-2 rounded-[4px] text-[12px] font-medium leading-[18px] text-neutral-600 transition-colors hover:text-neutral-900"
        >
          <Image
            src="/assets/figma/92f206f641b5b73e.svg"
            alt=""
            aria-hidden="true"
            width={14}
            height={14}
            unoptimized
            className="h-[14px] w-[14px] shrink-0"
          />
          <span>BACK</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 py-4 pl-4 pr-6">
        <h1 className="text-[20px] font-medium leading-none tracking-[-0.0084em] text-neutral-900">
          File returns
        </h1>
        {regimeSubtitle ? (
          <span className="text-[12px] font-medium leading-[18px] text-neutral-600">
            {regimeSubtitle}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 pl-4 pr-6">
        <DropdownField
          id="returns-year-select"
          label="Returns year"
          required
          value={year}
          options={FILING_YEARS}
          onChange={onYearChange}
          className="w-[197px]"
        />

        <div
          aria-live="polite"
          className="flex items-center gap-1.5 tracking-[-0.0084em] whitespace-nowrap"
        >
          <span className="text-[16px] font-normal leading-[1.15] text-neutral-600">
            {summaryLabel} :
          </span>
          <span
            className={`text-[20px] font-medium leading-none tabular-nums ${
              isCredit ? "text-brand-800" : "text-neutral-900"
            }`}
          >
            {formatSignedNairaKobo(summaryKobo)}
          </span>
        </div>
      </div>
    </div>
  );
}
