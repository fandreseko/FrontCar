"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { BookingsTable } from "@/components/bookings/bookings-table";
import { Booking } from "@/types";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings");
      console.log("API Response brute:", response.data);

      let bookingsData = [];
      if (Array.isArray(response.data)) {
        bookingsData = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        bookingsData = response.data.data;
      }

      // Transformer les données pour correspondre au format frontend
      const transformedBookings = bookingsData.map((booking: any) => ({
        id: booking.id,
        client: {
          id: booking.client?.id,
          full_name:
            booking.client?.fullName || booking.client?.full_name || "N/A", // ← Clé importante
          email: booking.client?.email || "N/A",
          phone: booking.client?.phone,
        },
        car: {
          id: booking.car?.id,
          brand: booking.car?.brand || "?",
          model: booking.car?.model || "?",
        },
        date_debut: booking.dateDebut,
        date_fin: booking.dateFin,
        total_price: booking.totalPrice,
        status: booking.status,
        note: booking.note,
        cancel_reason: booking.cancelReason,
        created_at: booking.createdAt,
      }));

      console.log("Données transformées:", transformedBookings);
      setBookings(transformedBookings);
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Gestion des réservations</h1>
      <BookingsTable data={bookings} />
    </div>
  );
}
