// components/admin/bookings-table.tsx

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
  type ColumnFiltersState,
  type SortingState,
} from "@tanstack/react-table";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconLoader,
  IconX,
  IconCheck,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Booking, BookingStatus } from "@/types";
import api from "@/lib/api";
import { toast } from "sonner";

const STATUS_BADGE: Record<BookingStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  ONGOING: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmé",
  ONGOING: "En cours",
  COMPLETED: "Terminé",
  CANCELLED: "Annulé",
};

export function BookingsTable({ data: initialData }: { data: Booking[] }) {
  const [data, setData] = React.useState(initialData);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setFilters] = React.useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const updateStatus = async (id: number, status: BookingStatus) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      setData((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      toast.success("Statut mis à jour");
    } catch {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const cancelBooking = async (id: number) => {
    try {
      await api.delete(`/bookings/${id}/cancel`, { data: {} });
      setData((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "CANCELLED" } : b)),
      );
      toast.success("Réservation annulée");
    } catch {
      toast.error("Erreur lors de l'annulation");
    }
  };

  const columns: ColumnDef<Booking>[] = [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          #{row.original.id}
        </span>
      ),
    },
    {
      accessorKey: "client",
      header: "Client",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-sm">
            {row.original.client.full_name}
          </div>
          <div className="text-xs text-muted-foreground">
            {row.original.client.email}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "car",
      header: "Voiture",
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.car.brand} {row.original.car.model}
        </span>
      ),
    },
    {
      accessorKey: "date_debut",
      header: "Dates",
      cell: ({ row }) => (
        <div className="text-sm">
          <div>
            {new Date(row.original.date_debut).toLocaleDateString("fr-FR")}
          </div>
          <div className="text-muted-foreground">
            → {new Date(row.original.date_fin).toLocaleDateString("fr-FR")}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "total_price",
      header: () => <div className="text-right">Montant</div>,
      cell: ({ row }) => (
        <div className="text-right font-semibold text-amber-600">
          ${row.original.total_price.toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => (
        <Badge
          className={`${STATUS_BADGE[row.original.status]} border-0 text-xs`}
        >
          {row.original.status === "COMPLETED" ||
          row.original.status === "CONFIRMED" ? (
            <IconCircleCheckFilled className="size-3 mr-1" />
          ) : (
            <IconLoader className="size-3 mr-1" />
          )}
          {STATUS_LABEL[row.original.status]}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const b = row.original;
        return (
          <div className="flex items-center gap-1">
            {b.status === "PENDING" && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-green-600 hover:text-green-700 hover:bg-green-50"
                onClick={() => updateStatus(b.id, "CONFIRMED")}
              >
                <IconCheck className="size-3.5" />
              </Button>
            )}
            {b.status === "CONFIRMED" && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                onClick={() => updateStatus(b.id, "ONGOING")}
              >
                En cours
              </Button>
            )}
            {b.status === "ONGOING" && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                onClick={() => updateStatus(b.id, "COMPLETED")}
              >
                Terminer
              </Button>
            )}
            {!["CANCELLED", "COMPLETED"].includes(b.status) && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={() => cancelBooking(b.id)}
              >
                <IconX className="size-3.5" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters, pagination },
    onSortingChange: setSorting,
    onColumnFiltersChange: setFilters,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Filtres */}
      <div className="flex items-center gap-3 px-4 lg:px-6">
        <Input
          placeholder="Rechercher un client..."
          className="max-w-xs h-8"
          onChange={(e) =>
            table.getColumn("client")?.setFilterValue(e.target.value)
          }
        />
        <Select
          onValueChange={(v) =>
            table.getColumn("status")?.setFilterValue(v === "ALL" ? "" : v)
          }
        >
          <SelectTrigger className="w-40 h-8" size="sm">
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous</SelectItem>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted">
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {h.isPlaceholder
                      ? null
                      : flexRender(h.column.columnDef.header, h.getContext())}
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
                  data-state={row.getIsSelected() && "selected"}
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
                  className="h-24 text-center text-muted-foreground"
                >
                  Aucune réservation trouvée.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 lg:px-6">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredRowModel().rows.length} réservation(s)
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label className="text-sm">Lignes par page</Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(v) => table.setPageSize(Number(v))}
            >
              <SelectTrigger size="sm" className="w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 50].map((n) => (
                  <SelectItem key={n} value={`${n}`}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} /{" "}
            {table.getPageCount()}
          </span>
          <div className="flex items-center gap-1">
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
  );
}
