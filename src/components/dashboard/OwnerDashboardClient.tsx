"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, House, LayoutHeaderCellsLarge, Plus, Pencil, TrashBin } from "@gravity-ui/icons";
import toast from "react-hot-toast";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { Booking, SportType, TurfDetailResponse } from "@/lib/types";
import { formatBDT, formatSlotLabel } from "@/lib/config";
import { DashboardShell, type DashboardNavItem } from "./DashboardShell";
import { StatCard } from "./StatCard";
import { TrendChart, type TrendPoint } from "./TrendChart";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TurfFormModal, type EditableTurf } from "./TurfFormModal";

interface OwnerTurfRow {
  id: string;
  slug: string;
  name: string;
  sport: SportType;
  format: string;
  city: string;
  area: string;
  pricePerHour: number;
  rating: number;
  slots: string[];
  isActive: boolean;
}

interface OwnerDashboardPayload {
  success: true;
  stats: {
    turfCount: number;
    totalBookings: number;
    activeBookings: number;
    awaitingApproval: number;
    revenueBDT: number;
  };
  chartSeries: TrendPoint[];
  bookings: Booking[];
  turfs: OwnerTurfRow[];
}

export function OwnerDashboardClient() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    turfCount: 0,
    totalBookings: 0,
    activeBookings: 0,
    awaitingApproval: 0,
    revenueBDT: 0,
  });
  const [chartSeries, setChartSeries] = useState<TrendPoint[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [turfs, setTurfs] = useState<OwnerTurfRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTurf, setEditingTurf] = useState<EditableTurf | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<OwnerDashboardPayload>("/api/backend/dashboard/owner");
      setStats(data.stats);
      setChartSeries(data.chartSeries);
      setBookings(data.bookings);
      setTurfs(data.turfs);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load owner dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const handleOpenEdit = async (turfId: string) => {
    try {
      const detail = await apiFetch<TurfDetailResponse>(
        `/api/backend/turfs/${encodeURIComponent(turfId)}`
      );
      setEditingTurf(detail.item);
      setModalOpen(true);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Could not load turf.");
    }
  };

  const handleDeleteTurf = async (turfId: string, name: string) => {
    setBusyId(turfId);
    try {
      await apiFetch(`/api/backend/turfs/${encodeURIComponent(turfId)}`, {
        method: "DELETE",
      });
      toast.success(`Deleted ${name}`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleBookingStatus = async (
    bookingId: string,
    status: "approved" | "completed" | "cancelled"
  ) => {
    setBusyId(bookingId);
    try {
      await apiFetch(`/api/backend/bookings/${encodeURIComponent(bookingId)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Booking marked ${status}`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Status update failed.");
    } finally {
      setBusyId(null);
    }
  };

  const awaitingList = bookings.filter((b) => b.status === "paid");

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: <House className="h-4 w-4" /> },
    {
      id: "turfs",
      label: "My turfs",
      icon: <LayoutHeaderCellsLarge className="h-4 w-4" />,
      badge: stats.turfCount,
    },
    {
      id: "bookings",
      label: "Bookings",
      icon: <Calendar className="h-4 w-4" />,
      badge: stats.awaitingApproval,
    },
  ];

  const renderBookingsTable = (rows: Booking[]) => {
    if (rows.length === 0) {
      return (
        <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center text-[14px] text-[var(--fb-ink-secondary)]">
          No bookings received yet.
        </div>
      );
    }

    return (
      <div className="overflow-x-auto rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]">
        <table className="w-full min-w-[740px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--fb-border)] text-[12px] text-[var(--fb-ink-muted)]">
              <th className="px-4 py-3 font-medium">Venue &amp; receipt</th>
              <th className="px-4 py-3 font-medium">Player</th>
              <th className="px-4 py-3 font-medium">Slot</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((booking) => (
              <tr
                key={booking.id}
                className="border-b border-[var(--fb-border)] last:border-b-0 hover:bg-[var(--fb-bg)]/60"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-[var(--fb-ink)]">{booking.turfName}</p>
                  <p className="font-mono text-[11px] text-[var(--fb-ink-muted)]">
                    {booking.receiptCode}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-[var(--fb-ink)]">{booking.teamName}</p>
                  <p className="text-[12px] text-[var(--fb-ink-muted)]">
                    {booking.userName}
                  </p>
                </td>
                <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-[var(--fb-ink-secondary)]">
                  <div>{booking.date}</div>
                  <div>{formatSlotLabel(booking.timeSlot)}</div>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--fb-ink)]">
                  {formatBDT(booking.amountBDT)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={booking.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/bookings/${booking.id}`}
                      className="rounded-[6px] border border-[var(--fb-border)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)]"
                    >
                      Receipt
                    </Link>
                    {booking.status === "paid" && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => void handleBookingStatus(booking.id, "approved")}
                        className="rounded-[6px] bg-[var(--fb-accent)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-accent-ink)] disabled:opacity-50"
                      >
                        Approve
                      </button>
                    )}
                    {booking.status === "approved" && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => void handleBookingStatus(booking.id, "completed")}
                        className="rounded-[6px] bg-[var(--fb-positive)] px-2.5 py-1 text-[12px] font-medium text-white disabled:opacity-50"
                      >
                        Complete
                      </button>
                    )}
                    {["pending", "paid", "approved"].includes(booking.status) && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => void handleBookingStatus(booking.id, "cancelled")}
                        className="rounded-[6px] border border-[var(--fb-border)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-negative)] hover:bg-[var(--fb-negative-soft)] disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <DashboardShell
      roleLabel="Owner workspace"
      title={
        activeTab === "overview"
          ? "Owner overview"
          : activeTab === "turfs"
            ? "My turfs and courts"
            : "Booking requests"
      }
      subtitle="Manage listed venues, hourly schedules, and verified paid bookings"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      headerAction={
        <button
          type="button"
          onClick={() => {
            setEditingTurf(null);
            setModalOpen(true);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--fb-accent)] px-3.5 text-[13px] font-medium text-[var(--fb-accent-ink)] hover:bg-[var(--fb-accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          Add venue
        </button>
      }
    >
      {error && (
        <div className="mb-6 rounded-[10px] border border-[var(--fb-negative)]/25 bg-[var(--fb-negative-soft)] px-4 py-3 text-[13px] text-[var(--fb-negative)]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]"
              />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
        </div>
      ) : activeTab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Listed turfs"
              value={String(stats.turfCount)}
              note="Active venue catalog"
            />
            <StatCard
              label="Active bookings"
              value={String(stats.activeBookings)}
              note="Pending, paid, or approved"
            />
            <StatCard
              label="Awaiting approval"
              value={String(stats.awaitingApproval)}
              note="Paid slots needing review"
              accent
            />
            <StatCard
              label="Verified revenue"
              value={formatBDT(stats.revenueBDT)}
              note="Confirmed Stripe payments"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <TrendChart
                title="Booking activity"
                subtitle="Daily reservations across your venues"
                data={chartSeries}
              />
            </div>

            <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-medium text-[var(--fb-ink)]">
                  Approval queue
                </h2>
                <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                  {awaitingList.length}
                </span>
              </div>

              {awaitingList.length === 0 ? (
                <p className="mt-6 text-[13px] text-[var(--fb-ink-muted)]">
                  No paid bookings waiting for approval right now.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {awaitingList.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[10px] border border-[var(--fb-border)] bg-[var(--fb-bg)] p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-[var(--fb-ink)]">
                            {item.teamName}
                          </p>
                          <p className="truncate font-mono text-[11px] tabular-nums text-[var(--fb-ink-muted)]">
                            {item.date} · {formatSlotLabel(item.timeSlot)}
                          </p>
                        </div>
                        <span className="font-mono text-[12px] font-medium tabular-nums text-[var(--fb-ink)]">
                          {formatBDT(item.amountBDT)}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleBookingStatus(item.id, "approved")}
                        className="mt-2.5 h-8 w-full rounded-[6px] bg-[var(--fb-accent)] text-[12px] font-medium text-[var(--fb-accent-ink)] disabled:opacity-50"
                      >
                        Approve slot
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : activeTab === "turfs" ? (
        turfs.length === 0 ? (
          <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center">
            <p className="text-[15px] font-medium text-[var(--fb-ink)]">
              No venues added yet
            </p>
            <p className="mt-1 text-[13px] text-[var(--fb-ink-secondary)]">
              Add your first turf or indoor court to start accepting bookings.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]">
            <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--fb-border)] text-[12px] text-[var(--fb-ink-muted)]">
                  <th className="px-4 py-3 font-medium">Venue</th>
                  <th className="px-4 py-3 font-medium">Sport</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 text-right font-medium">Rate</th>
                  <th className="px-4 py-3 text-right font-medium">Slots</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {turfs.map((turf) => (
                  <tr
                    key={turf.id}
                    className="border-b border-[var(--fb-border)] last:border-b-0 hover:bg-[var(--fb-bg)]/60"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/turfs/${turf.slug || turf.id}`}
                        className="font-medium text-[var(--fb-ink)] hover:text-[var(--fb-accent)]"
                      >
                        {turf.name}
                      </Link>
                      <p className="text-[12px] text-[var(--fb-ink-muted)]">
                        {turf.format}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[var(--fb-ink-secondary)]">
                      {turf.sport}
                    </td>
                    <td className="px-4 py-3 text-[var(--fb-ink-secondary)]">
                      {turf.area}, {turf.city}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--fb-ink)]">
                      {formatBDT(turf.pricePerHour)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--fb-ink-secondary)]">
                      {turf.slots.length}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => void handleOpenEdit(turf.id)}
                          aria-label={`Edit ${turf.name}`}
                          className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[var(--fb-border)] px-2.5 text-[12px] font-medium text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === turf.id}
                          onClick={() => void handleDeleteTurf(turf.id, turf.name)}
                          aria-label={`Delete ${turf.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--fb-border)] text-[var(--fb-ink-muted)] hover:bg-[var(--fb-negative-soft)] hover:text-[var(--fb-negative)] disabled:opacity-50"
                        >
                          <TrashBin className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        renderBookingsTable(bookings)
      )}

      {modalOpen && (
        <TurfFormModal
          initial={editingTurf}
          onClose={() => setModalOpen(false)}
          onSaved={loadData}
        />
      )}
    </DashboardShell>
  );
}
