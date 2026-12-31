"use client";

import { MotionConfig } from "framer-motion";
import * as React from "react";
import { TRANSITION_STANDARD } from "@/lib/motion";

export interface MotionProviderProps {
  children: React.ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig reducedMotion="user" transition={TRANSITION_STANDARD}>
      {children}
    </MotionConfig>
  );
}
