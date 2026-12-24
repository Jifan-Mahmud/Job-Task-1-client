"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  House,
  LayoutHeaderCellsLarge,
  Magnifier,
  Person,
  TrashBin,
} from "@gravity-ui/icons";
import toast from "react-hot-toast";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { PaymentStatus, Turf, TurfListResponse, User, UserRole } from "@/lib/types";
import { formatBDT } from "@/lib/config";
import { DashboardShell, type DashboardNavItem } from "./DashboardShell";
import { StatCard } from "./StatCard";
import { TrendChart, type TrendPoint } from "./TrendChart";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";

interface AdminDashboardPayload {
  success: true;
  stats: {
    totalUsers: number;
    blockedUsers: number;
    totalTurfs: number;
    totalBookings: number;
    paidPaymentsCount: number;
    totalRevenueBDT: number;
  };
  chartSeries: TrendPoint[];
  sportBreakdown: Array<{ sport: string; count: number }>;
  recentPayments: AdminPaymentRow[];
}

interface AdminPaymentRow {
  id: string;
  bookingId: string;
  receiptNumber: string;
  turfName: string;
  userName: string;
  userEmail: string;
  amountBDT: number;
  status: PaymentStatus;
  stripeSessionId?: string | null;
  paymentIntentId?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
}

export function AdminDashboardClient() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const [overview, setOverview] = useState<AdminDashboardPayload | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [paymentSummary, setPaymentSummary] = useState({
    paidRevenueBDT: 0,
    paidCount: 0,
    pendingCount: 0,
  });

  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, usr, trf, pay] = await Promise.all([
        apiFetch<AdminDashboardPayload>("/api/backend/dashboard/admin"),
        apiFetch<{ success: true; items: User[] }>("/api/backend/admin/users"),
        apiFetch<TurfListResponse>("/api/backend/turfs?limit=24&sort=newest"),
        apiFetch<{
          success: true;
          summary: {
            paidRevenueBDT: number;
            paidCount: number;
            pendingCount: number;
          };
          items: AdminPaymentRow[];
        }>("/api/backend/admin/payments"),
      ]);
      setOverview(ov);
      setUsers(usr.items);
      setTurfs(trf.items);
      setPayments(pay.items);
      setPaymentSummary(pay.summary);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAll]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setBusyId(userId);
    try {
      const res = await apiFetch<{ success: true; user: User; message: string }>(
        `/api/backend/admin/users/${encodeURIComponent(userId)}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ role }),
        }
      );
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Role update failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleBlockToggle = async (target: User) => {
    setBusyId(target.id);
    try {
      const res = await apiFetch<{ success: true; user: User; message: string }>(
        `/api/backend/admin/users/${encodeURIComponent(target.id)}/block`,
        {
          method: "PATCH",
          body: JSON.stringify({ isBlocked: !target.isBlocked }),
        }
      );
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.user : u)));
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteTurf = async (turfId: string, name: string) => {
    setBusyId(turfId);
    try {
      await apiFetch(`/api/backend/turfs/${encodeURIComponent(turfId)}`, {
        method: "DELETE",
      });
      toast.success(`Deleted ${name}`);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = userRoleFilter === "all" || u.role === userRoleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchesQuery =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  const maxSportCount = Math.max(
    1,
    ...(overview?.sportBreakdown.map((s) => s.count) || [1])
  );

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: <House className="h-4 w-4" /> },
    {
      id: "users",
      label: "Users",
      icon: <Person className="h-4 w-4" />,
      badge: overview?.stats.totalUsers,
    },
    {
      id: "turfs",
      label: "Venues",
      icon: <LayoutHeaderCellsLarge className="h-4 w-4" />,
      badge: overview?.stats.totalTurfs,
    },
    {
      id: "payments",
      label: "Payments",
      icon: <CreditCard className="h-4 w-4" />,
      badge: paymentSummary.paidCount,
    },
  ];

  return (
    <DashboardShell
      roleLabel="Admin console"
      title={
        activeTab === "overview"
          ? "Platform overview"
          : activeTab === "users"
            ? "User management"
            : activeTab === "turfs"
              ? "All venues"
              : "Payments ledger"
      }
      subtitle="Monitor bookings, assign roles, block accounts, and audit Stripe payments"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {error && (
        <div className="mb-6 rounded-[10px] border border-[var(--fb-negative)]/25 bg-[var(--fb-negative-soft)] px-4 py-3 text-[13px] text-[var(--fb-negative)]">
          {error}
        </div>
      )}

      {loading || !overview ? (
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
              label="Total users"
              value={String(overview.stats.totalUsers)}
              note={`${overview.stats.blockedUsers} blocked`}
            />
            <StatCard
              label="Listed venues"
              value={String(overview.stats.totalTurfs)}
              note="Across all cities"
            />
            <StatCard
              label="Total bookings"
              value={String(overview.stats.totalBookings)}
              note={`${overview.stats.paidPaymentsCount} verified paid`}
            />
            <StatCard
              label="Verified revenue"
              value={formatBDT(overview.stats.totalRevenueBDT)}
              note="Captured on Stripe"
              accent
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <TrendChart
                title="Platform bookings"
                subtitle="Daily reservation volume and verified BDT totals"
                data={overview.chartSeries}
              />
            </div>

            <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5 lg:col-span-4">
              <h2 className="text-[16px] font-medium text-[var(--fb-ink)]">
                Venues by sport
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--fb-ink-muted)]">
                Share of active catalog listings
              </p>

              <div className="mt-5 space-y-4">
                {overview.sportBreakdown.map((item) => (
                  <div key={item.sport} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-[var(--fb-ink)]">{item.sport}</span>
                      <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--fb-raised)]">
                      <div
                        className="h-full rounded-full bg-[var(--fb-accent)]"
                        style={{
                          width: `${Math.max(10, Math.round((item.count / maxSportCount) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === "users" ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Magnifier className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fb-ink-muted)]" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name or email"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] pl-9 pr-3 text-[14px]"
              />
            </div>
            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value)}
              className="h-10 rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px] sm:w-44"
            >
              <option value="all">All roles</option>
              <option value="player">Players</option>
              <option value="owner">Owners</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]">
            <table className="w-full min-w-[700px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--fb-border)] text-[12px] text-[var(--fb-ink-muted)]">
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Auth</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((target) => {
                  const isSelf = target.id === currentUser?.id;
                  return (
                    <tr
                      key={target.id}
                      className="border-b border-[var(--fb-border)] last:border-b-0 hover:bg-[var(--fb-bg)]/60"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--fb-ink)]">
                          {target.name}{" "}
                          {isSelf && (
                            <span className="font-mono text-[11px] font-normal text-[var(--fb-ink-muted)]">
                              (you)
                            </span>
                          )}
                        </p>
                        <p className="text-[12px] text-[var(--fb-ink-muted)]">
                          {target.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[var(--fb-ink-secondary)] capitalize">
                        {target.provider}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change role for ${target.email}`}
                          disabled={isSelf || busyId === target.id}
                          value={target.role}
                          onChange={(e) =>
                            void handleRoleChange(target.id, e.target.value as UserRole)
                          }
                          className="h-8 rounded-[6px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-2 text-[12px] disabled:opacity-60"
                        >
                          <option value="player">player</option>
                          <option value="owner">owner</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={target.isBlocked ? "blocked" : "active"} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSelf || busyId === target.id}
                          onClick={() => void handleBlockToggle(target)}
                          className={`rounded-[6px] border px-3 py-1 text-[12px] font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                            target.isBlocked
                              ? "border-[var(--fb-accent)] text-[var(--fb-accent)] hover:bg-[var(--fb-accent-soft)]"
                              : "border-[var(--fb-border-strong)] text-[var(--fb-negative)] hover:bg-[var(--fb-negative-soft)]"
                          }`}
                        >
                          {target.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "turfs" ? (
        <div className="overflow-x-auto rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]">
          <table className="w-full min-w-[660px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--fb-border)] text-[12px] text-[var(--fb-ink-muted)]">
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 font-medium">Sport</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 text-right font-medium">Rate</th>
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
                      {turf.area}, {turf.city}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[var(--fb-ink-secondary)]">
                    {turf.sport}
                  </td>
                  <td className="px-4 py-3 text-[var(--fb-ink-secondary)]">
                    {turf.ownerName}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--fb-ink)]">
                    {formatBDT(turf.pricePerHour)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={busyId === turf.id}
                      onClick={() => void handleDeleteTurf(turf.id, turf.name)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--fb-border)] text-[var(--fb-ink-muted)] hover:bg-[var(--fb-negative-soft)] hover:text-[var(--fb-negative)] disabled:opacity-50"
                      aria-label={`Delete ${turf.name}`}
                    >
                      <TrashBin className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Verified revenue"
              value={formatBDT(paymentSummary.paidRevenueBDT)}
              note="All completed Stripe payments"
              accent
            />
            <StatCard
              label="Paid transactions"
              value={String(paymentSummary.paidCount)}
              note="Verified on server"
            />
            <StatCard
              label="Pending checkout"
              value={String(paymentSummary.pendingCount)}
              note="Awaiting Stripe completion"
            />
          </div>

          {payments.length === 0 ? (
            <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center text-[14px] text-[var(--fb-ink-secondary)]">
              No payment records yet. Verified Stripe transactions appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)]">
              <table className="w-full min-w-[740px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--fb-border)] text-[12px] text-[var(--fb-ink-muted)]">
                    <th className="px-4 py-3 font-medium">Receipt</th>
                    <th className="px-4 py-3 font-medium">Venue</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Booking</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-b border-[var(--fb-border)] last:border-b-0 hover:bg-[var(--fb-bg)]/60"
                    >
                      <td className="px-4 py-3 font-mono text-[12px] text-[var(--fb-ink)]">
                        {payment.receiptNumber || "—"}
                      </td>
                      <td className="px-4 py-3 font-medium text-[var(--fb-ink)]">
                        {payment.turfName}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[var(--fb-ink)]">{payment.userName}</p>
                        <p className="text-[12px] text-[var(--fb-ink-muted)]">
                          {payment.userEmail}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--fb-ink)]">
                        {formatBDT(payment.amountBDT)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={payment.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/bookings/${payment.bookingId}`}
                          className="rounded-[6px] border border-[var(--fb-border)] px-2.5 py-1 text-[12px] font-medium text-[var(--fb-ink-secondary)] hover:text-[var(--fb-ink)]"
                        >
                          Receipt
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
