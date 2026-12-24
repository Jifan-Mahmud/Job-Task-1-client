"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "@gravity-ui/icons";
import toast from "react-hot-toast";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { Booking, PaymentRecord } from "@/lib/types";
import { formatBDT, formatSlotLabel } from "@/lib/config";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";

const TIMELINE_STEPS = ["pending", "paid", "approved", "completed"] as const;

export function BookingReceiptClient({ bookingId }: { bookingId: string }) {
  const { user } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{
        success: true;
        item: Booking;
        payment: PaymentRecord | null;
      }>(`/api/backend/bookings/${encodeURIComponent(bookingId)}`);
      setBooking(res.item);
      setPayment(res.payment);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load booking receipt."
      );
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBooking();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadBooking]);

  const handleStatusChange = async (status: "approved" | "completed" | "cancelled") => {
    if (!booking) return;
    setBusy(true);
    try {
      const res = await apiFetch<{ success: true; item: Booking; message: string }>(
        `/api/backend/bookings/${encodeURIComponent(booking.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      setBooking(res.item);
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[720px] px-6 py-12">
        <div className="h-80 animate-pulse rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-[640px] px-6 py-20 text-center">
        <p className="text-[18px] font-medium text-[var(--fb-ink)]">
          {error || "Booking not found"}
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)]"
        >
          Back to dashboard
        </Link>
      </div>
    );
  }

  const isOwnerOrAdmin =
    user && (user.role === "admin" || user.id === booking.ownerId);
  const currentStepIndex = TIMELINE_STEPS.indexOf(
    booking.status as (typeof TIMELINE_STEPS)[number]
  );

  return (
    <div className="mx-auto max-w-[720px] px-6 py-10 lg:px-8">
      <div className="no-print mb-5">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-[14px] text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </div>

      <div className="rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--fb-border)] pb-6">
          <div>
            <p className="font-mono text-[12px] text-[var(--fb-ink-muted)]">
              Fieldbook receipt · {booking.receiptCode}
            </p>
            <h1 className="mt-1 text-[26px] font-medium tracking-[-0.02em] text-[var(--fb-ink)]">
              {booking.turfName}
            </h1>
            <p className="mt-1 text-[13px] text-[var(--fb-ink-secondary)]">
              {booking.sport} · {booking.address}
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        {/* Status progression */}
        {booking.status !== "cancelled" && (
          <div className="grid grid-cols-4 gap-2 border-b border-[var(--fb-border)] py-5">
            {TIMELINE_STEPS.map((step, idx) => {
              const reached = idx <= currentStepIndex;
              return (
                <div key={step} className="space-y-1.5">
                  <div
                    className={`h-1.5 rounded-full ${
                      reached ? "bg-[var(--fb-accent)]" : "bg-[var(--fb-raised)]"
                    }`}
                  />
                  <p
                    className={`text-[12px] capitalize ${
                      reached
                        ? "font-medium text-[var(--fb-ink)]"
                        : "text-[var(--fb-ink-muted)]"
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <dl className="mt-6 space-y-3 text-[14px]">
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Date &amp; time slot</dt>
            <dd className="font-mono text-[13px] tabular-nums text-[var(--fb-ink)]">
              {booking.date} · {formatSlotLabel(booking.timeSlot)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Player</dt>
            <dd className="text-right text-[var(--fb-ink)]">
              {booking.userName} ({booking.userEmail})
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Squad name</dt>
            <dd className="text-right text-[var(--fb-ink)]">{booking.teamName}</dd>
          </div>
          {booking.notes && (
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--fb-ink-muted)]">Notes</dt>
              <dd className="max-w-xs text-right text-[var(--fb-ink-secondary)]">
                {booking.notes}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--fb-ink-muted)]">Payment status</dt>
            <dd>
              <StatusBadge status={booking.paymentStatus} />
            </dd>
          </div>
          {payment?.paymentIntentId && (
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--fb-ink-muted)]">Stripe ref</dt>
              <dd className="font-mono text-[12px] text-[var(--fb-ink-secondary)]">
                {payment.paymentIntentId}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4 border-t border-[var(--fb-border)] pt-4">
            <dt className="font-medium text-[var(--fb-ink)]">Amount</dt>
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

          {booking.status === "pending" && user?.id === booking.userId && (
            <Link
              href={`/checkout?bookingId=${encodeURIComponent(booking.id)}`}
              className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)]"
            >
              Complete payment
            </Link>
          )}

          {isOwnerOrAdmin && booking.status === "paid" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleStatusChange("approved")}
              className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)] disabled:opacity-50"
            >
              Approve booking
            </button>
          )}

          {isOwnerOrAdmin && booking.status === "approved" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleStatusChange("completed")}
              className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-positive)] px-4 text-[14px] font-medium text-white disabled:opacity-50"
            >
              Mark completed
            </button>
          )}

          {booking.status !== "completed" &&
            booking.status !== "cancelled" &&
            (isOwnerOrAdmin || (user?.id === booking.userId && booking.status !== "approved")) && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleStatusChange("cancelled")}
                className="inline-flex h-10 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[14px] font-medium text-[var(--fb-negative)] hover:bg-[var(--fb-negative-soft)] disabled:opacity-50"
              >
                Cancel booking
              </button>
            )}
        </div>
      </div>
    </div>
  );
}
