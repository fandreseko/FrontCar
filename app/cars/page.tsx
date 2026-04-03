// app/cars/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Car,
  Search,
  Filter,
  Calendar,
  Gauge,
  Fuel,
  Users,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import api from "@/lib/api";
import { Car as CarType } from "@/types";
import Navbar from "@/components/layout/Navbar";
import { BookingForm } from "@/components/bookings/booking-form"; // Changé: import BookingForm
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"; // Ajouté pour le modal

export default function CarsPage() {
  const [cars, setCars] = useState<CarType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    brand: "all",
    priceRange: "all",
    transmission: "all",
    fuel: "all",
  });

  useEffect(() => {
    fetchCars();
  }, []);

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
      setLoading(false);
    }
  };

  const handleReserveClick = (car: CarType) => {
    setSelectedCar(car);
    setIsBookingModalOpen(true);
  };

  // Filtrer les voitures
  const filteredCars = cars.filter((car) => {
    if (
      search &&
      !`${car.brand} ${car.model}`.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }

    if (filters.brand !== "all" && car.brand !== filters.brand) {
      return false;
    }

    if (filters.priceRange !== "all") {
      const [min, max] = filters.priceRange.split("-").map(Number);
      if (min && car.pricePerDay < min) return false;
      if (max && car.pricePerDay > max) return false;
    }

    if (
      filters.transmission !== "all" &&
      car.transmission !== filters.transmission
    ) {
      return false;
    }

    if (filters.fuel !== "all" && car.fuelType !== filters.fuel) {
      return false;
    }

    return true;
  });

  const brands = ["all", ...new Set(cars.map((car) => car.brand))];

  const getStatusBadge = (status: string) => {
    if (status === "available") {
      return <Badge className="bg-green-500">Disponible</Badge>;
    }
    return <Badge variant="secondary">Indisponible</Badge>;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-10 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        {/* Hero Section */}
        <div className="bg-linear-to-r from-amber-500 to-amber-600 text-white py-16">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Notre Flotte de Véhicules
              </h1>
              <p className="text-lg text-amber-100 max-w-2xl mx-auto">
                Découvrez notre sélection de voitures premium pour tous vos
                besoins
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-8 sticky top-20 z-10">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par marque ou modèle..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                <Select
                  value={filters.brand}
                  onValueChange={(value) =>
                    value && setFilters({ ...filters, brand: value })
                  }
                >
                  <SelectTrigger className="w-35">
                    <SelectValue placeholder="Marque" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand} value={brand}>
                        {brand === "all" ? "Toutes marques" : brand}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.priceRange}
                  onValueChange={(value) =>
                    value && setFilters({ ...filters, priceRange: value })
                  }
                >
                  <SelectTrigger className="w-35">
                    <SelectValue placeholder="Prix" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous prix</SelectItem>
                    <SelectItem value="0-50">Moins de 50€/jour</SelectItem>
                    <SelectItem value="50-100">50€ - 100€/jour</SelectItem>
                    <SelectItem value="100-200">100€ - 200€/jour</SelectItem>
                    <SelectItem value="200-999">Plus de 200€/jour</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.transmission}
                  onValueChange={(value) =>
                    value && setFilters({ ...filters, transmission: value })
                  }
                >
                  <SelectTrigger className="w-35">
                    <SelectValue placeholder="Transmission" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="Automatic">Automatique</SelectItem>
                    <SelectItem value="Manual">Manuelle</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.fuel}
                  onValueChange={(value) =>
                    value && setFilters({ ...filters, fuel: value })
                  }
                >
                  <SelectTrigger className="w-35">
                    <SelectValue placeholder="Carburant" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="Gasoline">Essence</SelectItem>
                    <SelectItem value="Diesel">Diesel</SelectItem>
                    <SelectItem value="Electric">Électrique</SelectItem>
                    <SelectItem value="Hybrid">Hybride</SelectItem>
                  </SelectContent>
                </Select>

                {(search ||
                  filters.brand !== "all" ||
                  filters.priceRange !== "all" ||
                  filters.transmission !== "all" ||
                  filters.fuel !== "all") && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSearch("");
                      setFilters({
                        brand: "all",
                        priceRange: "all",
                        transmission: "all",
                        fuel: "all",
                      });
                    }}
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Réinitialiser
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Résultats */}
          {filteredCars.length === 0 ? (
            <div className="text-center py-12">
              <Car className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                Aucune voiture trouvée
              </h3>
              <p className="text-gray-500">
                Essayez de modifier vos filtres ou revenez plus tard
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCars.map((car, index) => (
                <motion.div
                  key={car.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group">
                    <div className="relative h-48 bg-linear-to-br from-gray-200 to-gray-300 flex items-center justify-center overflow-hidden">
                      {car.imageUrl ? (
                        <img
                          src={car.imageUrl}
                          alt={`${car.brand} ${car.model}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <Car className="h-16 w-16 text-gray-400" />
                      )}
                      <div className="absolute top-2 right-2">
                        {getStatusBadge(car.status)}
                      </div>
                    </div>

                    <CardHeader>
                      <CardTitle className="text-xl">
                        {car.brand} {car.model}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <Calendar className="h-4 w-4" />
                        <span>{car.year}</span>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Gauge className="h-4 w-4" />
                          <span>
                            {car.transmission === "Automatic"
                              ? "Automatique"
                              : car.transmission === "Manual"
                                ? "Manuelle"
                                : "Non spécifié"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Fuel className="h-4 w-4" />
                          <span>
                            {car.fuelType === "Gasoline"
                              ? "Essence"
                              : car.fuelType === "Diesel"
                                ? "Diesel"
                                : car.fuelType === "Electric"
                                  ? "Électrique"
                                  : car.fuelType === "Hybrid"
                                    ? "Hybride"
                                    : "Non spécifié"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="h-4 w-4" />
                          <span>{car.seats || 5} places</span>
                        </div>
                      </div>
                      <div className="pt-2">
                        <span className="text-2xl font-bold text-amber-600">
                          {car.pricePerDay}€
                        </span>
                        <span className="text-gray-500 text-sm"> /jour</span>
                      </div>
                      {car.description && (
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {car.description}
                        </p>
                      )}
                    </CardContent>

                    <CardFooter>
                      <Button
                        className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold"
                        onClick={() => handleReserveClick(car)}
                      >
                        Réserver maintenant
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {filteredCars.length > 0 && (
            <div className="mt-8 text-center text-sm text-gray-500">
              {filteredCars.length} voiture(s) disponible(s)
            </div>
          )}
        </div>
      </div>

      {/* Modal avec BookingForm */}
      <Dialog open={isBookingModalOpen} onOpenChange={setIsBookingModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Réserver un véhicule</DialogTitle>
            <DialogDescription>
              Complétez le formulaire pour réserver votre véhicule
            </DialogDescription>
          </DialogHeader>
          <BookingForm
            preselectedCarId={selectedCar?.id}
            onSuccess={() => {
              setIsBookingModalOpen(false);
              setSelectedCar(null);
            }}
            onCancel={() => {
              setIsBookingModalOpen(false);
              setSelectedCar(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

// // "use client";

// import { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import {
//   Car,
//   Search,
//   Filter,
//   Calendar,
//   Gauge,
//   Fuel,
//   Users,
// } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Skeleton } from "@/components/ui/skeleton";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { toast } from "sonner";
// import api from "@/lib/api";
// import { Car as CarType } from "@/types";
// import Navbar from "@/components/layout/Navbar";
// import { BookingModal } from "@/components/booking/BookingModal"; // AJOUTÉ

// export default function CarsPage() {
//   const [cars, setCars] = useState<CarType[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState("");
//   // AJOUTÉ - État pour le modal de réservation
//   const [selectedCar, setSelectedCar] = useState<CarType | null>(null);
//   const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
//   const [filters, setFilters] = useState({
//     brand: "all",
//     priceRange: "all",
//     transmission: "all",
//     fuel: "all",
//   });

//   useEffect(() => {
//     fetchCars();
//   }, []);

//   const fetchCars = async () => {
//     try {
//       const response = await api.get("/cars");
//       const availableCars = response.data.filter(
//         (car: CarType) => car.status === "available" && car.isActive === true,
//       );
//       setCars(availableCars);
//     } catch (error) {
//       console.error("Erreur:", error);
//       toast.error("Erreur lors du chargement des voitures");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // AJOUTÉ - Fonction pour ouvrir le modal de réservation
//   const handleReserveClick = (car: CarType) => {
//     setSelectedCar(car);
//     setIsBookingModalOpen(true);
//   };

//   // Filtrer les voitures
//   const filteredCars = cars.filter((car) => {
//     if (
//       search &&
//       !`${car.brand} ${car.model}`.toLowerCase().includes(search.toLowerCase())
//     ) {
//       return false;
//     }

//     if (filters.brand !== "all" && car.brand !== filters.brand) {
//       return false;
//     }

//     if (filters.priceRange !== "all") {
//       const [min, max] = filters.priceRange.split("-").map(Number);
//       if (min && car.pricePerDay < min) return false;
//       if (max && car.pricePerDay > max) return false;
//     }

//     if (
//       filters.transmission !== "all" &&
//       car.transmission !== filters.transmission
//     ) {
//       return false;
//     }

//     if (filters.fuel !== "all" && car.fuelType !== filters.fuel) {
//       return false;
//     }

//     return true;
//   });

//   const brands = ["all", ...new Set(cars.map((car) => car.brand))];

//   const getStatusBadge = (status: string) => {
//     if (status === "available") {
//       return <Badge className="bg-green-500">Disponible</Badge>;
//     }
//     return <Badge variant="secondary">Indisponible</Badge>;
//   };

//   if (loading) {
//     return (
//       <>
//         <Navbar />
//         <div className="max-w-7xl mx-auto px-4 py-8">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {[1, 2, 3, 4, 5, 6].map((i) => (
//               <Card key={i} className="overflow-hidden">
//                 <Skeleton className="h-48 w-full" />
//                 <CardHeader>
//                   <Skeleton className="h-6 w-3/4" />
//                 </CardHeader>
//                 <CardContent>
//                   <Skeleton className="h-4 w-full mb-2" />
//                   <Skeleton className="h-4 w-2/3" />
//                 </CardContent>
//                 <CardFooter>
//                   <Skeleton className="h-10 w-full" />
//                 </CardFooter>
//               </Card>
//             ))}
//           </div>
//         </div>
//       </>
//     );
//   }

//   return (
//     <>
//       <Navbar />
//       <div className="min-h-screen bg-slate-50">
//         {/* Hero Section */}
//         <div className="bg-linear-to-r from-amber-500 to-amber-600 text-white py-16">
//           <div className="max-w-7xl mx-auto px-4">
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="text-center"
//             >
//               <h1 className="text-4xl md:text-5xl font-bold mb-4">
//                 Notre Flotte de Véhicules
//               </h1>
//               <p className="text-lg text-amber-100 max-w-2xl mx-auto">
//                 Découvrez notre sélection de voitures premium pour tous vos
//                 besoins
//               </p>
//             </motion.div>
//           </div>
//         </div>

//         <div className="max-w-7xl mx-auto px-4 py-8">
//           {/* Barre de recherche et filtres */}
//           <div className="bg-white rounded-lg shadow-sm p-4 mb-8 sticky top-20 z-10">
//             <div className="flex flex-col md:flex-row gap-4">
//               <div className="flex-1 relative">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
//                 <Input
//                   placeholder="Rechercher par marque ou modèle..."
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   className="pl-10"
//                 />
//               </div>

//               <div className="flex gap-2 flex-wrap">
//                 <Select
//                   value={filters.brand}
//                   onValueChange={(value) =>
//                     value && setFilters({ ...filters, brand: value })
//                   }
//                 >
//                   <SelectTrigger className="w-35">
//                     <SelectValue placeholder="Marque" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {brands.map((brand) => (
//                       <SelectItem key={brand} value={brand}>
//                         {brand === "all" ? "Toutes marques" : brand}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>

//                 <Select
//                   value={filters.priceRange}
//                   onValueChange={(value) =>
//                     value && setFilters({ ...filters, priceRange: value })
//                   }
//                 >
//                   <SelectTrigger className="w-35">
//                     <SelectValue placeholder="Prix" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">Tous prix</SelectItem>
//                     <SelectItem value="0-50">Moins de 50€/jour</SelectItem>
//                     <SelectItem value="50-100">50€ - 100€/jour</SelectItem>
//                     <SelectItem value="100-200">100€ - 200€/jour</SelectItem>
//                     <SelectItem value="200-999">Plus de 200€/jour</SelectItem>
//                   </SelectContent>
//                 </Select>

//                 <Select
//                   value={filters.transmission}
//                   onValueChange={(value) =>
//                     value && setFilters({ ...filters, transmission: value })
//                   }
//                 >
//                   <SelectTrigger className="w-35">
//                     <SelectValue placeholder="Transmission" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">Toutes</SelectItem>
//                     <SelectItem value="Automatic">Automatique</SelectItem>
//                     <SelectItem value="Manual">Manuelle</SelectItem>
//                   </SelectContent>
//                 </Select>

//                 <Select
//                   value={filters.fuel}
//                   onValueChange={(value) =>
//                     value && setFilters({ ...filters, fuel: value })
//                   }
//                 >
//                   <SelectTrigger className="w-35">
//                     <SelectValue placeholder="Carburant" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">Tous</SelectItem>
//                     <SelectItem value="Gasoline">Essence</SelectItem>
//                     <SelectItem value="Diesel">Diesel</SelectItem>
//                     <SelectItem value="Electric">Électrique</SelectItem>
//                     <SelectItem value="Hybrid">Hybride</SelectItem>
//                   </SelectContent>
//                 </Select>

//                 {(search ||
//                   filters.brand !== "all" ||
//                   filters.priceRange !== "all" ||
//                   filters.transmission !== "all" ||
//                   filters.fuel !== "all") && (
//                   <Button
//                     variant="ghost"
//                     onClick={() => {
//                       setSearch("");
//                       setFilters({
//                         brand: "all",
//                         priceRange: "all",
//                         transmission: "all",
//                         fuel: "all",
//                       });
//                     }}
//                   >
//                     <Filter className="h-4 w-4 mr-2" />
//                     Réinitialiser
//                   </Button>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Résultats */}
//           {filteredCars.length === 0 ? (
//             <div className="text-center py-12">
//               <Car className="h-16 w-16 text-gray-300 mx-auto mb-4" />
//               <h3 className="text-xl font-semibold text-gray-600 mb-2">
//                 Aucune voiture trouvée
//               </h3>
//               <p className="text-gray-500">
//                 Essayez de modifier vos filtres ou revenez plus tard
//               </p>
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//               {filteredCars.map((car, index) => (
//                 <motion.div
//                   key={car.id}
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   transition={{ delay: index * 0.05 }}
//                 >
//                   <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group">
//                     <div className="relative h-48 bg-linear-to-br from-gray-200 to-gray-300 flex items-center justify-center overflow-hidden">
//                       {car.imageUrl ? (
//                         <img
//                           src={car.imageUrl}
//                           alt={`${car.brand} ${car.model}`}
//                           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
//                         />
//                       ) : (
//                         <Car className="h-16 w-16 text-gray-400" />
//                       )}
//                       <div className="absolute top-2 right-2">
//                         {getStatusBadge(car.status)}
//                       </div>
//                     </div>

//                     <CardHeader>
//                       <CardTitle className="text-xl">
//                         {car.brand} {car.model}
//                       </CardTitle>
//                       <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
//                         <Calendar className="h-4 w-4" />
//                         <span>{car.year}</span>
//                       </div>
//                     </CardHeader>

//                     <CardContent className="space-y-3">
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-2 text-sm text-gray-600">
//                           <Gauge className="h-4 w-4" />
//                           <span>
//                             {car.transmission === "Automatic"
//                               ? "Automatique"
//                               : car.transmission === "Manual"
//                                 ? "Manuelle"
//                                 : "Non spécifié"}
//                           </span>
//                         </div>
//                         <div className="flex items-center gap-2 text-sm text-gray-600">
//                           <Fuel className="h-4 w-4" />
//                           <span>
//                             {car.fuelType === "Gasoline"
//                               ? "Essence"
//                               : car.fuelType === "Diesel"
//                                 ? "Diesel"
//                                 : car.fuelType === "Electric"
//                                   ? "Électrique"
//                                   : car.fuelType === "Hybrid"
//                                     ? "Hybride"
//                                     : "Non spécifié"}
//                           </span>
//                         </div>
//                         <div className="flex items-center gap-2 text-sm text-gray-600">
//                           <Users className="h-4 w-4" />
//                           <span>{car.seats || 5} places</span>
//                         </div>
//                       </div>
//                       <div className="pt-2">
//                         <span className="text-2xl font-bold text-amber-600">
//                           {car.pricePerDay}€
//                         </span>
//                         <span className="text-gray-500 text-sm"> /jour</span>
//                       </div>
//                       {car.description && (
//                         <p className="text-sm text-gray-500 line-clamp-2">
//                           {car.description}
//                         </p>
//                       )}
//                     </CardContent>

//                     <CardFooter>
//                       <Button
//                         className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold"
//                         onClick={() => handleReserveClick(car)} // MODIFIÉ - Appelle la fonction de réservation
//                       >
//                         Réserver maintenant
//                       </Button>
//                     </CardFooter>
//                   </Card>
//                 </motion.div>
//               ))}
//             </div>
//           )}

//           {filteredCars.length > 0 && (
//             <div className="mt-8 text-center text-sm text-gray-500">
//               {filteredCars.length} voiture(s) disponible(s)
//             </div>
//           )}
//         </div>
//       </div>

//       {/* AJOUTÉ - Modal de réservation */}
//       {selectedCar && (
//         <BookingModal
//           isOpen={isBookingModalOpen}
//           onClose={() => {
//             setIsBookingModalOpen(false);
//             setSelectedCar(null);
//           }}
//           car={{
//             id: selectedCar.id,
//             brand: selectedCar.brand,
//             model: selectedCar.model,
//             pricePerDay: selectedCar.pricePerDay,
//           }}
//         />
//       )}
//     </>
//   );
// }
