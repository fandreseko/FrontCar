// components/bookings/bookings-table.tsx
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
  IconChevronDown,
  IconSearch,
} from "@tabler/icons-react";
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
import { BookingStatusBadge } from "./booking-status-badge";
import { BookingDetailDrawer } from "./booking-detail-drawer";
import api from "@/lib/api";
import { toast } from "sonner";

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
  const [statusFilter, setStatus] = React.useState("ALL");
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [loading, setLoading] = React.useState(false);

  const handleUpdate = async (id: number, newStatus: BookingStatus) => {
    setLoading(true);
    try {
      const response = await api.put(`/bookings/${id}/status`, {
        status: newStatus,
      });

      if (response.data) {
        setData((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
        );
        toast.success(
          `Réservation ${STATUS_LABEL[newStatus].toLowerCase()} avec succès`,
        );
      }
    } catch (error: any) {
      console.error("Erreur lors de la mise à jour:", error);
      toast.error(
        error?.response?.data?.message ||
          "Erreur lors de la mise à jour du statut",
      );
    } finally {
      setLoading(false);
    }
  };

  // Filtre statut manuel
  const filtered = React.useMemo(
    () =>
      statusFilter === "ALL"
        ? data
        : data.filter((b) => b.status === statusFilter),
    [data, statusFilter],
  );

  const columns: ColumnDef<Booking>[] = [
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
      accessorKey: "client",
      header: "Client",
      filterFn: (row, _, value) => {
        const name = row.original.client?.full_name?.toLowerCase() || "";
        const email = row.original.client?.email?.toLowerCase() || "";
        const searchTerm = value?.toLowerCase() || "";
        return name.includes(searchTerm) || email.includes(searchTerm);
      },
      cell: ({ row }) => (
        <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
          <Button
            variant="link"
            className="px-0 h-auto text-left flex-col items-start gap-0"
          >
            <span className="font-medium text-foreground text-sm">
              {row.original.client?.full_name || "N/A"}
            </span>
            <span className="text-xs text-muted-foreground font-normal">
              {row.original.client?.email || "N/A"}
            </span>
          </Button>
        </BookingDetailDrawer>
      ),
    },
    {
      accessorKey: "car",
      header: "Voiture",
      cell: ({ row }) => (
        <span className="text-sm font-medium">
          {row.original.car?.brand || "?"} {row.original.car?.model || ""}
        </span>
      ),
    },
    {
      accessorKey: "date_debut",
      header: "Dates",
      cell: ({ row }) => {
        const debut = row.original.date_debut
          ? new Date(row.original.date_debut)
          : null;
        const fin = row.original.date_fin
          ? new Date(row.original.date_fin)
          : null;
        const days =
          debut && fin
            ? Math.ceil((fin.getTime() - debut.getTime()) / 86400000)
            : 0;
        return (
          <div className="text-sm">
            <div>{debut ? debut.toLocaleDateString("fr-FR") : "N/A"}</div>
            <div className="text-muted-foreground text-xs">
              → {fin ? fin.toLocaleDateString("fr-FR") : "N/A"}
              {days > 0 && <span className="ml-1 font-medium">({days}j)</span>}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "total_price",
      header: () => <div className="text-right">Montant</div>,
      cell: ({ row }) => (
        <div className="text-right font-bold text-amber-600">
          {row.original.total_price?.toLocaleString() || 0} €
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => (
        <BookingStatusBadge
          status={row.original.status}
          onStatusChange={(newStatus) =>
            handleUpdate(row.original.id, newStatus)
          }
        />
      ),
    },
    {
      id: "payment",
      header: "Paiement",
      cell: ({ row }) => {
        const booking = row.original;
        // Si le statut est confirmé et pas encore payé, montrer le bouton
        if (booking.status === "CONFIRMED") {
          return (
            <Button
              size="sm"
              variant="outline"
              className="text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700"
              onClick={() => {
                // Ouvrir le modal de paiement
                window.dispatchEvent(
                  new CustomEvent("openPayment", { detail: booking }),
                );
              }}
            >
              Payer
            </Button>
          );
        }
        return <span className="text-xs text-muted-foreground">-</span>;
      },
    },
    {
      accessorKey: "created_at",
      header: "Créée le",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.created_at
            ? new Date(row.original.created_at).toLocaleDateString("fr-FR")
            : "N/A"}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-center">Détail</div>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              disabled={loading}
            >
              Voir <IconChevronDown className="size-3 ml-1" />
            </Button>
          </BookingDetailDrawer>
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: filtered,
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

  // Stats rapides
  const stats = React.useMemo(
    () => ({
      pending: data.filter((b) => b.status === "PENDING").length,
      confirmed: data.filter((b) => b.status === "CONFIRMED").length,
      ongoing: data.filter((b) => b.status === "ONGOING").length,
      completed: data.filter((b) => b.status === "COMPLETED").length,
      cancelled: data.filter((b) => b.status === "CANCELLED").length,
    }),
    [data],
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Filtres rapides par statut */}
      <div className="flex items-center gap-2 px-4 lg:px-6 flex-wrap">
        {(
          [
            ["ALL", "Tous", data.length],
            ["PENDING", "En attente", stats.pending],
            ["CONFIRMED", "Confirmés", stats.confirmed],
            ["ONGOING", "En cours", stats.ongoing],
            ["COMPLETED", "Terminés", stats.completed],
            ["CANCELLED", "Annulés", stats.cancelled],
          ] as [string, string, number][]
        ).map(([val, label, count]) => (
          <button
            key={val}
            onClick={() => setStatus(val)}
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

      {/* Barre de recherche */}
      <div className="flex items-center gap-3 px-4 lg:px-6">
        <div className="relative flex-1 max-w-sm">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Rechercher client ou email..."
            className="pl-9 h-8"
            onChange={(e) =>
              table.getColumn("client")?.setFilterValue(e.target.value)
            }
          />
        </div>
        <div className="ml-auto text-xs text-muted-foreground">
          {table.getFilteredRowModel().rows.length} résultat(s)
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted">
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id} colSpan={h.colSpan}>
                    {h.isPlaceholder
                      ? null
                      : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center"
                >
                  <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="hover:bg-muted/50 transition-colors"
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
                  Aucune réservation trouvée.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 lg:px-6 pb-2">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredRowModel().rows.length} réservation(s)
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">Lignes</Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(v) => table.setPageSize(Number(v))}
            >
              <SelectTrigger size="sm" className="w-16 h-8">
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
            {Math.max(1, table.getPageCount())}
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
// "use client";
// import * as React from "react";
// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   getSortedRowModel,
//   useReactTable,
//   type ColumnDef,
//   type ColumnFiltersState,
//   type SortingState,
// } from "@tanstack/react-table";
// import {
//   IconChevronLeft,
//   IconChevronRight,
//   IconChevronsLeft,
//   IconChevronsRight,
//   IconChevronDown,
//   IconSearch,
// } from "@tabler/icons-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Booking, BookingStatus } from "@/types";
// import { BookingStatusBadge } from "./booking-status-badge";
// import { BookingDetailDrawer } from "./booking-detail-drawer";
// import api from "@/lib/api";
// import { toast } from "sonner";

// const STATUS_LABEL: Record<BookingStatus, string> = {
//   PENDING: "En attente",
//   CONFIRMED: "Confirmé",
//   ONGOING: "En cours",
//   COMPLETED: "Terminé",
//   CANCELLED: "Annulé",
// };

// export function BookingsTable({ data: initialData }: { data: Booking[] }) {
//   const [data, setData] = React.useState(initialData);
//   const [sorting, setSorting] = React.useState<SortingState>([]);
//   const [columnFilters, setFilters] = React.useState<ColumnFiltersState>([]);
//   const [statusFilter, setStatus] = React.useState("ALL");
//   const [pagination, setPagination] = React.useState({
//     pageIndex: 0,
//     pageSize: 10,
//   });
//   const [loading, setLoading] = React.useState(false);

//   const handleUpdate = async (id: number, newStatus: BookingStatus) => {
//     setLoading(true);
//     try {
//       const response = await api.put(`/bookings/${id}/status`, {
//         status: newStatus,
//       });

//       if (response.data) {
//         setData((prev) =>
//           prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
//         );
//         toast.success(
//           `Réservation ${STATUS_LABEL[newStatus].toLowerCase()} avec succès`,
//         );
//       }
//     } catch (error: any) {
//       console.error("Erreur lors de la mise à jour:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Erreur lors de la mise à jour du statut",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filtre statut manuel
//   const filtered = React.useMemo(
//     () =>
//       statusFilter === "ALL"
//         ? data
//         : data.filter((b) => b.status === statusFilter),
//     [data, statusFilter],
//   );

//   const columns: ColumnDef<Booking>[] = [
//     {
//       accessorKey: "id",
//       header: "ID",
//       cell: ({ row }) => (
//         <span className="text-muted-foreground text-xs font-mono">
//           #{row.original.id}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "client",
//       header: "Client",
//       filterFn: (row, _, value) => {
//         const name = row.original.client?.full_name?.toLowerCase() || "";
//         const email = row.original.client?.email?.toLowerCase() || "";
//         const searchTerm = value?.toLowerCase() || "";
//         return name.includes(searchTerm) || email.includes(searchTerm);
//       },
//       cell: ({ row }) => (
//         <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//           <Button
//             variant="link"
//             className="px-0 h-auto text-left flex-col items-start gap-0"
//           >
//             <span className="font-medium text-foreground text-sm">
//               {row.original.client?.full_name || "N/A"}
//             </span>
//             <span className="text-xs text-muted-foreground font-normal">
//               {row.original.client?.email || "N/A"}
//             </span>
//           </Button>
//         </BookingDetailDrawer>
//       ),
//     },
//     {
//       accessorKey: "car",
//       header: "Voiture",
//       cell: ({ row }) => (
//         <span className="text-sm font-medium">
//           {row.original.car?.brand || "?"} {row.original.car?.model || ""}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "date_debut",
//       header: "Dates",
//       cell: ({ row }) => {
//         const debut = row.original.date_debut
//           ? new Date(row.original.date_debut)
//           : null;
//         const fin = row.original.date_fin
//           ? new Date(row.original.date_fin)
//           : null;
//         const days =
//           debut && fin
//             ? Math.ceil((fin.getTime() - debut.getTime()) / 86400000)
//             : 0;
//         return (
//           <div className="text-sm">
//             <div>{debut ? debut.toLocaleDateString("fr-FR") : "N/A"}</div>
//             <div className="text-muted-foreground text-xs">
//               → {fin ? fin.toLocaleDateString("fr-FR") : "N/A"}
//               {days > 0 && <span className="ml-1 font-medium">({days}j)</span>}
//             </div>
//           </div>
//         );
//       },
//     },
//     {
//       accessorKey: "total_price",
//       header: () => <div className="text-right">Montant</div>,
//       cell: ({ row }) => (
//         <div className="text-right font-bold text-amber-600">
//           {row.original.total_price?.toLocaleString() || 0} €
//         </div>
//       ),
//     },
//     {
//       accessorKey: "status",
//       header: "Statut",
//       cell: ({ row }) => (
//         <BookingStatusBadge
//           status={row.original.status}
//           onStatusChange={(newStatus) =>
//             handleUpdate(row.original.id, newStatus)
//           }
//         />
//       ),
//     },
//     {
//       accessorKey: "created_at",
//       header: "Créée le",
//       cell: ({ row }) => (
//         <span className="text-xs text-muted-foreground">
//           {row.original.created_at
//             ? new Date(row.original.created_at).toLocaleDateString("fr-FR")
//             : "N/A"}
//         </span>
//       ),
//     },
//     {
//       id: "actions",
//       header: () => <div className="text-center">Détail</div>,
//       cell: ({ row }) => (
//         <div className="flex justify-center">
//           <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//             <Button
//               variant="ghost"
//               size="sm"
//               className="h-7 text-xs"
//               disabled={loading}
//             >
//               Voir <IconChevronDown className="size-3 ml-1" />
//             </Button>
//           </BookingDetailDrawer>
//         </div>
//       ),
//     },
//   ];

//   const table = useReactTable({
//     data: filtered,
//     columns,
//     state: { sorting, columnFilters, pagination },
//     onSortingChange: setSorting,
//     onColumnFiltersChange: setFilters,
//     onPaginationChange: setPagination,
//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//     getSortedRowModel: getSortedRowModel(),
//   });

//   // Stats rapides
//   const stats = React.useMemo(
//     () => ({
//       pending: data.filter((b) => b.status === "PENDING").length,
//       confirmed: data.filter((b) => b.status === "CONFIRMED").length,
//       ongoing: data.filter((b) => b.status === "ONGOING").length,
//       completed: data.filter((b) => b.status === "COMPLETED").length,
//       cancelled: data.filter((b) => b.status === "CANCELLED").length,
//     }),
//     [data],
//   );

//   return (
//     <div className="flex flex-col gap-4">
//       {/* Filtres rapides par statut */}
//       <div className="flex items-center gap-2 px-4 lg:px-6 flex-wrap">
//         {(
//           [
//             ["ALL", "Tous", data.length],
//             ["PENDING", "En attente", stats.pending],
//             ["CONFIRMED", "Confirmés", stats.confirmed],
//             ["ONGOING", "En cours", stats.ongoing],
//             ["COMPLETED", "Terminés", stats.completed],
//             ["CANCELLED", "Annulés", stats.cancelled],
//           ] as [string, string, number][]
//         ).map(([val, label, count]) => (
//           <button
//             key={val}
//             onClick={() => setStatus(val)}
//             className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5
//               ${
//                 statusFilter === val
//                   ? "bg-slate-900 text-white"
//                   : "bg-muted text-muted-foreground hover:bg-slate-200"
//               }`}
//           >
//             {label}
//             <span
//               className={`rounded-full px-1.5 py-0.5 text-xs
//               ${statusFilter === val ? "bg-white/20" : "bg-background"}`}
//             >
//               {count}
//             </span>
//           </button>
//         ))}
//       </div>

//       {/* Barre de recherche */}
//       <div className="flex items-center gap-3 px-4 lg:px-6">
//         <div className="relative flex-1 max-w-sm">
//           <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
//           <Input
//             placeholder="Rechercher client ou email..."
//             className="pl-9 h-8"
//             onChange={(e) =>
//               table.getColumn("client")?.setFilterValue(e.target.value)
//             }
//           />
//         </div>
//         <div className="ml-auto text-xs text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} résultat(s)
//         </div>
//       </div>

//       {/* Table */}
//       <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
//         <Table>
//           <TableHeader className="sticky top-0 z-10 bg-muted">
//             {table.getHeaderGroups().map((hg) => (
//               <TableRow key={hg.id}>
//                 {hg.headers.map((h) => (
//                   <TableHead key={h.id} colSpan={h.colSpan}>
//                     {h.isPlaceholder
//                       ? null
//                       : flexRender(h.column.columnDef.header, h.getContext())}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {loading ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center"
//                 >
//                   <div className="flex justify-center items-center">
//                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
//                   </div>
//                 </TableCell>
//               </TableRow>
//             ) : table.getRowModel().rows.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow
//                   key={row.id}
//                   className="hover:bg-muted/50 transition-colors"
//                 >
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(
//                         cell.column.columnDef.cell,
//                         cell.getContext(),
//                       )}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center text-muted-foreground"
//                 >
//                   Aucune réservation trouvée.
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>

//       {/* Pagination */}
//       <div className="flex items-center justify-between px-4 lg:px-6 pb-2">
//         <div className="text-sm text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} réservation(s)
//         </div>
//         <div className="flex items-center gap-4">
//           <div className="hidden md:flex items-center gap-2">
//             <Label className="text-sm text-muted-foreground">Lignes</Label>
//             <Select
//               value={`${table.getState().pagination.pageSize}`}
//               onValueChange={(v) => table.setPageSize(Number(v))}
//             >
//               <SelectTrigger size="sm" className="w-16 h-8">
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent side="top">
//                 {[10, 20, 50].map((n) => (
//                   <SelectItem key={n} value={`${n}`}>
//                     {n}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//           <span className="text-sm font-medium">
//             Page {table.getState().pagination.pageIndex + 1} /{" "}
//             {Math.max(1, table.getPageCount())}
//           </span>
//           <div className="flex items-center gap-1">
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronsLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronRight className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(table.getPageCount() - 1)}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronsRight className="size-4" />
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// "use client";
// import * as React from "react";
// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   getSortedRowModel,
//   useReactTable,
//   type ColumnDef,
//   type ColumnFiltersState,
//   type SortingState,
// } from "@tanstack/react-table";
// import {
//   IconChevronLeft,
//   IconChevronRight,
//   IconChevronsLeft,
//   IconChevronsRight,
//   IconChevronDown,
//   IconSearch,
// } from "@tabler/icons-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Booking, BookingStatus } from "@/types";
// import { BookingStatusBadge } from "./booking-status-badge";
// import { BookingDetailDrawer } from "./booking-detail-drawer";
// import api from "@/lib/api";
// import { toast } from "sonner";

// const STATUS_LABEL: Record<BookingStatus, string> = {
//   PENDING: "En attente",
//   CONFIRMED: "Confirmé",
//   ONGOING: "En cours",
//   COMPLETED: "Terminé",
//   CANCELLED: "Annulé",
// };

// export function BookingsTable({ data: initialData }: { data: Booking[] }) {
//   const [data, setData] = React.useState(initialData);
//   const [sorting, setSorting] = React.useState<SortingState>([]);
//   const [columnFilters, setFilters] = React.useState<ColumnFiltersState>([]);
//   const [statusFilter, setStatus] = React.useState("ALL");
//   const [pagination, setPagination] = React.useState({
//     pageIndex: 0,
//     pageSize: 10,
//   });
//   const [loading, setLoading] = React.useState(false);

//   const handleUpdate = async (id: number, newStatus: BookingStatus) => {
//     setLoading(true);
//     try {
//       const response = await api.put(`/bookings/${id}/status`, {
//         status: newStatus,
//       });

//       if (response.data) {
//         setData((prev) =>
//           prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
//         );
//         toast.success(
//           `Réservation ${STATUS_LABEL[newStatus].toLowerCase()} avec succès`,
//         );
//       }
//     } catch (error: any) {
//       console.error("Erreur lors de la mise à jour:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Erreur lors de la mise à jour du statut",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filtre statut manuel
//   const filtered = React.useMemo(
//     () =>
//       statusFilter === "ALL"
//         ? data
//         : data.filter((b) => b.status === statusFilter),
//     [data, statusFilter],
//   );

//   const columns: ColumnDef<Booking>[] = [
//     {
//       accessorKey: "id",
//       header: "ID",
//       cell: ({ row }) => (
//         <span className="text-muted-foreground text-xs font-mono">
//           #{row.original.id}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "client",
//       header: "Client",
//       filterFn: (row, _, value) => {
//         const name = row.original.client?.full_name?.toLowerCase() || "";
//         const email = row.original.client?.email?.toLowerCase() || "";
//         const searchTerm = value?.toLowerCase() || "";
//         return name.includes(searchTerm) || email.includes(searchTerm);
//       },
//       cell: ({ row }) => (
//         <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//           <Button
//             variant="link"
//             className="px-0 h-auto text-left flex-col items-start gap-0"
//           >
//             <span className="font-medium text-foreground text-sm">
//               {row.original.client?.full_name || "N/A"}
//             </span>
//             <span className="text-xs text-muted-foreground font-normal">
//               {row.original.client?.email || "N/A"}
//             </span>
//           </Button>
//         </BookingDetailDrawer>
//       ),
//     },
//     {
//       accessorKey: "car",
//       header: "Voiture",
//       cell: ({ row }) => (
//         <span className="text-sm font-medium">
//           {row.original.car?.brand || "?"} {row.original.car?.model || ""}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "date_debut",
//       header: "Dates",
//     cell: ({ row }) => (
//       <div className="text-right font-semibold text-amber-600">
//         {row.original.total_price?.toLocaleString() || 0} €
//       </div>
//     ),

// // Ligne 160 - dates (si présent)
// cell: ({ row }) => {
//   const debut = row.original.date_debut ? new Date(row.original.date_debut) : null;
//   const fin = row.original.date_fin ? new Date(row.original.date_fin) : null;
//   const days = debut && fin ? Math.ceil((fin.getTime() - debut.getTime()) / 86400000) : 0;
//   return (
//     <div className="text-sm">
//       <div>{debut ? debut.toLocaleDateString("fr-FR") : "N/A"}</div>
//       <div className="text-muted-foreground text-xs">
//         → {fin ? fin.toLocaleDateString("fr-FR") : "N/A"}
//         {days > 0 && <span className="ml-1 font-medium">({days}j)</span>}
//       </div>
//     </div>
//   );
// },
//     {
//       accessorKey: "total_price",
//       header: () => <div className="text-right">Montant</div>,
//       cell: ({ row }) => (
//         <div className="text-right font-bold text-amber-600">
//           {row.original.total_price?.toLocaleString() || 0} €
//         </div>
//       ),
//     },
//     {
//       accessorKey: "status",
//       header: "Statut",
//       cell: ({ row }) => (
//         <BookingStatusBadge
//           status={row.original.status}
//           onStatusChange={(newStatus) =>
//             handleUpdate(row.original.id, newStatus)
//           }
//         />
//       ),
//     },
//     {
//       accessorKey: "created_at",
//       header: "Créée le",
//       cell: ({ row }) => (
//         <span className="text-xs text-muted-foreground">
//           {row.original.created_at
//             ? new Date(row.original.created_at).toLocaleDateString("fr-FR")
//             : "N/A"}
//         </span>
//       ),
//     },
//     {
//       id: "actions",
//       header: () => <div className="text-center">Détail</div>,
//       cell: ({ row }) => (
//         <div className="flex justify-center">
//           <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//             <Button
//               variant="ghost"
//               size="sm"
//               className="h-7 text-xs"
//               disabled={loading}
//             >
//               Voir <IconChevronDown className="size-3 ml-1" />
//             </Button>
//           </BookingDetailDrawer>
//         </div>
//       ),
//     },
//   ];

//   const table = useReactTable({
//     data: filtered,
//     columns,
//     state: { sorting, columnFilters, pagination },
//     onSortingChange: setSorting,
//     onColumnFiltersChange: setFilters,
//     onPaginationChange: setPagination,
//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//     getSortedRowModel: getSortedRowModel(),
//   });

//   // Stats rapides
//   const stats = React.useMemo(
//     () => ({
//       pending: data.filter((b) => b.status === "PENDING").length,
//       confirmed: data.filter((b) => b.status === "CONFIRMED").length,
//       ongoing: data.filter((b) => b.status === "ONGOING").length,
//       completed: data.filter((b) => b.status === "COMPLETED").length,
//       cancelled: data.filter((b) => b.status === "CANCELLED").length,
//     }),
//     [data],
//   );

//   return (
//     <div className="flex flex-col gap-4">
//       {/* Filtres rapides par statut */}
//       <div className="flex items-center gap-2 px-4 lg:px-6 flex-wrap">
//         {(
//           [
//             ["ALL", "Tous", data.length],
//             ["PENDING", "En attente", stats.pending],
//             ["CONFIRMED", "Confirmés", stats.confirmed],
//             ["ONGOING", "En cours", stats.ongoing],
//             ["COMPLETED", "Terminés", stats.completed],
//             ["CANCELLED", "Annulés", stats.cancelled],
//           ] as [string, string, number][]
//         ).map(([val, label, count]) => (
//           <button
//             key={val}
//             onClick={() => setStatus(val)}
//             className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5
//               ${
//                 statusFilter === val
//                   ? "bg-slate-900 text-white"
//                   : "bg-muted text-muted-foreground hover:bg-slate-200"
//               }`}
//           >
//             {label}
//             <span
//               className={`rounded-full px-1.5 py-0.5 text-xs
//               ${statusFilter === val ? "bg-white/20" : "bg-background"}`}
//             >
//               {count}
//             </span>
//           </button>
//         ))}
//       </div>

//       {/* Barre de recherche */}
//       <div className="flex items-center gap-3 px-4 lg:px-6">
//         <div className="relative flex-1 max-w-sm">
//           <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
//           <Input
//             placeholder="Rechercher client ou email..."
//             className="pl-9 h-8"
//             onChange={(e) =>
//               table.getColumn("client")?.setFilterValue(e.target.value)
//             }
//           />
//         </div>
//         <div className="ml-auto text-xs text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} résultat(s)
//         </div>
//       </div>

//       {/* Table */}
//       <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
//         <Table>
//           <TableHeader className="sticky top-0 z-10 bg-muted">
//             {table.getHeaderGroups().map((hg) => (
//               <TableRow key={hg.id}>
//                 {hg.headers.map((h) => (
//                   <TableHead key={h.id} colSpan={h.colSpan}>
//                     {h.isPlaceholder
//                       ? null
//                       : flexRender(h.column.columnDef.header, h.getContext())}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {loading ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center"
//                 >
//                   <div className="flex justify-center items-center">
//                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
//                   </div>
//                 </TableCell>
//               </TableRow>
//             ) : table.getRowModel().rows.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow
//                   key={row.id}
//                   className="hover:bg-muted/50 transition-colors"
//                 >
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(
//                         cell.column.columnDef.cell,
//                         cell.getContext(),
//                       )}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center text-muted-foreground"
//                 >
//                   Aucune réservation trouvée.
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>

//       {/* Pagination */}
//       <div className="flex items-center justify-between px-4 lg:px-6 pb-2">
//         <div className="text-sm text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} réservation(s)
//         </div>
//         <div className="flex items-center gap-4">
//           <div className="hidden md:flex items-center gap-2">
//             <Label className="text-sm text-muted-foreground">Lignes</Label>
//             <Select
//               value={`${table.getState().pagination.pageSize}`}
//               onValueChange={(v) => table.setPageSize(Number(v))}
//             >
//               <SelectTrigger size="sm" className="w-16 h-8">
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent side="top">
//                 {[10, 20, 50].map((n) => (
//                   <SelectItem key={n} value={`${n}`}>
//                     {n}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//           <span className="text-sm font-medium">
//             Page {table.getState().pagination.pageIndex + 1} /{" "}
//             {Math.max(1, table.getPageCount())}
//           </span>
//           <div className="flex items-center gap-1">
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronsLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronRight className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(table.getPageCount() - 1)}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronsRight className="size-4" />
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// "use client";
// import * as React from "react";
// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   getSortedRowModel,
//   useReactTable,
//   type ColumnDef,
//   type ColumnFiltersState,
//   type SortingState,
// } from "@tanstack/react-table";
// import {
//   IconChevronLeft,
//   IconChevronRight,
//   IconChevronsLeft,
//   IconChevronsRight,
//   IconChevronDown,
//   IconSearch,
// } from "@tabler/icons-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Booking, BookingStatus } from "@/types";
// import { BookingStatusBadge } from "./booking-status-badge";
// import { BookingDetailDrawer } from "./booking-detail-drawer";
// import api from "@/lib/api";
// import { toast } from "sonner";

// const STATUS_LABEL: Record<BookingStatus, string> = {
//   PENDING: "En attente",
//   CONFIRMED: "Confirmé",
//   ONGOING: "En cours",
//   COMPLETED: "Terminé",
//   CANCELLED: "Annulé",
// };

// export function BookingsTable({ data: initialData }: { data: Booking[] }) {
//   const [data, setData] = React.useState(initialData);
//   const [sorting, setSorting] = React.useState<SortingState>([]);
//   const [columnFilters, setFilters] = React.useState<ColumnFiltersState>([]);
//   const [statusFilter, setStatus] = React.useState("ALL");
//   const [pagination, setPagination] = React.useState({
//     pageIndex: 0,
//     pageSize: 10,
//   });
//   const [loading, setLoading] = React.useState(false);

//   const handleUpdate = async (id: number, newStatus: BookingStatus) => {
//     setLoading(true);
//     try {
//       const response = await api.put(`/bookings/${id}/status`, {
//         status: newStatus,
//       });

//       if (response.data) {
//         setData((prev) =>
//           prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
//         );
//         toast.success(
//           `Réservation ${STATUS_LABEL[newStatus].toLowerCase()} avec succès`,
//         );
//       }
//     } catch (error: any) {
//       console.error("Erreur lors de la mise à jour:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Erreur lors de la mise à jour du statut",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filtre statut manuel
//   const filtered = React.useMemo(
//     () =>
//       statusFilter === "ALL"
//         ? data
//         : data.filter((b) => b.status === statusFilter),
//     [data, statusFilter],
//   );

//   const columns: ColumnDef<Booking>[] = [
//     {
//       accessorKey: "id",
//       header: "ID",
//       cell: ({ row }) => (
//         <span className="text-muted-foreground text-xs font-mono">
//           #{row.original.id}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "client",
//       header: "Client",
//       filterFn: (row, _, value) => {
//         const name = row.original.client?.full_name?.toLowerCase() || "";
//         const email = row.original.client?.email?.toLowerCase() || "";
//         const searchTerm = value?.toLowerCase() || "";
//         return name.includes(searchTerm) || email.includes(searchTerm);
//       },
//       cell: ({ row }) => (
//         <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//           <Button
//             variant="link"
//             className="px-0 h-auto text-left flex-col items-start gap-0"
//           >
//             <span className="font-medium text-foreground text-sm">
//               {row.original.client?.full_name || "N/A"}
//             </span>
//             <span className="text-xs text-muted-foreground font-normal">
//               {row.original.client?.email || "N/A"}
//             </span>
//           </Button>
//         </BookingDetailDrawer>
//       ),
//     },
//     {
//       accessorKey: "car",
//       header: "Voiture",
//       cell: ({ row }) => (
//         <span className="text-sm font-medium">
//           {row.original.car?.brand || "?"} {row.original.car?.model || ""}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "date_debut",
//       header: "Dates",
//       cell: ({ row }) => {
//         const debut = row.original.date_debut
//           ? new Date(row.original.date_debut)
//           : null;
//         const fin = row.original.date_fin
//           ? new Date(row.original.date_fin)
//           : null;
//         const days =
//           debut && fin
//             ? Math.ceil((fin.getTime() - debut.getTime()) / 86400000)
//             : 0;
//         return (
//           <div className="text-sm">
//             <div>{debut ? debut.toLocaleDateString("fr-FR") : "N/A"}</div>
//             <div className="text-muted-foreground text-xs">
//               → {fin ? fin.toLocaleDateString("fr-FR") : "N/A"}
//               {days > 0 && <span className="ml-1 font-medium">({days}j)</span>}
//             </div>
//           </div>
//         );
//       },
//     },
//     {
//       accessorKey: "total_price",
//       header: () => <div className="text-right">Montant</div>,
//       cell: ({ row }) => (
//         <div className="text-right font-bold text-amber-600">
//           {row.original.total_price?.toLocaleString() || 0} €
//         </div>
//       ),
//     },
//     {
//       accessorKey: "status",
//       header: "Statut",
//       cell: ({ row }) => (
//         <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//           <BookingStatusBadge status={row.original.status} />
//         </BookingDetailDrawer>
//       ),
//     },
//     {
//       accessorKey: "created_at",
//       header: "Créée le",
//       cell: ({ row }) => (
//         <span className="text-xs text-muted-foreground">
//           {row.original.created_at
//             ? new Date(row.original.created_at).toLocaleDateString("fr-FR")
//             : "N/A"}
//         </span>
//       ),
//     },
//     {
//       id: "actions",
//       header: () => <div className="text-center">Détail</div>,
//       cell: ({ row }) => (
//         <div className="flex justify-center">
//           <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//             <Button
//               variant="ghost"
//               size="sm"
//               className="h-7 text-xs"
//               disabled={loading}
//             >
//               Voir <IconChevronDown className="size-3 ml-1" />
//             </Button>
//           </BookingDetailDrawer>
//         </div>
//       ),
//     },
//   ];

//   const table = useReactTable({
//     data: filtered,
//     columns,
//     state: { sorting, columnFilters, pagination },
//     onSortingChange: setSorting,
//     onColumnFiltersChange: setFilters,
//     onPaginationChange: setPagination,
//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//     getSortedRowModel: getSortedRowModel(),
//   });

//   // Stats rapides
//   const stats = React.useMemo(
//     () => ({
//       pending: data.filter((b) => b.status === "PENDING").length,
//       confirmed: data.filter((b) => b.status === "CONFIRMED").length,
//       ongoing: data.filter((b) => b.status === "ONGOING").length,
//       completed: data.filter((b) => b.status === "COMPLETED").length,
//       cancelled: data.filter((b) => b.status === "CANCELLED").length,
//     }),
//     [data],
//   );

//   return (
//     <div className="flex flex-col gap-4">
//       {/* Filtres rapides par statut */}
//       <div className="flex items-center gap-2 px-4 lg:px-6 flex-wrap">
//         {(
//           [
//             ["ALL", "Tous", data.length],
//             ["PENDING", "En attente", stats.pending],
//             ["CONFIRMED", "Confirmés", stats.confirmed],
//             ["ONGOING", "En cours", stats.ongoing],
//             ["COMPLETED", "Terminés", stats.completed],
//             ["CANCELLED", "Annulés", stats.cancelled],
//           ] as [string, string, number][]
//         ).map(([val, label, count]) => (
//           <button
//             key={val}
//             onClick={() => setStatus(val)}
//             className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5
//               ${
//                 statusFilter === val
//                   ? "bg-slate-900 text-white"
//                   : "bg-muted text-muted-foreground hover:bg-slate-200"
//               }`}
//           >
//             {label}
//             <span
//               className={`rounded-full px-1.5 py-0.5 text-xs
//               ${statusFilter === val ? "bg-white/20" : "bg-background"}`}
//             >
//               {count}
//             </span>
//           </button>
//         ))}
//       </div>

//       {/* Barre de recherche */}
//       <div className="flex items-center gap-3 px-4 lg:px-6">
//         <div className="relative flex-1 max-w-sm">
//           <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
//           <Input
//             placeholder="Rechercher client ou email..."
//             className="pl-9 h-8"
//             onChange={(e) =>
//               table.getColumn("client")?.setFilterValue(e.target.value)
//             }
//           />
//         </div>
//         <div className="ml-auto text-xs text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} résultat(s)
//         </div>
//       </div>

//       {/* Table */}
//       <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
//         <Table>
//           <TableHeader className="sticky top-0 z-10 bg-muted">
//             {table.getHeaderGroups().map((hg) => (
//               <TableRow key={hg.id}>
//                 {hg.headers.map((h) => (
//                   <TableHead key={h.id} colSpan={h.colSpan}>
//                     {h.isPlaceholder
//                       ? null
//                       : flexRender(h.column.columnDef.header, h.getContext())}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {loading ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center"
//                 >
//                   <div className="flex justify-center items-center">
//                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
//                   </div>
//                 </TableCell>
//               </TableRow>
//             ) : table.getRowModel().rows.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow
//                   key={row.id}
//                   className="hover:bg-muted/50 transition-colors"
//                 >
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(
//                         cell.column.columnDef.cell,
//                         cell.getContext(),
//                       )}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center text-muted-foreground"
//                 >
//                   Aucune réservation trouvée.
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>

//       {/* Pagination */}
//       <div className="flex items-center justify-between px-4 lg:px-6 pb-2">
//         <div className="text-sm text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} réservation(s)
//         </div>
//         <div className="flex items-center gap-4">
//           <div className="hidden md:flex items-center gap-2">
//             <Label className="text-sm text-muted-foreground">Lignes</Label>
//             <Select
//               value={`${table.getState().pagination.pageSize}`}
//               onValueChange={(v) => table.setPageSize(Number(v))}
//             >
//               <SelectTrigger size="sm" className="w-16 h-8">
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent side="top">
//                 {[10, 20, 50].map((n) => (
//                   <SelectItem key={n} value={`${n}`}>
//                     {n}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//           <span className="text-sm font-medium">
//             Page {table.getState().pagination.pageIndex + 1} /{" "}
//             {Math.max(1, table.getPageCount())}
//           </span>
//           <div className="flex items-center gap-1">
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronsLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronRight className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(table.getPageCount() - 1)}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronsRight className="size-4" />
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// "use client";
// import * as React from "react";
// import {
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   getSortedRowModel,
//   useReactTable,
//   type ColumnDef,
//   type ColumnFiltersState,
//   type SortingState,
// } from "@tanstack/react-table";
// import {
//   IconChevronLeft,
//   IconChevronRight,
//   IconChevronsLeft,
//   IconChevronsRight,
//   IconChevronDown,
//   IconSearch,
// } from "@tabler/icons-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Booking, BookingStatus } from "@/types";
// import { BookingStatusBadge } from "./booking-status-badge";
// import { BookingDetailDrawer } from "./booking-detail-drawer";
// import api from "@/lib/api";
// import { toast } from "sonner";

// const STATUS_LABEL: Record<BookingStatus, string> = {
//   PENDING: "En attente",
//   CONFIRMED: "Confirmé",
//   ONGOING: "En cours",
//   COMPLETED: "Terminé",
//   CANCELLED: "Annulé",
// };

// export function BookingsTable({ data: initialData }: { data: Booking[] }) {
//   const [data, setData] = React.useState(initialData);
//   const [sorting, setSorting] = React.useState<SortingState>([]);
//   const [columnFilters, setFilters] = React.useState<ColumnFiltersState>([]);
//   const [statusFilter, setStatus] = React.useState("ALL");
//   const [pagination, setPagination] = React.useState({
//     pageIndex: 0,
//     pageSize: 10,
//   });
//   const [loading, setLoading] = React.useState(false);

//   const handleUpdate = async (id: number, newStatus: BookingStatus) => {
//     setLoading(true);
//     try {
//       const response = await api.put(`/bookings/${id}/status`, {
//         status: newStatus,
//       });

//       if (response.data) {
//         setData((prev) =>
//           prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
//         );
//         toast.success(
//           `Réservation ${STATUS_LABEL[newStatus].toLowerCase()} avec succès`,
//         );
//       }
//     } catch (error: any) {
//       console.error("Erreur lors de la mise à jour:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Erreur lors de la mise à jour du statut",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filtre statut manuel
//   const filtered = React.useMemo(
//     () =>
//       statusFilter === "ALL"
//         ? data
//         : data.filter((b) => b.status === statusFilter),
//     [data, statusFilter],
//   );

//   const columns: ColumnDef<Booking>[] = [
//     {
//       accessorKey: "id",
//       header: "ID",
//       cell: ({ row }) => (
//         <span className="text-muted-foreground text-xs font-mono">
//           #{row.original.id}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "client",
//       header: "Client",
//       filterFn: (row, _, value) => {
//         const name = row.original.client.full_name.toLowerCase();
//         const email = row.original.client.email.toLowerCase();
//         return (
//           name.includes(value.toLowerCase()) ||
//           email.includes(value.toLowerCase())
//         );
//       },
//       cell: ({ row }) => (
//         <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//           <Button
//             variant="link"
//             className="px-0 h-auto text-left flex-col items-start gap-0"
//           >
//             <span className="font-medium text-foreground text-sm">
//               {row.original.client.full_name}
//             </span>
//             <span className="text-xs text-muted-foreground font-normal">
//               {row.original.client.email}
//             </span>
//           </Button>
//         </BookingDetailDrawer>
//       ),
//     },
//     {
//       accessorKey: "car",
//       header: "Voiture",
//       cell: ({ row }) => (
//         <span className="text-sm font-medium">
//           {row.original.car.brand} {row.original.car.model}
//         </span>
//       ),
//     },
//     {
//       accessorKey: "date_debut",
//       header: "Dates",
//       cell: ({ row }) => {
//         const debut = new Date(row.original.date_debut);
//         const fin = new Date(row.original.date_fin);
//         const days = Math.ceil((fin.getTime() - debut.getTime()) / 86400000);
//         return (
//           <div className="text-sm">
//             <div>{debut.toLocaleDateString("fr-FR")}</div>
//             <div className="text-muted-foreground text-xs">
//               → {fin.toLocaleDateString("fr-FR")}
//               <span className="ml-1 font-medium">({days}j)</span>
//             </div>
//           </div>
//         );
//       },
//     },
//     {
//       accessorKey: "total_price",
//       header: () => <div className="text-right">Montant</div>,
//       cell: ({ row }) => (
//         <div className="text-right font-bold text-amber-600">
//           {row.original.total_price.toLocaleString()} €
//         </div>
//       ),
//     },
//     {
//       accessorKey: "status",
//       header: "Statut",
//       cell: ({ row }) => (
//         <BookingStatusBadge
//           status={row.original.status}
//           onStatusChange={(newStatus) =>
//             handleUpdate(row.original.id, newStatus)
//           }
//         />
//       ),
//     },
//     {
//       accessorKey: "created_at",
//       header: "Créée le",
//       cell: ({ row }) => (
//         <span className="text-xs text-muted-foreground">
//           {new Date(row.original.created_at).toLocaleDateString("fr-FR")}
//         </span>
//       ),
//     },
//     {
//       id: "actions",
//       header: () => <div className="text-center">Détail</div>,
//       cell: ({ row }) => (
//         <div className="flex justify-center">
//           <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
//             <Button
//               variant="ghost"
//               size="sm"
//               className="h-7 text-xs"
//               disabled={loading}
//             >
//               Voir <IconChevronDown className="size-3 ml-1" />
//             </Button>
//           </BookingDetailDrawer>
//         </div>
//       ),
//     },
//   ];

//   const table = useReactTable({
//     data: filtered,
//     columns,
//     state: { sorting, columnFilters, pagination },
//     onSortingChange: setSorting,
//     onColumnFiltersChange: setFilters,
//     onPaginationChange: setPagination,
//     getCoreRowModel: getCoreRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//     getSortedRowModel: getSortedRowModel(),
//   });

//   // Stats rapides
//   const stats = React.useMemo(
//     () => ({
//       pending: data.filter((b) => b.status === "PENDING").length,
//       confirmed: data.filter((b) => b.status === "CONFIRMED").length,
//       ongoing: data.filter((b) => b.status === "ONGOING").length,
//       completed: data.filter((b) => b.status === "COMPLETED").length,
//       cancelled: data.filter((b) => b.status === "CANCELLED").length,
//     }),
//     [data],
//   );

//   return (
//     <div className="flex flex-col gap-4">
//       {/* Filtres rapides par statut */}
//       <div className="flex items-center gap-2 px-4 lg:px-6 flex-wrap">
//         {(
//           [
//             ["ALL", "Tous", data.length],
//             ["PENDING", "En attente", stats.pending],
//             ["CONFIRMED", "Confirmés", stats.confirmed],
//             ["ONGOING", "En cours", stats.ongoing],
//             ["COMPLETED", "Terminés", stats.completed],
//             ["CANCELLED", "Annulés", stats.cancelled],
//           ] as [string, string, number][]
//         ).map(([val, label, count]) => (
//           <button
//             key={val}
//             onClick={() => setStatus(val)}
//             className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5
//               ${
//                 statusFilter === val
//                   ? "bg-slate-900 text-white"
//                   : "bg-muted text-muted-foreground hover:bg-slate-200"
//               }`}
//           >
//             {label}
//             <span
//               className={`rounded-full px-1.5 py-0.5 text-xs
//               ${statusFilter === val ? "bg-white/20" : "bg-background"}`}
//             >
//               {count}
//             </span>
//           </button>
//         ))}
//       </div>

//       {/* Barre de recherche */}
//       <div className="flex items-center gap-3 px-4 lg:px-6">
//         <div className="relative flex-1 max-w-sm">
//           <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
//           <Input
//             placeholder="Rechercher client ou email..."
//             className="pl-9 h-8"
//             onChange={(e) =>
//               table.getColumn("client")?.setFilterValue(e.target.value)
//             }
//           />
//         </div>
//         <div className="ml-auto text-xs text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} résultat(s)
//         </div>
//       </div>

//       {/* Table */}
//       <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
//         <Table>
//           <TableHeader className="sticky top-0 z-10 bg-muted">
//             {table.getHeaderGroups().map((hg) => (
//               <TableRow key={hg.id}>
//                 {hg.headers.map((h) => (
//                   <TableHead key={h.id} colSpan={h.colSpan}>
//                     {h.isPlaceholder
//                       ? null
//                       : flexRender(h.column.columnDef.header, h.getContext())}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {loading ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center"
//                 >
//                   <div className="flex justify-center items-center">
//                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
//                   </div>
//                 </TableCell>
//               </TableRow>
//             ) : table.getRowModel().rows.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow
//                   key={row.id}
//                   className="hover:bg-muted/50 transition-colors"
//                 >
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(
//                         cell.column.columnDef.cell,
//                         cell.getContext(),
//                       )}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-32 text-center text-muted-foreground"
//                 >
//                   Aucune réservation trouvée.
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>

//       {/* Pagination */}
//       <div className="flex items-center justify-between px-4 lg:px-6 pb-2">
//         <div className="text-sm text-muted-foreground">
//           {table.getFilteredRowModel().rows.length} réservation(s)
//         </div>
//         <div className="flex items-center gap-4">
//           <div className="hidden md:flex items-center gap-2">
//             <Label className="text-sm text-muted-foreground">Lignes</Label>
//             <Select
//               value={`${table.getState().pagination.pageSize}`}
//               onValueChange={(v) => table.setPageSize(Number(v))}
//             >
//               <SelectTrigger size="sm" className="w-16 h-8">
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent side="top">
//                 {[10, 20, 50].map((n) => (
//                   <SelectItem key={n} value={`${n}`}>
//                     {n}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//           <span className="text-sm font-medium">
//             Page {table.getState().pagination.pageIndex + 1} /{" "}
//             {Math.max(1, table.getPageCount())}
//           </span>
//           <div className="flex items-center gap-1">
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(0)}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronsLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.previousPage()}
//               disabled={!table.getCanPreviousPage()}
//             >
//               <IconChevronLeft className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.nextPage()}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronRight className="size-4" />
//             </Button>
//             <Button
//               variant="outline"
//               size="icon"
//               className="size-8"
//               onClick={() => table.setPageIndex(table.getPageCount() - 1)}
//               disabled={!table.getCanNextPage()}
//             >
//               <IconChevronsRight className="size-4" />
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
// // "use client";
// // import * as React from "react";
// // import {
// //   flexRender,
// //   getCoreRowModel,
// //   getFilteredRowModel,
// //   getPaginationRowModel,
// //   getSortedRowModel,
// //   useReactTable,
// //   type ColumnDef,
// //   type ColumnFiltersState,
// //   type SortingState,
// // } from "@tanstack/react-table";
// // import {
// //   IconChevronLeft,
// //   IconChevronRight,
// //   IconChevronsLeft,
// //   IconChevronsRight,
// //   IconChevronDown,
// //   IconSearch,
// // } from "@tabler/icons-react";
// // import { Button } from "@/components/ui/button";
// // import { Input } from "@/components/ui/input";
// // import { Label } from "@/components/ui/label";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from "@/components/ui/select";
// // import {
// //   Table,
// //   TableBody,
// //   TableCell,
// //   TableHead,
// //   TableHeader,
// //   TableRow,
// // } from "@/components/ui/table";
// // import { Booking, BookingStatus } from "@/types";
// // import { BookingStatusBadge } from "./booking-status-badge";
// // import { BookingDetailDrawer } from "./booking-detail-drawer";
// // import api from "@/lib/api";
// // import { toast } from "sonner";

// // const STATUS_LABEL: Record<BookingStatus, string> = {
// //   PENDING: "En attente",
// //   CONFIRMED: "Confirmé",
// //   ONGOING: "En cours",
// //   COMPLETED: "Terminé",
// //   CANCELLED: "Annulé",
// // };

// // export function BookingsTable({ data: initialData }: { data: Booking[] }) {
// //   const [data, setData] = React.useState(initialData);
// //   const [sorting, setSorting] = React.useState<SortingState>([]);
// //   const [columnFilters, setFilters] = React.useState<ColumnFiltersState>([]);
// //   const [statusFilter, setStatus] = React.useState("ALL");
// //   const [pagination, setPagination] = React.useState({
// //     pageIndex: 0,
// //     pageSize: 10,
// //   });
// //   const [loading, setLoading] = React.useState(false);

// //   const handleUpdate = async (id: number, newStatus: BookingStatus) => {
// //     setLoading(true);
// //     try {
// //       // Appel API pour mettre à jour le statut
// //       const response = await api.put(`/bookings/${id}/status`, {
// //         status: newStatus,
// //       });

// //       if (response.data) {
// //         // Mettre à jour localement
// //         setData((prev) =>
// //           prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
// //         );
// //         toast.success(
// //           `Réservation ${STATUS_LABEL[newStatus].toLowerCase()} avec succès`,
// //         );
// //       }
// //     } catch (error: any) {
// //       console.error("Erreur lors de la mise à jour:", error);
// //       toast.error(
// //         error?.response?.data?.message ||
// //           "Erreur lors de la mise à jour du statut",
// //       );
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // Filtre statut manuel
// //   const filtered = React.useMemo(
// //     () =>
// //       statusFilter === "ALL"
// //         ? data
// //         : data.filter((b) => b.status === statusFilter),
// //     [data, statusFilter],
// //   );

// //   const columns: ColumnDef<Booking>[] = [
// //     {
// //       accessorKey: "id",
// //       header: "ID",
// //       cell: ({ row }) => (
// //         <span className="text-muted-foreground text-xs font-mono">
// //           #{row.original.id}
// //         </span>
// //       ),
// //     },
// //     {
// //       accessorKey: "client",
// //       header: "Client",
// //       filterFn: (row, _, value) => {
// //         const name = row.original.client.full_name.toLowerCase();
// //         const email = row.original.client.email.toLowerCase();
// //         return (
// //           name.includes(value.toLowerCase()) ||
// //           email.includes(value.toLowerCase())
// //         );
// //       },
// //       cell: ({ row }) => (
// //         <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
// //           <Button
// //             variant="link"
// //             className="px-0 h-auto text-left flex-col items-start gap-0"
// //           >
// //             <span className="font-medium text-foreground text-sm">
// //               {row.original.client.full_name}
// //             </span>
// //             <span className="text-xs text-muted-foreground font-normal">
// //               {row.original.client.email}
// //             </span>
// //           </Button>
// //         </BookingDetailDrawer>
// //       ),
// //     },
// //     {
// //       accessorKey: "car",
// //       header: "Voiture",
// //       cell: ({ row }) => (
// //         <span className="text-sm font-medium">
// //           {row.original.car.brand} {row.original.car.model}
// //         </span>
// //       ),
// //     },
// //     {
// //       accessorKey: "date_debut",
// //       header: "Dates",
// //       cell: ({ row }) => {
// //         const debut = new Date(row.original.date_debut);
// //         const fin = new Date(row.original.date_fin);
// //         const days = Math.ceil((fin.getTime() - debut.getTime()) / 86400000);
// //         return (
// //           <div className="text-sm">
// //             <div>{debut.toLocaleDateString("fr-FR")}</div>
// //             <div className="text-muted-foreground text-xs">
// //               → {fin.toLocaleDateString("fr-FR")}
// //               <span className="ml-1 font-medium">({days}j)</span>
// //             </div>
// //           </div>
// //         );
// //       },
// //     },
// //     {
// //       accessorKey: "total_price",
// //       header: () => <div className="text-right">Montant</div>,
// //       cell: ({ row }) => (
// //         <div className="text-right font-bold text-amber-600">
// //           {row.original.total_price.toLocaleString()} €
// //         </div>
// //       ),
// //     },
// //     {
// //       accessorKey: "status",
// //       header: "Statut",
// //       cell: ({ row }) => (
// //         <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
// //           <BookingStatusBadge status={row.original.status} />
// //         </BookingDetailDrawer>
// //       ),
// //     },
// //     {
// //       accessorKey: "created_at",
// //       header: "Créée le",
// //       cell: ({ row }) => (
// //         <span className="text-xs text-muted-foreground">
// //           {new Date(row.original.created_at).toLocaleDateString("fr-FR")}
// //         </span>
// //       ),
// //     },
// //     {
// //       id: "actions",
// //       header: () => <div className="text-center">Détail</div>,
// //       cell: ({ row }) => (
// //         <div className="flex justify-center">
// //           <BookingDetailDrawer booking={row.original} onUpdate={handleUpdate}>
// //             <Button
// //               variant="ghost"
// //               size="sm"
// //               className="h-7 text-xs"
// //               disabled={loading}
// //             >
// //               Voir <IconChevronDown className="size-3 ml-1" />
// //             </Button>
// //           </BookingDetailDrawer>
// //         </div>
// //       ),
// //     },
// //   ];

// //   const table = useReactTable({
// //     data: filtered,
// //     columns,
// //     state: { sorting, columnFilters, pagination },
// //     onSortingChange: setSorting,
// //     onColumnFiltersChange: setFilters,
// //     onPaginationChange: setPagination,
// //     getCoreRowModel: getCoreRowModel(),
// //     getFilteredRowModel: getFilteredRowModel(),
// //     getPaginationRowModel: getPaginationRowModel(),
// //     getSortedRowModel: getSortedRowModel(),
// //   });

// //   // Stats rapides
// //   const stats = React.useMemo(
// //     () => ({
// //       pending: data.filter((b) => b.status === "PENDING").length,
// //       confirmed: data.filter((b) => b.status === "CONFIRMED").length,
// //       ongoing: data.filter((b) => b.status === "ONGOING").length,
// //       completed: data.filter((b) => b.status === "COMPLETED").length,
// //       cancelled: data.filter((b) => b.status === "CANCELLED").length,
// //     }),
// //     [data],
// //   );

// //   return (
// //     <div className="flex flex-col gap-4">
// //       {/* Filtres rapides par statut */}
// //       <div className="flex items-center gap-2 px-4 lg:px-6 flex-wrap">
// //         {(
// //           [
// //             ["ALL", "Tous", data.length],
// //             ["PENDING", "En attente", stats.pending],
// //             ["CONFIRMED", "Confirmés", stats.confirmed],
// //             ["ONGOING", "En cours", stats.ongoing],
// //             ["COMPLETED", "Terminés", stats.completed],
// //             ["CANCELLED", "Annulés", stats.cancelled],
// //           ] as [string, string, number][]
// //         ).map(([val, label, count]) => (
// //           <button
// //             key={val}
// //             onClick={() => setStatus(val)}
// //             className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5
// //               ${
// //                 statusFilter === val
// //                   ? "bg-slate-900 text-white"
// //                   : "bg-muted text-muted-foreground hover:bg-slate-200"
// //               }`}
// //           >
// //             {label}
// //             <span
// //               className={`rounded-full px-1.5 py-0.5 text-xs
// //               ${statusFilter === val ? "bg-white/20" : "bg-background"}`}
// //             >
// //               {count}
// //             </span>
// //           </button>
// //         ))}
// //       </div>

// //       {/* Barre de recherche */}
// //       <div className="flex items-center gap-3 px-4 lg:px-6">
// //         <div className="relative flex-1 max-w-sm">
// //           <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
// //           <Input
// //             placeholder="Rechercher client ou email..."
// //             className="pl-9 h-8"
// //             onChange={(e) =>
// //               table.getColumn("client")?.setFilterValue(e.target.value)
// //             }
// //           />
// //         </div>
// //         <div className="ml-auto text-xs text-muted-foreground">
// //           {table.getFilteredRowModel().rows.length} résultat(s)
// //         </div>
// //       </div>

// //       {/* Table */}
// //       <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
// //         <Table>
// //           <TableHeader className="sticky top-0 z-10 bg-muted">
// //             {table.getHeaderGroups().map((hg) => (
// //               <TableRow key={hg.id}>
// //                 {hg.headers.map((h) => (
// //                   <TableHead key={h.id} colSpan={h.colSpan}>
// //                     {h.isPlaceholder
// //                       ? null
// //                       : flexRender(h.column.columnDef.header, h.getContext())}
// //                   </TableHead>
// //                 ))}
// //               </TableRow>
// //             ))}
// //           </TableHeader>
// //           <TableBody>
// //             {loading ? (
// //               <TableRow>
// //                 <TableCell
// //                   colSpan={columns.length}
// //                   className="h-32 text-center"
// //                 >
// //                   <div className="flex justify-center items-center">
// //                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
// //                   </div>
// //                 </TableCell>
// //               </TableRow>
// //             ) : table.getRowModel().rows.length ? (
// //               table.getRowModel().rows.map((row) => (
// //                 <TableRow
// //                   key={row.id}
// //                   className="hover:bg-muted/50 transition-colors"
// //                 >
// //                   {row.getVisibleCells().map((cell) => (
// //                     <TableCell key={cell.id}>
// //                       {flexRender(
// //                         cell.column.columnDef.cell,
// //                         cell.getContext(),
// //                       )}
// //                     </TableCell>
// //                   ))}
// //                 </TableRow>
// //               ))
// //             ) : (
// //               <TableRow>
// //                 <TableCell
// //                   colSpan={columns.length}
// //                   className="h-32 text-center text-muted-foreground"
// //                 >
// //                   Aucune réservation trouvée.
// //                 </TableCell>
// //               </TableRow>
// //             )}
// //           </TableBody>
// //         </Table>
// //       </div>

// //       {/* Pagination */}
// //       <div className="flex items-center justify-between px-4 lg:px-6 pb-2">
// //         <div className="text-sm text-muted-foreground">
// //           {table.getFilteredRowModel().rows.length} réservation(s)
// //         </div>
// //         <div className="flex items-center gap-4">
// //           <div className="hidden md:flex items-center gap-2">
// //             <Label className="text-sm text-muted-foreground">Lignes</Label>
// //             <Select
// //               value={`${table.getState().pagination.pageSize}`}
// //               onValueChange={(v) => table.setPageSize(Number(v))}
// //             >
// //               <SelectTrigger size="sm" className="w-16 h-8">
// //                 <SelectValue />
// //               </SelectTrigger>
// //               <SelectContent side="top">
// //                 {[10, 20, 50].map((n) => (
// //                   <SelectItem key={n} value={`${n}`}>
// //                     {n}
// //                   </SelectItem>
// //                 ))}
// //               </SelectContent>
// //             </Select>
// //           </div>
// //           <span className="text-sm font-medium">
// //             Page {table.getState().pagination.pageIndex + 1} /{" "}
// //             {Math.max(1, table.getPageCount())}
// //           </span>
// //           <div className="flex items-center gap-1">
// //             <Button
// //               variant="outline"
// //               size="icon"
// //               className="size-8"
// //               onClick={() => table.setPageIndex(0)}
// //               disabled={!table.getCanPreviousPage()}
// //             >
// //               <IconChevronsLeft className="size-4" />
// //             </Button>
// //             <Button
// //               variant="outline"
// //               size="icon"
// //               className="size-8"
// //               onClick={() => table.previousPage()}
// //               disabled={!table.getCanPreviousPage()}
// //             >
// //               <IconChevronLeft className="size-4" />
// //             </Button>
// //             <Button
// //               variant="outline"
// //               size="icon"
// //               className="size-8"
// //               onClick={() => table.nextPage()}
// //               disabled={!table.getCanNextPage()}
// //             >
// //               <IconChevronRight className="size-4" />
// //             </Button>
// //             <Button
// //               variant="outline"
// //               size="icon"
// //               className="size-8"
// //               onClick={() => table.setPageIndex(table.getPageCount() - 1)}
// //               disabled={!table.getCanNextPage()}
// //             >
// //               <IconChevronsRight className="size-4" />
// //             </Button>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }
