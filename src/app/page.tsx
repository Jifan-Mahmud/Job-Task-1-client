import Link from "next/link";
import { ArrowRight } from "@gravity-ui/icons";
import { Navbar } from "@/components/ui/Navbar";

const SAMPLE_MATRIX = [
  { court: "Gulshan North Arena · 7v7", slot: "18:00–19:00", price: "৳2,400", state: "Open" },
  { court: "Dhanmondi Court House · Indoor", slot: "19:00–20:00", price: "৳900", state: "Booked" },
  { court: "Uttara Pavilion · Box Cricket", slot: "20:00–21:00", price: "৳1,800", state: "Open" },
  { court: "Banani Baseline · Hard Court", slot: "21:00–22:00", price: "৳1,600", state: "Approved" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <Navbar />

      <main className="mx-auto max-w-[1280px] px-6 py-16 lg:px-8 lg:py-24">
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="text-[40px] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--fb-ink)] sm:text-[56px]">
              Book the exact hour on the turf your squad plays
            </h1>
            <p className="mt-5 max-w-[34rem] text-[18px] leading-[28px] text-[var(--fb-ink-secondary)]">
              Check live court availability across Dhaka, Chattogram, and Sylhet.
              Every slot is locked on the server and confirmed after online payment.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex h-12 items-center gap-2 rounded-[8px] bg-[var(--fb-accent)] px-5 text-[15px] font-medium text-[var(--fb-accent-ink)] transition-colors hover:bg-[var(--fb-accent-hover)]"
              >
                Create account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-5 text-[15px] font-medium text-[var(--fb-ink)] transition-colors hover:bg-[var(--fb-raised)]"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="court-grid rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--fb-border)] pb-3">
                <div>
                  <p className="text-[14px] font-medium text-[var(--fb-ink)]">
                    Tonight&apos;s pitch schedule
                  </p>
                  <p className="text-[12px] text-[var(--fb-ink-muted)]">
                    Server-locked hourly slots
                  </p>
                </div>
                <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                  Step 1 ready
                </span>
              </div>

              <div className="space-y-2">
                {SAMPLE_MATRIX.map((row) => (
                  <div
                    key={row.court}
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-[10px] border border-[var(--fb-border)] bg-[var(--fb-surface)] px-3.5 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-[var(--fb-ink)]">
                        {row.court}
                      </p>
                      <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                        {row.slot}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4">
                      <span className="font-mono text-[13px] tabular-nums text-[var(--fb-ink)]">
                        {row.price}
                      </span>
                      <span className="inline-flex w-20 items-center justify-end gap-1.5 text-[12px] font-medium text-[var(--fb-ink-secondary)]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            row.state === "Open"
                              ? "bg-[var(--fb-positive)]"
                              : row.state === "Approved"
                                ? "bg-[var(--fb-accent)]"
                                : "bg-[var(--fb-ink-muted)]/50"
                          }`}
                        />
                        {row.state}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mt-20 grid gap-6 border-t border-[var(--fb-border)] pt-12 md:grid-cols-3"
        >
          <div>
            <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
              01
            </p>
            <h2 className="mt-2 text-[17px] font-medium text-[var(--fb-ink)]">
              Pick a verified court
            </h2>
            <p className="mt-1.5 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
              Search and filter football turfs, badminton courts, cricket cages, and
              tennis hard courts by city and price.
            </p>
          </div>
          <div>
            <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
              02
            </p>
            <h2 className="mt-2 text-[17px] font-medium text-[var(--fb-ink)]">
              Lock an exact hour
            </h2>
            <p className="mt-1.5 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
              MongoDB enforces a unique rule per turf, date, and hour so two squads
              cannot book the same slot twice.
            </p>
          </div>
          <div>
            <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
              03
            </p>
            <h2 className="mt-2 text-[17px] font-medium text-[var(--fb-ink)]">
              Pay and play
            </h2>
            <p className="mt-1.5 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
              Checkout runs through Stripe test mode and is verified on the server
              before the owner approves your match.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
