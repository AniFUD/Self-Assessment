"use client";

import { AnimatePresence, motion } from "framer-motion";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { DropdownField } from "@/components/ui/dropdown-field";
import { InputField } from "@/components/ui/input-field";
import { SPRING_INDICATOR, TRANSITION_FAST } from "@/lib/motion";

export type SupportStaffTab = "registered" | "unregistered";

const STAFF_ROLES = [
  { value: "Gardener", label: "Gardener" },
  { value: "Driver", label: "Driver" },
  { value: "Housekeeper", label: "Housekeeper" },
  { value: "Security Guard", label: "Security Guard" },
] as const;

export interface SupportStaffStepProps {
  initialTab?: SupportStaffTab;
  onProceed: () => void;
}

export function SupportStaffStep({
  initialTab = "registered",
  onProceed,
}: SupportStaffStepProps) {
  const [activeTab, setActiveTab] = React.useState<SupportStaffTab>(initialTab);
  const [taxpayerId, setTaxpayerId] = React.useState("N-138139");
  const [ownerPayerId, setOwnerPayerId] = React.useState("Hassan Adewale");
  const [fullName, setFullName] = React.useState("N-138139");
  const [role, setRole] = React.useState("Gardener");
  const [annualIncome, setAnnualIncome] = React.useState("100,000.00");
  const [address, setAddress] = React.useState("17 Akin Adeyemo St, Ikeja, Lagos");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProceed();
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface">
      <div
        role="tablist"
        aria-label="Support staff registration status"
        className="flex h-12 w-full shrink-0 border-b border-border-subtle"
      >
        {(["registered", "unregistered"] as const).map((tab) => {
          const isActive = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab)}
              className={`relative flex h-full flex-1 cursor-pointer items-end justify-center px-4 pb-3 text-[12px] font-medium uppercase leading-none tracking-[-0.0084em] transition-colors ${
                isActive ? "text-brand-800" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <span>{tab}</span>
              {isActive ? (
                <motion.span
                  layoutId="staff-subtab-indicator"
                  transition={SPRING_INDICATOR}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-brand-800"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-between">
        <AnimatePresence initial={false} mode="wait">
          <motion.form
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={TRANSITION_FAST}
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div
              data-form-scroll="true"
              className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4"
            >
          {activeTab === "registered" ? (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <InputField
                  id="staff-taxpayer-id"
                  label="Taxpayer ID"
                  value={taxpayerId}
                  onChange={(e) => setTaxpayerId(e.target.value)}
                />
                <InputField
                  id="staff-owner-payer-id"
                  label="Owner Payer ID"
                  value={ownerPayerId}
                  onChange={(e) => setOwnerPayerId(e.target.value)}
                  className="[&_input]:bg-surface-subtle [&_input]:px-2 [&_input]:pt-1"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <DropdownField
                  id="staff-reg-role"
                  label="Role"
                  value={role}
                  options={STAFF_ROLES}
                  onChange={setRole}
                />
                <InputField
                  id="staff-reg-income"
                  label="Annual Income"
                  currencyUnit="₦"
                  numericFormat="decimal"
                  inputMode="numeric"
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <InputField
                  id="staff-full-name"
                  label="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <DropdownField
                  id="staff-unreg-role"
                  label="Role"
                  value={role}
                  options={STAFF_ROLES}
                  onChange={setRole}
                />
              </div>

              <InputField
                id="staff-unreg-income"
                label="Annual Income"
                currencyUnit="₦"
                numericFormat="decimal"
                inputMode="numeric"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
              />

              <InputField
                id="staff-unreg-address"
                label="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </>
          )}

            </div>

            <div
              data-form-actions="true"
              className="flex shrink-0 items-center justify-end border-t border-border-subtle bg-surface px-4 py-3"
            >
              <Button type="submit" variant="primary" size="sm">
                PROCEED
              </Button>
            </div>
          </motion.form>
        </AnimatePresence>

        <footer className="flex w-full shrink-0 items-center justify-center border-t border-border-subtle bg-surface px-4 py-4">
          <p className="text-[14px] font-normal leading-5 text-neutral-600">
            © eTax 2025. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
