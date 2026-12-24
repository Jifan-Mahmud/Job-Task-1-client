import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Sign in — Fieldbook",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in to Fieldbook"
      subtitle="Enter your email and password to manage bookings, courts, or users."
      footer={
        <>
          New to Fieldbook?{" "}
          <Link
            href="/register"
            className="font-medium text-[var(--fb-ink)] underline underline-offset-4 hover:text-[var(--fb-accent)]"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-10 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
            <div className="h-10 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
            <div className="h-10 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
