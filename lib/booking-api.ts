// lib/booking-api.ts
import api from "./api";
import type { BookingCreateRequest, Booking } from "@/types";

export const bookingApi = {
  checkAvailability: async (carId: number, startDate: Date, endDate: Date) => {
    const response = await api.post("/bookings/check-availability", {
      carId,
      dateDebut: startDate.toISOString(),
      dateFin: endDate.toISOString(),
    });
    return response.data;
  },

  createBooking: async (data: {
    carId: number;
    startDate: string;
    endDate: string;
    totalPrice: number;
  }): Promise<Booking> => {
    const bookingData: BookingCreateRequest = {
      carId: data.carId,
      dateDebut: data.startDate,
      dateFin: data.endDate,
    };
    const response = await api.post("/bookings", bookingData);
    return response.data;
  },

  // Pour les clients uniquement
  getUserBookings: async (): Promise<Booking[]> => {
    const response = await api.get("/bookings/me");
    return response.data;
  },

  // Pour les admins
  getAllBookings: async (): Promise<Booking[]> => {
    const response = await api.get("/bookings");
    return response.data;
  },

  cancelBooking: async (bookingId: number): Promise<void> => {
    await api.delete(`/bookings/${bookingId}/cancel`);
  },
};
