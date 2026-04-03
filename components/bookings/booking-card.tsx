// components/bookings/booking-card.tsx

"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Car, User, CreditCard, X } from "lucide-react";
import { Booking, BookingStatus } from "@/types";
import api from "@/lib/api";
import { toast } from "sonner";
import { useState } from "react";

interface BookingCardProps {
  booking: Booking;
  onCancel?: () => void;
  showCancelButton?: boolean;
}

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string }> = {
  PENDING: { label: "En attente", color: "bg-yellow-500" },
  CONFIRMED: { label: "Confirmée", color: "bg-green-500" },
  ONGOING: { label: "En cours", color: "bg-blue-500" },
  COMPLETED: { label: "Terminée", color: "bg-gray-500" },
  CANCELLED: { label: "Annulée", color: "bg-red-500" },
};

export function BookingCard({
  booking,
  onCancel,
  showCancelButton = true,
}: BookingCardProps) {
  const [loading, setLoading] = useState(false);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getTotalDays = () => {
    const debut = new Date(booking.date_debut);
    const fin = new Date(booking.date_fin);
    return Math.ceil((fin.getTime() - debut.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleCancel = async () => {
    if (!confirm("Êtes-vous sûr de vouloir annuler cette réservation ?"))
      return;

    setLoading(true);
    try {
      await api.delete(`/bookings/${booking.id}/cancel`);
      toast.success("Réservation annulée avec succès");
      onCancel?.();
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(
        error?.response?.data?.message || "Erreur lors de l'annulation",
      );
    } finally {
      setLoading(false);
    }
  };

  const config = STATUS_CONFIG[booking.status];
  const canCancel =
    booking.status === "PENDING" || booking.status === "CONFIRMED";

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm text-muted-foreground">
              Réservation #{booking.id}
            </p>
          </div>
          <Badge className={config.color}>{config.label}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Voiture */}
        <div className="flex items-center gap-3">
          <Car className="h-5 w-5 text-amber-500" />
          <div>
            <p className="font-medium">
              {booking.car.brand} {booking.car.model}
            </p>
          </div>
        </div>

        {/* Dates */}
        <div className="flex items-start gap-3">
          <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div>
            <p className="text-sm">
              Du {formatDate(booking.date_debut)} au{" "}
              {formatDate(booking.date_fin)}
            </p>
            <p className="text-xs text-muted-foreground">
              {getTotalDays()} jours
            </p>
          </div>
        </div>

        {/* Prix */}
        <div className="flex items-center gap-3">
          <CreditCard className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="font-bold text-amber-600">
              {booking.total_price.toLocaleString()} €
            </p>
          </div>
        </div>

        {/* Note */}
        {booking.note && (
          <div className="bg-muted p-2 rounded text-sm">
            <p className="text-muted-foreground">Note: {booking.note}</p>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-2">
        {showCancelButton && canCancel && booking.status !== "CANCELLED" && (
          <Button
            variant="destructive"
            size="sm"
            onClick={handleCancel}
            disabled={loading}
            className="w-full gap-2"
          >
            <X className="h-4 w-4" />
            {loading ? "Annulation..." : "Annuler la réservation"}
          </Button>
        )}
        {booking.status === "CANCELLED" && (
          <p className="text-sm text-red-500 w-full text-center">
            Réservation annulée
          </p>
        )}
        {booking.status === "COMPLETED" && (
          <p className="text-sm text-green-500 w-full text-center">
            Réservation terminée
          </p>
        )}
      </CardFooter>
    </Card>
  );
}
