"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { TRANSITION_FAST, TRANSITION_STANDARD } from "@/lib/motion";

export interface LoadingOverlayProps {
  open: boolean;
  title?: string;
  subtitle?: string;
}

export function LoadingOverlay({
  open,
  title = "Please wait",
  subtitle = "We are processing your request",
}: LoadingOverlayProps) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="loading-overlay"
          role="status"
          aria-live="polite"
          aria-busy="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={TRANSITION_FAST}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/65 p-4 text-center text-white"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={TRANSITION_STANDARD}
            className="relative flex h-24 w-24 items-center justify-center"
          >
            {/* Official Figma Fading Ring Rotor (842a6539be69e4ba.svg) */}
            <Image
              src="/assets/figma/842a6539be69e4ba.svg"
              alt=""
              aria-hidden="true"
              width={96}
              height={96}
              unoptimized
              className="h-24 w-24 animate-spin"
            />
            <span className="absolute flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-surface">
              <Image
                src="/assets/figma/35a184dffe0fcd34.png"
                alt=""
                aria-hidden="true"
                width={32}
                height={32}
                className="h-8 w-8 object-cover"
              />
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={TRANSITION_STANDARD}
            className="flex flex-col gap-2"
          >
            <p className="text-[20px] font-medium leading-7">{title}</p>
            <p className="text-[14px] font-normal leading-5">{subtitle}</p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
