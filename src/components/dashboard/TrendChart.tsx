"use client";

import { useState } from "react";
import { formatBDT } from "@/lib/config";

export interface TrendPoint {
  date: string;
  label: string;
  bookings: number;
  revenueBDT: number;
}

interface TrendChartProps {
  title: string;
  subtitle: string;
  data: TrendPoint[];
}

export function TrendChart({ title, subtitle, data }: TrendChartProps) {
  const [metric, setMetric] = useState<"bookings" | "revenueBDT">("bookings");

  const values = data.map((d) => d[metric]);
  const maxVal = Math.max(1, ...values);
  const totalMetric = values.reduce((sum, v) => sum + v, 0);

  return (
    <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-medium text-[var(--fb-ink)]">{title}</h2>
          <p className="mt-0.5 text-[12px] text-[var(--fb-ink-muted)]">{subtitle}</p>
        </div>

        <div className="inline-flex rounded-[8px] border border-[var(--fb-border)] bg-[var(--fb-bg)] p-0.5">
          {(
            [
              { id: "bookings", label: "Bookings" },
              { id: "revenueBDT", label: "Revenue" },
            ] as const
          ).map((option) => {
            const active = metric === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setMetric(option.id)}
                className={`h-7 rounded-[6px] px-2.5 text-[12px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--fb-surface)] text-[var(--fb-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-[var(--fb-ink-muted)] hover:text-[var(--fb-ink)]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-4 font-mono text-[22px] font-medium tabular-nums text-[var(--fb-ink)]">
        {metric === "revenueBDT" ? formatBDT(totalMetric) : `${totalMetric} bookings`}
        <span className="ml-2 font-sans text-[12px] font-normal text-[var(--fb-ink-muted)]">
          last 7 days
        </span>
      </p>

      {/* Quiet hairline grid bar chart — single accent on latest day */}
      <div className="relative mt-6 h-[220px]">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-7">
          {[0, 1, 2, 3].map((line) => (
            <div
              key={line}
              className="h-px w-full bg-[var(--fb-border)]"
            />
          ))}
        </div>

        <div className="relative flex h-full items-end gap-3 sm:gap-5">
          {data.map((point, index) => {
            const raw = point[metric];
            const pct = raw === 0 ? 3 : Math.max(8, Math.round((raw / maxVal) * 100));
            const isToday = index === data.length - 1;
            const formatted =
              metric === "revenueBDT" ? formatBDT(raw) : String(raw);

            return (
              <div
                key={point.date}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="font-mono text-[11px] tabular-nums text-[var(--fb-ink-muted)]">
                  {raw > 0 ? formatted : ""}
                </span>
                <div className="flex h-[156px] w-full items-end justify-center">
                  <div
                    className={`w-full max-w-[44px] rounded-t-[6px] transition-[opacity] ${
                      isToday
                        ? "bg-[var(--fb-accent)]"
                        : raw > 0
                          ? "bg-[#b9c5bd]"
                          : "bg-[var(--fb-raised)]"
                    }`}
                    style={{ height: `${pct}%` }}
                    title={`${point.date}: ${formatted}`}
                  />
                </div>
                <span className="font-mono text-[12px] tabular-nums text-[var(--fb-ink-muted)]">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
