"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarIcon, Car } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import api from "@/lib/api";
import { Car as CarType } from "@/types";

// Correction 1: Schema Zod sans required_error
const bookingSchema = z
  .object({
    carId: z.number().min(1, "Veuillez sélectionner une voiture"),
    dateDebut: z.date({
      message: "Veuillez sélectionner une date de début valide",
    }),
    dateFin: z.date({
      message: "Veuillez sélectionner une date de fin valide",
    }),
    note: z.string().optional(),
  })
  .refine(
    (data) => data.dateDebut !== undefined && data.dateFin !== undefined,
    {
      message: "Veuillez sélectionner les dates",
      path: ["dateDebut"],
    },
  )
  .refine(
    (data) => data.dateFin && data.dateDebut && data.dateFin > data.dateDebut,
    {
      message: "La date de fin doit être après la date de début",
      path: ["dateFin"],
    },
  )
  .refine(
    (data) => {
      if (!data.dateDebut) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return data.dateDebut >= today;
    },
    {
      message: "La date de début ne peut pas être dans le passé",
      path: ["dateDebut"],
    },
  );

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  preselectedCarId?: number;
}

export function BookingForm({
  onSuccess,
  onCancel,
  preselectedCarId,
}: BookingFormProps) {
  const [cars, setCars] = useState<CarType[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCars, setLoadingCars] = useState(true);
  const [totalPrice, setTotalPrice] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      carId: preselectedCarId,
      dateDebut: undefined,
      dateFin: undefined,
    },
  });

  const selectedCarId = watch("carId");
  const dateDebut = watch("dateDebut");
  const dateFin = watch("dateFin");

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    if (selectedCarId && dateDebut && dateFin) {
      calculateTotalPrice();
    }
  }, [selectedCarId, dateDebut, dateFin]);

  const fetchCars = async () => {
    try {
      const response = await api.get("/cars");
      const availableCars = response.data.filter(
        (car: CarType) => car.status === "available" && car.isActive === true,
      );
      setCars(availableCars);
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du chargement des voitures");
    } finally {
      setLoadingCars(false);
    }
  };

  const calculateTotalPrice = async () => {
    if (!selectedCarId || !dateDebut || !dateFin) return;

    const car = cars.find((c) => c.id === selectedCarId);
    if (!car) return;

    const days = Math.ceil(
      (dateFin.getTime() - dateDebut.getTime()) / (1000 * 60 * 60 * 24),
    );
    const total = car.pricePerDay * days;
    setTotalPrice(total);
  };

  const onSubmit = async (data: BookingFormData) => {
    // Correction 2: Vérification que les dates existent
    if (!data.dateDebut || !data.dateFin) {
      toast.error("Veuillez sélectionner les dates");
      return;
    }

    setLoading(true);
    try {
      await api.post("/bookings", {
        carId: data.carId,
        dateDebut: format(data.dateDebut, "yyyy-MM-dd"),
        dateFin: format(data.dateFin, "yyyy-MM-dd"),
        note: data.note,
      });
      toast.success("Réservation effectuée avec succès !");
      reset();
      setTotalPrice(null);
      onSuccess?.();
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(
        error?.response?.data?.message || "Erreur lors de la réservation",
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedCar = cars.find((c) => c.id === selectedCarId);

  // Correction 3: Calcul des jours de manière sécurisée
  const calculateDays = () => {
    if (!dateDebut || !dateFin) return 0;
    return Math.ceil(
      (dateFin.getTime() - dateDebut.getTime()) / (1000 * 60 * 60 * 24),
    );
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Nouvelle réservation</CardTitle>
        <CardDescription>
          Réservez votre véhicule en quelques clics
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {/* Sélection de la voiture */}
          <div>
            <Label htmlFor="carId">Véhicule *</Label>
            <Select
              value={selectedCarId?.toString() || ""}
              onValueChange={(value) =>
                value && setValue("carId", parseInt(value))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Choisissez un véhicule" />
              </SelectTrigger>
              <SelectContent>
                {loadingCars ? (
                  <SelectItem value="loading" disabled>
                    Chargement...
                  </SelectItem>
                ) : (
                  cars.map((car) => (
                    <SelectItem key={car.id} value={car.id.toString()}>
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4" />
                        <span>
                          {car.brand} {car.model} - {car.pricePerDay}€/jour
                        </span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {errors.carId && (
              <p className="text-sm text-red-500 mt-1">
                {errors.carId.message}
              </p>
            )}
          </div>

          {/* Détails de la voiture sélectionnée */}
          {selectedCar && (
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <p className="font-medium">
                {selectedCar.brand} {selectedCar.model}
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Année:</span>{" "}
                  {selectedCar.year}
                </div>
                <div>
                  <span className="text-muted-foreground">Type:</span>{" "}
                  {selectedCar.type || "Non spécifié"}
                </div>
                <div>
                  <span className="text-muted-foreground">Transmission:</span>{" "}
                  {selectedCar.transmission === "Automatic"
                    ? "Automatique"
                    : "Manuelle"}
                </div>
                <div>
                  <span className="text-muted-foreground">Places:</span>{" "}
                  {selectedCar.seats}
                </div>
              </div>
            </div>
          )}

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Date de début *</Label>
              <Popover>
                <PopoverTrigger>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dateDebut && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateDebut
                      ? format(dateDebut, "PPP", { locale: fr })
                      : "Choisir"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateDebut}
                    onSelect={(date) => date && setValue("dateDebut", date)}
                    disabled={(date) => date < new Date()}
                    locale={fr}
                  />
                </PopoverContent>
              </Popover>
              {errors.dateDebut && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.dateDebut.message}
                </p>
              )}
            </div>

            <div>
              <Label>Date de fin *</Label>
              <Popover>
                <PopoverTrigger>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dateFin && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFin
                      ? format(dateFin, "PPP", { locale: fr })
                      : "Choisir"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateFin}
                    onSelect={(date) => date && setValue("dateFin", date)}
                    disabled={(date) => date < (dateDebut || new Date())}
                    locale={fr}
                  />
                </PopoverContent>
              </Popover>
              {errors.dateFin && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.dateFin.message}
                </p>
              )}
            </div>
          </div>

          {/* Prix total */}
          {totalPrice !== null && dateDebut && dateFin && (
            <div className="bg-amber-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total à payer</span>
                <span className="text-2xl font-bold text-amber-600">
                  {totalPrice} €
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {selectedCar?.pricePerDay}€/jour × {calculateDays()} jours
              </p>
            </div>
          )}

          {/* Note */}
          <div>
            <Label htmlFor="note">Note (optionnelle)</Label>
            <Textarea
              id="note"
              placeholder="Informations complémentaires..."
              {...register("note")}
              rows={3}
            />
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
          )}
          <Button
            type="submit"
            disabled={loading || !selectedCarId || !dateDebut || !dateFin}
            className="bg-amber-500 hover:bg-amber-400 text-slate-900"
          >
            {loading ? "Réservation en cours..." : "Confirmer la réservation"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
