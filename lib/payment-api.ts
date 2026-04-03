// lib/payment-api.ts
import api from "./api";
import type {
  Payment,
  PaymentCreateRequest,
  PaymentUpdateStatusRequest,
} from "@/types";

export const paymentApi = {
  // ── CLIENT : soumettre un paiement avec référence ────────
  createPayment: async (data: PaymentCreateRequest): Promise<Payment> => {
    const response = await api.post("/payments", {
      bookingId: data.bookingId,
      method: data.method,
      paymentReference: data.paymentReference ?? null,
    });
    return response.data;
  },

  // ── CLIENT : voir ses paiements ──────────────────────────
  getMyPayments: async (): Promise<Payment[]> => {
    const response = await api.get("/payments/me");
    return response.data;
  },

  // ── ADMIN : voir tous les paiements ─────────────────────
  getAllPayments: async (): Promise<Payment[]> => {
    const response = await api.get("/payments");
    return response.data;
  },

  // ── ADMIN : valider ou rejeter un paiement ───────────────
  updatePaymentStatus: async (
    id: number,
    data: PaymentUpdateStatusRequest,
  ): Promise<Payment> => {
    const response = await api.put(`/payments/${id}/status`, {
      status: data.status,
      transactionId: data.transactionId ?? null,
      adminNote: data.adminNote ?? null,
    });
    return response.data;
  },

  // ── ADMIN : revenue total ────────────────────────────────
  getRevenue: async (): Promise<{ totalRevenue: number }> => {
    const response = await api.get("/payments/revenue");
    return response.data;
  },
};
