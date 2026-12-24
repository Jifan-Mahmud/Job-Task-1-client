import Link from "next/link";
import { SITE_NAME } from "@/lib/config";

interface LogoProps {
  href?: string;
  compact?: boolean;
}

export function Logo({ href = "/", compact = false }: LogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 text-[17px] font-semibold leading-none tracking-[-0.02em] text-[var(--fb-ink)] transition-opacity hover:opacity-80"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="4"
          width="20"
          height="16"
          rx="3"
          fill="#1f5c3f"
        />
        <line x1="12" y1="4" x2="12" y2="20" stroke="#f7f6f2" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="2.75" stroke="#f7f6f2" strokeWidth="1.5" />
      </svg>
      {!compact && <span>{SITE_NAME}</span>}
    </Link>
  );
}
