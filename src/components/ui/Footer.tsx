import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--fb-border)] bg-[var(--fb-surface)]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-6 py-12 sm:flex-row sm:items-start sm:justify-between lg:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-[13px] leading-5 text-[var(--fb-ink-secondary)]">
            Hourly booking for football turfs, badminton courts, box cricket cages,
            and tennis hard courts with server-side slot locks and Stripe verification.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 text-[13px]">
          <div>
            <p className="font-medium text-[var(--fb-ink)]">Explore</p>
            <ul className="mt-3 space-y-2 text-[var(--fb-ink-secondary)]">
              <li>
                <Link href="/turfs" className="hover:text-[var(--fb-ink)] transition-colors">
                  All turfs
                </Link>
              </li>
              <li>
                <Link href="/turfs?sport=Football" className="hover:text-[var(--fb-ink)] transition-colors">
                  Football
                </Link>
              </li>
              <li>
                <Link href="/turfs?sport=Badminton" className="hover:text-[var(--fb-ink)] transition-colors">
                  Badminton
                </Link>
              </li>
              <li>
                <Link href="/turfs?sport=Cricket" className="hover:text-[var(--fb-ink)] transition-colors">
                  Cricket
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-[var(--fb-ink)]">Account</p>
            <ul className="mt-3 space-y-2 text-[var(--fb-ink-secondary)]">
              <li>
                <Link href="/login" className="hover:text-[var(--fb-ink)] transition-colors">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[var(--fb-ink)] transition-colors">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--fb-ink)] transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--fb-border)]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-6 py-4 text-[12px] text-[var(--fb-ink-muted)] sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>Fieldbook · Built for verified hourly court scheduling</p>
          <p>Dhaka · Chattogram · Sylhet</p>
        </div>
      </div>
    </footer>
  );
}
