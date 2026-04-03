// components/bookings/booking-status-badge.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { BookingStatus } from "@/types";

interface BookingStatusBadgeProps {
  status: BookingStatus;
  onStatusChange?: (newStatus: BookingStatus) => void;
  // Permettre de désactiver certains statuts selon le rôle
  allowedStatuses?: BookingStatus[];
}

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string }> = {
  PENDING: { label: "En attente de validation", color: "bg-yellow-500" },
  CONFIRMED: { label: "Confirmée", color: "bg-green-500" },
  ONGOING: { label: "En cours", color: "bg-blue-500" },
  COMPLETED: { label: "Terminée", color: "bg-gray-500" },
  CANCELLED: { label: "Annulée", color: "bg-red-500" },
};

// Statuts disponibles pour le dropdown (admin uniquement)
const ADMIN_STATUS_OPTIONS: BookingStatus[] = [
  "CONFIRMED",
  "ONGOING",
  "COMPLETED",
  "CANCELLED",
];

// Statuts disponibles pour le client
const CLIENT_STATUS_OPTIONS: BookingStatus[] = ["CANCELLED"];

export function BookingStatusBadge({
  status,
  onStatusChange,
  allowedStatuses,
}: BookingStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  // Si pas de onStatusChange, afficher simplement le badge
  if (!onStatusChange) {
    return <Badge className={config.color}>{config.label}</Badge>;
  }

  // Déterminer les options disponibles
  const options = allowedStatuses || ADMIN_STATUS_OPTIONS;

  // Ne pas afficher le dropdown si l'utilisateur ne peut pas changer le statut PENDING
  // (seul l'admin peut passer de PENDING à CONFIRMED)
  if (status === "PENDING") {
    return (
      <div className="flex items-center gap-2">
        <Badge className={config.color}>{config.label}</Badge>
        <span className="text-xs text-muted-foreground">
          (en attente de validation)
        </span>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1">
        <Badge
          className={`${config.color} cursor-pointer hover:opacity-80 transition`}
        >
          {config.label}
          <ChevronDown className="h-3 w-3 ml-1" />
        </Badge>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {options.map((option) => {
          // Ne pas afficher l'option actuelle
          if (option === status) return null;

          const optionConfig = STATUS_CONFIG[option];
          return (
            <DropdownMenuItem
              key={option}
              onClick={() => onStatusChange(option)}
              className="cursor-pointer"
            >
              <Badge className={optionConfig.color}>{optionConfig.label}</Badge>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
