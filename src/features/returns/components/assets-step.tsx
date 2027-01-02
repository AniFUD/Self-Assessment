"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { DropdownField } from "@/components/ui/dropdown-field";
import { InputField } from "@/components/ui/input-field";

const ASSET_TYPES = [
  { value: "Shares & Equities", label: "Shares & Equities" },
  { value: "Real Estate", label: "Real Estate" },
  { value: "Motor Vehicle", label: "Motor Vehicle" },
  { value: "Fixed Deposit", label: "Fixed Deposit" },
] as const;

const ACQUISITION_DATES = [
  { value: "2026-01-01", label: "01-01-2026" },
  { value: "2025-06-15", label: "15-06-2025" },
  { value: "2024-03-01", label: "01-03-2024" },
] as const;

const CURRENCIES = [
  { value: "NGN", label: "NGN Naira" },
  { value: "USD", label: "USD Dollar" },
  { value: "GBP", label: "GBP Pound" },
] as const;

export interface AssetsStepProps {
  onProceed: () => void;
}

export function AssetsStep({ onProceed }: AssetsStepProps) {
  const [assetType, setAssetType] = React.useState("Shares & Equities");
  const [acquisitionDate, setAcquisitionDate] = React.useState("2026-01-01");
  const [address, setAddress] = React.useState("14 Oluwasuen Adehorns Street");
  const [currency, setCurrency] = React.useState("NGN");
  const [cost, setCost] = React.useState("100,000.00");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProceed();
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between overflow-hidden bg-surface">
      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div
          data-form-scroll="true"
          className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4"
        >
        <h2 className="text-[16px] font-medium leading-6 text-neutral-900">Assets</h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <DropdownField
            id="asset-type"
            label="Asset Type"
            required
            value={assetType}
            options={ASSET_TYPES}
            onChange={setAssetType}
          />
          <DropdownField
            id="asset-date"
            label="Date of Acquisition"
            required
            value={acquisitionDate}
            options={ACQUISITION_DATES}
            onChange={setAcquisitionDate}
          />
        </div>

        <InputField
          id="asset-address"
          label="Address"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <DropdownField
            id="asset-currency"
            label="Currency"
            required
            value={currency}
            options={CURRENCIES}
            onChange={setCurrency}
          />
          <InputField
            id="asset-cost"
            label="Cost of Acquisition"
            currencyUnit="₦"
            numericFormat="decimal"
            inputMode="numeric"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
        </div>

        </div>

        <div
          data-form-actions="true"
          className="flex shrink-0 items-center justify-end border-t border-border-subtle bg-surface px-4 py-3"
        >
          <Button type="submit" variant="primary" size="sm">
            PROCEED
          </Button>
        </div>
      </form>

      <footer className="flex w-full shrink-0 items-center justify-center border-t border-border-subtle bg-surface px-4 py-4">
        <p className="text-[14px] font-normal leading-5 text-neutral-600">
          © eTax 2025. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
