// app/cars/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Car,
  Calendar,
  Gauge,
  Fuel,
  Users,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import api from "@/lib/api";
import Navbar from "@/components/layout/Navbar";

interface Car {
  id: number;
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  status: string;
  isActive: boolean;
  imageUrl?: string;
  type?: string;
  transmission?: string;
  fuelType?: string;
  seats?: number;
  description?: string;
  features?: string;
}

export default function CarDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCar();
  }, [params.id]);

  const fetchCar = async () => {
    try {
      const response = await api.get(`/cars/${params.id}`);
      setCar(response.data);
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Voiture non trouvée");
      router.push("/cars");
    } finally {
      setLoading(false);
    }
  };

  const handleReserver = () => {
    if (!car) return;
    router.push(`/bookings/new?carId=${car.id}`);
  };

  const isAvailable = car?.status === "available" && car?.isActive;

  const specs = car
    ? [
        {
          icon: Gauge,
          label: "Transmission",
          value: car.transmission || "Automatique",
        },
        { icon: Fuel, label: "Carburant", value: car.fuelType || "Essence" },
        { icon: Users, label: "Places", value: `${car.seats || 5}` },
        { icon: Car, label: "Type", value: car.type || "Berline" },
      ]
    : [];

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-8">
          <Skeleton className="h-104 w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        </div>
      </>
    );
  }

  if (!car) return null;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="mb-6 gap-2 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid md:grid-cols-5 gap-8 items-start"
          >
            {/* ── Colonne image + specs (3/5) ─────────────────── */}
            <div className="md:col-span-3 space-y-6">
              {/* Hero image avec overlay */}
              <Card className="overflow-hidden border-0 shadow-lg py-0 gap-0">
                <div className="relative h-96">
                  {car.imageUrl ? (
                    <img
                      src={car.imageUrl}
                      alt={`${car.brand} ${car.model}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-linear-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                      <Car className="h-24 w-24 text-slate-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-slate-900/80 via-slate-900/10 to-transparent" />

                  <div className="absolute top-4 right-4">
                    <Badge
                      className={
                        isAvailable
                          ? "bg-green-500 text-white border-0"
                          : "bg-slate-500 text-white border-0"
                      }
                    >
                      {isAvailable ? "Disponible" : "Indisponible"}
                    </Badge>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h1 className="text-3xl font-bold text-white">
                      {car.brand} {car.model}
                    </h1>
                    <div className="flex items-center gap-2 mt-1 text-slate-200">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">{car.year}</span>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Specs en grille */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {specs.map(({ icon: Icon, label, value }) => (
                  <Card key={label} className="border-slate-200/80">
                    <CardContent className="px-4 py-5 flex flex-col items-start gap-2">
                      <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
                        <Icon className="h-4.5 w-4.5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">{label}</p>
                        <p className="font-semibold text-slate-900 text-sm">
                          {value}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Description */}
              <Card className="border-slate-200/80">
                <CardContent className="px-6 py-5">
                  <h3 className="font-semibold text-slate-900 mb-2">
                    Description
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {car.description || "Aucune description disponible."}
                  </p>
                </CardContent>
              </Card>

              {/* Équipements */}
              {car.features && (
                <Card className="border-slate-200/80">
                  <CardContent className="px-6 py-5">
                    <h3 className="font-semibold text-slate-900 mb-3">
                      Équipements
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {car.features.split(",").map((feature, i) => (
                        <Badge
                          key={i}
                          variant="secondary"
                          className="font-normal"
                        >
                          {feature.trim()}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* ── Colonne réservation sticky (2/5) ────────────── */}
            <div className="md:col-span-2 md:sticky md:top-6">
              <Card className="border-slate-200/80 shadow-md">
                <CardContent className="px-6 py-6 space-y-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-bold text-amber-600">
                      {car.pricePerDay.toLocaleString()} €
                    </span>
                    <span className="text-sm text-slate-500">/ jour</span>
                  </div>

                  <Separator />

                  <div className="flex items-start gap-2 text-sm text-slate-500">
                    <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0 text-slate-400" />
                    <p>
                      Paiement sécurisé, confirmation sous 24h après
                      vérification de la référence.
                    </p>
                  </div>

                  <Button
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold"
                    onClick={handleReserver}
                    disabled={!isAvailable}
                  >
                    {isAvailable ? "Réserver maintenant" : "Indisponible"}
                  </Button>

                  {!isAvailable && (
                    <p className="text-xs text-center text-slate-400">
                      Cette voiture est actuellement louée ou désactivée.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
