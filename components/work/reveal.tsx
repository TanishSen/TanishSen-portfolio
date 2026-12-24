"use client";

import { motion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Place in a row of things that enter together. */
  index?: number;
}

/** The spring entrance of the landing page's sections, once. */
export function Reveal({ children, className, index = 0 }: RevealProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ type: "spring", stiffness: 100, damping: 12, delay: index * 0.1 }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
