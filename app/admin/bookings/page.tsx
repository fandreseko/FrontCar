// app/admin/bookings/page.tsx
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { BookingsTable } from "@/components/bookings/bookings-table";
import { Booking, BookingStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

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

      const transformedBookings = bookingsData.map((booking: any) => ({
        id: booking.id,
        client: {
          id: booking.client?.id,
          full_name:
            booking.client?.fullName || booking.client?.full_name || "N/A",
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
        status: booking.status as BookingStatus,
        note: booking.note,
        cancel_reason: booking.cancelReason,
        created_at: booking.createdAt,
      }));

      setBookings(transformedBookings);
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du chargement des réservations");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: number, newStatus: BookingStatus) => {
    setUpdatingId(id);
    try {
      await api.put(`/bookings/${id}/status`, { status: newStatus });
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === id ? { ...booking, status: newStatus } : booking,
        ),
      );
      toast.success(`Réservation ${getStatusLabel(newStatus)} avec succès`);
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(
        error.response?.data?.message || "Erreur lors de la mise à jour",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmPayment = async (id: number) => {
    setUpdatingId(id);
    try {
      const paymentResponse = await api.post("/payments", {
        bookingId: id,
        method: "CASH",
        amount: bookings.find((b) => b.id === id)?.total_price,
      });

      await api.put(`/bookings/${id}/confirm`, {
        paymentId: paymentResponse.data.id,
      });

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === id
            ? { ...booking, status: "CONFIRMED" as BookingStatus }
            : booking,
        ),
      );

      toast.success("Réservation confirmée après paiement");
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(
        error.response?.data?.message || "Erreur lors de la confirmation",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusLabel = (status: BookingStatus): string => {
    const labels: Record<BookingStatus, string> = {
      PENDING: "confirmée",
      CONFIRMED: "confirmée",
      ONGOING: "démarrée",
      COMPLETED: "terminée",
      CANCELLED: "annulée",
    };
    return labels[status] || "modifiée";
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Gestion des réservations</h1>

      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {bookings.filter((b) => b.status === "PENDING").length}
          </div>
          <div className="text-sm text-yellow-700">En attente</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">
            {bookings.filter((b) => b.status === "CONFIRMED").length}
          </div>
          <div className="text-sm text-green-700">Confirmées</div>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">
            {bookings.filter((b) => b.status === "ONGOING").length}
          </div>
          <div className="text-sm text-blue-700">En cours</div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-gray-600">
            {bookings.filter((b) => b.status === "COMPLETED").length}
          </div>
          <div className="text-sm text-gray-700">Terminées</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-red-600">
            {bookings.filter((b) => b.status === "CANCELLED").length}
          </div>
          <div className="text-sm text-red-700">Annulées</div>
        </div>
      </div>

      {bookings.some((b) => b.status === "PENDING") && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-yellow-800">
                Réservations en attente
              </h3>
              <p className="text-sm text-yellow-700">
                {bookings.filter((b) => b.status === "PENDING").length}{" "}
                réservation(s) en attente de validation
              </p>
            </div>
          </div>
        </div>
      )}

      <BookingsTable data={bookings} />
    </div>
  );
}
