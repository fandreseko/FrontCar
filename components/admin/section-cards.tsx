// components/admin/section-cards.tsx
"use client";

import { useEffect, useState } from "react";
import {
  IconCar,
  IconCalendar,
  IconCreditCard,
  IconClock,
  IconTrendingUp,
  IconTrendingDown,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import api from "@/lib/api";

export function SectionCards() {
  const [stats, setStats] = useState({
    totalCars: 0,
    available: 0,
    totalBookings: 0,
    pending: 0,
    confirmed: 0,
    ongoing: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [carsRes, bookingsRes] = await Promise.all([
        api.get("/cars"),
        api.get("/bookings"),
      ]);

      let cars = [];
      if (Array.isArray(carsRes.data)) {
        cars = carsRes.data;
      } else if (carsRes.data?.data) {
        cars = carsRes.data.data;
      }

      let bookings = [];
      if (Array.isArray(bookingsRes.data)) {
        bookings = bookingsRes.data;
      } else if (bookingsRes.data?.data) {
        bookings = bookingsRes.data.data;
      }

      const completedBookings = bookings.filter(
        (b: any) => b.status === "COMPLETED",
      );
      const totalRevenue = completedBookings.reduce(
        (sum: number, b: any) => sum + (b.totalPrice || b.total_price || 0),
        0,
      );

      setStats({
        totalCars: cars.length,
        available: cars.filter((c: any) => c.status === "available").length,
        totalBookings: bookings.length,
        pending: bookings.filter((b: any) => b.status === "PENDING").length,
        confirmed: bookings.filter((b: any) => b.status === "CONFIRMED").length,
        ongoing: bookings.filter((b: any) => b.status === "ONGOING").length,
        revenue: totalRevenue,
      });
    } catch (error) {
      console.error("Erreur chargement stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      label: "Revenus totaux",
      value: `${stats.revenue.toLocaleString()} €`,
      badge: "+12.5%",
      trend: "up",
      foot1: "En hausse ce mois-ci",
      foot2: "Paiements complétés uniquement",
      icon: IconCreditCard,
    },
    {
      label: "Réservations",
      value: stats.totalBookings.toString(),
      badge: `${stats.pending} en attente`,
      trend: "neutral",
      foot1: `${stats.ongoing} en cours`,
      foot2: `${stats.confirmed} confirmées`,
      icon: IconCalendar,
    },
    {
      label: "Parc automobile",
      value: stats.totalCars.toString(),
      badge: `${stats.available} libres`,
      trend: "up",
      foot1: `${stats.available} disponibles`,
      foot2: `${stats.totalCars - stats.available} en location`,
      icon: IconCar,
    },
    {
      label: "En attente",
      value: stats.pending.toString(),
      badge: stats.pending > 5 ? "Urgent" : "Normal",
      trend: stats.pending > 5 ? "down" : "up",
      foot1: "Réservations à confirmer",
      foot2: "Action requise",
      icon: IconClock,
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="h-32 animate-pulse bg-gray-100" />
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 gap-4 px-4 lg:px-6
      *:data-[slot=card]:shadow-xs
      *:data-[slot=card]:from-primary/5
      *:data-[slot=card]:to-card
      *:data-[slot=card]:bg-linear-to-t
      dark:*:data-[slot=card]:bg-card
      @xl/main:grid-cols-2 @5xl/main:grid-cols-4"
    >
      {cards.map((card) => (
        <Card key={card.label} className="@container/card">
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <card.icon className="size-3.5" />
              {card.label}
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {card.value}
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                {card.trend === "up" ? (
                  <IconTrendingUp className="size-3" />
                ) : card.trend === "down" ? (
                  <IconTrendingDown className="size-3" />
                ) : null}
                {card.badge}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="flex gap-2 font-medium line-clamp-1">
              {card.foot1}
            </div>
            <div className="text-muted-foreground">{card.foot2}</div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

// import {
//   IconCar,
//   IconCalendar,
//   IconCreditCard,
//   IconClock,
//   IconTrendingUp,
//   IconTrendingDown,
// } from "@tabler/icons-react";
// import { Badge } from "@/components/ui/badge";
// import {
//   Card,
//   CardAction,
//   CardDescription,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import api from "@/lib/api";

// async function getDashboardStats() {
//   try {
//     const [carsRes, bookingsRes, revenueRes] = await Promise.all([
//       api.get("/cars"),
//       api.get("/bookings"),
//       api.get("/payments/revenue"),
//     ]);

//     const bookings = bookingsRes.data;
//     const cars = carsRes.data;

//     return {
//       totalCars: cars.length,
//       available: cars.filter((c: any) => c.status === "AVAILABLE").length,
//       totalBookings: bookings.length,
//       pending: bookings.filter((b: any) => b.status === "PENDING").length,
//       confirmed: bookings.filter((b: any) => b.status === "CONFIRMED").length,
//       ongoing: bookings.filter((b: any) => b.status === "ONGOING").length,
//       revenue: revenueRes.data.total_revenue,
//     };
//   } catch {
//     return {
//       totalCars: 0,
//       available: 0,
//       totalBookings: 0,
//       pending: 0,
//       confirmed: 0,
//       ongoing: 0,
//       revenue: 0,
//     };
//   }
// }

// export async function SectionCards() {
//   const stats = await getDashboardStats();

//   const cards = [
//     {
//       label: "Revenus totaux",
//       value: `$${stats.revenue.toLocaleString()}`,
//       badge: "+12.5%",
//       trend: "up",
//       foot1: "En hausse ce mois-ci",
//       foot2: "Paiements complétés uniquement",
//       icon: IconCreditCard,
//     },
//     {
//       label: "Réservations",
//       value: stats.totalBookings.toString(),
//       badge: `${stats.pending} en attente`,
//       trend: "neutral",
//       foot1: `${stats.ongoing} en cours`,
//       foot2: `${stats.confirmed} confirmées`,
//       icon: IconCalendar,
//     },
//     {
//       label: "Parc automobile",
//       value: stats.totalCars.toString(),
//       badge: `${stats.available} libres`,
//       trend: "up",
//       foot1: `${stats.available} disponibles`,
//       foot2: `${stats.totalCars - stats.available} en location`,
//       icon: IconCar,
//     },
//     {
//       label: "En attente",
//       value: stats.pending.toString(),
//       badge: stats.pending > 5 ? "Urgent" : "Normal",
//       trend: stats.pending > 5 ? "down" : "up",
//       foot1: "Réservations à confirmer",
//       foot2: "Action requise",
//       icon: IconClock,
//     },
//   ];

//   return (
//     <div
//       className="grid grid-cols-1 gap-4 px-4 lg:px-6
//       *:data-[slot=card]:shadow-xs
//       *:data-[slot=card]:from-primary/5
//       *:data-[slot=card]:to-card
//       *:data-[slot=card]:bg-linear-to-t
//       dark:*:data-[slot=card]:bg-card
//       @xl/main:grid-cols-2 @5xl/main:grid-cols-4"
//     >
//       {cards.map((card) => (
//         <Card key={card.label} className="@container/card">
//           <CardHeader>
//             <CardDescription className="flex items-center gap-1.5">
//               <card.icon className="size-3.5" />
//               {card.label}
//             </CardDescription>
//             <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
//               {card.value}
//             </CardTitle>
//             <CardAction>
//               <Badge variant="outline">
//                 {card.trend === "up" ? (
//                   <IconTrendingUp className="size-3" />
//                 ) : (
//                   <IconTrendingDown className="size-3" />
//                 )}
//                 {card.badge}
//               </Badge>
//             </CardAction>
//           </CardHeader>
//           <CardFooter className="flex-col items-start gap-1.5 text-sm">
//             <div className="flex gap-2 font-medium line-clamp-1">
//               {card.foot1}
//               {card.trend === "up" ? (
//                 <IconTrendingUp className="size-4" />
//               ) : (
//                 <IconTrendingDown className="size-4" />
//               )}
//             </div>
//             <div className="text-muted-foreground">{card.foot2}</div>
//           </CardFooter>
//         </Card>
//       ))}
//     </div>
//   );
// }
