// components/cars/CarCard.tsx
"use client";

import {
  Car as CarIcon,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Users,
  Fuel,
  Settings,
  Gauge,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Car } from "@/types";

interface CarCardProps {
  car: Car;
  onEdit: (car: Car) => void;
  onDelete: (id: number) => void;
}

export function CarCard({ car, onEdit, onDelete }: CarCardProps) {
  const getStatusBadge = () => {
    switch (car.status) {
      case "available":
        return <Badge className="bg-green-500">Disponible</Badge>;
      case "rented":
        return <Badge className="bg-orange-500">Louée</Badge>;
      case "maintenance":
        return <Badge className="bg-red-500">En maintenance</Badge>;
      default:
        return <Badge>{car.status}</Badge>;
    }
  };

  const getTypeLabel = () => {
    const types: Record<string, string> = {
      Sedan: "Berline",
      SUV: "SUV",
      Hatchback: "Compacte",
      Coupe: "Coupé",
      Van: "Van",
      Luxury: "Luxe",
      Electric: "Électrique",
    };
    return types[car.type || ""] || car.type;
  };

  const getTransmissionLabel = () => {
    return car.transmission === "Automatic" ? "Automatique" : "Manuelle";
  };

  const getFuelLabel = () => {
    const fuels: Record<string, string> = {
      Gasoline: "Essence",
      Diesel: "Diesel",
      Electric: "Électrique",
      Hybrid: "Hybride",
    };
    return fuels[car.fuelType || ""] || car.fuelType;
  };

  return (
    <Card
      className={`hover:shadow-lg transition-shadow ${!car.isActive ? "opacity-60" : ""}`}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            <CarIcon className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-lg">
              {car.brand} {car.model}
            </CardTitle>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Image ou placeholder */}
        <div className="h-40 bg-linear-to-br from-slate-200 to-slate-300 rounded-lg flex items-center justify-center overflow-hidden">
          {car.imageUrl ? (
            <img
              src={car.imageUrl}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <CarIcon className="h-12 w-12 text-slate-400" />
          )}
        </div>

        {/* Infos principales */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground">Année</p>
            <p className="font-medium">{car.year}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Prix</p>
            <p className="font-bold text-amber-600">
              {car.pricePerDay}€ <span className="text-xs">/jour</span>
            </p>
          </div>
        </div>

        {/* Caractéristiques */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          {car.type && (
            <div className="flex items-center gap-1">
              <CarIcon className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">{getTypeLabel()}</span>
            </div>
          )}
          {car.transmission && (
            <div className="flex items-center gap-1">
              <Settings className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">
                {getTransmissionLabel()}
              </span>
            </div>
          )}
          {car.fuelType && (
            <div className="flex items-center gap-1">
              <Fuel className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">{getFuelLabel()}</span>
            </div>
          )}
          {car.seats && (
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">{car.seats} places</span>
            </div>
          )}
        </div>

        {/* Description courte */}
        {car.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {car.description}
          </p>
        )}

        {/* Statut actif */}
        <div className="flex items-center gap-2 pt-1">
          {car.isActive ? (
            <span className="flex items-center gap-1 text-xs text-green-600">
              <CheckCircle className="h-3 w-3" /> Actif
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-red-600">
              <XCircle className="h-3 w-3" /> Inactif
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(car)}
          className="gap-1 flex-1"
        >
          <Edit className="h-4 w-4" />
          Modifier
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(car.id)}
          className="gap-1"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
