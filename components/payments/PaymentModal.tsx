// components/payments/PaymentModal.tsx
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Smartphone, Landmark, DollarSign, Loader2, Info } from "lucide-react";
import { toast } from "sonner";
import { paymentApi } from "@/lib/payment-api";
import { PaymentMethod } from "@/types";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: {
    id: number;
    total_price: number;
    car?: {
      brand: string;
      model: string;
    };
  };
  onSuccess?: () => void;
}

// ── CORRECTION : CARD → BANK ──────────────────────────────
const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  icon: React.ReactNode;
  needsReference: boolean;
  hint: string;
}[] = [
  {
    value: "MOBILE_MONEY",
    label: "Mobile Money",
    icon: <Smartphone className="h-5 w-5" />,
    needsReference: true,
    hint: "Effectuez le virement puis entrez la référence reçue par SMS",
  },
  {
    value: "BANK",
    label: "Virement bancaire",
    icon: <Landmark className="h-5 w-5" />,
    needsReference: true,
    hint: "Effectuez le virement puis entrez la référence figurant sur votre reçu bancaire",
  },
  {
    value: "CASH",
    label: "Espèces",
    icon: <DollarSign className="h-5 w-5" />,
    needsReference: false,
    hint: "Vous paierez directement en agence. Un agent vous contactera pour confirmer.",
  },
];

export function PaymentModal({
  isOpen,
  onClose,
  booking,
  onSuccess,
}: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>("MOBILE_MONEY");
  const [paymentReference, setPaymentReference] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedMethod = PAYMENT_METHODS.find((m) => m.value === method)!;

  const handlePayment = async () => {
    // Vérifier la référence si nécessaire
    if (selectedMethod.needsReference && !paymentReference.trim()) {
      toast.error("Référence de paiement requise", {
        description: `Veuillez entrer la référence reçue pour votre ${selectedMethod.label}`,
      });
      return;
    }

    setLoading(true);
    try {
      await paymentApi.createPayment({
        bookingId: booking.id,
        method,
        paymentReference: paymentReference.trim() || undefined,
      });

      toast.success("Paiement soumis avec succès !", {
        description:
          "Votre référence a été envoyée. L'admin va vérifier et confirmer votre réservation.",
      });

      onClose();
      onSuccess?.();
    } catch (error: any) {
      console.error("Erreur paiement:", error);
      toast.error("Erreur lors de la soumission", {
        description: error.response?.data?.message || "Réessayez plus tard",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPaymentReference("");
    setMethod("MOBILE_MONEY");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Paiement de la réservation</DialogTitle>
          <DialogDescription>
            {booking.car?.brand} {booking.car?.model} —{" "}
            <span className="font-semibold text-amber-600">
              {booking.total_price?.toLocaleString()} Ar
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* ── Sélection méthode ───────────────────────── */}
          <div className="space-y-2">
            <Label>Mode de paiement</Label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    setMethod(m.value);
                    setPaymentReference("");
                  }}
                  className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all text-center
                    ${
                      method === m.value
                        ? "border-amber-500 bg-amber-50 text-amber-700"
                        : "border-muted hover:border-muted-foreground/40"
                    }`}
                >
                  {m.icon}
                  <span className="text-xs font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Montant ─────────────────────────────────── */}
          <div className="bg-amber-50 p-4 rounded-lg flex justify-between items-center">
            <span className="font-medium text-sm">Montant à payer</span>
            <span className="text-2xl font-bold text-amber-600">
              {booking.total_price?.toLocaleString()} Ar
            </span>
          </div>

          {/* ── Instruction ─────────────────────────────── */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm">
              {selectedMethod.hint}
            </AlertDescription>
          </Alert>

          {/* ── Champ référence ─────────────────────────── */}
          {selectedMethod.needsReference && (
            <div className="space-y-2">
              <Label htmlFor="paymentReference">
                Référence de paiement <span className="text-red-500">*</span>
              </Label>
              <Input
                id="paymentReference"
                placeholder={
                  method === "MOBILE_MONEY"
                    ? "Ex: TXN-20240101-XXXXXX"
                    : "Ex: REF-BANQUE-XXXXXXXX"
                }
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {method === "MOBILE_MONEY"
                  ? "Référence reçue par SMS après votre virement Mobile Money"
                  : "Référence figurant sur votre reçu ou relevé bancaire"}
              </p>
            </div>
          )}

          {/* ── Boutons ─────────────────────────────────── */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              onClick={handlePayment}
              disabled={
                loading ||
                (selectedMethod.needsReference && !paymentReference.trim())
              }
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Envoi...
                </>
              ) : (
                "Soumettre le paiement"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
