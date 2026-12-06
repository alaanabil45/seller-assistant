"use client";

import { motion } from "framer-motion";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { SidebarNav } from "@/components/layout/sidebar-nav";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <div className="hidden shrink-0 lg:block print:hidden">
      <div className="sticky top-0 h-screen p-4">
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? 80 : 256 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="tile flex h-full flex-col gap-8 overflow-hidden bg-white p-4"
        >
          <div className={collapsed ? "flex justify-center" : "px-1"}>
            <Brand compact={collapsed} />
          </div>

          <SidebarNav collapsed={collapsed} indicatorId="nav-active-desktop" />

          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : undefined}
            className={`mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-mist/70 hover:text-deep ${
              collapsed ? "justify-center" : ""
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[18px]" aria-hidden />
            ) : (
              <>
                <PanelLeftClose className="size-[18px]" aria-hidden />
                Collapse
              </>
            )}
          </button>
        </motion.aside>
      </div>
    </div>
  );
}