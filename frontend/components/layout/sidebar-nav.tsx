"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText,
  LayoutDashboard,
  MessageSquare,
  Package,
  Upload,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

// Every page listed here really exists
const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Reports", href: "/reports", icon: FileText },
  { label: "Assistant", href: "/assistant", icon: MessageSquare },
  { label: "Upload data", href: "/upload", icon: Upload },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

interface SidebarNavProps {
  collapsed: boolean;
  /** Unique id so the sliding indicator of two navs never mix */
  indicatorId: string;
  onNavigate?: () => void;
}

export function SidebarNav({
  collapsed,
  indicatorId,
  onNavigate,
}: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {collapsed ? (
        <div className="mx-3 my-1 h-px bg-line" aria-hidden />
      ) : (
        <p className="px-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Workspace
        </p>
      )}

      {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            aria-current={active ? "page" : undefined}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              collapsed ? "justify-center" : ""
            } ${
              active
                ? "font-semibold text-deep"
                : "font-medium text-ink/75 hover:bg-mist/70 hover:text-deep"
            }`}
          >
            {active && (
              <motion.span
                layoutId={indicatorId}
                className="absolute inset-0 rounded-xl bg-[linear-gradient(90deg,var(--color-peri-soft),var(--color-blush-soft))] ring-1 ring-inset ring-peri/40"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <Icon
              className="relative size-[18px] shrink-0 transition-transform group-hover:scale-110"
              aria-hidden
            />
            {!collapsed && (
              <motion.span
                className="relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {label}
              </motion.span>
            )}
            {active && !collapsed && (
              <span
                className="relative ml-auto size-1.5 rounded-full bg-gold"
                aria-hidden
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}