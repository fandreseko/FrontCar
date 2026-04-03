// components/payments/PaymentForm.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Smartphone,
  Landmark,
  DollarSign,
  Loader2,
  Info,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { paymentApi } from "@/lib/payment-api";
import { PaymentMethod } from "@/types";

// ── Schema de validation ───────────────────────────────────
const paymentSchema = z
  .object({
    method: z.enum(["MOBILE_MONEY", "BANK", "CASH"]),
    paymentReference: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.method === "MOBILE_MONEY" || data.method === "BANK") {
        return data.paymentReference && data.paymentReference.trim().length > 0;
      }
      return true;
    },
    {
      message: "La référence de paiement est obligatoire",
      path: ["paymentReference"],
    },
  );

type PaymentFormData = z.infer<typeof paymentSchema>;

// ── Méthodes de paiement ──────────────────────────────────
const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  icon: React.ReactNode;
  needsReference: boolean;
  hint: string;
  placeholder: string;
}[] = [
  {
    value: "MOBILE_MONEY",
    label: "Mobile Money",
    icon: <Smartphone className="h-6 w-6" />,
    needsReference: true,
    hint: "Effectuez le virement Mobile Money puis entrez la référence reçue par SMS.",
    placeholder: "Ex: TXN-20240101-XXXXXX",
  },
  {
    value: "BANK",
    label: "Virement bancaire",
    icon: <Landmark className="h-6 w-6" />,
    needsReference: true,
    hint: "Effectuez le virement bancaire puis entrez la référence figurant sur votre reçu.",
    placeholder: "Ex: REF-BANQUE-XXXXXXXX",
  },
  {
    value: "CASH",
    label: "Espèces",
    icon: <DollarSign className="h-6 w-6" />,
    needsReference: false,
    hint: "Vous paierez directement en agence. Un agent vous contactera pour confirmer.",
    placeholder: "",
  },
];

interface PaymentFormProps {
  bookingId: number;
  amount: number;
  carName: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function PaymentForm({
  bookingId,
  amount,
  carName,
  onSuccess,
  onCancel,
}: PaymentFormProps) {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("MOBILE_MONEY");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      method: "MOBILE_MONEY",
      paymentReference: "",
    },
  });

  const selectedMethod = PAYMENT_METHODS.find(
    (m) => m.value === paymentMethod,
  )!;

  const onSubmit = async (data: PaymentFormData) => {
    setLoading(true);
    try {
      // ── Soumettre le paiement avec référence ─────────────
      // Le backend va notifier l'admin automatiquement
      // L'admin validera et le booking sera confirmé automatiquement
      await paymentApi.createPayment({
        bookingId,
        method: data.method,
        paymentReference: data.paymentReference?.trim() || undefined,
      });

      setSubmitted(true);
      toast.success("Paiement soumis avec succès !", {
        description:
          "L'admin va vérifier votre référence et confirmer votre réservation.",
      });
    } catch (error: any) {
      console.error("Erreur paiement:", error);
      toast.error(
        error?.response?.data?.message || "Erreur lors de la soumission",
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Écran de confirmation après soumission ────────────────
  if (submitted) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-8 pb-6 flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Paiement soumis !</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Votre référence de paiement a été envoyée à l'admin. Vous recevrez
              un email de confirmation une fois votre paiement vérifié.
            </p>
          </div>
          <div className="bg-amber-50 w-full p-3 rounded-lg text-sm text-amber-700">
            <p className="font-medium">Prochaine étape</p>
            <p>
              L'admin vérifie votre référence et confirme votre réservation.
            </p>
          </div>
          <Button
            onClick={onSuccess}
            className="w-full bg-amber-500 hover:bg-amber-600"
          >
            Retour à mes réservations
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Paiement de la réservation</CardTitle>
        <CardDescription>
          {carName} —{" "}
          <span className="font-bold text-amber-600">
            {amount.toLocaleString()} Ar
          </span>
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-5">
          {/* ── Sélection méthode ───────────────────────── */}
          <div className="space-y-2">
            <Label>Mode de paiement</Label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(m.value);
                    setValue("method", m.value);
                    setValue("paymentReference", "");
                  }}
                  className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all
                    ${
                      paymentMethod === m.value
                        ? "border-amber-500 bg-amber-50 text-amber-700"
                        : "border-muted hover:border-muted-foreground/40"
                    }`}
                >
                  {m.icon}
                  <span className="text-xs font-medium text-center">
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Montant ─────────────────────────────────── */}
          <div className="bg-amber-50 p-4 rounded-lg flex justify-between items-center">
            <span className="font-medium text-sm">Montant à payer</span>
            <span className="text-2xl font-bold text-amber-600">
              {amount.toLocaleString()} Ar
            </span>
          </div>

          {/* ── Instruction contextuelle ─────────────────── */}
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
                placeholder={selectedMethod.placeholder}
                {...register("paymentReference")}
              />
              {errors.paymentReference && (
                <p className="text-sm text-red-500">
                  {errors.paymentReference.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {paymentMethod === "MOBILE_MONEY"
                  ? "Référence reçue par SMS après votre virement"
                  : "Référence figurant sur votre reçu ou relevé bancaire"}
              </p>
            </div>
          )}

          {/* ── Input caché method ───────────────────────── */}
          <input type="hidden" {...register("method")} />
        </CardContent>

        <CardFooter className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
            disabled={loading}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={loading}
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
        </CardFooter>
      </form>
    </Card>
  );
}
