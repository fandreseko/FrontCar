// app/cars/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Car, Calendar, Gauge, Fuel, Users, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
  image_url?: string;
  type?: string;
  transmission?: string;
  fuel_type?: string;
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

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <Skeleton className="h-96 w-full rounded-lg" />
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
            className="mb-6 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-2 gap-8"
          >
            {/* Image */}
            <Card className="overflow-hidden">
              <div className="h-96 bg-linear-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                {car.image_url ? (
                  <img
                    src={car.image_url}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Car className="h-24 w-24 text-gray-400" />
                )}
              </div>
            </Card>

            {/* Infos */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold">
                  {car.brand} {car.model}
                </h1>
                <div className="flex items-center gap-2 mt-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600">{car.year}</span>
                  {car.status === "AVAILABLE" && (
                    <Badge className="bg-green-500 ml-2">Disponible</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <Gauge className="h-5 w-5 text-amber-500 mb-2" />
                    <p className="text-sm text-gray-500">Transmission</p>
                    <p className="font-semibold">
                      {car.transmission || "Automatique"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <Fuel className="h-5 w-5 text-amber-500 mb-2" />
                    <p className="text-sm text-gray-500">Carburant</p>
                    <p className="font-semibold">
                      {car.fuel_type || "Essence"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <Users className="h-5 w-5 text-amber-500 mb-2" />
                    <p className="text-sm text-gray-500">Places</p>
                    <p className="font-semibold">{car.seats || 5}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <Car className="h-5 w-5 text-amber-500 mb-2" />
                    <p className="text-sm text-gray-500">Type</p>
                    <p className="font-semibold">{car.type || "Berline"}</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-600">
                    {car.description || "Aucune description disponible."}
                  </p>
                </CardContent>
              </Card>

              {car.features && (
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Équipements</h3>
                    <div className="flex flex-wrap gap-2">
                      {car.features.split(",").map((feature, i) => (
                        <Badge key={i} variant="secondary">
                          {feature.trim()}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-3xl font-bold text-amber-600">
                    {car.pricePerDay}€
                  </span>
                  <span className="text-gray-500">/jour</span>
                </div>
                <Button
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold"
                  onClick={() => {
                    toast.info("Fonctionnalité à venir", {
                      description: "La réservation sera bientôt disponible",
                    });
                  }}
                >
                  Réserver maintenant
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
