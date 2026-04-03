// types/index.ts

// ==================== USER ====================
export type UserRole = "SUPER_ADMIN" | "MANAGER" | "CLIENT";

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

// ==================== CAR ====================
export type CarStatus = "available" | "rented" | "maintenance";

export type CarType =
  | "Sedan"
  | "SUV"
  | "Hatchback"
  | "Coupe"
  | "Van"
  | "Luxury"
  | "Electric";

export type TransmissionType = "Automatic" | "Manual";
export type FuelType = "Gasoline" | "Diesel" | "Electric" | "Hybrid";

export interface Car {
  id: number;
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  status: CarStatus;
  isActive: boolean;
  type?: CarType;
  transmission?: TransmissionType;
  fuelType?: FuelType;
  seats?: number;
  imageUrl?: string;
  description?: string;
  features?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ==================== CAR REQUESTS ====================
export interface CarCreateRequest {
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  type?: CarType;
  transmission?: TransmissionType;
  fuelType?: FuelType;
  seats?: number;
  imageUrl?: string;
  description?: string;
  features?: string;
}

export interface CarUpdateRequest {
  brand?: string;
  model?: string;
  year?: number;
  pricePerDay?: number;
  type?: CarType;
  transmission?: TransmissionType;
  fuelType?: FuelType;
  seats?: number;
  imageUrl?: string;
  description?: string;
  features?: string;
  status?: CarStatus;
  isActive?: boolean;
}

// ==================== BOOKING ====================
export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ONGOING"
  | "COMPLETED"
  | "CANCELLED";

export interface Booking {
  id: number;
  client: {
    id: number;
    full_name: string;
    email: string;
    phone?: string;
  };
  car: {
    id: number;
    brand: string;
    model: string;
  };
  date_debut: string;
  date_fin: string;
  total_price: number;
  status: BookingStatus;
  note?: string;
  cancel_reason?: string;
  created_at: string;
}

// ==================== BOOKING REQUESTS ====================
export interface BookingCreateRequest {
  carId: number;
  dateDebut: string;
  dateFin: string;
  note?: string;
}

export interface BookingUpdateStatusRequest {
  status: BookingStatus;
}

// ==================== PAYMENT ====================

// ── CORRECTION : CARD → BANK ──────────────────────────────
export type PaymentMethod = "CASH" | "BANK" | "MOBILE_MONEY";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

export interface Payment {
  id: number;
  bookingId: number;
  clientId: number;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId: string | null;

  // ── NOUVEAUX CHAMPS ───────────────────────────────────────
  paymentReference: string | null;
  adminNote: string | null;

  createdAt: string;
}

// ── CORRECTION : ajout paymentReference ──────────────────
export interface PaymentCreateRequest {
  bookingId: number;
  method: PaymentMethod;
  paymentReference?: string; // obligatoire si BANK ou MOBILE_MONEY
}

// ── CORRECTION : ajout adminNote ─────────────────────────
export interface PaymentUpdateStatusRequest {
  status: PaymentStatus;
  transactionId?: string;
  adminNote?: string;
}

// ==================== API RESPONSES ====================
export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  role: UserRole;
  user: User;
}

// ==================== FILTERS ====================
export interface CarFilters {
  brand?: string;
  model?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  status?: CarStatus | "all";
  type?: CarType | "all";
  transmission?: TransmissionType | "all";
  fuelType?: FuelType | "all";
  seats?: number | null;
}

// ==================== PAGINATION ====================
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
