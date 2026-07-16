// app/dashboard/bookings/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from "@tanstack/react-table";
import { motion } from "framer-motion";
import {
  ArrowUpDown,
  Car,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  PlayCircle,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { bookingApi } from "@/lib/booking-api";
import { Booking } from "@/types";

const STATUS_CONFIG: Record<
  string,
  { label: string; icon: React.ElementType; color: string; bg: string }
> = {
  PENDING: {
    label: "En attente",
    icon: Clock,
    color: "text-yellow-600",
    bg: "bg-yellow-50",
  },
  CONFIRMED: {
    label: "Confirmé",
    icon: CheckCircle2,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  ONGOING: {
    label: "En cours",
    icon: PlayCircle,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  COMPLETED: {
    label: "Terminé",
    icon: CheckCircle2,
    color: "text-emerald-700",
    bg: "bg-emerald-50",
  },
  CANCELLED: {
    label: "Annulé",
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50",
  },
};

function StatusPill({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.PENDING;
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.color}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}

const columnHelper = createColumnHelper<Booking>();

export default function DashboardBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "date_debut", desc: true },
  ]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const data = await bookingApi.getUserBookings();
      setBookings(data || []);
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du chargement des réservations");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    setCancellingId(id);
    try {
      await bookingApi.cancelBooking(id);
      toast.success("Réservation annulée");
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "CANCELLED" } : b)),
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Impossible d'annuler cette réservation",
      );
    } finally {
      setCancellingId(null);
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor((row) => `${row.car?.brand} ${row.car?.model}`, {
        id: "car",
        header: "Véhicule",
        cell: (info) => (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
              <Car className="h-4 w-4 text-slate-500" />
            </div>
            <span className="font-medium text-slate-900">
              {info.getValue()}
            </span>
          </div>
        ),
      }),
      columnHelper.accessor("date_debut", {
        header: "Début",
        cell: (info) => new Date(info.getValue()).toLocaleDateString("fr-FR"),
        sortingFn: "datetime",
      }),
      columnHelper.accessor("date_fin", {
        header: "Fin",
        cell: (info) => new Date(info.getValue()).toLocaleDateString("fr-FR"),
        sortingFn: "datetime",
      }),
      columnHelper.accessor("total_price", {
        header: "Montant",
        cell: (info) => (
          <span className="font-semibold text-amber-600">
            {(info.getValue() || 0).toLocaleString()} €
          </span>
        ),
      }),
      columnHelper.accessor("status", {
        header: "Statut",
        cell: (info) => <StatusPill status={info.getValue()} />,
      }),
      columnHelper.display({
        id: "actions",
        header: "",
        cell: (info) => {
          const booking = info.row.original;
          const cancellable =
            booking.status === "PENDING" || booking.status === "CONFIRMED";
          if (!cancellable) return null;
          return (
            <Button
              variant="ghost"
              size="sm"
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
              disabled={cancellingId === booking.id}
              onClick={() => handleCancel(booking.id)}
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Annuler
            </Button>
          );
        },
      }),
    ],
    [cancellingId],
  );

  const table = useReactTable({
    data: bookings,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-64" />
          <div className="h-96 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes réservations</h1>
        <p className="text-slate-500 mt-1">
          {bookings.length} réservation{bookings.length > 1 ? "s" : ""} au total
        </p>
      </div>

      <Card className="border-slate-200/80">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-base">Historique</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Rechercher un véhicule..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent>
          {bookings.length === 0 ? (
            <p className="text-center text-slate-500 py-12">
              Aucune réservation pour le moment.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr
                        key={headerGroup.id}
                        className="border-b border-slate-200"
                      >
                        {headerGroup.headers.map((header) => (
                          <th
                            key={header.id}
                            className="text-left py-3 px-2 text-slate-500 font-medium select-none"
                          >
                            {header.isPlaceholder ? null : (
                              <button
                                type="button"
                                className={`flex items-center gap-1 ${
                                  header.column.getCanSort()
                                    ? "cursor-pointer hover:text-slate-700"
                                    : ""
                                }`}
                                onClick={header.column.getToggleSortingHandler()}
                                disabled={!header.column.getCanSort()}
                              >
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                                {header.column.getCanSort() && (
                                  <ArrowUpDown className="h-3 w-3 opacity-50" />
                                )}
                              </button>
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {table.getRowModel().rows.map((row, i) => (
                      <motion.tr
                        key={row.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2, delay: i * 0.03 }}
                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id} className="py-3 px-2">
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </td>
                        ))}
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {table.getRowModel().rows.length === 0 && (
                <p className="text-center text-slate-500 py-8">
                  Aucun résultat pour cette recherche.
                </p>
              )}

              {/* ── Pagination ─────────────────────────────── */}
              <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
                <p className="text-sm text-slate-500">
                  Page {table.getState().pagination.pageIndex + 1} sur{" "}
                  {table.getPageCount()}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
