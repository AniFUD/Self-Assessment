"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import * as React from "react";
import { TRANSITION_FAST, TRANSITION_STANDARD } from "@/lib/motion";

export interface ModalDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export function ModalDialog({
  open,
  title,
  onClose,
  children,
  footer,
  maxWidthClass = "max-w-[480px]",
}: ModalDialogProps) {
  const titleId = React.useId();
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);
  const onCloseRef = React.useRef(onClose);

  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;

    const getFocusable = () =>
      dialog
        ? Array.from(
            dialog.querySelectorAll<HTMLElement>(
              'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];

    dialog?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];
        if (!firstEl || !lastEl) return;

        if (
          event.shiftKey &&
          (document.activeElement === firstEl || document.activeElement === dialog)
        ) {
          event.preventDefault();
          lastEl.focus();
        } else if (!event.shiftKey && document.activeElement === lastEl) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open]);

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={TRANSITION_FAST}
          className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={TRANSITION_STANDARD}
            className={`flex w-full ${maxWidthClass} flex-col overflow-hidden rounded-[8px] bg-surface outline-none`}
          >
            <div className="flex h-16 items-center justify-between gap-2.5 p-6">
              <h2
                id={titleId}
                className="truncate text-[18px] font-medium leading-7 text-neutral-950"
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[4px] hover:bg-surface-subtle"
              >
                {/* Official Figma Close Icon (294da0318eafa6f0.svg) */}
                <Image
                  src="/assets/figma/294da0318eafa6f0.svg"
                  alt=""
                  aria-hidden="true"
                  width={20}
                  height={20}
                  unoptimized
                  className="h-5 w-5"
                />
              </button>
            </div>

            <div className="flex flex-col gap-6 px-6 py-4">{children}</div>

            {footer ? (
              <div className="flex items-center justify-end gap-2 border-t border-border-subtle bg-surface py-4 pl-6 pr-4">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
