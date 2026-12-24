"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@gravity-ui/icons";
import { apiFetch } from "@/lib/api";
import type { Turf, TurfListResponse } from "@/lib/types";
import { TurfCard } from "@/components/turfs/TurfCard";

export function FeaturedTurfsSection() {
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeatured = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<TurfListResponse>(
        "/api/backend/turfs?limit=4&sort=rating_desc"
      );
      setTurfs(data.items);
    } catch {
      setError("Could not load featured venues right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<TurfListResponse>("/api/backend/turfs?limit=4&sort=rating_desc")
      .then((data) => {
        if (active) setTurfs(data.items);
      })
      .catch(() => {
        if (active) setError("Could not load featured venues right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-[1280px] px-6 py-16 lg:px-8 lg:py-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
            Popular courts this week
          </h2>
          <p className="mt-1.5 text-[15px] text-[var(--fb-ink-secondary)]">
            Live listings straight from our MongoDB catalog
          </p>
        </div>
        <Link
          href="/turfs"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--fb-accent)] hover:text-[var(--fb-accent-hover)] transition-colors"
        >
          View all turfs
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]"
            >
              <div className="aspect-[4/3] animate-pulse bg-[var(--fb-raised)]" />
              <div className="space-y-3 p-4">
                <div className="h-3 w-24 animate-pulse rounded bg-[var(--fb-raised)]" />
                <div className="h-5 w-4/5 animate-pulse rounded bg-[var(--fb-raised)]" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--fb-raised)]" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-8 text-center">
          <p className="text-[14px] text-[var(--fb-ink-secondary)]">{error}</p>
          <button
            type="button"
            onClick={() => void loadFeatured()}
            className="mt-4 inline-flex h-9 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[13px] font-medium text-[var(--fb-ink)] hover:bg-[var(--fb-raised)]"
          >
            Try again
          </button>
        </div>
      ) : turfs.length === 0 ? (
        <div className="mt-8 rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-8 text-center text-[14px] text-[var(--fb-ink-secondary)]">
          No venues listed yet. Owners can add turfs from their dashboard.
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {turfs.map((turf) => (
            <TurfCard key={turf.id} turf={turf} />
          ))}
        </div>
      )}
    </section>
  );
}
