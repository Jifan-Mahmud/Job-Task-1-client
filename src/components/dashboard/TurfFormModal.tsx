"use client";

import { useState, type FormEvent } from "react";
import { Xmark } from "@gravity-ui/icons";
import toast from "react-hot-toast";
import { z } from "zod";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { SportType } from "@/lib/types";
import { SPORTS } from "@/lib/config";

export interface EditableTurf {
  id: string;
  name: string;
  sport: SportType;
  format: string;
  city: string;
  area: string;
  address?: string;
  pricePerHour: number;
  surface?: string;
  lighting?: string;
  imageUrl?: string;
  description?: string;
  amenities?: string[];
  slots?: string[];
}

const turfFormSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  sport: z.enum(["Football", "Cricket", "Badminton", "Tennis"]),
  format: z.string().trim().min(2, "Format is required"),
  city: z.string().trim().min(2, "City is required"),
  area: z.string().trim().min(2, "Area is required"),
  address: z.string().trim().min(5, "Address must be at least 5 characters"),
  pricePerHour: z.coerce
    .number()
    .finite()
    .min(200, "Price must be at least 200 BDT")
    .max(50000, "Price cannot exceed 50,000 BDT"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
});

interface TurfFormModalProps {
  initial?: EditableTurf | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const DEFAULT_SLOTS =
  "06:00-07:00,07:00-08:00,16:00-17:00,17:00-18:00,18:00-19:00,19:00-20:00,20:00-21:00,21:00-22:00";

export function TurfFormModal({ initial, onClose, onSaved }: TurfFormModalProps) {
  const [name, setName] = useState(initial?.name || "");
  const [sport, setSport] = useState<SportType>(initial?.sport || "Football");
  const [format, setFormat] = useState(initial?.format || "7v7 Turf");
  const [city, setCity] = useState(initial?.city || "Dhaka");
  const [area, setArea] = useState(initial?.area || "");
  const [address, setAddress] = useState(initial?.address || "");
  const [pricePerHour, setPricePerHour] = useState(
    String(initial?.pricePerHour || 1800)
  );
  const [surface, setSurface] = useState(initial?.surface || "Synthetic grass");
  const [lighting, setLighting] = useState(initial?.lighting || "LED floodlights");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || "");
  const [amenitiesText, setAmenitiesText] = useState(
    initial?.amenities?.join(", ") || "Floodlights, Drinking water, Parking"
  );
  const [slotsText, setSlotsText] = useState(
    initial?.slots?.join(",") || DEFAULT_SLOTS
  );
  const [description, setDescription] = useState(initial?.description || "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsed = turfFormSchema.safeParse({
      name,
      sport,
      format,
      city,
      area,
      address,
      pricePerHour,
      description,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check all required fields.");
      return;
    }

    const slots = slotsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const amenities = amenitiesText
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);

    const payload = {
      ...parsed.data,
      surface: surface.trim() || "Synthetic turf",
      lighting: lighting.trim() || "LED floodlights",
      imageUrl: imageUrl.trim(),
      amenities,
      slots,
    };

    setSaving(true);
    try {
      if (initial) {
        await apiFetch(`/api/backend/turfs/${encodeURIComponent(initial.id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Turf updated");
      } else {
        await apiFetch("/api/backend/turfs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Turf created");
      }
      await onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save turf.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-surface)] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--fb-border)] pb-4">
          <h2 className="text-[18px] font-medium text-[var(--fb-ink)]">
            {initial ? "Edit venue" : "Add new turf or court"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--fb-ink-muted)] hover:bg-[var(--fb-raised)]"
          >
            <Xmark className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-[8px] border border-[var(--fb-negative)]/25 bg-[var(--fb-negative-soft)] px-3.5 py-2.5 text-[13px] text-[var(--fb-negative)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Venue name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mirpur Green Arena"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Sport
              </label>
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value as SportType)}
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] bg-[var(--fb-surface)] px-3 text-[14px]"
              >
                {SPORTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Format
              </label>
              <input
                type="text"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                placeholder="7v7 Turf"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Dhaka"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Area
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Mirpur 10"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Street address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Road 3, Block C, Mirpur 10, Dhaka"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Hourly rate (BDT)
              </label>
              <input
                type="number"
                min={200}
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 font-mono text-[14px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Surface
              </label>
              <input
                type="text"
                value={surface}
                onChange={(e) => setSurface(e.target.value)}
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Lighting
              </label>
              <input
                type="text"
                value={lighting}
                onChange={(e) => setLighting(e.target.value)}
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[13px] font-medium text-[var(--fb-ink)]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Pitch quality, run-off room, and best hours for matches"
              className="w-full rounded-[8px] border border-[var(--fb-border-strong)] p-3 text-[14px]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[13px] font-medium text-[var(--fb-ink)]">
              Hourly slots (comma-separated `HH:MM-HH:MM`)
            </label>
            <input
              type="text"
              value={slotsText}
              onChange={(e) => setSlotsText(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 font-mono text-[12px]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Amenities (comma-separated)
              </label>
              <input
                type="text"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-medium text-[var(--fb-ink)]">
                Image URL <span className="font-normal text-[var(--fb-ink-muted)]">(optional)</span>
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Uses court blueprint if empty"
                className="h-10 w-full rounded-[8px] border border-[var(--fb-border-strong)] px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--fb-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-[8px] border border-[var(--fb-border-strong)] px-4 text-[14px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-[8px] bg-[var(--fb-accent)] px-5 text-[14px] font-medium text-[var(--fb-accent-ink)] disabled:opacity-50"
            >
              {saving ? "Saving..." : initial ? "Update venue" : "Create venue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
