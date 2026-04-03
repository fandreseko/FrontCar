// components/cars/CarForm.tsx
"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, CarType, TransmissionType, FuelType, CarStatus } from "@/types";
import { toast } from "sonner";

interface CarFormProps {
  car?: Car | null;
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
}

export function CarForm({ car, onSave, onCancel }: CarFormProps) {
  const [form, setForm] = useState({
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    pricePerDay: 50,
    type: "" as CarType | "",
    transmission: "" as TransmissionType | "",
    fuelType: "" as FuelType | "",
    seats: 5,
    imageUrl: "",
    description: "",
    features: "",
    status: "available" as CarStatus,
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const isEditing = !!car;

  useEffect(() => {
    if (car) {
      setForm({
        brand: car.brand || "",
        model: car.model || "",
        year: car.year || new Date().getFullYear(),
        pricePerDay: car.pricePerDay || 50,
        type: car.type || "",
        transmission: car.transmission || "",
        fuelType: car.fuelType || "",
        seats: car.seats || 5,
        imageUrl: car.imageUrl || "",
        description: car.description || "",
        features: car.features || "",
        status: car.status || "available",
        isActive: car.isActive !== false,
      });
    }
  }, [car]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let dataToSend: any;

      if (isEditing) {
        // MODIFICATION : tous les champs modifiables (y compris status et isActive)
        dataToSend = {
          brand: form.brand,
          model: form.model,
          pricePerDay: form.pricePerDay,
          ...(form.type && { type: form.type }),
          ...(form.transmission && { transmission: form.transmission }),
          ...(form.fuelType && { fuelType: form.fuelType }),
          ...(form.seats && { seats: form.seats }),
          ...(form.imageUrl && { imageUrl: form.imageUrl }),
          ...(form.description && { description: form.description }),
          ...(form.features && { features: form.features }),
          status: form.status,
          isActive: form.isActive,
        };
      } else {
        // CRÉATION : sans status et isActive
        dataToSend = {
          brand: form.brand,
          model: form.model,
          year: form.year,
          pricePerDay: form.pricePerDay,
          ...(form.type && { type: form.type }),
          ...(form.transmission && { transmission: form.transmission }),
          ...(form.fuelType && { fuelType: form.fuelType }),
          ...(form.seats && { seats: form.seats }),
          ...(form.imageUrl && { imageUrl: form.imageUrl }),
          ...(form.description && { description: form.description }),
          ...(form.features && { features: form.features }),
        };
      }

      console.log("Envoi des données:", dataToSend);
      await onSave(dataToSend);
      toast.success(isEditing ? "Voiture mise à jour" : "Voiture ajoutée");
      onCancel();
    } catch (error: any) {
      console.error("Erreur:", error);
      const errorMessage =
        error?.response?.data?.message || "Erreur lors de l'enregistrement";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>
          {isEditing ? "Modifier la voiture" : "Ajouter une voiture"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Marque */}
            <div>
              <Label htmlFor="brand">Marque *</Label>
              <Input
                id="brand"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Toyota"
                required
              />
            </div>

            {/* Modèle */}
            <div>
              <Label htmlFor="model">Modèle *</Label>
              <Input
                id="model"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="Corolla"
                required
              />
            </div>

            {/* Année - UNIQUEMENT création */}
            {!isEditing && (
              <div>
                <Label htmlFor="year">Année *</Label>
                <Input
                  id="year"
                  type="number"
                  min={2000}
                  max={2026}
                  value={form.year}
                  onChange={(e) =>
                    setForm({ ...form, year: parseInt(e.target.value) })
                  }
                  placeholder="2024"
                  required
                />
              </div>
            )}

            {/* Prix */}
            <div>
              <Label htmlFor="pricePerDay">Prix par jour (€) *</Label>
              <Input
                id="pricePerDay"
                type="number"
                min={0}
                step={5}
                value={form.pricePerDay}
                onChange={(e) =>
                  setForm({ ...form, pricePerDay: parseInt(e.target.value) })
                }
                placeholder="50"
                required
              />
            </div>

            {/* Type */}
            <div>
              <Label htmlFor="type">Type de véhicule</Label>
              <Select
                value={form.type || undefined}
                onValueChange={(value) =>
                  value && setForm({ ...form, type: value as CarType })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sedan">Sedan</SelectItem>
                  <SelectItem value="SUV">SUV</SelectItem>
                  <SelectItem value="Hatchback">Hatchback</SelectItem>
                  <SelectItem value="Coupe">Coupé</SelectItem>
                  <SelectItem value="Van">Van</SelectItem>
                  <SelectItem value="Luxury">Luxe</SelectItem>
                  <SelectItem value="Electric">Électrique</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Transmission */}
            <div>
              <Label htmlFor="transmission">Transmission</Label>
              <Select
                value={form.transmission || undefined}
                onValueChange={(value) =>
                  value &&
                  setForm({ ...form, transmission: value as TransmissionType })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Automatic">Automatique</SelectItem>
                  <SelectItem value="Manual">Manuelle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Carburant */}
            <div>
              <Label htmlFor="fuelType">Carburant</Label>
              <Select
                value={form.fuelType || undefined}
                onValueChange={(value) =>
                  value && setForm({ ...form, fuelType: value as FuelType })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Gasoline">Essence</SelectItem>
                  <SelectItem value="Diesel">Diesel</SelectItem>
                  <SelectItem value="Electric">Électrique</SelectItem>
                  <SelectItem value="Hybrid">Hybride</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Places */}
            <div>
              <Label htmlFor="seats">Nombre de places</Label>
              <Input
                id="seats"
                type="number"
                min={1}
                max={15}
                value={form.seats}
                onChange={(e) =>
                  setForm({ ...form, seats: parseInt(e.target.value) })
                }
                placeholder="5"
              />
            </div>

            {/* Status - UNIQUEMENT en modification (pour manager/admin) */}
            {isEditing && (
              <div>
                <Label htmlFor="status">Statut</Label>
                <Select
                  value={form.status}
                  onValueChange={(value) =>
                    value && setForm({ ...form, status: value as CarStatus })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Disponible</SelectItem>
                    <SelectItem value="rented">Louée</SelectItem>
                    <SelectItem value="maintenance">En maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Active - UNIQUEMENT en modification (pour manager/admin) */}
            {isEditing && (
              <div className="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="isActive" className="cursor-pointer">
                  Voiture active
                </Label>
              </div>
            )}

            {/* Image */}
            <div className="md:col-span-2">
              <Label htmlFor="imageUrl">URL de l'image</Label>
              <Input
                id="imageUrl"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Description détaillée de la voiture..."
                rows={3}
              />
            </div>

            {/* Caractéristiques */}
            <div className="md:col-span-2">
              <Label htmlFor="features">
                Caractéristiques (séparées par des virgules)
              </Label>
              <Textarea
                id="features"
                value={form.features}
                onChange={(e) => setForm({ ...form, features: e.target.value })}
                placeholder="Climatisation, GPS, Bluetooth, Caméra de recul..."
                rows={2}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold"
            >
              {loading
                ? "Enregistrement..."
                : isEditing
                  ? "Enregistrer"
                  : "Ajouter"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// // "use client";

// import { useState, useEffect } from "react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Car, CarType, TransmissionType, FuelType } from "@/types";
// import { toast } from "sonner";

// interface CarFormProps {
//   car?: Car | null;
//   onSave: (data: any) => Promise<void>;
//   onCancel: () => void;
// }

// export function CarForm({ car, onSave, onCancel }: CarFormProps) {
//   const [form, setForm] = useState({
//     brand: "",
//     model: "",
//     year: new Date().getFullYear(),
//     pricePerDay: 50,
//     type: "" as CarType | "",
//     transmission: "" as TransmissionType | "",
//     fuelType: "" as FuelType | "",
//     seats: 5,
//     imageUrl: "",
//     description: "",
//     features: "",
//   });

//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     if (car) {
//       setForm({
//         brand: car.brand || "",
//         model: car.model || "",
//         year: car.year || new Date().getFullYear(),
//         pricePerDay: car.pricePerDay || 50,
//         type: car.type || "",
//         transmission: car.transmission || "",
//         fuelType: car.fuelType || "",
//         seats: car.seats || 5,
//         imageUrl: car.imageUrl || "",
//         description: car.description || "",
//         features: car.features || "",
//       });
//     }
//   }, [car]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       // Construction de l'objet exactement comme attendu par le DTO
//       const dataToSend: any = {
//         brand: form.brand,
//         model: form.model,
//         year: form.year,
//         pricePerDay: form.pricePerDay,
//       };

//       // Ajouter les champs optionnels seulement s'ils ont une valeur
//       if (form.type && form.type !== "") dataToSend.type = form.type;
//       if (form.transmission && form.transmission !== "")
//         dataToSend.transmission = form.transmission;
//       if (form.fuelType && form.fuelType !== "")
//         dataToSend.fuelType = form.fuelType;
//       if (form.seats) dataToSend.seats = form.seats;
//       if (form.imageUrl && form.imageUrl !== "")
//         dataToSend.imageUrl = form.imageUrl;
//       if (form.description && form.description !== "")
//         dataToSend.description = form.description;
//       if (form.features && form.features !== "")
//         dataToSend.features = form.features;

//       await onSave(dataToSend);
//       toast.success(car ? "Voiture mise à jour" : "Voiture ajoutée");
//       onCancel();
//     } catch (error: any) {
//       console.error("Erreur:", error);
//       const errorMessage =
//         error?.response?.data?.message || "Erreur lors de l'enregistrement";
//       toast.error(errorMessage);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Card className="mb-6">
//       <CardHeader>
//         <CardTitle>
//           {car ? "Modifier la voiture" : "Ajouter une voiture"}
//         </CardTitle>
//       </CardHeader>
//       <CardContent>
//         <form onSubmit={handleSubmit} className="space-y-4">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {/* Marque - requis */}
//             <div>
//               <Label htmlFor="brand">Marque *</Label>
//               <Input
//                 id="brand"
//                 value={form.brand}
//                 onChange={(e) => setForm({ ...form, brand: e.target.value })}
//                 placeholder="Toyota"
//                 required
//               />
//             </div>

//             {/* Modèle - requis */}
//             <div>
//               <Label htmlFor="model">Modèle *</Label>
//               <Input
//                 id="model"
//                 value={form.model}
//                 onChange={(e) => setForm({ ...form, model: e.target.value })}
//                 placeholder="Corolla"
//                 required
//               />
//             </div>

//             {/* Année - requis */}
//             <div>
//               <Label htmlFor="year">Année *</Label>
//               <Input
//                 id="year"
//                 type="number"
//                 min={2000}
//                 max={2026}
//                 value={form.year}
//                 onChange={(e) =>
//                   setForm({ ...form, year: parseInt(e.target.value) })
//                 }
//                 placeholder="2024"
//                 required
//               />
//             </div>

//             {/* Prix par jour - requis */}
//             <div>
//               <Label htmlFor="pricePerDay">Prix par jour (€) *</Label>
//               <Input
//                 id="pricePerDay"
//                 type="number"
//                 min={0}
//                 step={5}
//                 value={form.pricePerDay}
//                 onChange={(e) =>
//                   setForm({ ...form, pricePerDay: parseInt(e.target.value) })
//                 }
//                 placeholder="50"
//                 required
//               />
//             </div>

//             {/* Type de véhicule - optionnel */}
//             <div>
//               <Label htmlFor="type">Type de véhicule</Label>
//               <Select
//                 value={form.type || undefined}
//                 onValueChange={(value: CarType) =>
//                   setForm({ ...form, type: value })
//                 }
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Sélectionner un type" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Sedan">Sedan</SelectItem>
//                   <SelectItem value="SUV">SUV</SelectItem>
//                   <SelectItem value="Hatchback">Hatchback</SelectItem>
//                   <SelectItem value="Coupe">Coupé</SelectItem>
//                   <SelectItem value="Van">Van</SelectItem>
//                   <SelectItem value="Luxury">Luxe</SelectItem>
//                   <SelectItem value="Electric">Électrique</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             {/* Transmission - optionnel */}
//             <div>
//               <Label htmlFor="transmission">Transmission</Label>
//               <Select
//                 value={form.transmission || undefined}
//                 onValueChange={(value: TransmissionType) =>
//                   setForm({ ...form, transmission: value })
//                 }
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Sélectionner" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Automatic">Automatique</SelectItem>
//                   <SelectItem value="Manual">Manuelle</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             {/* Carburant - optionnel */}
//             <div>
//               <Label htmlFor="fuelType">Carburant</Label>
//               <Select
//                 value={form.fuelType || undefined}
//                 onValueChange={(value: FuelType) =>
//                   setForm({ ...form, fuelType: value })
//                 }
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Sélectionner" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Gasoline">Essence</SelectItem>
//                   <SelectItem value="Diesel">Diesel</SelectItem>
//                   <SelectItem value="Electric">Électrique</SelectItem>
//                   <SelectItem value="Hybrid">Hybride</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             {/* Places - optionnel */}
//             <div>
//               <Label htmlFor="seats">Nombre de places</Label>
//               <Input
//                 id="seats"
//                 type="number"
//                 min={1}
//                 max={15}
//                 value={form.seats}
//                 onChange={(e) =>
//                   setForm({ ...form, seats: parseInt(e.target.value) })
//                 }
//                 placeholder="5"
//               />
//             </div>

//             {/* URL Image - optionnel */}
//             <div className="md:col-span-2">
//               <Label htmlFor="imageUrl">URL de l'image</Label>
//               <Input
//                 id="imageUrl"
//                 value={form.imageUrl}
//                 onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
//                 placeholder="https://images.unsplash.com/..."
//               />
//             </div>

//             {/* Description - optionnel */}
//             <div className="md:col-span-2">
//               <Label htmlFor="description">Description</Label>
//               <Textarea
//                 id="description"
//                 value={form.description}
//                 onChange={(e) =>
//                   setForm({ ...form, description: e.target.value })
//                 }
//                 placeholder="Description détaillée de la voiture..."
//                 rows={3}
//               />
//             </div>

//             {/* Caractéristiques - optionnel */}
//             <div className="md:col-span-2">
//               <Label htmlFor="features">
//                 Caractéristiques (séparées par des virgules)
//               </Label>
//               <Textarea
//                 id="features"
//                 value={form.features}
//                 onChange={(e) => setForm({ ...form, features: e.target.value })}
//                 placeholder="Climatisation, GPS, Bluetooth, Caméra de recul..."
//                 rows={2}
//               />
//             </div>
//           </div>

//           <div className="flex gap-3 pt-4">
//             <Button
//               type="submit"
//               disabled={loading}
//               className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold"
//             >
//               {loading ? "Enregistrement..." : car ? "Enregistrer" : "Ajouter"}
//             </Button>
//             <Button type="button" variant="outline" onClick={onCancel}>
//               Annuler
//             </Button>
//           </div>
//         </form>
//       </CardContent>
//     </Card>
//   );
// }
