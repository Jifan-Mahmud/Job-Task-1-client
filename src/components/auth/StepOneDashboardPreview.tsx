"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightFromSquare } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { Logo } from "@/components/ui/Logo";
import type { UserRole } from "@/lib/types";

interface StepOneDashboardPreviewProps {
  expectedRole: UserRole;
  heading: string;
  description: string;
}

export function StepOneDashboardPreview({
  expectedRole,
  heading,
  description,
}: StepOneDashboardPreviewProps) {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <header className="h-16 border-b border-[var(--fb-border)] bg-[var(--fb-surface)]">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-4">
            <span className="font-mono text-[12px] text-[var(--fb-ink-muted)]">
              Role: {user?.role}
            </span>
            <Button
              variant="secondary"
              size="sm"
              className="h-9 rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3.5 text-[14px] font-medium text-[var(--fb-ink)]"
              onPress={handleLogout}
            >
              <ArrowRightFromSquare className="h-4 w-4 text-[var(--fb-ink-muted)]" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6 py-12 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-[var(--fb-accent)]">
            Protected route verified
          </p>
          <h1 className="mt-2 text-[32px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
            {heading}
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-[var(--fb-ink-secondary)]">
            {description}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5">
            <p className="text-[13px] text-[var(--fb-ink-muted)]">Signed in as</p>
            <p className="mt-2 truncate text-[16px] font-medium text-[var(--fb-ink)]">
              {user?.name}
            </p>
            <p className="mt-1 truncate text-[13px] text-[var(--fb-ink-secondary)]">
              {user?.email}
            </p>
          </div>

          <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5">
            <p className="text-[13px] text-[var(--fb-ink-muted)]">Access guard</p>
            <p className="mt-2 font-mono text-[20px] font-medium text-[var(--fb-ink)]">
              {expectedRole}
            </p>
            <p className="mt-1 text-[13px] text-[var(--fb-ink-secondary)]">
              Verified via jose-cjs JWT
            </p>
          </div>

          <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5">
            <p className="text-[13px] text-[var(--fb-ink-muted)]">Next milestone</p>
            <p className="mt-2 text-[16px] font-medium text-[var(--fb-ink)]">
              Full role dashboard
            </p>
            <p className="mt-1 text-[13px] text-[var(--fb-ink-secondary)]">
              Real stats, charts, and management tables land in Step 4
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[14px] font-medium text-[var(--fb-ink)] transition-colors hover:bg-[var(--fb-raised)]"
          >
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
