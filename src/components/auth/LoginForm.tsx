"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeSlash } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { loginFormSchema } from "@/lib/validation";
import { getDashboardPathForRole, sanitizeNextPath } from "@/lib/config";
import { ApiClientError } from "@/lib/api";

const DEMO_ACCOUNTS = [
  { label: "Player", email: "player@fieldbook.dev" },
  { label: "Owner", email: "owner@fieldbook.dev" },
  { label: "Admin", email: "admin@fieldbook.dev" },
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const navigateAfterAuth = (role: "player" | "owner" | "admin") => {
    const target = nextPath ?? getDashboardPathForRole(role);
    router.replace(target);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login(parsed.data.email, parsed.data.password);
      toast.success(`Signed in as ${user.name}`);
      navigateAfterAuth(user.role);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to sign in. Please try again.";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setFormError(null);
    setIsSubmitting(true);
    try {
      const user = await loginWithGoogle(credential);
      toast.success(`Signed in as ${user.name}`);
      navigateAfterAuth(user.role);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Google sign-in failed.";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="rounded-[8px] border border-[var(--fb-negative)]/25 bg-[var(--fb-negative-soft)] px-3.5 py-2.5 text-[13px] text-[var(--fb-negative)]"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-[13px] font-medium text-[var(--fb-ink)]"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] transition-colors focus:border-[var(--fb-accent)] focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="text-[12px] text-[var(--fb-negative)]">{fieldErrors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-[13px] font-medium text-[var(--fb-ink)]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] pl-3 pr-10 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] transition-colors focus:border-[var(--fb-accent)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--fb-ink-muted)] hover:text-[var(--fb-ink)]"
            >
              {showPassword ? (
                <EyeSlash className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="text-[12px] text-[var(--fb-negative)]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <Button
          type="submit"
          fullWidth
          isDisabled={isSubmitting}
          className="h-10 rounded-[8px] bg-[var(--fb-accent)] text-[14px] font-medium text-[var(--fb-accent-ink)] transition-colors hover:bg-[var(--fb-accent-hover)]"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--fb-border)]" />
        <span className="text-[12px] text-[var(--fb-ink-muted)]">Or</span>
        <div className="h-px flex-1 bg-[var(--fb-border)]" />
      </div>

      <GoogleSignInButton onCredential={handleGoogleCredential} disabled={isSubmitting} />

      <div className="border-t border-[var(--fb-border)] pt-4">
        <p className="text-[12px] text-[var(--fb-ink-muted)]">
          Seeded demo accounts (password:{" "}
          <code className="font-mono text-[var(--fb-ink-secondary)]">Password123!</code>)
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setPassword("Password123!");
              }}
              className="rounded-[6px] border border-[var(--fb-border)] bg-[var(--fb-raised)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-ink-secondary)] transition-colors hover:border-[var(--fb-border-strong)] hover:text-[var(--fb-ink)]"
            >
              {account.label}
            </button>
          ))}
        </div>
      </div>

      {nextPath && (
        <p className="text-[12px] text-[var(--fb-ink-muted)]">
          You will return to{" "}
          <Link href={nextPath} className="font-mono text-[var(--fb-ink-secondary)] underline">
            {nextPath}
          </Link>{" "}
          after login.
        </p>
      )}
    </div>
  );
}
