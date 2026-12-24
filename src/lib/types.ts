export type UserRole = "player" | "owner" | "admin";

export type SportType = "Football" | "Cricket" | "Badminton" | "Tennis";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  role: UserRole;
  provider: "credentials" | "google";
  isBlocked: boolean;
  createdAt: string;
}

export interface ApiErrorShape {
  success: false;
  message: string;
  details?: Array<{ field: string; message: string }>;
}

export interface AuthResponse {
  success: true;
  message: string;
  user: User;
}

export interface MeResponse {
  success: true;
  user: User;
}

export interface Turf {
  id: string;
  slug: string;
  name: string;
  sport: SportType;
  format: string;
  city: string;
  area: string;
  address: string;
  pricePerHour: number;
  rating: number;
  reviewCount: number;
  surface: string;
  lighting: string;
  amenities: string[];
  description: string;
  imageUrl: string;
  slots: string[];
  ownerId: string;
  ownerName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TurfListResponse {
  success: true;
  items: Turf[];
  pagination: PaginationMeta;
  filters: {
    cities: string[];
    sports: string[];
  };
}

export interface SlotStatus {
  timeSlot: string;
  available: boolean;
  bookingStatus: string | null;
}

export interface TurfDetailResponse {
  success: true;
  item: Turf;
  date: string;
  slotStatuses: SlotStatus[];
}
