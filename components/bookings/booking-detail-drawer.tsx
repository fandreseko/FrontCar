// components/bookings/booking-detail-drawer.tsx
"use client";

import * as React from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, Car, CreditCard, X } from "lucide-react";
import { Booking, BookingStatus } from "@/types";
import { BookingStatusBadge } from "./booking-status-badge";
import api from "@/lib/api";
import { toast } from "sonner";

interface BookingDetailDrawerProps {
  booking: Booking;
  children: React.ReactNode;
  onUpdate?: (id: number, status: BookingStatus) => void;
}

const STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  ONGOING: "En cours",
  COMPLETED: "Terminée",
  CANCELLED: "Annulée",
};

export function BookingDetailDrawer({
  booking,
  children,
  onUpdate,
}: BookingDetailDrawerProps) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [currentStatus, setCurrentStatus] = React.useState(booking.status);

  const handleStatusChange = async (newStatus: BookingStatus) => {
    if (newStatus === currentStatus) return;

    setLoading(true);
    try {
      const response = await api.put(`/bookings/${booking.id}/status`, {
        status: newStatus,
      });

      if (response.data) {
        setCurrentStatus(newStatus);
        if (onUpdate) {
          onUpdate(booking.id, newStatus);
        }
        toast.success(`Réservation ${STATUS_LABEL[newStatus].toLowerCase()}`);
      }
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(
        error?.response?.data?.message || "Erreur lors de la mise à jour",
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getTotalDays = () => {
    const debut = new Date(booking.date_debut);
    const fin = new Date(booking.date_fin);
    return Math.ceil((fin.getTime() - debut.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent className="max-h-[90vh]">
        <div className="mx-auto w-full max-w-2xl">
          <DrawerHeader className="relative">
            <DrawerTitle className="text-2xl font-bold">
              Réservation #{booking.id}
            </DrawerTitle>
            <DrawerDescription>
              Détails complets de la réservation
            </DrawerDescription>
            <DrawerClose className="absolute right-4 top-4">
              <Button variant="ghost" size="icon">
                <X className="h-4 w-4" />
              </Button>
            </DrawerClose>
          </DrawerHeader>

          <div className="px-6 space-y-6">
            {/* Statut */}
            <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
              <span className="font-medium">Statut actuel</span>
              <BookingStatusBadge
                status={currentStatus}
                onStatusChange={handleStatusChange}
              />
            </div>

            {/* Client */}
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <User className="h-4 w-4" />
                Informations client
              </h3>
              <div className="grid grid-cols-2 gap-4 pl-6">
                <div>
                  <p className="text-sm text-muted-foreground">Nom complet</p>
                  <p className="font-medium">{booking.client.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{booking.client.email}</p>
                </div>
                {booking.client.phone && (
                  <div>
                    <p className="text-sm text-muted-foreground">Téléphone</p>
                    <p className="font-medium">{booking.client.phone}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Véhicule */}
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Car className="h-4 w-4" />
                Véhicule réservé
              </h3>
              <div className="pl-6">
                <p className="font-medium text-lg">
                  {booking.car.brand} {booking.car.model}
                </p>
              </div>
            </div>

            {/* Dates */}
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Période de location
              </h3>
              <div className="grid grid-cols-2 gap-4 pl-6">
                <div>
                  <p className="text-sm text-muted-foreground">Date de début</p>
                  <p className="font-medium">
                    {formatDate(booking.date_debut)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date de fin</p>
                  <p className="font-medium">{formatDate(booking.date_fin)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Durée</p>
                  <p className="font-medium">{getTotalDays()} jours</p>
                </div>
              </div>
            </div>

            {/* Prix */}
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Informations financières
              </h3>
              <div className="pl-6">
                <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                  <span className="font-medium">Montant total</span>
                  <span className="text-2xl font-bold text-amber-600">
                    {booking?.total_price?.toLocaleString() || 0} €
                  </span>
                </div>
              </div>
            </div>

            {/* Note */}
            {booking.note && (
              <div className="space-y-3">
                <h3 className="font-semibold">Note</h3>
                <div className="pl-6">
                  <p className="text-sm text-muted-foreground">
                    {booking.note}
                  </p>
                </div>
              </div>
            )}

            {/* Annulation */}
            {booking.cancel_reason && (
              <div className="space-y-3">
                <h3 className="font-semibold text-red-600">
                  Motif d'annulation
                </h3>
                <div className="pl-6">
                  <p className="text-sm text-red-600">
                    {booking.cancel_reason}
                  </p>
                </div>
              </div>
            )}
          </div>

          <DrawerFooter className="flex flex-row justify-end gap-3">
            <DrawerClose asChild>
              <Button variant="outline">Fermer</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

// "use client";
// import { Booking, BookingStatus } from "@/types";
// import {
//   Drawer,
//   DrawerClose,
//   DrawerContent,
//   DrawerDescription,
//   DrawerFooter,
//   DrawerHeader,
//   DrawerTitle,
//   DrawerTrigger,
// } from "@/components/ui/drawer";
// import { Button } from "@/components/ui/button";
// import { Separator } from "@/components/ui/separator";
// import { Badge } from "@/components/ui/badge";
// import { BookingStatusBadge } from "./booking-status-badge";
// import { useIsMobile } from "@/hooks/use-mobile";
// import {
//   IconUser,
//   IconCar,
//   IconCalendar,
//   IconCurrencyDollar,
//   IconNotes,
//   IconCheck,
//   IconPlayerPlay,
//   IconFlag,
//   IconX,
// } from "@tabler/icons-react";
// import api from "@/lib/api";
// import { toast } from "sonner";
// import { useState } from "react";

// interface Props {
//   booking: Booking;
//   onUpdate: (id: number, status: BookingStatus) => void;
//   children: React.ReactNode;
// }

// export function BookingDetailDrawer({
//   booking: initial,
//   onUpdate,
//   children,
// }: Props) {
//   const isMobile = useIsMobile();
//   const [booking, setBooking] = useState(initial);
//   const [loading, setLoading] = useState(false);

//   const days = Math.ceil(
//     (new Date(booking.date_fin).getTime() -
//       new Date(booking.date_debut).getTime()) /
//       (1000 * 60 * 60 * 24),
//   );

//   const handleStatus = async (status: BookingStatus) => {
//     setLoading(true);
//     try {
//       await api.put(`/bookings/${booking.id}/status`, { status });
//       setBooking((prev) => ({ ...prev, status }));
//       onUpdate(booking.id, status);
//       toast.success("Statut mis à jour");
//     } catch {
//       toast.error("Erreur lors de la mise à jour");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCancel = async () => {
//     setLoading(true);
//     try {
//       await api.delete(`/bookings/${booking.id}/cancel`, {
//         data: { cancel_reason: "Annulé par l'administrateur" },
//       });
//       setBooking((prev) => ({ ...prev, status: "CANCELLED" }));
//       onUpdate(booking.id, "CANCELLED");
//       toast.success("Réservation annulée");
//     } catch {
//       toast.error("Erreur lors de l'annulation");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Drawer direction={isMobile ? "bottom" : "right"}>
//       <DrawerTrigger asChild>{children}</DrawerTrigger>
//       <DrawerContent>
//         <DrawerHeader className="gap-1">
//           <DrawerTitle>Réservation #{booking.id}</DrawerTitle>
//           <DrawerDescription>
//             Créée le {new Date(booking.created_at).toLocaleDateString("fr-FR")}
//           </DrawerDescription>
//         </DrawerHeader>

//         <div className="flex flex-col gap-5 overflow-y-auto px-4 text-sm">
//           {/* Statut actuel */}
//           <div className="flex items-center justify-between">
//             <span className="text-muted-foreground">Statut actuel</span>
//             <BookingStatusBadge status={booking.status} />
//           </div>

//           <Separator />

//           {/* Client */}
//           <div className="flex flex-col gap-3">
//             <div className="flex items-center gap-2 font-medium">
//               <IconUser className="size-4 text-muted-foreground" />
//               Informations client
//             </div>
//             <div className="grid grid-cols-2 gap-y-2 text-sm ml-6">
//               <span className="text-muted-foreground">Nom</span>
//               <span className="font-medium">{booking.client.full_name}</span>
//               <span className="text-muted-foreground">Email</span>
//               <span className="text-blue-600">{booking.client.email}</span>
//               {booking.client.phone && (
//                 <>
//                   <span className="text-muted-foreground">Téléphone</span>
//                   <span>{booking.client.phone}</span>
//                 </>
//               )}
//             </div>
//           </div>

//           <Separator />

//           {/* Voiture */}
//           <div className="flex flex-col gap-3">
//             <div className="flex items-center gap-2 font-medium">
//               <IconCar className="size-4 text-muted-foreground" />
//               Voiture réservée
//             </div>
//             <div className="grid grid-cols-2 gap-y-2 text-sm ml-6">
//               <span className="text-muted-foreground">Véhicule</span>
//               <span className="font-medium">
//                 {booking.car.brand} {booking.car.model}
//               </span>
//             </div>
//           </div>

//           <Separator />

//           {/* Dates */}
//           <div className="flex flex-col gap-3">
//             <div className="flex items-center gap-2 font-medium">
//               <IconCalendar className="size-4 text-muted-foreground" />
//               Période de location
//             </div>
//             <div className="grid grid-cols-2 gap-y-2 text-sm ml-6">
//               <span className="text-muted-foreground">Début</span>
//               <span>
//                 {new Date(booking.date_debut).toLocaleDateString("fr-FR")}
//               </span>
//               <span className="text-muted-foreground">Fin</span>
//               <span>
//                 {new Date(booking.date_fin).toLocaleDateString("fr-FR")}
//               </span>
//               <span className="text-muted-foreground">Durée</span>
//               <span className="font-medium">
//                 {days} jour{days > 1 ? "s" : ""}
//               </span>
//             </div>
//           </div>

//           <Separator />

//           {/* Prix */}
//           <div className="flex flex-col gap-3">
//             <div className="flex items-center gap-2 font-medium">
//               <IconCurrencyDollar className="size-4 text-muted-foreground" />
//               Facturation
//             </div>
//             <div className="grid grid-cols-2 gap-y-2 text-sm ml-6">
//               <span className="text-muted-foreground">Prix total</span>
//               <span className="text-lg font-bold text-amber-600">
//                 ${booking.total_price.toLocaleString()}
//               </span>
//               <span className="text-muted-foreground">Par jour</span>
//               <span>${(booking.total_price / days).toFixed(2)}</span>
//             </div>
//           </div>

//           {/* Note */}
//           {booking.note && (
//             <>
//               <Separator />
//               <div className="flex flex-col gap-2">
//                 <div className="flex items-center gap-2 font-medium">
//                   <IconNotes className="size-4 text-muted-foreground" />
//                   Note du client
//                 </div>
//                 <p className="text-muted-foreground text-sm ml-6 italic">
//                   "{booking.note}"
//                 </p>
//               </div>
//             </>
//           )}

//           {/* Raison annulation */}
//           {booking.cancel_reason && (
//             <>
//               <Separator />
//               <div className="flex flex-col gap-2">
//                 <div className="flex items-center gap-2 font-medium text-red-600">
//                   <IconX className="size-4" />
//                   Raison d'annulation
//                 </div>
//                 <p className="text-muted-foreground text-sm ml-6">
//                   {booking.cancel_reason}
//                 </p>
//               </div>
//             </>
//           )}

//           <Separator />

//           {/* Actions statut */}
//           {!["CANCELLED", "COMPLETED"].includes(booking.status) && (
//             <div className="flex flex-col gap-2">
//               <span className="font-medium text-sm">Changer le statut</span>
//               <div className="flex flex-wrap gap-2">
//                 {booking.status === "PENDING" && (
//                   <Button
//                     size="sm"
//                     disabled={loading}
//                     className="bg-blue-600 hover:bg-blue-700 text-white"
//                     onClick={() => handleStatus("CONFIRMED")}
//                   >
//                     <IconCheck className="size-3.5 mr-1" /> Confirmer
//                   </Button>
//                 )}
//                 {booking.status === "CONFIRMED" && (
//                   <Button
//                     size="sm"
//                     disabled={loading}
//                     className="bg-purple-600 hover:bg-purple-700 text-white"
//                     onClick={() => handleStatus("ONGOING")}
//                   >
//                     <IconPlayerPlay className="size-3.5 mr-1" /> Démarrer
//                   </Button>
//                 )}
//                 {booking.status === "ONGOING" && (
//                   <Button
//                     size="sm"
//                     disabled={loading}
//                     className="bg-green-600 hover:bg-green-700 text-white"
//                     onClick={() => handleStatus("COMPLETED")}
//                   >
//                     <IconFlag className="size-3.5 mr-1" /> Terminer
//                   </Button>
//                 )}
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   disabled={loading}
//                   className="text-red-600 border-red-200 hover:bg-red-50"
//                   onClick={handleCancel}
//                 >
//                   <IconX className="size-3.5 mr-1" /> Annuler
//                 </Button>
//               </div>
//             </div>
//           )}
//         </div>

//         <DrawerFooter>
//           <DrawerClose asChild>
//             <Button variant="outline">Fermer</Button>
//           </DrawerClose>
//         </DrawerFooter>
//       </DrawerContent>
//     </Drawer>
//   );
// }
