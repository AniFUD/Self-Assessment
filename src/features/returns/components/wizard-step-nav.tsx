"use client";

import { motion } from "framer-motion";
import { SPRING_INDICATOR } from "@/lib/motion";
import type { FilingStepId } from "../types";
import { FILING_STEPS } from "../fixtures/returns-filing-fixture";

export interface WizardStepNavProps {
  activeStep: FilingStepId;
  onSelectStep: (step: FilingStepId) => void;
}

export function WizardStepNav({ activeStep, onSelectStep }: WizardStepNavProps) {
  return (
    <nav
      aria-label="Filing queue"
      className="flex w-full shrink-0 flex-col border-b border-border-subtle bg-surface lg:w-[280px] lg:border-b-0 lg:border-r"
    >
      <div className="flex h-12 items-center justify-between pb-2 pl-4 pr-3 pt-4">
        <span className="text-[12px] font-medium leading-none tracking-[-0.0084em] text-neutral-500">
          FILING QUEUE ({FILING_STEPS.length})
        </span>
      </div>

      <ul className="flex flex-row overflow-x-auto lg:flex-col lg:overflow-x-visible">
        {FILING_STEPS.map((step) => {
          const isActive = step.id === activeStep;
          return (
            <li key={step.id} className="relative shrink-0 lg:w-full">
              <button
                type="button"
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelectStep(step.id)}
                className={`relative flex h-11 w-full cursor-pointer items-center px-4 py-2 text-left text-[14px] font-medium leading-[1.15] tracking-[-0.0084em] transition-colors whitespace-nowrap lg:whitespace-normal ${
                  isActive
                    ? "text-brand-900"
                    : "text-neutral-700 hover:bg-surface-subtle"
                }`}
              >
                {isActive ? (
                  <>
                    <motion.span
                      layoutId="wizard-active-step-bg"
                      transition={SPRING_INDICATOR}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-surface-brand-tint"
                    />
                    <motion.span
                      layoutId="wizard-active-step-bar"
                      transition={SPRING_INDICATOR}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-brand-900 lg:inset-y-0 lg:left-0 lg:right-auto lg:h-auto lg:w-[2px]"
                    />
                  </>
                ) : null}
                <span className="relative z-10">{step.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
