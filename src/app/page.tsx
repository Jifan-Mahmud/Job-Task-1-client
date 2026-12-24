import Link from "next/link";
import { ArrowRight } from "@gravity-ui/icons";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { FadeIn } from "@/components/ui/FadeIn";
import { FeaturedTurfsSection } from "@/components/home/FeaturedTurfsSection";
import { SPORT_IMAGE_MAP, SPORTS } from "@/lib/config";

const SPORT_NOTES: Record<string, string> = {
  Football: "5v5 futsal & 7v7 pitches",
  Cricket: "Enclosed box cricket cages",
  Badminton: "Wooden & PVC indoor halls",
  Tennis: "Hard courts with floodlights",
};

const HERO_SLOTS = [
  { label: "18:00–19:00", court: "Gulshan North Arena", price: "৳2,400", state: "Open" },
  { label: "19:00–20:00", court: "Gulshan North Arena", price: "৳2,400", state: "Booked" },
  { label: "20:00–21:00", court: "Gulshan North Arena", price: "৳2,400", state: "Open" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[var(--fb-border)]">
          <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:px-8 lg:py-24">
            <FadeIn className="lg:col-span-6">
              <h1 className="text-[40px] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--fb-ink)] sm:text-[56px]">
                Book the exact hour on the turf your squad plays
              </h1>
              <p className="mt-5 max-w-[34rem] text-[18px] leading-[28px] text-[var(--fb-ink-secondary)]">
                Browse verified pitches across Dhaka, Chattogram, and Sylhet. Every
                slot is locked on the server and confirmed after Stripe verification.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/turfs"
                  className="inline-flex h-12 items-center gap-2 rounded-[8px] bg-[var(--fb-accent)] px-5 text-[15px] font-medium text-[var(--fb-accent-ink)] transition-colors hover:bg-[var(--fb-accent-hover)]"
                >
                  Explore turfs
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-5 text-[15px] font-medium text-[var(--fb-ink)] transition-colors hover:bg-[var(--fb-raised)]"
                >
                  List your venue
                </Link>
              </div>
            </FadeIn>

            {/* Hero Visual Moment: Architectural pitch plate + live slot stamp */}
            <FadeIn delay={0.06} className="lg:col-span-6">
              <div className="overflow-hidden rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
                <div className="relative aspect-[16/9] overflow-hidden bg-[#214f39]">
                  <img
                    src="/images/football.svg"
                    alt="Top-down architectural pitch layout"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="court-grid p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[13px] font-medium text-[var(--fb-ink)]">
                      Live evening slot sheet
                    </span>
                    <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                      No double booking
                    </span>
                  </div>
                  <div className="space-y-2">
                    {HERO_SLOTS.map((slot) => (
                      <div
                        key={slot.label}
                        className="flex h-10 items-center justify-between rounded-[8px] border border-[var(--fb-border)] bg-[var(--fb-surface)] px-3 text-[13px]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              slot.state === "Open"
                                ? "bg-[var(--fb-positive)]"
                                : "bg-[var(--fb-ink-muted)]/50"
                            }`}
                          />
                          <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink)]">
                            {slot.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-secondary)]">
                            {slot.price}
                          </span>
                          <span className="w-12 text-right text-[12px] font-medium text-[var(--fb-ink-secondary)]">
                            {slot.state}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Sports categories */}
        <section className="mx-auto max-w-[1280px] px-6 py-14 lg:px-8">
          <h2 className="text-[20px] font-medium tracking-[-0.01em] text-[var(--fb-ink)]">
            Browse by sport
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SPORTS.map((sport) => (
              <Link
                key={sport}
                href={`/turfs?sport=${encodeURIComponent(sport)}`}
                className="group flex items-center gap-4 rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-3 transition-[border-color] hover:border-[var(--fb-border-strong)]"
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-[8px] bg-[#214f39]">
                  <img
                    src={SPORT_IMAGE_MAP[sport]}
                    alt={`${sport} court layout`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-[var(--fb-ink)] group-hover:text-[var(--fb-accent)] transition-colors">
                    {sport}
                  </p>
                  <p className="truncate text-[12px] text-[var(--fb-ink-muted)]">
                    {SPORT_NOTES[sport]}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Live featured turfs */}
        <FeaturedTurfsSection />

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-t border-[var(--fb-border)] bg-[var(--fb-surface)]"
        >
          <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-8 lg:py-20">
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
              How booking works
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              <div>
                <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                  01
                </p>
                <h3 className="mt-2 text-[17px] font-medium text-[var(--fb-ink)]">
                  Find a court near you
                </h3>
                <p className="mt-1.5 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
                  Search by neighborhood, sport, or hourly price and open any venue
                  for real slot availability across the next seven days.
                </p>
              </div>
              <div>
                <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                  02
                </p>
                <h3 className="mt-2 text-[17px] font-medium text-[var(--fb-ink)]">
                  Reserve without conflicts
                </h3>
                <p className="mt-1.5 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
                  A MongoDB unique index locks each turf, date, and hour so two squads
                  can never double book the same time slot.
                </p>
              </div>
              <div>
                <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                  03
                </p>
                <h3 className="mt-2 text-[17px] font-medium text-[var(--fb-ink)]">
                  Pay online and get approved
                </h3>
                <p className="mt-1.5 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
                  Complete Stripe test checkout, get server-verified confirmation,
                  and track owner approval straight from your dashboard.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Owner CTA */}
        <section className="mx-auto max-w-[1280px] px-6 py-16 lg:px-8">
          <div className="flex flex-col gap-6 rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-raised)] p-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-lg">
              <h2 className="text-[24px] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--fb-ink)]">
                Run a turf or indoor court?
              </h2>
              <p className="mt-2 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
                Publish your pitch schedule, approve verified paid bookings, and see
                weekly revenue inside the owner dashboard.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-[8px] bg-[var(--fb-ink)] px-5 text-[14px] font-medium text-[var(--fb-bg)] transition-opacity hover:opacity-90"
            >
              Open owner account
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
