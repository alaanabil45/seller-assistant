"use client";

import { Suspense, useState, type ReactNode } from "react";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/topbar";
import { RangeProvider } from "@/lib/range-context";

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <RangeProvider>
      <div className="aurora-bg min-h-screen lg:flex">
        {/* Suspense: these read the current URL, which this project's
            Next.js config (cacheComponents) wants wrapped in a boundary */}
        <Suspense fallback={<div className="hidden w-72 shrink-0 lg:block" />}>
          <Sidebar
            collapsed={collapsed}
            onToggle={() => setCollapsed((value) => !value)}
          />
        </Suspense>

        <Suspense fallback={null}>
          <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
        </Suspense>

        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<div className="h-16" />}>
            <TopBar onOpenMenu={() => setMobileOpen(true)} />
          </Suspense>
          <main className="flex-1 px-5 pb-12 pt-6 sm:px-8 lg:px-10">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </RangeProvider>
  );
}