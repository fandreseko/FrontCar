// app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { bookingApi } from "@/lib/booking-api";
import { Booking } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Car, Clock, CheckCircle, XCircle } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
  });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const data = await bookingApi.getUserBookings();
      setBookings(data || []);
      setStats({
        total: data.length,
        pending: data.filter((b) => b.status === "PENDING").length,
        confirmed: data.filter((b) => b.status === "CONFIRMED").length,
        ongoing: data.filter((b) => b.status === "ONGOING").length,
        completed: data.filter((b) => b.status === "COMPLETED").length,
        cancelled: data.filter((b) => b.status === "CANCELLED").length,
      });
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "CONFIRMED":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "ONGOING":
        return <Car className="h-4 w-4 text-blue-500" />;
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "CANCELLED":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PENDING: "En attente",
      CONFIRMED: "Confirmé",
      ONGOING: "En cours",
      COMPLETED: "Terminé",
      CANCELLED: "Annulé",
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">
        Bienvenue, {user?.full_name || "Client"} 👋
      </h1>
      <p className="text-gray-500 mb-6">
        Voici un récapitulatif de vos réservations
      </p>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-sm text-gray-500">Total réservations</p>
          </CardContent>
        </Card>
        <Card className="border-yellow-200">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-yellow-600">
              {stats.pending}
            </div>
            <p className="text-sm text-gray-500">En attente</p>
          </CardContent>
        </Card>
        <Card className="border-green-200">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">
              {stats.confirmed}
            </div>
            <p className="text-sm text-gray-500">Confirmées</p>
          </CardContent>
        </Card>
        <Card className="border-blue-200">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">
              {stats.ongoing}
            </div>
            <p className="text-sm text-gray-500">En cours</p>
          </CardContent>
        </Card>
        <Card className="border-green-300">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-700">
              {stats.completed}
            </div>
            <p className="text-sm text-gray-500">Terminées</p>
          </CardContent>
        </Card>
        <Card className="border-red-200">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">
              {stats.cancelled}
            </div>
            <p className="text-sm text-gray-500">Annulées</p>
          </CardContent>
        </Card>
      </div>

      {/* Dernières réservations */}
      <Card>
        <CardHeader>
          <CardTitle>Mes dernières réservations</CardTitle>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              Vous n'avez pas encore de réservation.
              <a href="/cars" className="text-amber-500 hover:underline ml-1">
                Réservez votre première voiture →
              </a>
            </p>
          ) : (
            <div className="space-y-4">
              {bookings.slice(0, 5).map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Car className="h-6 w-6 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {booking.car?.brand} {booking.car?.model}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(booking.date_debut).toLocaleDateString(
                          "fr-FR",
                        )}{" "}
                        →{" "}
                        {new Date(booking.date_fin).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-bold text-amber-600">
                        {booking.total_price?.toLocaleString() || 0} €
                      </p>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(booking.status)}
                        <span className="text-xs text-gray-500">
                          {getStatusLabel(booking.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {bookings.length > 5 && (
                <div className="text-center pt-4">
                  <a
                    href="/dashboard/bookings"
                    className="text-amber-500 hover:underline text-sm"
                  >
                    Voir toutes mes réservations →
                  </a>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
