// app/admin/payments/page.tsx
"use client";

import { useEffect, useState } from "react";
import { PaymentsTable } from "@/components/payments/PaymentTable";
import { paymentApi } from "@/lib/payment-api";
import { Payment } from "@/types";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pending: 0,
    completed: 0,
    failed: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const data = await paymentApi.getAllPayments();
      setPayments(data);
      setStats({
        pending: data.filter((p) => p.status === "PENDING").length,
        completed: data.filter((p) => p.status === "COMPLETED").length,
        failed: data.filter((p) => p.status === "FAILED").length,
        totalRevenue: data
          .filter((p) => p.status === "COMPLETED")
          .reduce((sum, p) => sum + p.amount, 0),
      });
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded" />
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gestion des paiements</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Vérifiez les références et validez ou rejetez les paiements
        </p>
      </div>

      {/* ── Stats rapides ──────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {stats.pending}
          </div>
          <div className="text-sm text-yellow-700 mt-1">En attente</div>
        </div>
        <div className="bg-green-50 border border-green-200 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">
            {stats.completed}
          </div>
          <div className="text-sm text-green-700 mt-1">Validés</div>
        </div>
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
          <div className="text-sm text-red-700 mt-1">Rejetés</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-amber-600">
            {stats.totalRevenue.toLocaleString()} $
          </div>
          <div className="text-sm text-amber-700 mt-1">Revenus validés</div>
        </div>
      </div>

      {/* ── Table ─────────────────────────────────────── */}
      <PaymentsTable data={payments} />
    </div>
  );
}
