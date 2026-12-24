import type { SportType, Turf, UserRole } from "./types";

export const SITE_NAME = "Fieldbook";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5000";

export const SERVER_API_URL =
  process.env.API_URL?.replace(/\/+$/, "") || API_URL;

export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

export const AUTH_COOKIE_NAME = "fieldbook_token";

// Unslop single easing curve across all Motion transitions
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const SPORTS: SportType[] = ["Football", "Cricket", "Badminton", "Tennis"];

export const SPORT_IMAGE_MAP: Record<SportType, string> = {
  Football: "/images/football.svg",
  Badminton: "/images/badminton.svg",
  Cricket: "/images/cricket.svg",
  Tennis: "/images/tennis.svg",
};

export function getTurfImage(turf: Pick<Turf, "imageUrl" | "sport">): string {
  if (turf.imageUrl && turf.imageUrl.trim().length > 0) {
    return turf.imageUrl;
  }
  return SPORT_IMAGE_MAP[turf.sport] || "/images/football.svg";
}

export function getDashboardPathForRole(role: UserRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "owner") return "/dashboard/owner";
  return "/dashboard/player";
}

export function sanitizeNextPath(nextPath: string | null | undefined): string | null {
  if (!nextPath) return null;
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) return null;
  return nextPath;
}

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatSlotLabel(slot: string): string {
  return slot.replace("-", "–");
}

export interface DateChoice {
  value: string;
  weekday: string;
  dayNumber: string;
  monthShort: string;
  isToday: boolean;
}

export function getNextSevenDays(): DateChoice[] {
  const days: DateChoice[] = [];
  const base = new Date();
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    days.push({
      value: `${y}-${m}-${day}`,
      weekday:
        i === 0
          ? "Today"
          : d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNumber: day,
      monthShort: d.toLocaleDateString("en-US", { month: "short" }),
      isToday: i === 0,
    });
  }
  return days;
}
