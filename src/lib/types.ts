export type UserRole = "player" | "owner" | "admin";

export type SportType = "Football" | "Cricket" | "Badminton" | "Tennis";

export type BookingStatus =
  | "pending"
  | "paid"
  | "approved"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid";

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

export interface Booking {
  id: string;
  receiptCode: string;
  turfId: string;
  turfName: string;
  turfSlug: string;
  sport: SportType;
  format: string;
  city: string;
  area: string;
  address: string;
  ownerId: string;
  ownerName: string;
  userId: string;
  userName: string;
  userEmail: string;
  date: string;
  timeSlot: string;
  teamName: string;
  notes: string;
  amountBDT: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  stripeSessionId: string | null;
  paymentIntentId: string | null;
  paidAt: string | null;
  approvedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  receiptNumber: string;
  amountBDT: number;
  currency: string;
  status: PaymentStatus;
  stripeSessionId: string | null;
  paymentIntentId: string | null;
  customerEmail: string;
  verifiedAt: string | null;
  createdAt?: string;
}
