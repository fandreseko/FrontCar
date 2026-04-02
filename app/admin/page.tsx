// app/admin/page.tsx
"use client";

import { useEffect, useState } from "react";
import { SectionCards } from "@/components/admin/section-cards";
import { ChartRevenue } from "@/components/admin/chart-revenue";
import { BookingsTable } from "@/components/admin/bookings-table";
import api from "@/lib/api";

// Définir le type pour les données du graphique
interface ChartDataPoint {
  date: string;
  revenue: number;
  bookings: number;
}

export default function AdminPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]); // ← Typage correct
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Récupérer les réservations
      const res = await api.get("/bookings");
      let bookingsData: any[] = [];

      if (Array.isArray(res.data)) {
        bookingsData = res.data;
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        bookingsData = res.data.data;
      }
      const cleanedBookings = bookingsData.map((booking: any) => ({
        ...booking,
        total_price: booking.total_price ?? booking.totalPrice ?? 0, // ← Force une valeur
        totalPrice: booking.totalPrice ?? booking.total_price ?? 0, // ← Force les deux formats
        date_debut: booking.date_debut ?? booking.dateDebut,
        date_fin: booking.date_fin ?? booking.dateFin,
        created_at: booking.created_at ?? booking.createdAt,
        client: {
          ...booking.client,
          full_name:
            booking.client?.full_name ?? booking.client?.fullName ?? "N/A",
        },
      }));

      setBookings(cleanedBookings);

      // Traiter les données pour le graphique
      const map: Record<string, { revenue: number; bookings: number }> = {};

      cleanedBookings.forEach((b: any) => {
        const date = b.createdAt?.slice(0, 10) || b.created_at?.slice(0, 10);
        if (!date) return;

        if (!map[date]) {
          map[date] = { revenue: 0, bookings: 0 };
        }

        map[date].bookings += 1;

        if (b.status === "COMPLETED") {
          map[date].revenue += b.totalPrice || b.total_price || 0;
        }
      });

      const chartDataFormatted: ChartDataPoint[] = Object.entries(map)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, val]) => ({ date, ...val }));

      setChartData(chartDataFormatted);
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-4 lg:px-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded m-4"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <SectionCards />
      <div className="px-4 lg:px-6">
        <ChartRevenue data={chartData} />
      </div>
      <div>
        <div className="px-4 lg:px-6 mb-3">
          <h2 className="text-base font-medium">Réservations récentes</h2>
          <p className="text-sm text-muted-foreground">
            Gérez et suivez toutes les réservations
          </p>
        </div>
        <BookingsTable data={bookings} />
      </div>
    </div>
  );
}

// // app/admin/page.tsx
// import { SectionCards } from "@/components/admin/section-cards";
// import { ChartRevenue } from "@/components/admin/chart-revenue";
// import { BookingsTable } from "@/components/admin/bookings-table";
// import api from "@/lib/api";

// async function getBookings() {
//   try {
//     const res = await api.get("/bookings");
//     // Extraction correcte des données
//     if (Array.isArray(res.data)) {
//       return res.data;
//     }
//     if (res.data?.data && Array.isArray(res.data.data)) {
//       return res.data.data;
//     }
//     return [];
//   } catch (error) {
//     console.error("Erreur getBookings:", error);
//     return [];
//   }
// }

// async function getRevenueChart() {
//   try {
//     const res = await api.get("/bookings");
//     let bookings = [];

//     // Extraction correcte des données
//     if (Array.isArray(res.data)) {
//       bookings = res.data;
//     } else if (res.data?.data && Array.isArray(res.data.data)) {
//       bookings = res.data.data;
//     } else {
//       return [];
//     }

//     // Grouper par date pour le graphique
//     const map: Record<string, { revenue: number; bookings: number }> = {};

//     bookings.forEach((b: any) => {
//       // Utiliser createdAt ou created_at
//       const date = b.createdAt?.slice(0, 10) || b.created_at?.slice(0, 10);
//       if (!date) return;

//       if (!map[date]) {
//         map[date] = { revenue: 0, bookings: 0 };
//       }

//       map[date].bookings += 1;

//       // Ne compter que les réservations complétées pour le revenu
//       if (b.status === "COMPLETED") {
//         map[date].revenue += (b.totalPrice || b.total_price || 0);
//       }
//     });

//     return Object.entries(map)
//       .sort(([a], [b]) => a.localeCompare(b))
//       .map(([date, val]) => ({ date, ...val }));
//   } catch (error) {
//     console.error("Erreur getRevenueChart:", error);
//     return [];
//   }
// }

// export default async function AdminPage() {
//   const [bookings, chartData] = await Promise.all([
//     getBookings(),
//     getRevenueChart(),
//   ]);

//   return (
//     <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
//       {/* Stats cards */}
//       <SectionCards />

//       {/* Graphique revenus */}
//       <div className="px-4 lg:px-6">
//         <ChartRevenue data={chartData} />
//       </div>

//       {/* Table réservations récentes */}
//       <div>
//         <div className="px-4 lg:px-6 mb-3">
//           <h2 className="text-base font-medium">Réservations récentes</h2>
//           <p className="text-sm text-muted-foreground">
//             Gérez et suivez toutes les réservations
//           </p>
//         </div>
//         <BookingsTable data={bookings} />
//       </div>
//     </div>
//   );
// }
// import { SectionCards } from "@/components/admin/section-cards";
// import { ChartRevenue } from "@/components/admin/chart-revenue";
// import { BookingsTable } from "@/components/admin/bookings-table";
// import api from "@/lib/api";

// async function getBookings() {
//   try {
//     const res = await api.get("/bookings");
//     return res.data;
//   } catch {
//     return [];
//   }
// }

// async function getRevenueChart() {
//   try {
//     const res = await api.get("/bookings");
//     const bookings = res.data;

//     // Grouper par date pour le graphique
//     const map: Record<string, { revenue: number; bookings: number }> = {};
//     bookings.forEach((b: any) => {
//       const date = b.created_at?.slice(0, 10);
//       if (!date) return;
//       if (!map[date]) map[date] = { revenue: 0, bookings: 0 };
//       map[date].bookings += 1;
//       if (b.status === "COMPLETED") map[date].revenue += b.total_price;
//     });

//     return Object.entries(map)
//       .sort(([a], [b]) => a.localeCompare(b))
//       .map(([date, val]) => ({ date, ...val }));
//   } catch {
//     return [];
//   }
// }

// export default async function AdminPage() {
//   const [bookings, chartData] = await Promise.all([
//     getBookings(),
//     getRevenueChart(),
//   ]);

//   return (
//     <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
//       {/* Stats cards */}
//       <SectionCards />

//       {/* Graphique revenus */}
//       <div className="px-4 lg:px-6">
//         <ChartRevenue data={chartData} />
//       </div>

//       {/* Table réservations récentes */}
//       <div>
//         <div className="px-4 lg:px-6 mb-3">
//           <h2 className="text-base font-medium">Réservations récentes</h2>
//           <p className="text-sm text-muted-foreground">
//             Gérez et suivez toutes les réservations
//           </p>
//         </div>
//         <BookingsTable data={bookings} />
//       </div>
//     </div>
//   );
// }
