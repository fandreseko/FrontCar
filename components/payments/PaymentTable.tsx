// components/payments/PaymentsTable.tsx
"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconSearch,
  IconCheck,
  IconX,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Payment, PaymentStatus } from "@/types";
import { paymentApi } from "@/lib/payment-api";
import { toast } from "sonner";

// ── Styles statuts ────────────────────────────────────────
const STATUS_STYLES: Record<PaymentStatus, string> = {
  PENDING: "bg-yellow-500",
  COMPLETED: "bg-green-500",
  FAILED: "bg-red-500",
  REFUNDED: "bg-gray-500",
};

const STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: "En attente",
  COMPLETED: "Validé",
  FAILED: "Rejeté",
  REFUNDED: "Remboursé",
};

const METHOD_LABEL: Record<string, string> = {
  MOBILE_MONEY: "Mobile Money",
  BANK: "Virement bancaire",
  CASH: "Espèces",
};

// ── Modal de validation/rejet ─────────────────────────────
interface ValidationModalProps {
  payment: Payment | null;
  action: "validate" | "reject" | null;
  onClose: () => void;
  onConfirm: (
    paymentId: number,
    action: "validate" | "reject",
    transactionId?: string,
    adminNote?: string,
  ) => Promise<void>;
}

function ValidationModal({
  payment,
  action,
  onClose,
  onConfirm,
}: ValidationModalProps) {
  const [transactionId, setTransactionId] = React.useState("");
  const [adminNote, setAdminNote] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  if (!payment || !action) return null;

  const isValidate = action === "validate";

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(
        payment.id,
        action,
        transactionId.trim() || undefined,
        adminNote.trim() || undefined,
      );
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!payment} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isValidate ? "✅ Valider le paiement" : "❌ Rejeter le paiement"}
          </DialogTitle>
          <DialogDescription>
            Paiement #{payment.id} — Réservation #{payment.bookingId} —{" "}
            <span className="font-semibold text-amber-600">
              {payment.amount.toLocaleString()} Ar
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* ── Référence soumise par le client ─────────── */}
          {payment.paymentReference && (
            <div className="bg-amber-50 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">
                Référence soumise par le client
              </p>
              <p className="font-mono font-semibold text-amber-700">
                {payment.paymentReference}
              </p>
            </div>
          )}

          {/* ── Méthode de paiement ─────────────────────── */}
          <div className="bg-muted p-3 rounded-lg text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mode</span>
              <span className="font-medium">
                {METHOD_LABEL[payment.method] || payment.method}
              </span>
            </div>
          </div>

          {/* ── Transaction ID (validation uniquement) ──── */}
          {isValidate && (
            <div className="space-y-2">
              <Label htmlFor="transactionId">
                ID de transaction (optionnel)
              </Label>
              <Input
                id="transactionId"
                placeholder="Ex: TXN-CONFIRMED-XXXX"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Référence interne de confirmation si disponible
              </p>
            </div>
          )}

          {/* ── Note admin ──────────────────────────────── */}
          <div className="space-y-2">
            <Label htmlFor="adminNote">
              Note {isValidate ? "(optionnelle)" : "(raison du rejet)"}
              {!isValidate && <span className="text-red-500"> *</span>}
            </Label>
            <Textarea
              id="adminNote"
              placeholder={
                isValidate
                  ? "Message pour le client..."
                  : "Raison du rejet (référence incorrecte, montant erroné...)"
              }
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Annuler
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={loading || (!isValidate && !adminNote.trim())}
            className={
              isValidate
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }
          >
            {loading
              ? "Traitement..."
              : isValidate
                ? "Confirmer la validation"
                : "Confirmer le rejet"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Table principale ──────────────────────────────────────
export function PaymentsTable({ data: initialData }: { data: Payment[] }) {
  const [data, setData] = React.useState(initialData);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  // ── Modal state ───────────────────────────────────────────
  const [selectedPayment, setSelectedPayment] = React.useState<Payment | null>(
    null,
  );
  const [modalAction, setModalAction] = React.useState<
    "validate" | "reject" | null
  >(null);

  const openModal = (payment: Payment, action: "validate" | "reject") => {
    setSelectedPayment(payment);
    setModalAction(action);
  };

  const closeModal = () => {
    setSelectedPayment(null);
    setModalAction(null);
  };

  // ── Valider ou rejeter un paiement ────────────────────────
  const handleUpdateStatus = async (
    paymentId: number,
    action: "validate" | "reject",
    transactionId?: string,
    adminNote?: string,
  ) => {
    try {
      const updated = await paymentApi.updatePaymentStatus(paymentId, {
        status: action === "validate" ? "COMPLETED" : "FAILED",
        transactionId,
        adminNote,
      });

      setData((prev) =>
        prev.map((p) => (p.id === paymentId ? { ...p, ...updated } : p)),
      );

      toast.success(
        action === "validate"
          ? "Paiement validé — réservation confirmée et email envoyé au client ✅"
          : "Paiement rejeté — client notifié par email ❌",
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Erreur lors de la mise à jour",
      );
      throw error;
    }
  };

  // ── Filtre statut ─────────────────────────────────────────
  const filtered = React.useMemo(
    () =>
      statusFilter === "ALL"
        ? data
        : data.filter((p) => p.status === statusFilter),
    [data, statusFilter],
  );

  // ── Stats rapides ─────────────────────────────────────────
  const stats = React.useMemo(
    () => ({
      pending: data.filter((p) => p.status === "PENDING").length,
      completed: data.filter((p) => p.status === "COMPLETED").length,
      failed: data.filter((p) => p.status === "FAILED").length,
    }),
    [data],
  );

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs font-mono">
          #{row.original.id}
        </span>
      ),
    },
    {
      accessorKey: "bookingId",
      header: "Réservation",
      cell: ({ row }) => (
        <span className="text-sm font-medium">#{row.original.bookingId}</span>
      ),
    },
    {
      accessorKey: "amount",
      header: "Montant",
      cell: ({ row }) => (
        <div className="font-bold text-amber-600">
          {row.original.amount?.toLocaleString() || 0} Ar
        </div>
      ),
    },
    {
      accessorKey: "method",
      header: "Mode",
      cell: ({ row }) => (
        <span className="text-sm">
          {METHOD_LABEL[row.original.method] || row.original.method}
        </span>
      ),
    },
    {
      // ── NOUVEAU : référence soumise par le client ──────
      accessorKey: "paymentReference",
      header: "Référence client",
      cell: ({ row }) =>
        row.original.paymentReference ? (
          <span className="font-mono text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded">
            {row.original.paymentReference}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => (
        <Badge className={STATUS_STYLES[row.original.status]}>
          {STATUS_LABEL[row.original.status]}
        </Badge>
      ),
    },
    {
      // ── NOUVEAU : note admin ───────────────────────────
      accessorKey: "adminNote",
      header: "Note admin",
      cell: ({ row }) =>
        row.original.adminNote ? (
          <span className="text-xs text-muted-foreground max-w-32 truncate block">
            {row.original.adminNote}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {new Date(row.original.createdAt).toLocaleDateString("fr-FR")}
        </span>
      ),
    },
    {
      // ── NOUVEAU : actions admin ────────────────────────
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const payment = row.original;
        if (payment.status !== "PENDING") {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-green-600 hover:text-green-700 hover:bg-green-50 gap-1"
              onClick={() => openModal(payment, "validate")}
            >
              <IconCheck className="size-3.5" />
              Valider
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-red-500 hover:text-red-600 hover:bg-red-50 gap-1"
              onClick={() => openModal(payment, "reject")}
            >
              <IconX className="size-3.5" />
              Rejeter
            </Button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, globalFilter, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <>
      <div className="flex flex-col gap-4">
        {/* ── Filtres rapides statut ───────────────────── */}
        <div className="flex items-center gap-2 px-4 lg:px-6 flex-wrap">
          {(
            [
              ["ALL", "Tous", data.length],
              ["PENDING", "En attente", stats.pending],
              ["COMPLETED", "Validés", stats.completed],
              ["FAILED", "Rejetés", stats.failed],
            ] as [string, string, number][]
          ).map(([val, label, count]) => (
            <button
              key={val}
              onClick={() => setStatusFilter(val)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5
                ${
                  statusFilter === val
                    ? "bg-slate-900 text-white"
                    : "bg-muted text-muted-foreground hover:bg-slate-200"
                }`}
            >
              {label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs
                  ${statusFilter === val ? "bg-white/20" : "bg-background"}`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* ── Alerte paiements en attente ──────────────── */}
        {stats.pending > 0 && (
          <div className="mx-4 lg:mx-6 bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-center justify-between">
            <p className="text-sm text-yellow-800 font-medium">
              🔔 {stats.pending} paiement(s) en attente de vérification
            </p>
            <Button
              size="sm"
              variant="outline"
              className="text-yellow-700 border-yellow-300 hover:bg-yellow-100 h-7 text-xs"
              onClick={() => setStatusFilter("PENDING")}
            >
              Voir
            </Button>
          </div>
        )}

        {/* ── Barre de recherche ───────────────────────── */}
        <div className="flex items-center gap-3 px-4 lg:px-6">
          <div className="relative flex-1 max-w-sm">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              className="pl-9 h-8"
              value={globalFilter ?? ""}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
          </div>
          <div className="ml-auto text-xs text-muted-foreground">
            {table.getFilteredRowModel().rows.length} résultat(s)
          </div>
        </div>

        {/* ── Table ───────────────────────────────────── */}
        <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
          <Table>
            <TableHeader className="bg-muted">
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((h) => (
                    <TableHead key={h.id}>
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className={
                      row.original.status === "PENDING"
                        ? "bg-yellow-50/40 hover:bg-yellow-50"
                        : "hover:bg-muted/50"
                    }
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-32 text-center text-muted-foreground"
                  >
                    Aucun paiement trouvé.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* ── Pagination ──────────────────────────────── */}
        <div className="flex items-center justify-between px-4 lg:px-6 pb-2">
          <div className="text-sm text-muted-foreground">
            {table.getFilteredRowModel().rows.length} paiement(s)
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label className="text-sm">Lignes</Label>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(v) => table.setPageSize(Number(v))}
              >
                <SelectTrigger className="w-16 h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[10, 20, 50].map((n) => (
                    <SelectItem key={n} value={`${n}`}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <span className="text-sm">
              Page {table.getState().pagination.pageIndex + 1} /{" "}
              {Math.max(1, table.getPageCount())}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <IconChevronsLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <IconChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <IconChevronRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <IconChevronsRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modal validation/rejet ───────────────────── */}
      <ValidationModal
        payment={selectedPayment}
        action={modalAction}
        onClose={closeModal}
        onConfirm={handleUpdateStatus}
      />
    </>
  );
}
