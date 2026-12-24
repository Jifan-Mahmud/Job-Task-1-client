import Link from "next/link";
import { MapPin, Star } from "@gravity-ui/icons";
import type { Turf } from "@/lib/types";
import { formatBDT, getTurfImage } from "@/lib/config";

interface TurfCardProps {
  turf: Turf;
}

export function TurfCard({ turf }: TurfCardProps) {
  const imageSrc = getTurfImage(turf);

  return (
    <Link
      href={`/turfs/${turf.slug || turf.id}`}
      className="group flex flex-col overflow-hidden rounded-[12px] border border-[var(--fb-border)] bg-[var(--fb-surface)] transition-[border-color,background-color] hover:border-[var(--fb-border-strong)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--fb-raised)]">
        <img
          src={imageSrc}
          alt={`${turf.name} — ${turf.sport} ${turf.format}`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[12px] text-[var(--fb-ink-muted)]">
              {turf.sport} · {turf.format}
            </p>
            <h3 className="mt-1 truncate text-[16px] font-medium leading-6 text-[var(--fb-ink)] group-hover:text-[var(--fb-accent)] transition-colors">
              {turf.name}
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[12px] tabular-nums text-[var(--fb-ink-secondary)]">
            <Star className="h-3.5 w-3.5 text-[var(--fb-warning)]" />
            {turf.rating.toFixed(1)}
          </span>
        </div>

        <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-[var(--fb-ink-secondary)]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--fb-ink-muted)]" />
          <span className="truncate">
            {turf.area}, {turf.city}
          </span>
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--fb-border)] pt-3">
          <p className="font-mono text-[14px] font-medium tabular-nums text-[var(--fb-ink)]">
            {formatBDT(turf.pricePerHour)}
            <span className="font-sans text-[12px] font-normal text-[var(--fb-ink-muted)]">
              {" "}
              / hr
            </span>
          </p>
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--fb-ink-secondary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--fb-positive)]" />
            {turf.slots.length} slots
          </span>
        </div>
      </div>
    </Link>
  );
}
