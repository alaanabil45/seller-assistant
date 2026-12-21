"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { fadeUp, stagger } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
}

/** Wrap a group of items: they appear one after another. */
export function Stagger({ children, className }: RevealProps) {
  return (
    <motion.div
      variants={stagger}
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
    <motion.div variants={fadeUp} className={className}>
      {children}
    </motion.div>
  );
}