"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightFromSquare, Bars, Compass, Xmark } from "@gravity-ui/icons";
import toast from "react-hot-toast";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/components/providers/AuthProvider";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
}

interface DashboardShellProps {
  roleLabel: string;
  title: string;
  subtitle: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  headerAction?: ReactNode;
  children: ReactNode;
}

export function DashboardShell({
  roleLabel,
  title,
  subtitle,
  navItems,
  activeTab,
  onSelectTab,
  headerAction,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    router.push("/");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-5">
          <Logo />
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--fb-ink-muted)] hover:bg-[var(--fb-raised)] lg:hidden"
          >
            <Xmark className="h-4 w-4" />
          </button>
        </div>

        <p className="px-2 pb-2 text-[12px] font-medium text-[var(--fb-ink-muted)]">
          {roleLabel}
        </p>

        <nav className="space-y-1" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setDrawerOpen(false);
                }}
                className={`flex h-9 w-full items-center justify-between rounded-[8px] px-2.5 text-[14px] transition-colors ${
                  active
                    ? "bg-[var(--fb-surface)] font-medium text-[var(--fb-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-[var(--fb-border)]"
                    : "border border-transparent text-[var(--fb-ink-secondary)] hover:bg-[var(--fb-raised)] hover:text-[var(--fb-ink)]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`flex w-4 items-center justify-center ${
                      active ? "text-[var(--fb-accent)]" : "text-[var(--fb-ink-muted)]"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-[var(--fb-border)] pt-4">
          <Link
            href="/turfs"
            className="flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-[14px] text-[var(--fb-ink-secondary)] transition-colors hover:bg-[var(--fb-raised)] hover:text-[var(--fb-ink)]"
          >
            <Compass className="h-4 w-4 text-[var(--fb-ink-muted)]" />
            <span>Explore turfs</span>
          </Link>
        </div>
      </div>

      <div className="border-t border-[var(--fb-border)] pt-4">
        <div className="px-2 pb-3">
          <p className="truncate text-[13px] font-medium text-[var(--fb-ink)]">
            {user?.name}
          </p>
          <p className="truncate text-[12px] text-[var(--fb-ink-muted)]">
            {user?.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-[14px] text-[var(--fb-ink-secondary)] transition-colors hover:bg-[var(--fb-negative-soft)] hover:text-[var(--fb-negative)]"
        >
          <ArrowRightFromSquare className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--fb-bg)] text-[var(--fb-ink)] lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-[248px] shrink-0 border-r border-[var(--fb-border)] bg-[#f2f0ea] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/25"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[260px] bg-[#f2f0ea] border-r border-[var(--fb-border)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main fluid area */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--fb-border)] bg-[var(--fb-bg)]/95 px-6 backdrop-blur-sm lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--fb-border)] bg-[var(--fb-surface)] text-[var(--fb-ink)] lg:hidden"
            >
              <Bars className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[18px] font-medium leading-6 tracking-[-0.01em] text-[var(--fb-ink)]">
                {title}
              </h1>
              <p className="hidden truncate text-[12px] text-[var(--fb-ink-muted)] sm:block">
                {subtitle}
              </p>
            </div>
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>

        <main className="mx-auto max-w-[1360px] px-6 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
