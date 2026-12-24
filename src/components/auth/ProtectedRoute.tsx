"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { getDashboardPathForRole } from "@/lib/config";
import type { UserRole } from "@/lib/types";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const nextParam = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?next=${nextParam}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(getDashboardPathForRole(user.role));
    }
  }, [isLoading, user, allowedRoles, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--fb-bg)] p-6 lg:p-8">
        <div className="mx-auto max-w-[1280px] space-y-6">
          <div className="h-10 w-48 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-24 animate-pulse rounded-[12px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
            <div className="h-24 animate-pulse rounded-[12px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
            <div className="h-24 animate-pulse rounded-[12px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
          </div>
          <div className="h-64 animate-pulse rounded-[12px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
        </div>
      </div>
    );
  }

  if (!user) return null;
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}
