"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Lock, MapPin } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import toast from "react-hot-toast";
import { z } from "zod";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { Booking, Turf, TurfDetailResponse } from "@/lib/types";
import { formatBDT, formatSlotLabel, getTurfImage } from "@/lib/config";
import { useAuth } from "@/components/providers/AuthProvider";

const checkoutFormSchema = z.object({
  teamName: z
    .string()
    .trim()
    .min(2, "Enter a team or booking name (at least 2 characters)")
    .max(80, "Team name must be under 80 characters"),
  notes: z.string().trim().max(300, "Notes must be under 300 characters").optional(),
});

export function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const turfIdParam = searchParams.get("turf") || "";
  const dateParam = searchParams.get("date") || "";
  const slotParam = searchParams.get("slot") || "";
  const existingBookingId = searchParams.get("bookingId") || "";

  const [turf, setTurf] = useState<Turf | null>(null);
  const [existingBooking, setExistingBooking] = useState<Booking | null>(null);
  const [teamName, setTeamName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [lockedBookingId, setLockedBookingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadContext = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      if (existingBookingId) {
        const res = await apiFetch<{ success: true; item: Booking }>(
          `/api/backend/bookings/${encodeURIComponent(existingBookingId)}`
        );
        setExistingBooking(res.item);
        setTeamName(res.item.teamName);
        setNotes(res.item.notes || "");
        setLockedBookingId(res.item.id);
        const t = await apiFetch<TurfDetailResponse>(
          `/api/backend/turfs/${encodeURIComponent(res.item.turfId)}?date=${res.item.date}`
        );
        setTurf(t.item);
      } else {
        if (!turfIdParam || !dateParam || !slotParam) {
          setLoadError("Missing turf, date, or time slot. Please select a slot first.");
          return;
        }
        const res = await apiFetch<TurfDetailResponse>(
          `/api/backend/turfs/${encodeURIComponent(turfIdParam)}?date=${encodeURIComponent(
            dateParam
          )}`
        );
        const slotInfo = res.slotStatuses.find((s) => s.timeSlot === slotParam);
        if (!slotInfo || !slotInfo.available) {
          setLoadError("That slot is no longer available. Please pick another hour.");
        }
        setTurf(res.item);
      }
    } catch (error) {
      setLoadError(
        error instanceof ApiClientError ? error.message : "Could not load checkout details."
      );
    } finally {
      setLoading(false);
    }
  }, [existingBookingId, turfIdParam, dateParam, slotParam]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadContext();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadContext]);

  const activeDate = existingBooking?.date || dateParam;
  const activeSlot = existingBooking?.timeSlot || slotParam;
  const amountBDT = existingBooking?.amountBDT ?? turf?.pricePerHour ?? 0;

  const handlePay = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    setFieldErrors({});

    if (!existingBooking) {
      const parsed = checkoutFormSchema.safeParse({ teamName, notes });
      if (!parsed.success) {
        const errs: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "teamName");
          if (!errs[key]) errs[key] = issue.message;
        }
        setFieldErrors(errs);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      let bookingId = lockedBookingId;
      if (!bookingId) {
        const created = await apiFetch<{ success: true; item: Booking }>(
          "/api/backend/bookings",
          {
            method: "POST",
            body: JSON.stringify({
              turfId: turf?.id || turfIdParam,
              date: activeDate,
              timeSlot: activeSlot,
              teamName: teamName.trim(),
              notes: notes.trim(),
            }),
          }
        );
        bookingId = created.item.id;
        setLockedBookingId(bookingId);
        setExistingBooking(created.item);
      }

      const session = await apiFetch<{
        success: true;
        checkoutUrl: string;
        sessionId: string;
      }>("/api/backend/payments/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      });

      if (!session.checkoutUrl) {
        throw new Error("Stripe did not return a checkout URL.");
      }

      toast.success("Redirecting to Stripe Checkout...");
      window.location.href = session.checkoutUrl;
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Could not start checkout.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-6 py-12 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-[var(--fb-raised)]" />
        <div className="mt-6 grid gap-6 md:grid-cols-12">
          <div className="md:col-span-7 h-72 animate-pulse rounded-[16px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
          <div className="md:col-span-5 h-72 animate-pulse rounded-[16px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
        </div>
      </div>
    );
  }

  if (loadError && !turf) {
    return (
      <div className="mx-auto max-w-[640px] px-6 py-20 text-center">
        <h1 className="text-[24px] font-medium text-[var(--fb-ink)]">
          Checkout unavailable
        </h1>
        <p className="mt-2 text-[14px] text-[var(--fb-ink-secondary)]">{loadError}</p>
        <Link
          href="/turfs"
          className="mt-6 inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-5 text-[14px] font-medium text-[var(--fb-accent-ink)]"
        >
          Browse turfs
        </Link>
      </div>
    );
  }

  if (existingBooking?.paymentStatus === "paid") {
    return (
      <div className="mx-auto max-w-[640px] px-6 py-20 text-center">
        <h1 className="text-[24px] font-medium text-[var(--fb-ink)]">
          Booking already paid
        </h1>
        <p className="mt-2 text-[14px] text-[var(--fb-ink-secondary)]">
          Receipt {existingBooking.receiptCode} has already been verified.
        </p>
        <Link
          href={`/bookings/${existingBooking.id}`}
          className="mt-6 inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-5 text-[14px] font-medium text-[var(--fb-accent-ink)]"
        >
          View receipt
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px] px-6 py-10 lg:px-8 lg:py-12">
      <Link
        href={turf ? `/turfs/${turf.slug || turf.id}` : "/turfs"}
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to venue
      </Link>

      <div className="mt-4">
        <h1 className="text-[30px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
          Review and pay
        </h1>
        <p className="mt-1.5 text-[14px] text-[var(--fb-ink-secondary)]">
          Your hourly slot is locked on MongoDB before redirecting to Stripe test checkout.
        </p>
      </div>

      {loadError && (
        <div
          role="alert"
          className="mt-6 rounded-[10px] border border-[var(--fb-warning)]/30 bg-[var(--fb-warning-soft)] px-4 py-3 text-[13px] text-[var(--fb-warning)]"
        >
          {loadError}
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mt-6 rounded-[10px] border border-[var(--fb-negative)]/25 bg-[var(--fb-negative-soft)] px-4 py-3 text-[13px] text-[var(--fb-negative)]"
        >
          <p>{submitError}</p>
          {lockedBookingId && (
            <button
              type="button"
              onClick={() => router.push(`/bookings/${lockedBookingId}`)}
              className="mt-2 font-medium underline underline-offset-4"
            >
              Open pending booking #{lockedBookingId.slice(-6).toUpperCase()}
            </button>
          )}
        </div>
      )}

      <div className="mt-8 grid items-start gap-8 md:grid-cols-12">
        <form
          onSubmit={handlePay}
          noValidate
          className="md:col-span-7 space-y-5 rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-6"
        >
          <div>
            <h2 className="text-[16px] font-medium text-[var(--fb-ink)]">
              Booking details
            </h2>
            <p className="mt-1 text-[13px] text-[var(--fb-ink-muted)]">
              Booked under {user?.name} ({user?.email})
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="team-name"
              className="block text-[13px] font-medium text-[var(--fb-ink)]"
            >
              Squad or booking name
            </label>
            <input
              id="team-name"
              type="text"
              value={teamName}
              disabled={Boolean(existingBooking)}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Dhanmondi United"
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] disabled:bg-[var(--fb-raised)] disabled:text-[var(--fb-ink-secondary)] focus:border-[var(--fb-accent)] focus:outline-none"
            />
            {fieldErrors.teamName && (
              <p className="text-[12px] text-[var(--fb-negative)]">
                {fieldErrors.teamName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="booking-notes"
              className="block text-[13px] font-medium text-[var(--fb-ink)]"
            >
              Notes for owner{" "}
              <span className="font-normal text-[var(--fb-ink-muted)]">(optional)</span>
            </label>
            <textarea
              id="booking-notes"
              rows={3}
              value={notes}
              disabled={Boolean(existingBooking)}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Bibs needed, arrival gate preference, or match notes"
              className="w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] p-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] disabled:bg-[var(--fb-raised)] focus:border-[var(--fb-accent)] focus:outline-none"
            />
            {fieldErrors.notes && (
              <p className="text-[12px] text-[var(--fb-negative)]">
                {fieldErrors.notes}
              </p>
            )}
          </div>

          <div className="rounded-[10px] border border-[var(--fb-border)] bg-[var(--fb-raised)] px-3.5 py-3 text-[13px] text-[var(--fb-ink-secondary)]">
            <p className="inline-flex items-center gap-2 font-medium text-[var(--fb-ink)]">
              <Lock className="h-4 w-4 text-[var(--fb-accent)]" />
              Server-verified Stripe Checkout (Test mode)
            </p>
            <p className="mt-1 text-[12px] leading-5 text-[var(--fb-ink-muted)]">
              The hourly total is computed on the Express server from MongoDB and
              verified directly with Stripe before marking your slot Paid.
            </p>
          </div>

          <Button
            type="submit"
            fullWidth
            isDisabled={isSubmitting || Boolean(loadError && !existingBooking)}
            className="h-11 rounded-[8px] bg-[var(--fb-accent)] text-[14px] font-medium text-[var(--fb-accent-ink)] hover:bg-[var(--fb-accent-hover)] disabled:opacity-50"
          >
            {isSubmitting
              ? "Preparing Stripe checkout..."
              : `Pay ${formatBDT(amountBDT)} with Stripe`}
          </Button>
        </form>

        <aside className="md:col-span-5">
          {turf && (
            <div className="overflow-hidden rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)]">
              <div className="aspect-[16/9] bg-[#214f39]">
                <img
                  src={getTurfImage(turf)}
                  alt={turf.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-4 p-5">
                <div>
                  <p className="text-[12px] text-[var(--fb-ink-muted)]">
                    {turf.sport} · {turf.format}
                  </p>
                  <h2 className="mt-1 text-[18px] font-medium text-[var(--fb-ink)]">
                    {turf.name}
                  </h2>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-[var(--fb-ink-secondary)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--fb-ink-muted)]" />
                    {turf.area}, {turf.city}
                  </p>
                </div>

                <div className="space-y-2 border-t border-[var(--fb-border)] pt-4 text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[var(--fb-ink-secondary)]">
                      <Calendar className="h-4 w-4 text-[var(--fb-ink-muted)]" />
                      Date
                    </span>
                    <span className="font-mono tabular-nums text-[var(--fb-ink)]">
                      {activeDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[var(--fb-ink-secondary)]">
                      <Clock className="h-4 w-4 text-[var(--fb-ink-muted)]" />
                      Time slot
                    </span>
                    <span className="font-mono tabular-nums text-[var(--fb-ink)]">
                      {formatSlotLabel(activeSlot)}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between border-t border-[var(--fb-border)] pt-4">
                  <span className="text-[14px] font-medium text-[var(--fb-ink)]">
                    Total due
                  </span>
                  <span className="font-mono text-[22px] font-medium tabular-nums text-[var(--fb-ink)]">
                    {formatBDT(amountBDT)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
