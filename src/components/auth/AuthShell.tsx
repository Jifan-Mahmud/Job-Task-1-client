import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const PREVIEW_SLOTS = [
  { time: "17:00–18:00", court: "Gulshan North Arena", price: "৳2,400", status: "Booked" },
  { time: "18:00–19:00", court: "Gulshan North Arena", price: "৳2,400", status: "Selected" },
  { time: "19:00–20:00", court: "Gulshan North Arena", price: "৳2,400", status: "Open" },
  { time: "20:00–21:00", court: "Gulshan North Arena", price: "৳2,400", status: "Open" },
];

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[var(--fb-bg)] grid lg:grid-cols-2">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div>
          <Logo />
        </div>

        <main className="mx-auto my-12 w-full max-w-[400px]">
          <div className="mb-8">
            <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
              {title}
            </h1>
            <p className="mt-2 text-[14px] leading-5 text-[var(--fb-ink-secondary)]">
              {subtitle}
            </p>
          </div>

          <div className="rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            {children}
          </div>

          <div className="mt-6 text-center text-[14px] text-[var(--fb-ink-secondary)]">
            {footer}
          </div>
        </main>

        <p className="text-[12px] text-[var(--fb-ink-muted)]">
          Fieldbook · Slot scheduling for Dhaka, Chattogram, and Sylhet
        </p>
      </div>

      <aside className="hidden border-l border-[var(--fb-border)] bg-[var(--fb-raised)] p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="max-w-md">
          <p className="text-[13px] font-medium text-[var(--fb-accent)]">
            Live slot lock
          </p>
          <h2 className="mt-3 text-[28px] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--fb-ink)]">
            One court hour, one verified booking
          </h2>
          <p className="mt-3 text-[15px] leading-6 text-[var(--fb-ink-secondary)]">
            Every reservation is checked against the server index and verified with
            Stripe before the owner confirms kickoff.
          </p>
        </div>

        <div className="court-grid rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
          <div className="mb-4 flex items-center justify-between border-b border-[var(--fb-border)] pb-3">
            <div>
              <p className="text-[14px] font-medium text-[var(--fb-ink)]">
                Evening slot sheet
              </p>
              <p className="text-[12px] text-[var(--fb-ink-muted)]">
                7v7 turf · LED floodlights
              </p>
            </div>
            <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
              24 Dec
            </span>
          </div>

          <div className="space-y-2">
            {PREVIEW_SLOTS.map((slot) => {
              const isSelected = slot.status === "Selected";
              const isBooked = slot.status === "Booked";
              return (
                <div
                  key={slot.time}
                  className={`flex h-11 items-center justify-between rounded-[8px] border px-3.5 text-[13px] ${
                    isSelected
                      ? "border-[var(--fb-accent)] bg-[var(--fb-accent-soft)] text-[var(--fb-ink)]"
                      : isBooked
                        ? "border-[var(--fb-border)] bg-[var(--fb-raised)] text-[var(--fb-ink-muted)]"
                        : "border-[var(--fb-border)] bg-[var(--fb-surface)] text-[var(--fb-ink-secondary)]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected
                          ? "bg-[var(--fb-accent)]"
                          : isBooked
                            ? "bg-[var(--fb-ink-muted)]/50"
                            : "bg-[var(--fb-positive)]"
                      }`}
                    />
                    <span className="font-mono text-[12px] tabular-nums">
                      {slot.time}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[12px] tabular-nums">
                      {slot.price}
                    </span>
                    <span className="w-16 text-right text-[12px] font-medium">
                      {slot.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-8 text-[13px] text-[var(--fb-ink-secondary)]">
          <div>
            <p className="font-mono text-[18px] font-medium tabular-nums text-[var(--fb-ink)]">
              3 roles
            </p>
            <p className="text-[12px] text-[var(--fb-ink-muted)]">
              Player, Owner, Admin
            </p>
          </div>
          <div className="h-8 w-px bg-[var(--fb-border)]" />
          <div>
            <p className="font-mono text-[18px] font-medium tabular-nums text-[var(--fb-ink)]">
              HS256 JWT
            </p>
            <p className="text-[12px] text-[var(--fb-ink-muted)]">
              HttpOnly cookie bridge
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
