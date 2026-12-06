import type { HTMLAttributes } from "react";

const TONES = {
  white: "bg-white",
  ice: "bg-ice",
  mist: "bg-mist",
  "gold-soft": "bg-gold-soft",
  "coral-soft": "bg-coral-soft",
  "blush-soft": "bg-blush-soft",
  "peri-soft": "bg-peri-soft",
  // Legacy names, still accepted by older pages
  cream: "bg-ice",
  coral: "bg-coral",
  violet: "bg-violet text-white",
  pistachio: "bg-pistachio",
  mint: "bg-mint",
  "violet-soft": "bg-violet-soft",
  "pistachio-soft": "bg-pistachio-soft",
  "mint-soft": "bg-mint-soft",
} as const;

const GRADIENT_BAR =
  "relative overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:content-[''] before:bg-linear-to-r";

const ACCENTS = {
  coral: `${GRADIENT_BAR} before:from-coral before:to-gold`,
  gold: `${GRADIENT_BAR} before:from-gold before:to-coral`,
  blush: `${GRADIENT_BAR} before:from-blush before:to-gold`,
  peri: `${GRADIENT_BAR} before:from-peri before:to-blush`,
  deep: `${GRADIENT_BAR} before:from-deep before:to-peri`,
  // Legacy names
  violet: `${GRADIENT_BAR} before:from-deep before:to-peri`,
  pistachio: `${GRADIENT_BAR} before:from-gold before:to-coral`,
  mint: `${GRADIENT_BAR} before:from-peri before:to-blush`,
} as const;

export type TileTone = keyof typeof TONES;
export type TileAccent = keyof typeof ACCENTS;

interface TileProps extends HTMLAttributes<HTMLDivElement> {
  tone?: TileTone;
  /** A thin gradient bar along the top edge */
  accent?: TileAccent;
  /** Lifts slightly on hover */
  interactive?: boolean;
}

/** The signature surface: hairline border, blue ambient shadow. */
export function Tile({
  tone = "white",
  accent,
  interactive = false,
  className = "",
  ...props
}: TileProps) {
  const accentClasses = accent ? ACCENTS[accent] : "";
  const interactiveClasses = interactive
    ? "transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
    : "";

  return (
    <div
      className={`tile ${TONES[tone]} ${accentClasses} ${interactiveClasses} ${className}`}
      {...props}
    />
  );
}