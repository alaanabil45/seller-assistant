"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

interface RevealProps {
  children: ReactNode;
  className?: string;
}

/** Wrap a group of items: they appear one after another. */
export function Stagger({ children, className }: RevealProps) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** One item inside <Stagger>. */
export function StaggerItem({ children, className }: RevealProps) {
  return (
    <motion.div variants={item} className={className}>
      {children}
    </motion.div>
  );
}