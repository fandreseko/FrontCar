// components/booking/BookingModal.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";
import { DatePicker } from "./DatePicker";
import { bookingApi } from "@/lib/booking-api";
import { toast } from "sonner";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  car: {
    id: number;
    brand: string;
    model: string;
    pricePerDay: number;
  };
}

export function BookingModal({ isOpen, onClose, car }: BookingModalProps) {
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [totalPrice, setTotalPrice] = useState(0);

  const calculateTotalPrice = () => {
    if (startDate && endDate) {
      const days = Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
      );
      return days * car.pricePerDay;
    }
    return 0;
  };

  useEffect(() => {
    if (startDate && endDate) {
      const total = calculateTotalPrice();
      setTotalPrice(total);
      checkAvailability();
    }
  }, [startDate, endDate]);

  const checkAvailability = async () => {
    if (!startDate || !endDate) return;

    setChecking(true);
    try {
      const result = await bookingApi.checkAvailability(
        car.id,
        startDate,
        endDate,
      );
      setIsAvailable(result.available);
      if (!result.available) {
        toast.error("Ces dates ne sont pas disponibles", {
          description: "Veuillez choisir d'autres dates",
        });
      }
    } catch (error) {
      console.error("Erreur vérification:", error);
      setIsAvailable(false);
    } finally {
      setChecking(false);
    }
  };

  const handleBooking = async () => {
    if (!startDate || !endDate) {
      toast.error("Veuillez sélectionner les dates");
      return;
    }

    if (!isAvailable) {
      toast.error("Ces dates ne sont pas disponibles");
      return;
    }

    setLoading(true);
    try {
      const booking = await bookingApi.createBooking({
        carId: car.id,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalPrice: totalPrice,
      });

      toast.success("Réservation créée avec succès !", {
        description: `Votre réservation #${booking.id} a été confirmée`,
      });

      onClose();
      // Rediriger vers la page des réservations
      window.location.href = "/dashboard/bookings";
    } catch (error: any) {
      console.error("Erreur réservation:", error);
      toast.error("Erreur lors de la réservation", {
        description: error.response?.data?.message || "Réessayez plus tard",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Réserver {car.brand} {car.model}
          </DialogTitle>
          <DialogDescription>
            Choisissez vos dates de location
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Date de début</Label>
            <DatePicker
              date={startDate}
              onSelect={setStartDate}
              placeholder="Sélectionner la date de début"
              minDate={new Date()}
            />
          </div>

          <div className="space-y-2">
            <Label>Date de fin</Label>
            <DatePicker
              date={endDate}
              onSelect={setEndDate}
              placeholder="Sélectionner la date de fin"
              disabled={!startDate}
              minDate={
                startDate
                  ? new Date(startDate.getTime() + 86400000)
                  : new Date()
              }
            />
          </div>

          {totalPrice > 0 && (
            <Alert>
              <AlertDescription>
                <div className="flex justify-between items-center">
                  <span>
                    Total pour{" "}
                    {Math.ceil(
                      (endDate!.getTime() - startDate!.getTime()) /
                        (1000 * 60 * 60 * 24),
                    )}{" "}
                    jours :
                  </span>
                  <span className="font-bold text-lg text-amber-600">
                    {totalPrice}€
                  </span>
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  {car.pricePerDay}€ / jour
                </div>
              </AlertDescription>
            </Alert>
          )}

          {isAvailable === false && (
            <Alert variant="destructive">
              <AlertDescription>
                Désolé, ce véhicule n'est pas disponible pour ces dates
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Annuler
            </Button>
            <Button
              onClick={handleBooking}
              disabled={
                !startDate || !endDate || !isAvailable || loading || checking
              }
              className="flex-1 bg-amber-500 hover:bg-amber-600"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Réservation...
                </>
              ) : (
                "Confirmer la réservation"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
