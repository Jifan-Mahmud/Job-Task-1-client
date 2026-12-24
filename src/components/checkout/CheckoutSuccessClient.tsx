"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Printer } from "@gravity-ui/icons";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { Booking, PaymentRecord } from "@/lib/types";
import { formatBDT, formatSlotLabel } from "@/lib/config";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function CheckoutSuccessClient() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!sessionId) {
        setError("Missing Stripe session_id in the confirmation URL.");
        setLoading(false);
        return;
      }
      try {
        const res = await apiFetch<{
          success: true;
          booking: Booking;
          payment: PaymentRecord | null;
        }>(`/api/backend/payments/verify?session_id=${encodeURIComponent(sessionId)}`);
        if (!active) return;
        setBooking(res.booking);
        setPayment(res.payment);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not verify payment with Stripe."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void verify();
    return () => {
      active = false;
    };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[640px] px-6 py-20 text-center">
        <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-[var(--fb-accent-soft)]" />
        <p className="mt-4 text-[16px] font-medium text-[var(--fb-ink)]">
          Verifying payment with Stripe...
        </p>
        <p className="mt-1 text-[13px] text-[var(--fb-ink-muted)]">
          Do not close this page until the server confirms your slot.
        </p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-[640px] px-6 py-20 text-center">
        <h1 className="text-[24px] font-medium text-[var(--fb-ink)]">
          Verification could not complete
        </h1>
        <p className="mt-2 text-[14px] text-[var(--fb-negative)]">{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/dashboard/player"
            className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)]"
          >
            Go to my bookings
          </Link>
          <Link
            href="/turfs"
            className="inline-flex h-10 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[14px] font-medium text-[var(--fb-ink)]"
          >
            Browse turfs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[680px] px-6 py-12 lg:px-8">
      <div className="rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--fb-border)] pb-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--fb-positive)]">
              <CircleCheck className="h-4 w-4" />
              Payment verified by server
            </p>
            <h1 className="mt-2 text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
              Booking receipt
            </h1>
            <p className="mt-1 font-mono text-[13px] tabular-nums text-[var(--fb-ink-muted)]">
              {payment?.receiptNumber || booking.receiptCode}
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        <dl className="mt-6 space-y-3 text-[14px]">
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Venue</dt>
            <dd className="text-right font-medium text-[var(--fb-ink)]">
              {booking.turfName}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Date &amp; time</dt>
            <dd className="font-mono text-[13px] tabular-nums text-[var(--fb-ink)]">
              {booking.date} · {formatSlotLabel(booking.timeSlot)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Squad</dt>
            <dd className="text-right text-[var(--fb-ink)]">{booking.teamName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Location</dt>
            <dd className="text-right text-[var(--fb-ink-secondary)]">
              {booking.address}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Stripe payment</dt>
            <dd className="font-mono text-[12px] text-[var(--fb-ink-secondary)]">
              {payment?.paymentIntentId || payment?.stripeSessionId || "Verified"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--fb-border)] pt-4">
            <dt className="font-medium text-[var(--fb-ink)]">Total paid</dt>
            <dd className="font-mono text-[20px] font-medium tabular-nums text-[var(--fb-ink)]">
              {formatBDT(booking.amountBDT)}
            </dd>
          </div>
        </dl>

        <div className="no-print mt-8 flex flex-wrap gap-3 border-t border-[var(--fb-border)] pt-6">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[14px] font-medium text-[var(--fb-ink)] hover:bg-[var(--fb-raised)]"
          >
            <Printer className="h-4 w-4 text-[var(--fb-ink-muted)]" />
            Print receipt
          </button>
          <Link
            href="/dashboard/player"
            className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)] hover:bg-[var(--fb-accent-hover)]"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
