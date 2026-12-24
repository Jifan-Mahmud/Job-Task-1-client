"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { getDashboardPathForRole } from "@/lib/config";

export default function DashboardRedirectPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    router.replace(getDashboardPathForRole(user.role));
  }, [isLoading, user, router]);

  return (
    <div className="min-h-screen bg-[var(--fb-bg)] flex items-center justify-center p-6">
      <div className="h-10 w-44 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
    </div>
  );
}
