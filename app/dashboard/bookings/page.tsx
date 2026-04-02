// app/dashboard/bookings/page.tsx
"use client";

import { useEffect, useState } from "react";
import { bookingApi } from "@/lib/booking-api";
import { Booking } from "@/types";
import { BookingsTable } from "@/components/bookings/bookings-table";

export default function ClientBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      // Client utilise /me
      const data = await bookingApi.getUserBookings();
      setBookings(data || []);
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Mes réservations</h1>
      <BookingsTable data={bookings} />
    </div>
  );
}
