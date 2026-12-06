"use client";

import { motion, type Variants } from "framer-motion";
import type { LucideIcon } from "lucide-react";

const SOFT = "bg-linear-to-br text-deep";

const TONES = {
  coral: `${SOFT} from-coral to-coral/55`,
  gold: `${SOFT} from-gold to-gold/55`,
  blush: `${SOFT} from-blush to-blush/55`,
  peri: `${SOFT} from-peri to-peri/55`,
  deep: "bg-deep text-white",
  plain: "bg-white text-ink-muted",
  // Legacy names, still accepted by older pages
  violet: "bg-deep text-white",
  pistachio: `${SOFT} from-gold to-gold/55`,
  mint: `${SOFT} from-peri to-peri/55`,
  ink: "bg-deep text-white",
} as const;

const SIZES = {
  sm: { box: "size-8 rounded-[10px]", icon: "size-4" },
  md: { box: "size-10 rounded-xl", icon: "size-5" },
  lg: { box: "size-12 rounded-[14px]", icon: "size-6" },
} as const;

export type ChipTone = keyof typeof TONES;

// "rest" / "hover" labels also react to a parent motion element
// that uses whileHover="hover".
const chipVariants: Variants = {
  rest: { rotate: 0, scale: 1 },
  hover: {
    rotate: -6,
    scale: 1.08,
    transition: { type: "spring", stiffness: 420, damping: 16 },
  },
};

interface IconChipProps {
  icon: LucideIcon;
  tone?: ChipTone;
  size?: keyof typeof SIZES;
  className?: string;
}

export function IconChip({
  icon: Icon,
  tone = "coral",
  size = "md",
  className = "",
}: IconChipProps) {
  const s = SIZES[size];

  return (
    <motion.span
      variants={chipVariants}
      whileHover="hover"
      className={`inline-grid shrink-0 place-items-center ring-1 ring-inset ring-deep/10 ${s.box} ${TONES[tone]} ${className}`}
    >
      <Icon className={s.icon} aria-hidden />
    </motion.span>
  );
}