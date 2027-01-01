"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import * as React from "react";
import { AccordionSection } from "@/components/ui/accordion-section";
import { Button } from "@/components/ui/button";
import { DropdownField } from "@/components/ui/dropdown-field";
import { FileUploadField } from "@/components/ui/file-upload-field";
import { InputField } from "@/components/ui/input-field";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { formatKobo, nairaToKobo } from "@/lib/money";
import { SPRING_INDICATOR, TRANSITION_FAST, TRANSITION_STANDARD } from "@/lib/motion";
import { NTAA_2026_CONSTANTS } from "../lib/ntaa-2026-engine";
import type {
  IncomeCategoryChip,
  IncomeEntryItem,
  IncomeGroupId,
  IncomeSubTabId,
} from "../types";
import {
  INCOME_CHIPS,
  INCOME_GROUP_TITLES,
  INCOME_SUB_TABS,
  TAB_GROUP_IDS,
  formatNaira,
  parseCurrencyInput,
} from "../fixtures/returns-filing-fixture";

const CUSTOM_INCOME_GROUP_OPTIONS = [
  { value: "earned", label: "Earned Income" },
  { value: "unearned", label: "Unearned Income (Taxable)" },
  { value: "capital-gains", label: "Capital Gains" },
] as const;

export interface IncomeStatementStepProps {
  activeTab: IncomeSubTabId;
  onSelectTab: (tab: IncomeSubTabId) => void;
  expandedGroups: Record<IncomeGroupId, boolean>;
  onToggleGroup: (groupId: IncomeGroupId) => void;
  entries: IncomeEntryItem[];
  onToggleChip: (chip: IncomeCategoryChip) => void;
  onUpdateEntryAmount: (entryId: string, amount: string) => void;
  onUpdateEntryMetadata: (
    entryId: string,
    patch: Pick<IncomeEntryItem, "employerName" | "supportingDocuments">,
  ) => void;
  onRemoveEntry: (entryId: string) => void;
  addIncomeModalOpen: boolean;
  onCloseModal: () => void;
  modalDraftName: string;
  modalDraftAmount: string;
  onModalDraftNameChange: (val: string) => void;
  onModalDraftAmountChange: (val: string) => void;
  onSubmitCustomIncome: (
    name: string,
    formattedAmount: string,
    groupId: "earned" | "unearned" | "capital-gains",
  ) => void;
  onProceed: () => void;
}

export function IncomeStatementStep({
  activeTab,
  onSelectTab,
  expandedGroups,
  onToggleGroup,
  entries,
  onToggleChip,
  onUpdateEntryAmount,
  onUpdateEntryMetadata,
  onRemoveEntry,
  addIncomeModalOpen,
  onCloseModal,
  modalDraftName,
  modalDraftAmount,
  onModalDraftNameChange,
  onModalDraftAmountChange,
  onSubmitCustomIncome,
  onProceed,
}: IncomeStatementStepProps) {
  const [modalError, setModalError] = React.useState<{ name?: string; amount?: string }>({});
  const [employmentErrors, setEmploymentErrors] = React.useState<
    Record<string, { employerName?: string; documents?: string }>
  >({});
  const [customGroup, setCustomGroup] = React.useState<"earned" | "unearned" | "capital-gains">(
    "earned",
  );

  const selectedCategoryIds = React.useMemo(
    () => new Set(entries.map((e) => e.categoryId)),
    [entries],
  );

  const syncedFiiItems = React.useMemo(
    () =>
      entries.filter(
        (e) =>
          e.categoryId === "dividend" ||
          e.categoryId === "interest-short-term" ||
          e.categoryId === "corporate-bond-interest",
      ),
    [entries],
  );

  const syncedNonTaxableItems = React.useMemo(() => {
    const items: {
      id: string;
      label: string;
      amountKobo: number;
      badge: string;
      note?: string;
    }[] = [];

    for (const entry of entries) {
      const kobo = nairaToKobo(entry.amount);
      if (entry.categoryId === "pensions") {
        items.push({
          id: `exempt-${entry.id}`,
          label: "Pensions",
          amountKobo: kobo,
          badge: "Exempt · NTA §163(1)(i)",
        });
      } else if (entry.categoryId === "gratuity") {
        items.push({
          id: `exempt-${entry.id}`,
          label: "Gratuities",
          amountKobo: kobo,
          badge: "Exempt · NTA §163(1)(i)",
        });
      } else if (entry.categoryId === "compensation-loss") {
        const exemptKobo = Math.min(kobo, NTAA_2026_CONSTANTS.cloExemptCapKobo);
        const excessKobo = Math.max(0, kobo - NTAA_2026_CONSTANTS.cloExemptCapKobo);
        items.push({
          id: `exempt-${entry.id}`,
          label: "Compensation for Loss of Employment (Exempt)",
          amountKobo: exemptKobo,
          badge: "Exempt ≤ ₦50m · NTA §163(1)(l)",
          note:
            excessKobo > 0
              ? `Excess ₦ ${formatKobo(excessKobo)} included once in Chargeable Gains.`
              : undefined,
        });
      } else if (entry.categoryId === "government-bond-income") {
        items.push({
          id: `exempt-${entry.id}`,
          label: "Federal/State Government Bonds",
          amountKobo: kobo,
          badge: "Exempt · NTA §163(1)(n)",
        });
      } else if (entry.categoryId === "employment") {
        const employer = entry.employerName?.trim();
        const docs = entry.supportingDocuments ?? [];
        items.push({
          id: `exempt-${entry.id}`,
          label: employer ? `Employment (${employer})` : "Employment",
          amountKobo: kobo,
          badge: "PAYE at Source · No further PIT",
          note:
            docs.length > 0
              ? `Supporting document(s): ${docs.join(", ")}`
              : "Deducted at source by employer — excluded from further PIT.",
        });
      }
    }

    return items;
  }, [entries]);

  const groupsForTab = TAB_GROUP_IDS[activeTab];
  const showActionCta = activeTab !== "income" || entries.length > 0;
  const ctaLabel = activeTab === "others" ? "SAVE INCOME STATEMENT" : "PROCEED";

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") nextIdx = (idx + 1) % INCOME_SUB_TABS.length;
    else if (event.key === "ArrowLeft")
      nextIdx = (idx - 1 + INCOME_SUB_TABS.length) % INCOME_SUB_TABS.length;
    else if (event.key === "Home") nextIdx = 0;
    else if (event.key === "End") nextIdx = INCOME_SUB_TABS.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      const target = INCOME_SUB_TABS[nextIdx];
      if (target) {
        onSelectTab(target.id);
        const btn = document.getElementById(`income-tab-${target.id}`);
        btn?.focus();
      }
    }
  };

  const handleProceedClick = () => {
    if (activeTab === "income") {
      const empEntries = entries.filter((e) => e.categoryId === "employment");
      const nextErrors: Record<string, { employerName?: string; documents?: string }> = {};
      for (const emp of empEntries) {
        const empErr: { employerName?: string; documents?: string } = {};
        if (!emp.employerName?.trim()) {
          empErr.employerName = "Enter employer name.";
        }
        if (!emp.supportingDocuments || emp.supportingDocuments.length === 0) {
          empErr.documents = "Upload supporting PAYE / employment document(s) (PDF).";
        }
        if (empErr.employerName || empErr.documents) {
          nextErrors[emp.id] = empErr;
        }
      }
      if (Object.keys(nextErrors).length > 0) {
        setEmploymentErrors(nextErrors);
        return;
      }
      setEmploymentErrors({});
    }
    onProceed();
  };

  const handleAddIncomeSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = modalDraftName.trim();
    const parsedAmount = parseCurrencyInput(modalDraftAmount);

    const nextErr: { name?: string; amount?: string } = {};
    if (!trimmedName) nextErr.name = "Enter an income name.";
    if (parsedAmount === null || parsedAmount <= 0) {
      nextErr.amount = "Enter a valid positive amount.";
    }

    if (nextErr.name || nextErr.amount) {
      setModalError(nextErr);
      return;
    }

    setModalError({});
    onSubmitCustomIncome(trimmedName, formatNaira(parsedAmount!), customGroup);
    setCustomGroup("earned");
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface">
      {/* 5-Tab Bar */}
      <div
        role="tablist"
        aria-label="Income statement sections"
        className="flex h-12 w-full shrink-0 overflow-x-auto border-b border-border-subtle"
      >
        {INCOME_SUB_TABS.map((tab, idx) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              id={`income-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`income-tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`relative flex h-full min-w-max flex-1 cursor-pointer items-end justify-center px-4 pb-3 text-[12px] font-medium leading-none tracking-[-0.0084em] transition-colors whitespace-nowrap ${
                isActive ? "text-brand-800" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <span>{tab.label}</span>
              {isActive ? (
                <motion.span
                  layoutId="income-subtab-indicator"
                  transition={SPRING_INDICATOR}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-brand-800"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={activeTab}
          id={`income-tabpanel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`income-tab-${activeTab}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={TRANSITION_FAST}
          className="flex min-h-0 flex-1 flex-col justify-between pt-4"
        >
        <div
          data-form-scroll="true"
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4"
        >
          {groupsForTab.map((groupId) => {
            if (groupId === "fii-income") {
              return (
                <AccordionSection
                  key={groupId}
                  id={`income-group-${groupId}`}
                  title={INCOME_GROUP_TITLES[groupId]}
                  expanded={expandedGroups[groupId]}
                  onToggle={() => onToggleGroup(groupId)}
                >
                  <div className="rounded-[4px] border border-border-subtle bg-surface-canvas p-3 text-[13px] leading-5 text-neutral-700">
                    <p>
                      Under <strong>NTA 2025 / NTAA 2025 (2026 Regime)</strong>, qualifying
                      Nigerian Dividends, Short-Term Securities Interest, and Corporate Bond
                      Interest (final tax) declared under <strong>INCOME → Unearned Income</strong>{" "}
                      are automatically excluded once without duplication. Final WHT on excluded
                      income cannot offset ordinary PIT.
                    </p>
                    {syncedFiiItems.length > 0 ? (
                      <ul className="mt-2 flex flex-col gap-1 border-t border-border-subtle pt-2">
                        {syncedFiiItems.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between text-[13px]"
                          >
                            <span className="font-medium text-neutral-900">{item.label}</span>
                            <span className="font-medium text-brand-900 tabular-nums">
                              ₦ {formatKobo(nairaToKobo(item.amount))}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[12px] text-neutral-500">
                        No FII items declared yet. Add Dividend or Interest on Short-Term Securities
                        on the INCOME tab.
                      </p>
                    )}
                  </div>
                </AccordionSection>
              );
            }

            const chips = INCOME_CHIPS.filter(
              (c) => c.tabId === activeTab && c.groupId === groupId,
            );
            const groupEntries = entries.filter(
              (e) => e.tabId === activeTab && e.groupId === groupId,
            );

            return (
              <AccordionSection
                key={groupId}
                id={`income-group-${groupId}`}
                title={INCOME_GROUP_TITLES[groupId]}
                expanded={expandedGroups[groupId]}
                onToggle={() => onToggleGroup(groupId)}
              >
                {groupId === "other-deductions" ? (
                  <div className="flex flex-col gap-3 rounded-[4px] border border-border-subtle bg-surface-canvas p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] font-medium uppercase tracking-[-0.0084em] text-neutral-700">
                        Non-Taxable / Exempt Incomes (Populated from Income)
                      </span>
                      <span className="text-[11px] font-medium text-brand-800">
                        Auto-synced · No double deduction
                      </span>
                    </div>

                    {syncedNonTaxableItems.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {syncedNonTaxableItems.map((item) => (
                          <div key={item.id} className="flex flex-col gap-1">
                            <InputField
                              id={`synced-deduction-${item.id}`}
                              label={item.label}
                              currencyUnit="₦"
                              value={formatKobo(item.amountKobo)}
                              readOnly
                              className="[&_input]:bg-surface [&_input]:px-2 [&_input]:pt-1 [&_input]:text-brand-900"
                              labelAction={
                                <span className="inline-flex rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-medium text-brand-900">
                                  {item.badge}
                                </span>
                              }
                            />
                            {item.note ? (
                              <p className="text-[11px] leading-4 text-neutral-600">{item.note}</p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[12px] leading-[18px] text-neutral-600">
                        No non-taxable or source-taxed incomes declared yet. Employment (PAYE
                        deducted at source), Pensions, Gratuities, Exempt Compensation for Loss of
                        Employment (up to ₦50m), and Government Bond Income declared on the{" "}
                        <strong>INCOME</strong> tab will automatically populate here.
                      </p>
                    )}
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  {chips.map((chip) => {
                    const isSelected = selectedCategoryIds.has(chip.id);
                    return (
                      <Button
                        key={chip.id}
                        variant={isSelected ? "chip-active" : "chip"}
                        size="chip"
                        aria-pressed={chip.opensCustomModal ? undefined : isSelected}
                        onClick={() => onToggleChip(chip)}
                      >
                        <Image
                          src={
                            isSelected
                              ? "/assets/figma/182deef91d73e04f.svg"
                              : "/assets/figma/8389c86f67599efe.svg"
                          }
                          alt=""
                          aria-hidden="true"
                          width={14}
                          height={14}
                          unoptimized
                          className="h-[14px] w-[14px] shrink-0"
                        />
                        <span>{chip.label}</span>
                      </Button>
                    );
                  })}
                </div>

                {groupEntries.length > 0 ? (
                  <>
                    <hr className="border-t border-border-subtle" />
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <AnimatePresence initial={false}>
                        {groupEntries.map((entry) => {
                          if (entry.categoryId === "employment") {
                            const empErr = employmentErrors[entry.id];
                            return (
                              <motion.div
                                key={entry.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={TRANSITION_STANDARD}
                                className="flex flex-col gap-4 rounded-[4px] border border-border-subtle bg-surface-canvas p-4 md:col-span-2"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[13px] font-medium text-neutral-900">
                                      Employment Income Details
                                    </span>
                                    <span className="inline-flex rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-medium text-brand-900">
                                      PAYE Deducted at Source — Not Subject to Further Tax
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    aria-label={`Remove ${entry.label}`}
                                    onClick={() => {
                                      setEmploymentErrors((prev) => {
                                        const next = { ...prev };
                                        delete next[entry.id];
                                        return next;
                                      });
                                      onRemoveEntry(entry.id);
                                    }}
                                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[4px] transition-colors hover:bg-surface-muted"
                                  >
                                    <Image
                                      src="/assets/figma/a977884a990ced50.svg"
                                      alt=""
                                      aria-hidden="true"
                                      width={14}
                                      height={14}
                                      unoptimized
                                      className="h-[14px] w-[14px]"
                                    />
                                  </button>
                                </div>

                                <p className="text-[12px] leading-[18px] text-neutral-600">
                                  Employment income is already taxed at source by your employer via
                                  PAYE and is excluded from further PIT. Provide your employer name
                                  and upload supporting PAYE / payslip document(s).
                                </p>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                  <InputField
                                    id={`income-entry-${entry.id}`}
                                    label={entry.label}
                                    currencyUnit="₦"
                                    inputMode="decimal"
                                    value={entry.amount}
                                    onChange={(e) => onUpdateEntryAmount(entry.id, e.target.value)}
                                    placeholder="0.00"
                                  />
                                  <InputField
                                    id={`employment-employer-name-${entry.id}`}
                                    label="Employer Name"
                                    required
                                    value={entry.employerName ?? ""}
                                    onChange={(e) => {
                                      setEmploymentErrors((prev) => ({
                                        ...prev,
                                        [entry.id]: {
                                          ...prev[entry.id],
                                          employerName: undefined,
                                        },
                                      }));
                                      onUpdateEntryMetadata(entry.id, {
                                        employerName: e.target.value,
                                      });
                                    }}
                                    placeholder="Enter employer name"
                                    error={empErr?.employerName}
                                  />
                                </div>

                                <FileUploadField
                                  id={`employment-supporting-docs-${entry.id}`}
                                  label="Upload Supporting PAYE / Employment Document(s)"
                                  required
                                  multiple
                                  fileNames={entry.supportingDocuments ?? []}
                                  onFilesAccepted={(fileNames) => {
                                    setEmploymentErrors((prev) => ({
                                      ...prev,
                                      [entry.id]: {
                                        ...prev[entry.id],
                                        documents: undefined,
                                      },
                                    }));
                                    onUpdateEntryMetadata(entry.id, {
                                      supportingDocuments: fileNames,
                                    });
                                  }}
                                  externalError={empErr?.documents}
                                />
                              </motion.div>
                            );
                          }

                          return (
                            <motion.div
                              key={entry.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={TRANSITION_STANDARD}
                            >
                              <InputField
                                id={`income-entry-${entry.id}`}
                                label={entry.label}
                                currencyUnit="₦"
                                inputMode="decimal"
                                value={entry.amount}
                                onChange={(e) => onUpdateEntryAmount(entry.id, e.target.value)}
                                placeholder="0.00"
                                labelAction={
                                  <button
                                    type="button"
                                    aria-label={`Remove ${entry.label}`}
                                    onClick={() => onRemoveEntry(entry.id)}
                                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[4px] transition-colors hover:bg-surface-subtle"
                                  >
                                    <Image
                                      src="/assets/figma/a977884a990ced50.svg"
                                      alt=""
                                      aria-hidden="true"
                                      width={14}
                                      height={14}
                                      unoptimized
                                      className="h-[14px] w-[14px]"
                                    />
                                  </button>
                                }
                              />
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </>
                ) : null}
              </AccordionSection>
            );
          })}

        </div>

        {showActionCta ? (
          <div
            data-form-actions="true"
            className="flex shrink-0 items-center justify-end border-t border-border-subtle bg-surface px-4 py-3"
          >
            <Button variant="primary" size="sm" onClick={handleProceedClick}>
              {ctaLabel}
            </Button>
          </div>
        ) : null}

        <footer className="flex w-full shrink-0 items-center justify-center border-t border-border-subtle bg-surface px-4 py-4">
          <p className="text-[14px] font-normal leading-5 text-neutral-600">
            © eTax 2025. All rights reserved.
          </p>
        </footer>
        </motion.div>
      </AnimatePresence>

      {/* Add Income Modal Overlay */}
      <ModalDialog
        open={addIncomeModalOpen}
        title="Add income"
        onClose={() => {
          setModalError({});
          onCloseModal();
        }}
        footer={
          <>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                setModalError({});
                onCloseModal();
              }}
            >
              CANCEL
            </Button>
            <Button variant="primary" size="md" type="submit" form="add-income-form">
              ADD INCOME
            </Button>
          </>
        }
      >
        <form
          id="add-income-form"
          onSubmit={handleAddIncomeSubmit}
          noValidate
          className="flex flex-col gap-6"
        >
          <DropdownField
            id="modal-income-category"
            label="Income Category"
            value={customGroup}
            options={CUSTOM_INCOME_GROUP_OPTIONS}
            onChange={(val) =>
              setCustomGroup(val as "earned" | "unearned" | "capital-gains")
            }
          />

          <InputField
            id="modal-income-name"
            label="Income Name"
            value={modalDraftName}
            onChange={(e) => {
              onModalDraftNameChange(e.target.value);
              if (modalError.name) setModalError((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g. Consulting Bonus"
            error={modalError.name}
          />

          <InputField
            id="modal-income-amount"
            label="Amount"
            currencyUnit="₦"
            inputMode="decimal"
            value={modalDraftAmount}
            onChange={(e) => {
              onModalDraftAmountChange(e.target.value);
              if (modalError.amount) setModalError((prev) => ({ ...prev, amount: undefined }));
            }}
            placeholder="0.00"
            error={modalError.amount}
          />
        </form>
      </ModalDialog>
    </div>
  );
}
