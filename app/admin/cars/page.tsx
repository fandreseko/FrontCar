// app/admin/cars/page.tsx
"use client";

import { useState, useEffect } from "react";
import { CarTable } from "@/components/cars/CarTable";
import { CarForm } from "@/components/cars/CarForm";
import { CarFilters } from "@/components/cars/CarFilters";
import { CarCard } from "@/components/cars/CarCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, LayoutGrid, Table2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Car } from "@/types";

export default function AdminCarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "table">("table");
  const [filters, setFilters] = useState({
    brand: "",
    model: "",
    minPrice: null as number | null,
    maxPrice: null as number | null,
    status: "all",
  });

  // Charger les voitures
  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const response = await api.get("/cars");
      setCars(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des voitures:", error);
      toast.error("Erreur lors du chargement des voitures");
    } finally {
      setLoading(false);
    }
  };

  // Créer ou mettre à jour une voiture
  const handleSave = async (data: any) => {
    try {
      if (editingCar) {
        await api.put(`/cars/${editingCar.id}`, data);
        toast.success("Voiture mise à jour avec succès");
      } else {
        await api.post("/cars", data);
        toast.success("Voiture ajoutée avec succès");
      }
      await fetchCars();
      setShowForm(false);
      setEditingCar(null);
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(
        error?.response?.data?.message || "Erreur lors de l'enregistrement",
      );
      throw error;
    }
  };

  // Supprimer une voiture
  const handleDelete = async (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette voiture ?")) {
      try {
        await api.delete(`/cars/${id}`);
        await fetchCars();
        toast.success("Voiture supprimée avec succès");
      } catch (error: any) {
        console.error("Erreur:", error);
        toast.error(
          error?.response?.data?.message || "Erreur lors de la suppression",
        );
      }
    }
  };

  // Filtrer les voitures
  const filteredCars = cars.filter((car) => {
    if (
      filters.brand &&
      !car.brand.toLowerCase().includes(filters.brand.toLowerCase())
    )
      return false;
    if (
      filters.model &&
      !car.model.toLowerCase().includes(filters.model.toLowerCase())
    )
      return false;
    if (filters.minPrice && car.pricePerDay < filters.minPrice) return false;
    if (filters.maxPrice && car.pricePerDay > filters.maxPrice) return false;
    if (filters.status !== "all" && car.status !== filters.status) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Gestion des voitures</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Gérez votre flotte de véhicules, ajoutez, modifiez ou supprimez des
            voitures.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchCars}
            disabled={loading}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Actualiser
          </Button>
          <Button
            onClick={() => {
              setEditingCar(null);
              setShowForm(!showForm);
            }}
            className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold gap-2"
          >
            <Plus className="h-4 w-4" />
            Ajouter une voiture
          </Button>
        </div>
      </div>

      {/* Formulaire d'ajout/édition */}
      {showForm && (
        <CarForm
          car={editingCar}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingCar(null);
          }}
        />
      )}

      {/* Filtres */}
      <CarFilters
        filters={filters}
        onFilterChange={(key, value) =>
          setFilters({ ...filters, [key]: value })
        }
        onReset={() =>
          setFilters({
            brand: "",
            model: "",
            minPrice: null,
            maxPrice: null,
            status: "all",
          })
        }
      />

      {/* Vue: Tableau ou Grille */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {filteredCars.length} voiture(s) affichée(s)
          </span>
        </div>
        <div className="flex items-center gap-1 border rounded-lg p-1">
          <Button
            variant={viewMode === "table" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("table")}
            className="h-8 px-3"
          >
            <Table2 className="h-4 w-4 mr-1" />
            Tableau
          </Button>
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("grid")}
            className="h-8 px-3"
          >
            <LayoutGrid className="h-4 w-4 mr-1" />
            Grille
          </Button>
        </div>
      </div>

      {/* Contenu selon le mode d'affichage */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
          <p className="mt-4 text-muted-foreground">
            Chargement des voitures...
          </p>
        </div>
      ) : viewMode === "table" ? (
        <CarTable
          cars={filteredCars}
          onEdit={(car) => {
            setEditingCar(car);
            setShowForm(true);
          }}
          onDelete={handleDelete}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              onEdit={(car) => {
                setEditingCar(car);
                setShowForm(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Message si aucune voiture */}
      {!loading && filteredCars.length === 0 && (
        <div className="text-center py-12 bg-muted/20 rounded-lg">
          <p className="text-muted-foreground">Aucune voiture trouvée.</p>
          <Button
            variant="link"
            onClick={() => {
              setFilters({
                brand: "",
                model: "",
                minPrice: null,
                maxPrice: null,
                status: "all",
              });
            }}
            className="mt-2"
          >
            Réinitialiser les filtres
          </Button>
        </div>
      )}
    </div>
  );
}
