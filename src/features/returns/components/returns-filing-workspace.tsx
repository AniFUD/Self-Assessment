"use client";

import { AnimatePresence, motion } from "framer-motion";
import * as React from "react";
import { TopBar } from "@/components/layout/top-bar";
import { TRANSITION_FAST, TRANSITION_STANDARD } from "@/lib/motion";
import type {
  AccommodationFormState,
  FilingStepId,
  IncomeCategoryChip,
  IncomeEntryItem,
  IncomeGroupId,
  IncomeSubTabId,
  PilotFixtureMode,
  ReliefsFormState,
  SubmissionOverlayState,
} from "../types";
import {
  INCOME_SUB_TABS,
  calculateWorkspaceNtaaTax,
  getPilotFixture,
} from "../fixtures/returns-filing-fixture";
import { ReturnsHeader } from "./returns-header";
import { WizardStepNav } from "./wizard-step-nav";
import { TaxBreakdownPanel } from "./tax-breakdown-panel";
import { IncomeStatementStep } from "./income-statement-step";
import { AccommodationStep } from "./accommodation-step";
import { SupportStaffStep, type SupportStaffTab } from "./support-staff-step";
import { AssetsStep } from "./assets-step";
import { ReliefsStep } from "./reliefs-step";
import { SubmissionModals } from "./submission-modals";

export interface ReturnsFilingWorkspaceProps {
  fixtureMode?: PilotFixtureMode;
  initialStep?: FilingStepId;
  initialTab?: IncomeSubTabId;
  initialStaffTab?: SupportStaffTab;
  initialOverlay?: SubmissionOverlayState;
  initialYear?: string;
  initialFilingDate?: string;
}

export function ReturnsFilingWorkspace({
  fixtureMode = "initial",
  initialStep = "income-statement",
  initialTab = "income",
  initialStaffTab = "registered",
  initialOverlay = "none",
  initialYear,
  initialFilingDate,
}: ReturnsFilingWorkspaceProps) {
  const initial = React.useMemo(() => getPilotFixture(fixtureMode), [fixtureMode]);

  const [year, setYear] = React.useState(initialYear ?? initial.year);
  const [activeStep, setActiveStep] = React.useState<FilingStepId>(initialStep);
  const [activeTab, setActiveTab] = React.useState<IncomeSubTabId>(initialTab);
  const [expandedGroups, setExpandedGroups] = React.useState<Record<IncomeGroupId, boolean>>(
    initial.expandedGroups,
  );
  const [entries, setEntries] = React.useState<IncomeEntryItem[]>(initial.entries);
  const [addIncomeModalOpen, setAddIncomeModalOpen] = React.useState(
    initial.addIncomeModalOpen,
  );
  const [modalDraftName, setModalDraftName] = React.useState(initial.modalDraftName);
  const [modalDraftAmount, setModalDraftAmount] = React.useState(initial.modalDraftAmount);
  const [accommodation, setAccommodation] = React.useState<AccommodationFormState>(
    initial.accommodation,
  );
  const [reliefs, setReliefs] = React.useState<ReliefsFormState>(initial.reliefs);
  const filingDate = initialFilingDate ?? initial.taxpayer.filingDate;
  const [overlayState, setOverlayState] = React.useState<SubmissionOverlayState>(initialOverlay);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const employmentSeqRef = React.useRef(1);

  const isNtaa2026Year = year === "2026";

  const taxResult = React.useMemo(
    () =>
      calculateWorkspaceNtaaTax({
        year,
        filingDate,
        entries,
        accommodation,
        reliefs,
      }),
    [year, filingDate, entries, accommodation, reliefs],
  );

  const handleToggleGroup = (groupId: IncomeGroupId) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleToggleChip = (chip: IncomeCategoryChip) => {
    if (chip.opensCustomModal) {
      setAddIncomeModalOpen(true);
      return;
    }

    setEntries((prev) => {
      const exists = prev.some((e) => e.categoryId === chip.id);
      if (exists) {
        return prev.filter((e) => e.categoryId !== chip.id);
      }
      return [
        ...prev,
        {
          id: `entry-${chip.id}`,
          categoryId: chip.id,
          tabId: chip.tabId,
          groupId: chip.groupId,
          label: chip.fieldLabel,
          amount: "",
          ...(chip.id === "employment"
            ? { employerName: "", payslipDocumentName: null }
            : {}),
        },
      ];
    });
  };

  const handleUpdateEntryAmount = (entryId: string, amount: string) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, amount } : item)),
    );
  };

  const handleUpdateEntryMetadata = (
    entryId: string,
    patch: Pick<IncomeEntryItem, "employerName" | "payslipDocumentName">,
  ) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, ...patch } : item)),
    );
  };

  const handleRemoveEntry = (entryId: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== entryId));
  };

  const handleAddEmploymentEntry = () => {
    employmentSeqRef.current += 1;
    const seq = employmentSeqRef.current;
    setEntries((prev) => [
      ...prev,
      {
        id: `entry-employment-${seq}`,
        categoryId: "employment",
        tabId: "income",
        groupId: "earned",
        label: "Employment",
        amount: "",
        employerName: "",
        payslipDocumentName: null,
      },
    ]);
  };

  const handleSubmitCustomIncome = (
    name: string,
    formattedAmount: string,
    groupId: "earned" | "unearned" | "capital-gains",
  ) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setEntries((prev) => [
      ...prev,
      {
        id: `entry-custom-${slug || "item"}-${prev.length + 1}`,
        categoryId: `custom-${groupId}`,
        tabId: "income",
        groupId,
        label: name,
        amount: formattedAmount,
      },
    ]);
    setExpandedGroups((prev) => ({ ...prev, [groupId]: true }));
    setModalDraftName("");
    setModalDraftAmount("");
    setAddIncomeModalOpen(false);
  };

  const handleProceedIncome = () => {
    const idx = INCOME_SUB_TABS.findIndex((t) => t.id === activeTab);
    const nextTab = INCOME_SUB_TABS[idx + 1];
    if (nextTab) {
      setActiveTab(nextTab.id);
    } else {
      setActiveStep("accommodation");
    }
  };

  const handleSaveAccommodation = () => {
    setOverlayState("save-or-submit");
  };

  return (
    <div
      data-ready="true"
      className="flex min-h-screen w-full flex-col bg-surface xl:h-screen xl:overflow-hidden"
    >
      <TopBar parentLabel="Returns filing" parentHref="/returns" currentLabel="File returns" />

      <div className="flex min-h-0 flex-1 flex-col">
        <ReturnsHeader
          year={year}
          onYearChange={setYear}
          summaryLabel={isNtaa2026Year ? "Tax Due" : "Statutory Total"}
          summaryKobo={isNtaa2026Year ? taxResult.taxDueKobo : 0}
          isCredit={isNtaa2026Year && taxResult.balancePosition === "NEGATIVE_CREDIT"}
        />

        {statusMessage ? (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={TRANSITION_FAST}
            className="flex items-center justify-between border-t border-brand-100 bg-brand-50 px-4 py-2 text-[13px] text-brand-900"
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="cursor-pointer font-medium underline"
            >
              Dismiss
            </button>
          </motion.div>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col border-t border-border-subtle lg:flex-row">
          <WizardStepNav activeStep={activeStep} onSelectStep={setActiveStep} />

          <main className="flex min-h-0 min-w-0 flex-1 flex-col xl:flex-row">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={TRANSITION_STANDARD}
                className="flex min-h-0 min-w-0 flex-1 flex-col"
              >
                {activeStep === "income-statement" ? (
                  <IncomeStatementStep
                    activeTab={activeTab}
                    onSelectTab={setActiveTab}
                    expandedGroups={expandedGroups}
                    onToggleGroup={handleToggleGroup}
                    entries={entries}
                    onToggleChip={handleToggleChip}
                    onUpdateEntryAmount={handleUpdateEntryAmount}
                    onUpdateEntryMetadata={handleUpdateEntryMetadata}
                    onAddEmploymentEntry={handleAddEmploymentEntry}
                    onRemoveEntry={handleRemoveEntry}
                    addIncomeModalOpen={addIncomeModalOpen}
                    onCloseModal={() => setAddIncomeModalOpen(false)}
                    modalDraftName={modalDraftName}
                    modalDraftAmount={modalDraftAmount}
                    onModalDraftNameChange={setModalDraftName}
                    onModalDraftAmountChange={setModalDraftAmount}
                    onSubmitCustomIncome={handleSubmitCustomIncome}
                    onProceed={handleProceedIncome}
                  />
                ) : activeStep === "accommodation" ? (
                  <AccommodationStep
                    value={accommodation}
                    onChange={setAccommodation}
                    rentReliefKobo={taxResult.rentReliefKobo}
                    rentReliefQualified={taxResult.rentReliefQualified}
                    onSave={handleSaveAccommodation}
                  />
                ) : activeStep === "support-staff" ? (
                  <SupportStaffStep
                    initialTab={initialStaffTab}
                    onProceed={() => setActiveStep("assets")}
                  />
                ) : activeStep === "assets" ? (
                  <AssetsStep onProceed={() => setActiveStep("reliefs")} />
                ) : (
                  <ReliefsStep
                    value={reliefs}
                    onChange={setReliefs}
                    rentReliefQualified={taxResult.rentReliefQualified}
                    rentReliefKobo={taxResult.rentReliefKobo}
                    onGoToAccommodation={() => setActiveStep("accommodation")}
                    onSubmitReturns={() => setOverlayState("save-or-submit")}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            <TaxBreakdownPanel result={taxResult} isNtaa2026Year={isNtaa2026Year} />
          </main>
        </div>
      </div>

      <SubmissionModals
        state={overlayState}
        taxResult={taxResult}
        onClose={() => setOverlayState("none")}
        onSaveProgress={() => {
          setOverlayState("none");
          setStatusMessage("Progress saved locally for the current filing session.");
        }}
        onContinueFiling={() => {
          setOverlayState("none");
          if (activeStep === "accommodation") setActiveStep("support-staff");
        }}
        onRequestSubmitConfirm={() => setOverlayState("confirm-submit")}
        onConfirmFinalSubmit={() => {
          setOverlayState("none");
          setStatusMessage(
            "Return submission queued under NTAA 2025 (synthetic fixture mode — connect production API adapter before live filing).",
          );
        }}
      />
    </div>
  );
}
