import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Create account — Fieldbook",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join as a player to book hourly slots or as a turf owner to list venues."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[var(--fb-ink)] underline underline-offset-4 hover:text-[var(--fb-accent)]"
          >
            Sign in
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-14 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
            <div className="h-10 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
            <div className="h-10 animate-pulse rounded-[8px] bg-[var(--fb-raised)]" />
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
