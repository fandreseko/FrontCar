// components/bookings/booking-form.tsx
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarIcon, Car, ChevronLeft, Info } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import {
  Smartphone,
  Landmark,
  DollarSign,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import api from "@/lib/api";
import { PaymentMethod, Car as CarType } from "@/types";
import { paymentApi } from "@/lib/payment-api";

// ── Schema réservation ─────────────────────────────────────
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
  .refine((data) => data.dateFin > data.dateDebut, {
    message: "La date de fin doit être après la date de début",
    path: ["dateFin"],
  })
  .refine(
    (data) => {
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

// ── Méthodes de paiement ──────────────────────────────────
const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  icon: React.ReactNode;
  needsReference: boolean;
  hint: string;
  placeholder: string;
}[] = [
  {
    value: "MOBILE_MONEY",
    label: "Mobile Money",
    icon: <Smartphone className="h-6 w-6" />,
    needsReference: true,
    hint: "Effectuez le virement Mobile Money puis entrez la référence reçue par SMS.",
    placeholder: "Ex: TXN-20240101-XXXXXX",
  },
  {
    value: "BANK",
    label: "Virement bancaire",
    icon: <Landmark className="h-6 w-6" />,
    needsReference: true,
    hint: "Effectuez le virement bancaire puis entrez la référence de votre reçu.",
    placeholder: "Ex: REF-BANQUE-XXXXXXXX",
  },
  {
    value: "CASH",
    label: "Espèces",
    icon: <DollarSign className="h-6 w-6" />,
    needsReference: false,
    hint: "Vous paierez directement en agence. Un agent vous contactera.",
    placeholder: "",
  },
];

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
  const [totalPrice, setTotalPrice] = useState(0);
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // ── Étape : booking ou payment ────────────────────────────
  const [step, setStep] = useState<"booking" | "payment">("booking");
  const [createdBooking, setCreatedBooking] = useState<any>(null);

  // ── Paiement state ────────────────────────────────────────
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("MOBILE_MONEY");
  const [paymentReference, setPaymentReference] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { carId: preselectedCarId },
  });

  const selectedCarId = watch("carId");
  const dateDebut = watch("dateDebut");
  const dateFin = watch("dateFin");

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    if (selectedCarId && cars.length > 0) {
      const car = cars.find((c) => c.id === selectedCarId);
      setSelectedCar(car || null);
    }
  }, [selectedCarId, cars]);

  useEffect(() => {
    if (selectedCar && dateDebut && dateFin) {
      const days = Math.ceil(
        (dateFin.getTime() - dateDebut.getTime()) / (1000 * 60 * 60 * 24),
      );
      setTotalPrice(selectedCar.pricePerDay * days);
    }
  }, [selectedCar, dateDebut, dateFin]);

  const fetchCars = async () => {
    try {
      const response = await api.get("/cars");
      const availableCars = response.data.filter(
        (car: CarType) => car.status === "available" && car.isActive === true,
      );
      setCars(availableCars);
    } catch (error) {
      toast.error("Erreur lors du chargement des voitures");
    } finally {
      setLoadingCars(false);
    }
  };

  const days =
    dateDebut && dateFin
      ? Math.ceil(
          (dateFin.getTime() - dateDebut.getTime()) / (1000 * 60 * 60 * 24),
        )
      : 0;

  // ── ÉTAPE 1 : Créer la réservation ────────────────────────
  const onCreateBooking = async (data: BookingFormData) => {
    setLoading(true);
    try {
      const response = await api.post("/bookings", {
        carId: data.carId,
        dateDebut: format(data.dateDebut, "yyyy-MM-dd"),
        dateFin: format(data.dateFin, "yyyy-MM-dd"),
        note: data.note,
      });

      setCreatedBooking(response.data);
      toast.success("Réservation créée ! Procédez au paiement.");
      setStep("payment");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Erreur lors de la réservation",
      );
    } finally {
      setLoading(false);
    }
  };

  // ── ÉTAPE 2 : Soumettre le paiement ───────────────────────
  // ⚠️ On ne confirme PLUS le booking ici
  // C'est l'admin qui valide le paiement → booking auto-confirmé côté backend
  const onSubmitPayment = async () => {
    if (!createdBooking) return;

    const selectedMethodConfig = PAYMENT_METHODS.find(
      (m) => m.value === paymentMethod,
    )!;

    // Vérifier la référence si nécessaire
    if (selectedMethodConfig.needsReference && !paymentReference.trim()) {
      toast.error("Référence de paiement requise", {
        description: `Entrez la référence reçue pour votre ${selectedMethodConfig.label}`,
      });
      return;
    }

    setLoading(true);
    try {
      await paymentApi.createPayment({
        bookingId: createdBooking.id,
        method: paymentMethod,
        paymentReference: paymentReference.trim() || undefined,
      });

      setSubmitted(true);
      toast.success("Paiement soumis !", {
        description:
          "L'admin va vérifier votre référence. Vous recevrez un email de confirmation.",
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Erreur lors du paiement");
    } finally {
      setLoading(false);
    }
  };

  // ── Écran final après soumission ──────────────────────────
  if (submitted) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="pt-10 pb-8 flex flex-col items-center gap-5 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <div>
            <h3 className="text-xl font-semibold">Demande envoyée !</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-sm">
              Votre réservation et votre référence de paiement ont été soumises.
              L'admin va vérifier et vous recevrez un email de confirmation.
            </p>
          </div>
          <div className="bg-amber-50 w-full p-4 rounded-lg text-sm text-amber-700 text-left space-y-1">
            <p className="font-medium">Récapitulatif</p>
            <p>
              Voiture : {selectedCar?.brand} {selectedCar?.model}
            </p>
            <p>
              Période : {dateDebut && format(dateDebut, "dd/MM/yyyy")} →{" "}
              {dateFin && format(dateFin, "dd/MM/yyyy")}
            </p>
            <p>Montant : {totalPrice.toLocaleString()} Ar</p>
            <p>
              Mode de paiement :{" "}
              {PAYMENT_METHODS.find((m) => m.value === paymentMethod)?.label}
            </p>
          </div>
          <Button
            onClick={() => {
              reset();
              setStep("booking");
              setCreatedBooking(null);
              setPaymentReference("");
              setSubmitted(false);
              setTotalPrice(0);
              onSuccess?.();
            }}
            className="w-full bg-amber-500 hover:bg-amber-600"
          >
            Retour à mes réservations
          </Button>
        </CardContent>
      </Card>
    );
  }

  // ── ÉTAPE 2 : Formulaire paiement ─────────────────────────
  if (step === "payment" && createdBooking) {
    const selectedMethodConfig = PAYMENT_METHODS.find(
      (m) => m.value === paymentMethod,
    )!;

    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <Button
            variant="ghost"
            size="sm"
            className="w-fit -ml-2 mb-2"
            onClick={() => {
              setStep("booking");
              setCreatedBooking(null);
              setPaymentReference("");
            }}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Retour
          </Button>
          <CardTitle>Paiement de la réservation</CardTitle>
          <CardDescription>
            Soumettez votre référence de paiement pour confirmer
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* ── Récap réservation ───────────────────────── */}
          <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Réservation</span>
              <span className="font-mono">#{createdBooking.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Véhicule</span>
              <span className="font-medium">
                {selectedCar?.brand} {selectedCar?.model}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Période</span>
              <span>
                {dateDebut && format(dateDebut, "dd/MM/yyyy")} →{" "}
                {dateFin && format(dateFin, "dd/MM/yyyy")}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t">
              <span className="font-medium">Total</span>
              <span className="text-xl font-bold text-amber-600">
                {totalPrice.toLocaleString()} Ar
              </span>
            </div>
          </div>

          {/* ── Sélection méthode ───────────────────────── */}
          <div className="space-y-2">
            <Label>Mode de paiement</Label>
            <div className="grid grid-cols-3 gap-3">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(m.value);
                    setPaymentReference("");
                  }}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all
                    ${
                      paymentMethod === m.value
                        ? "border-amber-500 bg-amber-50 text-amber-700"
                        : "border-muted hover:border-muted-foreground/40"
                    }`}
                >
                  {m.icon}
                  <span className="text-xs font-medium text-center">
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Instruction contextuelle ─────────────────── */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm">
              {selectedMethodConfig.hint}
            </AlertDescription>
          </Alert>

          {/* ── Champ référence ─────────────────────────── */}
          {selectedMethodConfig.needsReference && (
            <div className="space-y-2">
              <Label htmlFor="reference">
                Référence de paiement <span className="text-red-500">*</span>
              </Label>
              <Input
                id="reference"
                placeholder={selectedMethodConfig.placeholder}
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {paymentMethod === "MOBILE_MONEY"
                  ? "Référence reçue par SMS après votre virement"
                  : "Référence figurant sur votre reçu ou relevé bancaire"}
              </p>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setStep("booking");
              setCreatedBooking(null);
              setPaymentReference("");
            }}
            className="flex-1"
            disabled={loading}
          >
            Annuler
          </Button>
          <Button
            onClick={onSubmitPayment}
            disabled={
              loading ||
              (selectedMethodConfig.needsReference && !paymentReference.trim())
            }
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Envoi...
              </>
            ) : (
              "Soumettre le paiement"
            )}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // ── ÉTAPE 1 : Formulaire réservation ──────────────────────
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Nouvelle réservation</CardTitle>
        <CardDescription>
          Choisissez votre véhicule et vos dates
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onCreateBooking)}>
        <CardContent className="space-y-4">
          {/* ── Sélection voiture ───────────────────────── */}
          <div>
            <Label>Véhicule *</Label>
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
                          {car.brand} {car.model} —{" "}
                          {car.pricePerDay.toLocaleString()} Ar/jour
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

          {/* ── Infos voiture sélectionnée ──────────────── */}
          {selectedCar && (
            <div className="bg-muted p-4 rounded-lg text-sm">
              <p className="font-medium text-base">
                {selectedCar.brand} {selectedCar.model}
              </p>
              <div className="grid grid-cols-2 gap-2 mt-2 text-muted-foreground">
                <div>Année : {selectedCar.year}</div>
                <div>Type : {selectedCar.type || "N/A"}</div>
                <div>
                  Transmission :{" "}
                  {selectedCar.transmission === "Automatic"
                    ? "Automatique"
                    : "Manuelle"}
                </div>
                <div>Places : {selectedCar.seats}</div>
              </div>
            </div>
          )}

          {/* ── Dates ───────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-4">
            {/* ── Date de début ───────────────────────────────────── */}
            <div>
              <Label>Date de début *</Label>
              <Popover>
                <PopoverTrigger
                  render={
                    <button
                      type="button"
                      className={cn(
                        "flex items-center justify-start w-full px-3 py-2 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                        !dateDebut && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateDebut
                        ? format(dateDebut, "PPP", { locale: fr })
                        : "Choisir"}
                    </button>
                  }
                />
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
                <PopoverTrigger
                  render={
                    <button
                      type="button"
                      className={cn(
                        "flex items-center justify-start w-full px-3 py-2 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                        !dateFin && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateFin
                        ? format(dateFin, "PPP", { locale: fr })
                        : "Choisir"}
                    </button>
                  }
                />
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
          {/* ── Prix estimé ─────────────────────────────── */}
          {totalPrice > 0 && (
            <div className="bg-amber-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Estimation</span>
                <span className="text-xl font-bold text-amber-600">
                  {totalPrice.toLocaleString()} $
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {selectedCar?.pricePerDay.toLocaleString()} Ar/jour × {days}{" "}
                jours
              </p>
            </div>
          )}

          {/* ── Note ────────────────────────────────────── */}
          <div>
            <Label htmlFor="note">Note (optionnelle)</Label>
            <Textarea
              id="note"
              placeholder="Informations complémentaires..."
              {...register("note")}
              rows={2}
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
            className="bg-amber-500 hover:bg-amber-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Création...
              </>
            ) : (
              "Continuer vers le paiement"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
