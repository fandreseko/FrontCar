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
}

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string }> = {
  PENDING: { label: "En attente", color: "bg-yellow-500" },
  CONFIRMED: { label: "Confirmé", color: "bg-green-500" },
  ONGOING: { label: "En cours", color: "bg-blue-500" },
  COMPLETED: { label: "Terminé", color: "bg-gray-500" },
  CANCELLED: { label: "Annulé", color: "bg-red-500" },
};

const STATUS_OPTIONS: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "ONGOING",
  "COMPLETED",
  "CANCELLED",
];

export function BookingStatusBadge({
  status,
  onStatusChange,
}: BookingStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  if (!onStatusChange) {
    return <Badge className={config.color}>{config.label}</Badge>;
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
        {STATUS_OPTIONS.map((option) => {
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

// import { Badge } from "@/components/ui/badge";
// import {
//   IconCircleCheckFilled,
//   IconLoader,
//   IconX,
//   IconClock,
//   IconCar,
// } from "@tabler/icons-react";
// import { BookingStatus } from "@/types";

// const CONFIG: Record<
//   BookingStatus,
//   {
//     label: string;
//     className: string;
//     icon: React.ReactNode;
//   }
// > = {
//   PENDING: {
//     label: "En attente",
//     className: "bg-yellow-100 text-yellow-800 border-yellow-200",
//     icon: <IconClock className="size-3" />,
//   },
//   CONFIRMED: {
//     label: "Confirmé",
//     className: "bg-blue-100 text-blue-800 border-blue-200",
//     icon: <IconCircleCheckFilled className="size-3 fill-blue-500" />,
//   },
//   ONGOING: {
//     label: "En cours",
//     className: "bg-purple-100 text-purple-800 border-purple-200",
//     icon: <IconCar className="size-3" />,
//   },
//   COMPLETED: {
//     label: "Terminé",
//     className: "bg-green-100 text-green-800 border-green-200",
//     icon: <IconCircleCheckFilled className="size-3 fill-green-500" />,
//   },
//   CANCELLED: {
//     label: "Annulé",
//     className: "bg-red-100 text-red-800 border-red-200",
//     icon: <IconX className="size-3" />,
//   },
// };

// export function BookingStatusBadge({ status }: { status: BookingStatus }) {
//   const cfg = CONFIG[status];
//   return (
//     <Badge
//       className={`${cfg.className} border flex items-center gap-1 w-fit text-xs`}
//     >
//       {cfg.icon}
//       {cfg.label}
//     </Badge>
//   );
// }
