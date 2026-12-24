"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch, ApiClientError } from "@/lib/api";

export function CheckoutCancelClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id") || "";
  const [releasing, setReleasing] = useState(false);

  const handleReleaseSlot = async () => {
    if (!bookingId) return;
    setReleasing(true);
    try {
      await apiFetch(`/api/backend/bookings/${encodeURIComponent(bookingId)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      toast.success("Pending slot released");
      router.push("/turfs");
    } catch (error) {
      toast.error(
        error instanceof ApiClientError ? error.message : "Could not cancel slot."
      );
    } finally {
      setReleasing(false);
    }
  };

  return (
    <div className="mx-auto max-w-[540px] px-6 py-20 text-center">
      <div className="rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-8">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-[var(--fb-ink)]">
          Payment cancelled
        </h1>
        <p className="mt-2 text-[14px] leading-6 text-[var(--fb-ink-secondary)]">
          Your card was not charged. You can retry payment for this reserved slot or
          release it so other players can book.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {bookingId ? (
            <>
              <Link
                href={`/checkout?bookingId=${encodeURIComponent(bookingId)}`}
                className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)]"
              >
                Retry payment
              </Link>
              <button
                type="button"
                disabled={releasing}
                onClick={handleReleaseSlot}
                className="inline-flex h-10 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[14px] font-medium text-[var(--fb-negative)] hover:bg-[var(--fb-negative-soft)] disabled:opacity-50"
              >
                {releasing ? "Releasing..." : "Release slot"}
              </button>
            </>
          ) : (
            <Link
              href="/turfs"
              className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[14px] font-medium text-[var(--fb-accent-ink)]"
            >
              Browse turfs
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
