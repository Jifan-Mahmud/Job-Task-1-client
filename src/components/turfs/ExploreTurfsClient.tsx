"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Magnifier, ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { apiFetch } from "@/lib/api";
import type { Turf, TurfListResponse } from "@/lib/types";
import { SPORTS } from "@/lib/config";
import { TurfCard } from "./TurfCard";

const SORT_OPTIONS = [
  { value: "rating_desc", label: "Top rated" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "newest", label: "Newest listed" },
];

export function ExploreTurfsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get("search") || "");
  const [sport, setSport] = useState(searchParams.get("sport") || "all");
  const [city, setCity] = useState(searchParams.get("city") || "all");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "rating_desc");
  const [page, setPage] = useState(
    Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1)
  );

  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [cities, setCities] = useState<string[]>(["Dhaka", "Chattogram", "Sylhet"]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce search input so server requests stay light
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Keep URL search params synced with active filters
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (sport && sport !== "all") params.set("sport", sport);
    if (city && city !== "all") params.set("city", city);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort && sort !== "rating_desc") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));

    const qs = params.toString();
    router.replace(qs ? `/turfs?${qs}` : "/turfs", { scroll: false });
  }, [debouncedSearch, sport, city, maxPrice, sort, page, router]);

  const fetchTurfs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (sport && sport !== "all") params.set("sport", sport);
      if (city && city !== "all") params.set("city", city);
      if (maxPrice && Number(maxPrice) > 0) params.set("maxPrice", maxPrice);
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "6");

      const data = await apiFetch<TurfListResponse>(
        `/api/backend/turfs?${params.toString()}`
      );
      setTurfs(data.items);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
      if (data.filters.cities.length > 0) {
        setCities(data.filters.cities);
      }
    } catch {
      setError("Could not fetch venues from the server.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sport, city, maxPrice, sort, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchTurfs();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchTurfs]);

  const hasFilters =
    Boolean(debouncedSearch) ||
    sport !== "all" ||
    city !== "all" ||
    Boolean(maxPrice) ||
    sort !== "rating_desc";

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setSport("all");
    setCity("all");
    setMaxPrice("");
    setSort("rating_desc");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-8 lg:py-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[32px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--fb-ink)]">
            Explore turfs and courts
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--fb-ink-secondary)]">
            Filter by sport, city, or hourly rate with live server-side pagination
          </p>
        </div>
        <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
          {loading ? "Loading..." : `${total} ${total === 1 ? "venue" : "venues"}`}
        </p>
      </div>

      {/* Filter toolbar */}
      <div className="mt-8 space-y-4 rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-4">
        <div className="flex flex-wrap gap-2">
          {["all", ...SPORTS].map((item) => {
            const active = sport.toLowerCase() === item.toLowerCase();
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setSport(item);
                  setPage(1);
                }}
                className={`h-8 rounded-[6px] border px-3 text-[13px] font-medium transition-colors ${
                  active
                    ? "border-[var(--fb-accent)] bg-[var(--fb-accent)] text-[var(--fb-accent-ink)]"
                    : "border-[var(--fb-border)] bg-[var(--fb-bg)] text-[var(--fb-ink-secondary)] hover:border-[var(--fb-border-strong)] hover:text-[var(--fb-ink)]"
                }`}
              >
                {item === "all" ? "All sports" : item}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Magnifier className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fb-ink-muted)]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by venue, area, or format"
              aria-label="Search turfs"
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] pl-9 pr-3 text-[14px] text-[var(--fb-ink)] placeholder:text-[var(--fb-ink-muted)] focus:border-[var(--fb-accent)] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by city"
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] focus:border-[var(--fb-accent)] focus:outline-none"
            >
              <option value="all">All cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <input
              type="number"
              min={200}
              step={100}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳ / hr"
              aria-label="Maximum hourly price"
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 font-mono text-[13px] tabular-nums text-[var(--fb-ink)] placeholder:font-sans placeholder:text-[var(--fb-ink-muted)] focus:border-[var(--fb-accent)] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort venues"
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] text-[var(--fb-ink)] focus:border-[var(--fb-accent)] focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-end border-t border-[var(--fb-border)] pt-3">
            <button
              type="button"
              onClick={clearFilters}
              className="text-[13px] font-medium text-[var(--fb-ink-secondary)] underline underline-offset-4 hover:text-[var(--fb-ink)]"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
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
        <div className="mt-8 rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center">
          <p className="text-[15px] font-medium text-[var(--fb-ink)]">{error}</p>
          <p className="mt-1 text-[13px] text-[var(--fb-ink-secondary)]">
            Make sure the Fieldbook Express server is running on port 5000.
          </p>
          <button
            type="button"
            onClick={() => void fetchTurfs()}
            className="mt-4 inline-flex h-9 items-center rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-4 text-[13px] font-medium text-[var(--fb-ink)] hover:bg-[var(--fb-raised)]"
          >
            Try again
          </button>
        </div>
      ) : turfs.length === 0 ? (
        <div className="mt-8 rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center">
          <p className="text-[15px] font-medium text-[var(--fb-ink)]">
            No matching venues
          </p>
          <p className="mt-1 text-[13px] text-[var(--fb-ink-secondary)]">
            Try clearing a filter or searching a different area.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex h-9 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[13px] font-medium text-[var(--fb-accent-ink)]"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {turfs.map((turf) => (
              <TurfCard key={turf.id} turf={turf} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-between border-t border-[var(--fb-border)] pt-6">
              <p className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[13px] font-medium text-[var(--fb-ink)] disabled:cursor-not-allowed disabled:opacity-45 hover:bg-[var(--fb-raised)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[13px] font-medium text-[var(--fb-ink)] disabled:cursor-not-allowed disabled:opacity-45 hover:bg-[var(--fb-raised)]"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
