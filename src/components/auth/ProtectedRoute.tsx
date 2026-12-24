"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { getDashboardPathForRole } from "@/lib/config";
import type { UserRole } from "@/lib/types";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

function ProtectedRouteFallback() {
  return (
    <div className="min-h-screen bg-[var(--fb-bg)] p-6 lg:p-8">
      <div className="mx-auto max-w-[1280px] space-y-6">
        <div className="h-10 w-48 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-24 animate-pulse rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
          <div className="h-24 animate-pulse rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
          <div className="h-24 animate-pulse rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
        </div>
        <div className="h-64 animate-pulse rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
      </div>
    </div>
  );
}

function ProtectedRouteInner({ children, allowedRoles }: ProtectedRouteProps) {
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
    return <ProtectedRouteFallback />;
  }

  if (!user) return null;
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  return (
    <Suspense fallback={<ProtectedRouteFallback />}>
      <ProtectedRouteInner allowedRoles={allowedRoles}>
        {children}
      </ProtectedRouteInner>
    </Suspense>
  );
}
