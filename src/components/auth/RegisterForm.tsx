"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeSlash } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { registerFormSchema } from "@/lib/validation";
import { getDashboardPathForRole, sanitizeNextPath } from "@/lib/config";
import { ApiClientError } from "@/lib/api";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, loginWithGoogle } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"player" | "owner">("player");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const navigateAfterAuth = (userRole: "player" | "owner" | "admin") => {
    const target = nextPath ?? getDashboardPathForRole(userRole);
    router.replace(target);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = registerFormSchema.safeParse({
      name,
      email,
      phone,
      role,
      password,
      confirmPassword,
    });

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
      const user = await register({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || "",
        role: parsed.data.role,
        password: parsed.data.password,
      });
      toast.success("Account created");
      navigateAfterAuth(user.role);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to create account.";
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
          <span className="block text-[13px] font-medium text-[var(--fb-ink)]">
            Account type
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "player", label: "Player", hint: "Book hourly slots" },
                { id: "owner", label: "Turf owner", hint: "List & approve" },
              ] as const
            ).map((option) => {
              const active = role === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setRole(option.id)}
                  className={`rounded-[8px] border px-3 py-2 text-left transition-colors ${
                    active
                      ? "border-[var(--fb-accent)] bg-[var(--fb-accent-soft)]"
                      : "border-[var(--fb-border-strong)] bg-[var(--fb-surface)] hover:bg-[var(--fb-raised)]"
                  }`}
                >
                  <p className="text-[13px] font-medium text-[var(--fb-ink)]">
                    {option.label}
                  </p>
                  <p className="text-[12px] text-[var(--fb-ink-muted)]">
                    {option.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="block text-[13px] font-medium text-[var(--fb-ink)]"
          >
            Full name
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tanvir Hasan"
            className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] focus:border-[var(--fb-accent)] focus:outline-none"
          />
          {fieldErrors.name && (
            <p className="text-[12px] text-[var(--fb-negative)]">{fieldErrors.name}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-[13px] font-medium text-[var(--fb-ink)]"
          >
            Email
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] focus:border-[var(--fb-accent)] focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="text-[12px] text-[var(--fb-negative)]">{fieldErrors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-phone"
            className="block text-[13px] font-medium text-[var(--fb-ink)]"
          >
            Phone <span className="font-normal text-[var(--fb-ink-muted)]">(optional)</span>
          </label>
          <input
            id="register-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1711-000000"
            className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] focus:border-[var(--fb-accent)] focus:outline-none"
          />
          {fieldErrors.phone && (
            <p className="text-[12px] text-[var(--fb-negative)]">{fieldErrors.phone}</p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-[13px] font-medium text-[var(--fb-ink)]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] pl-3 pr-9 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] focus:border-[var(--fb-accent)] focus:outline-none"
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

          <div className="space-y-1.5">
            <label
              htmlFor="register-confirm"
              className="block text-[13px] font-medium text-[var(--fb-ink)]"
            >
              Confirm password
            </label>
            <input
              id="register-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] focus:border-[var(--fb-accent)] focus:outline-none"
            />
            {fieldErrors.confirmPassword && (
              <p className="text-[12px] text-[var(--fb-negative)]">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        <Button
          type="submit"
          fullWidth
          isDisabled={isSubmitting}
          className="h-10 rounded-[8px] bg-[var(--fb-accent)] text-[14px] font-medium text-[var(--fb-accent-ink)] transition-colors hover:bg-[var(--fb-accent-hover)]"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--fb-border)]" />
        <span className="text-[12px] text-[var(--fb-ink-muted)]">Or</span>
        <div className="h-px flex-1 bg-[var(--fb-border)]" />
      </div>

      <GoogleSignInButton onCredential={handleGoogleCredential} disabled={isSubmitting} />
    </div>
  );
}
