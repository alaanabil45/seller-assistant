"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { fade, slideIn } from "@/lib/motion";
import { Brand } from "@/components/layout/brand";
import { SidebarNav } from "@/components/layout/sidebar-nav";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  // While the menu is open: stop the page behind it from scrolling and move
  // focus into the menu, then hand focus back to the menu button on close
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      opener?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            className="absolute inset-0 bg-deep/40"
            {...fade}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="tile absolute inset-y-3 left-3 flex w-72 max-w-[calc(100%-1.5rem)] flex-col gap-8 overflow-y-auto bg-white p-5"
            {...slideIn}
          >
            <div className="flex items-start justify-between gap-3">
              <Brand />
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="grid size-9 place-items-center rounded-xl text-ink-muted hover:bg-mist/70"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <SidebarNav
              collapsed={false}
              indicatorId="nav-active-mobile"
              onNavigate={onClose}
            />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}