"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, MapPin, Star, Check } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { apiFetch } from "@/lib/api";
import type { SlotStatus, Turf, TurfDetailResponse } from "@/lib/types";
import {
  formatBDT,
  formatSlotLabel,
  getNextSevenDays,
  getTurfImage,
} from "@/lib/config";
import { useAuth } from "@/components/providers/AuthProvider";

interface TurfDetailClientProps {
  turfIdOrSlug: string;
}

export function TurfDetailClient({ turfIdOrSlug }: TurfDetailClientProps) {
  const router = useRouter();
  const { user } = useAuth();
  const dateChoices = useMemo(() => getNextSevenDays(), []);

  const [selectedDate, setSelectedDate] = useState(dateChoices[0].value);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [turf, setTurf] = useState<Turf | null>(null);
  const [slotStatuses, setSlotStatuses] = useState<SlotStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<TurfDetailResponse>(
        `/api/backend/turfs/${encodeURIComponent(turfIdOrSlug)}?date=${selectedDate}`
      );
      setTurf(data.item);
      setSlotStatuses(data.slotStatuses);
      setSelectedSlot((prev) => {
        if (!prev) return null;
        const stillAvailable = data.slotStatuses.some(
          (s) => s.timeSlot === prev && s.available
        );
        return stillAvailable ? prev : null;
      });
    } catch {
      setError("Venue not found or server is unavailable.");
    } finally {
      setLoading(false);
    }
  }, [turfIdOrSlug, selectedDate]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDetail]);

  const handleContinue = () => {
    if (!turf || !selectedSlot) return;
    const checkoutUrl = `/checkout?turf=${encodeURIComponent(
      turf.id
    )}&date=${encodeURIComponent(selectedDate)}&slot=${encodeURIComponent(selectedSlot)}`;

    if (!user) {
      router.push(`/login?next=${encodeURIComponent(checkoutUrl)}`);
      return;
    }
    router.push(checkoutUrl);
  };

  if (loading && !turf) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-8">
        <div className="h-5 w-28 animate-pulse rounded bg-[var(--fb-raised)]" />
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[16/10] animate-pulse rounded-[16px] bg-[var(--fb-raised)]" />
            <div className="h-8 w-2/3 animate-pulse rounded bg-[var(--fb-raised)]" />
            <div className="h-20 animate-pulse rounded bg-[var(--fb-raised)]" />
          </div>
          <div className="lg:col-span-5">
            <div className="h-96 animate-pulse rounded-[16px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !turf) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-20 text-center lg:px-8">
        <p className="text-[18px] font-medium text-[var(--fb-ink)]">
          {error || "Venue not found"}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/turfs"
            className="inline-flex h-10 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[14px] font-medium text-[var(--fb-ink)]"
          >
            Back to all turfs
          </Link>
          <button
            type="button"
            onClick={() => void loadDetail()}
            className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const openCount = slotStatuses.filter((s) => s.available).length;
  const selectedDayMeta = dateChoices.find((d) => d.value === selectedDate);

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 lg:px-8 lg:py-12">
      <Link
        href="/turfs"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        All turfs
      </Link>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
        {/* Left column: Venue info */}
        <div className="lg:col-span-7 space-y-6">
          <div className="overflow-hidden rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-raised)]">
            <img
              src={getTurfImage(turf)}
              alt={`${turf.name} — ${turf.sport} court`}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-[var(--fb-accent)]">
                {turf.sport} · {turf.format}
              </p>
              <span className="inline-flex items-center gap-1 font-mono text-[13px] tabular-nums text-[var(--fb-ink-secondary)]">
                <Star className="h-4 w-4 text-[var(--fb-warning)]" />
                {turf.rating.toFixed(1)} ({turf.reviewCount} reviews)
              </span>
            </div>

            <h1 className="mt-2 text-[32px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
              {turf.name}
            </h1>

            <p className="mt-2 inline-flex items-center gap-1.5 text-[14px] text-[var(--fb-ink-secondary)]">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--fb-ink-muted)]" />
              {turf.address}
            </p>

            <p className="mt-4 text-[15px] leading-6 text-[var(--fb-ink-secondary)]">
              {turf.description}
            </p>
          </div>

          <div className="grid gap-4 border-t border-[var(--fb-border)] pt-6 sm:grid-cols-2">
            <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-4">
              <p className="text-[12px] text-[var(--fb-ink-muted)]">Surface</p>
              <p className="mt-1 text-[14px] font-medium text-[var(--fb-ink)]">
                {turf.surface}
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-4">
              <p className="text-[12px] text-[var(--fb-ink-muted)]">Lighting</p>
              <p className="mt-1 text-[14px] font-medium text-[var(--fb-ink)]">
                {turf.lighting}
              </p>
            </div>
          </div>

          <div className="border-t border-[var(--fb-border)] pt-6">
            <h2 className="text-[16px] font-medium text-[var(--fb-ink)]">
              Amenities included
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {turf.amenities.map((amenity) => (
                <li
                  key={amenity}
                  className="flex items-center gap-2 text-[14px] text-[var(--fb-ink-secondary)]"
                >
                  <Check className="h-4 w-4 shrink-0 text-[var(--fb-accent)]" />
                  {amenity}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column: Interactive Date & Hourly Slot Matrix */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="court-grid rounded-[16px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.04)] sm:p-6">
            <div className="flex items-baseline justify-between border-b border-[var(--fb-border)] pb-4">
              <div>
                <p className="text-[13px] text-[var(--fb-ink-muted)]">Hourly rate</p>
                <p className="mt-0.5 font-mono text-[28px] font-medium leading-none tabular-nums text-[var(--fb-ink)]">
                  {formatBDT(turf.pricePerHour)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--fb-ink-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--fb-positive)]" />
                {openCount} open on {selectedDayMeta?.monthShort} {selectedDayMeta?.dayNumber}
              </span>
            </div>

            {/* Date selector */}
            <div className="mt-5">
              <div className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--fb-ink)]">
                <Calendar className="h-4 w-4 text-[var(--fb-ink-muted)]" />
                Choose date
              </div>
              <div className="mt-2.5 grid grid-cols-7 gap-1.5">
                {dateChoices.map((day) => {
                  const active = selectedDate === day.value;
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => setSelectedDate(day.value)}
                      className={`flex flex-col items-center rounded-[8px] border py-2 text-center transition-colors ${
                        active
                          ? "border-[var(--fb-accent)] bg-[var(--fb-accent)] text-[var(--fb-accent-ink)]"
                          : "border-[var(--fb-border)] bg-[var(--fb-surface)] text-[var(--fb-ink-secondary)] hover:border-[var(--fb-border-strong)]"
                      }`}
                    >
                      <span className="text-[11px]">{day.weekday.slice(0, 3)}</span>
                      <span className="mt-0.5 font-mono text-[13px] font-medium tabular-nums">
                        {day.dayNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slot matrix */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--fb-ink)]">
                  <Clock className="h-4 w-4 text-[var(--fb-ink-muted)]" />
                  Select hour slot
                </span>
                <span className="text-[12px] text-[var(--fb-ink-muted)]">
                  No double booking
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {slotStatuses.map((slot) => {
                  const isSelected = selectedSlot === slot.timeSlot;
                  return (
                    <button
                      key={slot.timeSlot}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.timeSlot)}
                      className={`flex h-11 items-center justify-between rounded-[8px] border px-3 text-left transition-colors ${
                        !slot.available
                          ? "cursor-not-allowed border-[var(--fb-border)] bg-[var(--fb-raised)] text-[var(--fb-ink-muted)]"
                          : isSelected
                            ? "border-[var(--fb-accent)] bg-[var(--fb-accent-soft)] text-[var(--fb-ink)]"
                            : "border-[var(--fb-border-strong)] bg-[var(--fb-surface)] text-[var(--fb-ink)] hover:border-[var(--fb-accent)]"
                      }`}
                    >
                      <span className="font-mono text-[12px] tabular-nums">
                        {formatSlotLabel(slot.timeSlot)}
                      </span>
                      <span className="text-[11px] font-medium">
                        {!slot.available
                          ? "Booked"
                          : isSelected
                            ? "Selected"
                            : "Open"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selection stamp + CTA */}
            <div className="mt-6 border-t border-[var(--fb-border)] pt-4">
              {selectedSlot ? (
                <div className="mb-4 flex items-center justify-between text-[13px]">
                  <span className="font-mono tabular-nums text-[var(--fb-ink-secondary)]">
                    {formatSlotLabel(selectedSlot)} · {selectedDate}
                  </span>
                  <span className="font-mono font-medium tabular-nums text-[var(--fb-ink)]">
                    {formatBDT(turf.pricePerHour)}
                  </span>
                </div>
              ) : (
                <p className="mb-4 text-[13px] text-[var(--fb-ink-muted)]">
                  Pick an open hour above to lock your reservation.
                </p>
              )}

              <Button
                fullWidth
                isDisabled={!selectedSlot}
                onPress={handleContinue}
                className="h-11 rounded-[8px] bg-[var(--fb-accent)] text-[14px] font-medium text-[var(--fb-accent-ink)] transition-colors hover:bg-[var(--fb-accent-hover)] disabled:opacity-50"
              >
                {user ? "Continue to checkout" : "Sign in to book slot"}
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
