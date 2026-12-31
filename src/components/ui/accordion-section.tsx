"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import * as React from "react";
import { TRANSITION_STANDARD } from "@/lib/motion";

export interface AccordionSectionProps {
  id: string;
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
}

export function AccordionSection({
  id,
  title,
  expanded,
  onToggle,
  children,
}: AccordionSectionProps) {
  const panelId = `${id}-panel`;
  const headingId = `${id}-heading`;

  return (
    <section aria-labelledby={headingId} className="flex w-full flex-col gap-4">
      <button
        id={headingId}
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between bg-surface-subtle py-3 pl-3 pr-2 text-left transition-colors hover:bg-surface-muted"
      >
        <span className="text-[14px] font-medium leading-5 text-neutral-900 uppercase">
          {title}
        </span>
        {/* Official Figma Chevron Icon rotated smoothly on expand/collapse */}
        <motion.span
          aria-hidden="true"
          animate={{ rotate: expanded ? 0 : -90 }}
          transition={TRANSITION_STANDARD}
          className="inline-flex h-[14px] w-[14px] shrink-0 items-center justify-center"
        >
          <Image
            src="/assets/figma/5d6b76408067c983.svg"
            alt=""
            aria-hidden="true"
            width={14}
            height={14}
            unoptimized
            className="h-[14px] w-[14px] shrink-0"
          />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && children ? (
          <motion.div
            id={panelId}
            key="content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={TRANSITION_STANDARD}
            className="overflow-hidden"
          >
            <div className="flex w-full flex-col gap-4 pt-0.5">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
