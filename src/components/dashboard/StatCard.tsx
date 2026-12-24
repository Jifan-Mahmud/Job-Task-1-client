interface StatCardProps {
  label: string;
  value: string;
  note: string;
  accent?: boolean;
}

export function StatCard({ label, value, note, accent = false }: StatCardProps) {
  return (
    <div className="rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5">
      <p className="text-[13px] text-[var(--fb-ink-muted)]">{label}</p>
      <p
        className={`mt-2 font-mono text-[28px] font-medium leading-none tabular-nums ${
          accent ? "text-[var(--fb-accent)]" : "text-[var(--fb-ink)]"
        }`}
      >
        {value}
      </p>
      <p className="mt-2.5 text-[12px] text-[var(--fb-ink-secondary)]">{note}</p>
    </div>
  );
}
