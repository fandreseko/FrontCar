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

export interface Car {
  id: number;
  brand: string;
  model: string;
  year: number;
  type: "Sedan" | "SUV" | "Hatchback" | "Coupe" | "Van" | "Luxury" | "Electric";
  transmission: "Automatic" | "Manual";
  fuel_type: "Gasoline" | "Diesel" | "Electric" | "Hybrid";
  seats: number;
  price_per_day: number;
  image_url?: string;
  description?: string;
  features?: string;
  status: "AVAILABLE" | "RENTED" | "MAINTENANCE";
  is_active: boolean;
}

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ONGOING"
  | "COMPLETED"
  | "CANCELLED";

export interface Booking {
  id: number;
  client: { id: number; full_name: string; email: string; phone?: string };
  car: { id: number; brand: string; model: string };
  date_debut: string;
  date_fin: string;
  total_price: number;
  status: BookingStatus;
  note?: string;
  cancel_reason?: string;
  created_at: string;
}

export type PaymentMethod = "CASH" | "CARD" | "MOBILE_MONEY";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

export interface Payment {
  id: number;
  booking_id: number;
  client_id: number;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transaction_id?: string;
  created_at: string;
}
