"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bars, Xmark, ArrowRightFromSquare } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import toast from "react-hot-toast";
import { Logo } from "./Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { getDashboardPathForRole } from "@/lib/config";

const NAV_LINKS = [
  { href: "/turfs", label: "Explore turfs" },
  { href: "/#how-it-works", label: "How it works" },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
      {NAV_LINKS.map((link) => {
        const active =
          link.href === "/turfs"
            ? pathname.startsWith("/turfs")
            : pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`text-[14px] transition-colors ${
              active
                ? "font-medium text-[var(--fb-ink)]"
                : "text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavFallback() {
  return (
    <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="text-[14px] text-[var(--fb-ink-secondary)] transition-colors hover:text-[var(--fb-ink)]"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function Navbar() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = user ? getDashboardPathForRole(user.role) : "/dashboard";

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    toast.success("Signed out");
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[var(--fb-border)] bg-[var(--fb-bg)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <Suspense fallback={<DesktopNavFallback />}>
            <DesktopNavLinks />
          </Suspense>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {isLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className="text-[14px] font-medium text-[var(--fb-ink-secondary)] transition-colors hover:text-[var(--fb-ink)]"
              >
                Dashboard
              </Link>
              <Button
                variant="secondary"
                size="sm"
                className="h-9 rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3.5 text-[14px] font-medium text-[var(--fb-ink)]"
                onPress={handleLogout}
              >
                <ArrowRightFromSquare className="h-4 w-4 text-[var(--fb-ink-muted)]" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[14px] font-medium text-[var(--fb-ink-secondary)] transition-colors hover:text-[var(--fb-ink)]"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)] transition-colors hover:bg-[var(--fb-accent-hover)]"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--fb-border)] bg-[var(--fb-surface)] text-[var(--fb-ink)] md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <Xmark className="h-4 w-4" /> : <Bars className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-[var(--fb-border)] bg-[var(--fb-surface)] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex h-10 items-center rounded-[8px] px-3 text-[14px] font-medium text-[var(--fb-ink-secondary)] transition-colors hover:bg-[var(--fb-raised)] hover:text-[var(--fb-ink)]"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-[var(--fb-border)]" />
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center rounded-[8px] px-3 text-[14px] font-medium text-[var(--fb-ink)] hover:bg-[var(--fb-raised)]"
                >
                  Dashboard ({user.role})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-10 items-center gap-2 rounded-[8px] px-3 text-left text-[14px] font-medium text-[var(--fb-negative)] hover:bg-[var(--fb-negative-soft)]"
                >
                  <ArrowRightFromSquare className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center rounded-[8px] px-3 text-[14px] font-medium text-[var(--fb-ink-secondary)] hover:bg-[var(--fb-raised)] hover:text-[var(--fb-ink)]"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 flex h-10 items-center justify-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)]"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
