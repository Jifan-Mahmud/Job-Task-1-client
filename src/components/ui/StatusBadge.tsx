import type { BookingStatus, PaymentStatus } from "@/lib/types";

type BadgeStatus = BookingStatus | PaymentStatus | "active" | "blocked";

const STATUS_STYLE: Record<BadgeStatus, { dot: string; label: string; text: string }> = {
  pending: {
    dot: "bg-[var(--fb-warning)]",
    text: "text-[var(--fb-warning)]",
    label: "Pending",
  },
  unpaid: {
    dot: "bg-[var(--fb-ink-muted)]",
    text: "text-[var(--fb-ink-secondary)]",
    label: "Unpaid",
  },
  paid: {
    dot: "bg-[var(--fb-info)]",
    text: "text-[var(--fb-info)]",
    label: "Paid",
  },
  approved: {
    dot: "bg-[var(--fb-accent)]",
    text: "text-[var(--fb-accent)]",
    label: "Approved",
  },
  completed: {
    dot: "bg-[var(--fb-positive)]",
    text: "text-[var(--fb-positive)]",
    label: "Completed",
  },
  cancelled: {
    dot: "bg-[var(--fb-negative)]",
    text: "text-[var(--fb-negative)]",
    label: "Cancelled",
  },
  active: {
    dot: "bg-[var(--fb-positive)]",
    text: "text-[var(--fb-positive)]",
    label: "Active",
  },
  blocked: {
    dot: "bg-[var(--fb-negative)]",
    text: "text-[var(--fb-negative)]",
    label: "Blocked",
  },
};

export function StatusBadge({ status }: { status: BadgeStatus }) {
  const cfg = STATUS_STYLE[status] || STATUS_STYLE.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium ${cfg.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
