// components/cars/CarFilters.tsx
"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Search, X } from "lucide-react";

interface CarFiltersProps {
  filters: {
    brand: string;
    model: string;
    minPrice: number | null;
    maxPrice: number | null;
    status: string;
  };
  onFilterChange: (key: string, value: any) => void;
  onReset: () => void;
}

export function CarFilters({
  filters,
  onFilterChange,
  onReset,
}: CarFiltersProps) {
  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="brand">Marque</Label>
            <Input
              id="brand"
              placeholder="Toyota, BMW, ..."
              value={filters.brand}
              onChange={(e) => onFilterChange("brand", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="model">Modèle</Label>
            <Input
              id="model"
              placeholder="Camry, X5, ..."
              value={filters.model}
              onChange={(e) => onFilterChange("model", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="minPrice">Prix min (€)</Label>
            <Input
              id="minPrice"
              type="number"
              placeholder="0"
              value={filters.minPrice || ""}
              onChange={(e) =>
                onFilterChange(
                  "minPrice",
                  e.target.value ? parseInt(e.target.value) : null,
                )
              }
            />
          </div>
          <div>
            <Label htmlFor="maxPrice">Prix max (€)</Label>
            <Input
              id="maxPrice"
              type="number"
              placeholder="500"
              value={filters.maxPrice || ""}
              onChange={(e) =>
                onFilterChange(
                  "maxPrice",
                  e.target.value ? parseInt(e.target.value) : null,
                )
              }
            />
          </div>
          <div>
            <Label htmlFor="status">Statut</Label>
            <select
              id="status"
              value={filters.status}
              onChange={(e) => onFilterChange("status", e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">Tous</option>
              <option value="AVAILABLE">Disponible</option>
              <option value="RENTED">Louée</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Réinitialiser
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
