// hooks/useRevenueData.ts
import { useEffect, useState } from "react";
import api from "@/lib/api";

interface RevenueDataPoint {
  date: string;
  revenue: number;
  bookings: number;
}

export function useRevenueData() {
  const [data, setData] = useState<RevenueDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRevenueData();
  }, []);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      // Appel à ton API pour récupérer les stats de revenus
      const response = await api.get("/bookings/stats/revenue");

      // Si ton API retourne déjà les données formatées
      if (response.data && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        // Sinon, on transforme les données des réservations
        const bookingsResponse = await api.get("/bookings");
        let bookings = [];

        if (Array.isArray(bookingsResponse.data)) {
          bookings = bookingsResponse.data;
        } else if (bookingsResponse.data?.data) {
          bookings = bookingsResponse.data.data;
        }

        // Transformer les données pour le graphique
        const revenueByDate = processBookingsForRevenue(bookings);
        setData(revenueByDate);
      }
    } catch (error) {
      console.error("Erreur chargement revenus:", error);
      setError("Impossible de charger les données");
      // Données de démo si erreur
      setData(generateDemoData());
    } finally {
      setLoading(false);
    }
  };

  const processBookingsForRevenue = (bookings: any[]): RevenueDataPoint[] => {
    const revenueMap = new Map<string, { revenue: number; bookings: number }>();

    // Grouper par date
    bookings.forEach((booking) => {
      const date = new Date(booking.date_debut || booking.created_at);
      const dateKey = date.toISOString().split("T")[0];

      const existing = revenueMap.get(dateKey) || { revenue: 0, bookings: 0 };
      revenueMap.set(dateKey, {
        revenue: existing.revenue + (booking.total_price || 0),
        bookings: existing.bookings + 1,
      });
    });

    // Convertir en tableau et trier par date
    const result = Array.from(revenueMap.entries())
      .map(([date, values]) => ({
        date,
        revenue: values.revenue,
        bookings: values.bookings,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return result;
  };

  const generateDemoData = (): RevenueDataPoint[] => {
    const data: RevenueDataPoint[] = [];
    const today = new Date();

    for (let i = 90; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      data.push({
        date: dateStr,
        revenue: Math.floor(Math.random() * 5000) + 1000,
        bookings: Math.floor(Math.random() * 10) + 1,
      });
    }

    return data;
  };

  return { data, loading, error };
}
