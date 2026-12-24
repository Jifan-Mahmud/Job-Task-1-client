"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Calendar, House, Person, TrashBin, Pencil } from "@gravity-ui/icons";
import toast from "react-hot-toast";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { Booking, User } from "@/lib/types";
import { formatBDT, formatSlotLabel } from "@/lib/config";
import { DashboardShell, type DashboardNavItem } from "./DashboardShell";
import { StatCard } from "./StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";

interface PlayerDashboardPayload {
  success: true;
  stats: {
    totalBookings: number;
    upcomingCount: number;
    paidCount: number;
    totalSpentBDT: number;
  };
  bookings: Booking[];
}

export function PlayerDashboardClient() {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingCount: 0,
    paidCount: 0,
    totalSpentBDT: 0,
  });
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [editTeamName, setEditTeamName] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [profileName, setProfileName] = useState(user?.name || "");
  const [profilePhone, setProfilePhone] = useState(user?.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || "");
    }
  }, [user]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<PlayerDashboardPayload>("/api/backend/dashboard/player");
      setStats(data.stats);
      setBookings(data.bookings);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCancel = async (id: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/backend/bookings/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      toast.success("Booking cancelled and slot released");
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Cancel failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/backend/bookings/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      toast.success("Booking deleted");
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleEditSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingBooking) return;
    if (editTeamName.trim().length < 2) {
      toast.error("Team name must be at least 2 characters.");
      return;
    }
    setBusyId(editingBooking.id);
    try {
      await apiFetch(`/api/backend/bookings/${encodeURIComponent(editingBooking.id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          teamName: editTeamName.trim(),
          notes: editNotes.trim(),
        }),
      });
      toast.success("Booking updated");
      setEditingBooking(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleProfileSave = async (event: FormEvent) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await apiFetch<{ success: true; user: User }>("/api/backend/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ name: profileName.trim(), phone: profilePhone.trim() }),
      });
      await refreshUser();
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Could not save profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: <House className="h-4 w-4" /> },
    {
      id: "bookings",
      label: "My bookings",
      icon: <Calendar className="h-4 w-4" />,
      badge: stats.upcomingCount,
    },
    { id: "profile", label: "Profile", icon: <Person className="h-4 w-4" /> },
  ];

  const renderBookingTable = (rows: Booking[]) => {
    if (rows.length === 0) {
      return (
        <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center">
          <p className="text-[15px] font-medium text-[var(--fb-ink)]">No bookings yet</p>
          <p className="mt-1 text-[13px] text-[var(--fb-ink-secondary)]">
            Browse available courts and reserve your next hour.
          </p>
          <Link
            href="/turfs"
            className="mt-4 inline-flex h-9 items-center rounded-[8px] bg-[var(--fb-accent)] px-4 text-[13px] font-medium text-[var(--fb-accent-ink)]"
          >
            Explore turfs
          </Link>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]">
        <table className="w-full min-w-[740px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--fb-border)] text-[12px] font-medium text-[var(--fb-ink-muted)]">
              <th className="px-4 py-3 font-medium">Venue</th>
              <th className="px-4 py-3 font-medium">Slot</th>
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((booking) => (
              <tr
                key={booking.id}
                className="border-b border-[var(--fb-border)] last:border-b-0 hover:bg-[var(--fb-bg)]/60 transition-colors"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-[var(--fb-ink)]">{booking.turfName}</p>
                  <p className="font-mono text-[11px] text-[var(--fb-ink-muted)]">
                    {booking.receiptCode}
                  </p>
                </td>
                <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-[var(--fb-ink-secondary)]">
                  <div>{booking.date}</div>
                  <div>{formatSlotLabel(booking.timeSlot)}</div>
                </td>
                <td className="px-4 py-3 text-[var(--fb-ink-secondary)]">
                  {booking.teamName}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--fb-ink)]">
                  {formatBDT(booking.amountBDT)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={booking.status} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={booking.paymentStatus} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/bookings/${booking.id}`}
                      className="rounded-[6px] border border-[var(--fb-border)] bg-[var(--fb-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)]"
                    >
                      Receipt
                    </Link>

                    {booking.status === "pending" && (
                      <>
                        <Link
                          href={`/checkout?bookingId=${encodeURIComponent(booking.id)}`}
                          className="rounded-[6px] bg-[var(--fb-accent)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-accent-ink)]"
                        >
                          Pay
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBooking(booking);
                            setEditTeamName(booking.teamName);
                            setEditNotes(booking.notes || "");
                          }}
                          aria-label="Edit booking"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--fb-border)] text-[var(--fb-ink-muted)] hover:text-[var(--fb-ink)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}

                    {(booking.status === "pending" || booking.status === "paid") && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => void handleCancel(booking.id)}
                        className="rounded-[6px] border border-[var(--fb-border)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-negative)] hover:bg-[var(--fb-negative-soft)] disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}

                    {(booking.status === "pending" || booking.status === "cancelled") && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => void handleDelete(booking.id)}
                        aria-label="Delete booking"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--fb-border)] text-[var(--fb-ink-muted)] hover:bg-[var(--fb-negative-soft)] hover:text-[var(--fb-negative)] disabled:opacity-50"
                      >
                        <TrashBin className="h-3.5 w-3.5" />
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
      roleLabel="Player workspace"
      title={
        activeTab === "overview"
          ? "Player overview"
          : activeTab === "bookings"
            ? "My bookings"
            : "Profile settings"
      }
      subtitle="Track reserved slots, Stripe receipts, and upcoming matches"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      headerAction={
        <Link
          href="/turfs"
          className="inline-flex h-9 items-center rounded-[8px] bg-[var(--fb-accent)] px-3.5 text-[13px] font-medium text-[var(--fb-accent-ink)] hover:bg-[var(--fb-accent-hover)]"
        >
          Book a slot
        </Link>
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
          <div className="h-64 animate-pulse rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
        </div>
      ) : activeTab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total bookings"
              value={String(stats.totalBookings)}
              note="All time across venues"
            />
            <StatCard
              label="Upcoming slots"
              value={String(stats.upcomingCount)}
              note="Pending, paid, or approved"
              accent
            />
            <StatCard
              label="Paid bookings"
              value={String(stats.paidCount)}
              note="Verified by Stripe"
            />
            <StatCard
              label="Total spent"
              value={formatBDT(stats.totalSpentBDT)}
              note="Verified payments in BDT"
            />
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[16px] font-medium text-[var(--fb-ink)]">
                Recent bookings
              </h2>
              {bookings.length > 5 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("bookings")}
                  className="text-[13px] font-medium text-[var(--fb-accent)]"
                >
                  View all
                </button>
              )}
            </div>
            {renderBookingTable(bookings.slice(0, 5))}
          </div>
        </div>
      ) : activeTab === "bookings" ? (
        renderBookingTable(bookings)
      ) : (
        <form
          onSubmit={handleProfileSave}
          className="max-w-lg space-y-4 rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-6"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="block text-[13px] font-medium text-[var(--fb-ink)]"
            >
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] focus:border-[var(--fb-accent)] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="profile-email"
              className="block text-[13px] font-medium text-[var(--fb-ink)]"
            >
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user?.email || ""}
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border)] bg-[var(--fb-raised)] px-3 text-[14px] text-[var(--fb-ink-muted)]"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="profile-phone"
              className="block text-[13px] font-medium text-[var(--fb-ink)]"
            >
              Phone
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] focus:border-[var(--fb-accent)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex h-10 items-center rounded-[8px] bg-[var(--fb-accent)] px-5 text-[14px] font-medium text-[var(--fb-accent-ink)] disabled:opacity-50"
          >
            {savingProfile ? "Saving..." : "Save changes"}
          </button>
        </form>
      )}

      {/* Edit pending booking modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={handleEditSave}
            className="w-full max-w-md space-y-4 rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-6 shadow-lg"
          >
            <h3 className="text-[18px] font-medium text-[var(--fb-ink)]">
              Edit pending booking
            </h3>
            <p className="font-mono text-[12px] text-[var(--fb-ink-muted)]">
              {editingBooking.turfName} · {editingBooking.date} ·{" "}
              {formatSlotLabel(editingBooking.timeSlot)}
            </p>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[var(--fb-ink)]">
                Squad name
              </label>
              <input
                type="text"
                value={editTeamName}
                onChange={(e) => setEditTeamName(e.target.value)}
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[var(--fb-ink)]">
                Notes
              </label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full rounded-[8px] border border-[var(--fb-border-strong)] p-3 text-[14px]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="h-9 rounded-[8px] border border-[var(--fb-border-strong)] px-4 text-[13px] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === editingBooking.id}
                className="h-9 rounded-[8px] bg-[var(--fb-accent)] px-4 text-[13px] font-medium text-[var(--fb-accent-ink)] disabled:opacity-50"
              >
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}
