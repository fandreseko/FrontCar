// components/cars/CarTable.tsx
"use client";

import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Edit,
  Trash2,
  Search,
} from "lucide-react";
import { Car } from "@/types";

interface CarTableProps {
  cars: Car[];
  onEdit: (car: Car) => void;
  onDelete: (id: number) => void;
}

export function CarTable({ cars, onEdit, onDelete }: CarTableProps) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const columns = useMemo<ColumnDef<Car>[]>(
    () => [
      { accessorKey: "id", header: "ID", size: 60 },
      { accessorKey: "brand", header: "Marque", size: 100 },
      { accessorKey: "model", header: "Modèle", size: 100 },
      { accessorKey: "year", header: "Année", size: 80 },
      {
        accessorKey: "pricePerDay",
        header: "Prix/jour",
        size: 100,
        cell: ({ getValue }) => (
          <span className="font-bold text-amber-600">
            {getValue<number>()} €
          </span>
        ),
      },
      {
        accessorKey: "type",
        header: "Type",
        size: 100,
        cell: ({ getValue }) => {
          const type = getValue<string>();
          const types: Record<string, string> = {
            Sedan: "Berline",
            SUV: "SUV",
            Hatchback: "Compacte",
            Coupe: "Coupé",
            Van: "Van",
            Luxury: "Luxe",
            Electric: "Électrique",
          };
          return types[type] || type || "-";
        },
      },
      {
        accessorKey: "transmission",
        header: "Transmission",
        size: 100,
        cell: ({ getValue }) => {
          const trans = getValue<string>();
          return trans === "Automatic" ? "Auto" : "Manuelle";
        },
      },
      {
        accessorKey: "fuelType",
        header: "Carburant",
        size: 100,
        cell: ({ getValue }) => {
          const fuel = getValue<string>();
          const fuels: Record<string, string> = {
            Gasoline: "Essence",
            Diesel: "Diesel",
            Electric: "Électrique",
            Hybrid: "Hybride",
          };
          return fuels[fuel] || fuel || "-";
        },
      },
      { accessorKey: "seats", header: "Places", size: 70 },
      {
        accessorKey: "status",
        header: "Statut",
        size: 100,
        cell: ({ getValue }) => {
          const status = getValue<string>();
          const variants: Record<string, string> = {
            available: "bg-green-500",
            rented: "bg-orange-500",
            maintenance: "bg-red-500",
          };
          const labels: Record<string, string> = {
            available: "Disponible",
            rented: "Louée",
            maintenance: "Maintenance",
          };
          return (
            <Badge className={variants[status] || "bg-gray-500"}>
              {labels[status] || status}
            </Badge>
          );
        },
      },
      {
        accessorKey: "isActive",
        header: "Actif",
        size: 70,
        cell: ({ getValue }) => (
          <Badge variant={getValue<boolean>() ? "default" : "secondary"}>
            {getValue<boolean>() ? "Oui" : "Non"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        size: 100,
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(row.original)}
              className="h-8 w-8 p-0"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(row.original.id)}
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete],
  );

  const table = useReactTable({
    data: cars,
    columns,
    state: { globalFilter, pagination },
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: (row, columnId, filterValue) => {
      const search = filterValue.toLowerCase();
      const brand = row.getValue<string>("brand")?.toLowerCase() || "";
      const model = row.getValue<string>("model")?.toLowerCase() || "";
      return brand.includes(search) || model.includes(search);
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher par marque ou modèle..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="text-sm text-muted-foreground">
          Total: {cars.length} voiture(s)
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{ width: header.getSize() }}
                    className="bg-muted/50"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/50">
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
                  className="h-24 text-center"
                >
                  Aucune voiture trouvée.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Page {table.getState().pagination.pageIndex + 1} sur{" "}
            {table.getPageCount()}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">Lignes par page:</span>
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="rounded-md border border-input bg-background px-2 py-1 text-sm"
          >
            {[5, 10, 20, 30, 50].map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                {pageSize}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
