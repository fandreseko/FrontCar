// components/admin/app-sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  IconCar,
  IconCalendar,
  IconCreditCard,
  IconUsers,
  IconChartBar,
  IconDashboard,
  IconSettings,
  IconLogout,
  IconInnerShadowTop,
  IconDotsVertical,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { toast } from "sonner";

// ================= DATA =================
const navMain = [
  { title: "Dashboard", href: "/admin", icon: IconDashboard },
  { title: "Voitures", href: "/admin/cars", icon: IconCar },
  { title: "Réservations", href: "/admin/bookings", icon: IconCalendar },
  { title: "Paiements", href: "/admin/payments", icon: IconCreditCard },
  { title: "Statistiques", href: "/admin/stats", icon: IconChartBar },
];

const navAdmin = [
  { title: "Utilisateurs", href: "/admin/users", icon: IconUsers },
  { title: "Paramètres", href: "/admin/settings", icon: IconSettings },
];

// ================= COMPONENT =================
export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  // ================= LOGOUT =================
  const handleLogout = () => {
    logout();
    toast.success("Déconnexion réussie");
    router.push("/");
  };

  // ================= HELPERS =================
  const initials =
    user?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "AD";

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  // ================= RENDER =================
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      {/* ===== HEADER ===== */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/">
              <SidebarMenuButton className="py-3 flex items-center gap-2">
                <IconInnerShadowTop className="size-5 text-amber-500" />
                <span className="text-base font-semibold">DriveEasy</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* ===== CONTENT ===== */}
      <SidebarContent>
        {/* NAV MAIN */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href}>
                    <SidebarMenuButton
                      className={`flex items-center gap-2 ${
                        isActive(item.href) ? "bg-muted font-medium" : ""
                      }`}
                    >
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* ADMIN */}
        {user?.role === "SUPER_ADMIN" && (
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navAdmin.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <Link href={item.href}>
                      <SidebarMenuButton
                        className={`flex items-center gap-2 ${
                          isActive(item.href) ? "bg-muted font-medium" : ""
                        }`}
                      >
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      {/* ===== FOOTER ===== */}
      {/* ===== FOOTER ===== */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              {/* Ne mets PAS de bouton ici - DropdownMenuTrigger en crée un automatiquement */}
              <DropdownMenuTrigger className="w-full">
                <div className="flex items-center gap-2 w-full cursor-pointer rounded-md p-2 hover:bg-accent">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="bg-amber-100 text-amber-800 text-sm font-medium">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex flex-col text-left text-sm flex-1">
                    <span className="font-medium truncate">
                      {user?.full_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Manager"}
                    </span>
                  </div>

                  <IconDotsVertical className="size-4" />
                </div>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                side="top"
                align="end"
                className="w-56 rounded-lg"
              >
                <Link href="/admin/settings">
                  <DropdownMenuItem>
                    <IconSettings className="size-4 mr-2" />
                    Paramètres
                  </DropdownMenuItem>
                </Link>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 focus:text-red-600"
                >
                  <IconLogout className="size-4 mr-2" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

// "use client";

// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { useAuth } from "@/context/AuthContext";
// import {
//   IconCar,
//   IconCalendar,
//   IconCreditCard,
//   IconUsers,
//   IconChartBar,
//   IconDashboard,
//   IconSettings,
//   IconLogout,
//   IconInnerShadowTop,
//   IconDotsVertical,
// } from "@tabler/icons-react";

// import {
//   Sidebar,
//   SidebarContent,
//   SidebarFooter,
//   SidebarHeader,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
//   SidebarGroup,
//   SidebarGroupLabel,
//   SidebarGroupContent,
// } from "@/components/ui/sidebar";

// import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";

// import { toast } from "sonner";

// // ================= DATA =================
// const navMain = [
//   { title: "Dashboard", href: "/admin", icon: IconDashboard },
//   { title: "Voitures", href: "/admin/cars", icon: IconCar },
//   { title: "Réservations", href: "/admin/bookings", icon: IconCalendar },
//   { title: "Paiements", href: "/admin/payments", icon: IconCreditCard },
//   { title: "Statistiques", href: "/admin/stats", icon: IconChartBar },
// ];

// const navAdmin = [
//   { title: "Utilisateurs", href: "/admin/users", icon: IconUsers },
//   { title: "Paramètres", href: "/admin/settings", icon: IconSettings },
// ];

// // ================= COMPONENT =================
// export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
//   const pathname = usePathname();
//   const { user, logout } = useAuth();
//   const router = useRouter();

//   // ================= LOGOUT =================
//   const handleLogout = () => {
//     logout();
//     toast.success("Déconnexion réussie");
//     router.push("/");
//   };

//   // ================= HELPERS =================
//   const initials =
//     user?.full_name
//       ?.split(" ")
//       .map((n) => n[0])
//       .join("")
//       .toUpperCase()
//       .slice(0, 2) || "AD";

//   const isActive = (href: string) =>
//     href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

//   // ================= RENDER =================
//   return (
//     <Sidebar collapsible="offcanvas" {...props}>
//       {/* ===== HEADER ===== */}
//       <SidebarHeader>
//         <SidebarMenu>
//           <SidebarMenuItem>
//             <Link href="/">
//               <SidebarMenuButton className="py-3 flex items-center gap-2">
//                 <IconInnerShadowTop className="size-5 text-amber-500" />
//                 <span className="text-base font-semibold">DriveEasy</span>
//               </SidebarMenuButton>
//             </Link>
//           </SidebarMenuItem>
//         </SidebarMenu>
//       </SidebarHeader>

//       {/* ===== CONTENT ===== */}
//       <SidebarContent>
//         {/* NAV MAIN */}
//         <SidebarGroup>
//           <SidebarGroupLabel>Navigation</SidebarGroupLabel>
//           <SidebarGroupContent>
//             <SidebarMenu>
//               {navMain.map((item) => (
//                 <SidebarMenuItem key={item.href}>
//                   <Link href={item.href}>
//                     <SidebarMenuButton
//                       className={`flex items-center gap-2 ${
//                         isActive(item.href) ? "bg-muted font-medium" : ""
//                       }`}
//                     >
//                       <item.icon className="size-4" />
//                       <span>{item.title}</span>
//                     </SidebarMenuButton>
//                   </Link>
//                 </SidebarMenuItem>
//               ))}
//             </SidebarMenu>
//           </SidebarGroupContent>
//         </SidebarGroup>

//         {/* ADMIN */}
//         {user?.role === "SUPER_ADMIN" && (
//           <SidebarGroup>
//             <SidebarGroupLabel>Administration</SidebarGroupLabel>
//             <SidebarGroupContent>
//               <SidebarMenu>
//                 {navAdmin.map((item) => (
//                   <SidebarMenuItem key={item.href}>
//                     <Link href={item.href}>
//                       <SidebarMenuButton
//                         className={`flex items-center gap-2 ${
//                           isActive(item.href) ? "bg-muted font-medium" : ""
//                         }`}
//                       >
//                         <item.icon className="size-4" />
//                         <span>{item.title}</span>
//                       </SidebarMenuButton>
//                     </Link>
//                   </SidebarMenuItem>
//                 ))}
//               </SidebarMenu>
//             </SidebarGroupContent>
//           </SidebarGroup>
//         )}
//       </SidebarContent>

//       {/* ===== FOOTER ===== */}
//       <SidebarFooter>
//         <SidebarMenu>
//           <SidebarMenuItem>
//             <DropdownMenu>
//               <DropdownMenuTrigger>
//                 <SidebarMenuButton className="flex items-center gap-2">
//                   <Avatar className="h-8 w-8 rounded-lg">
//                     <AvatarFallback className="bg-amber-100 text-amber-800 text-sm font-medium">
//                       {initials}
//                     </AvatarFallback>
//                   </Avatar>

//                   <div className="flex flex-col text-left text-sm">
//                     <span className="font-medium truncate">
//                       {user?.full_name}
//                     </span>
//                     <span className="text-xs text-muted-foreground">
//                       {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Manager"}
//                     </span>
//                   </div>

//                   <IconDotsVertical className="ml-auto size-4" />
//                 </SidebarMenuButton>
//               </DropdownMenuTrigger>

//               <DropdownMenuContent
//                 side="top"
//                 align="end"
//                 className="w-56 rounded-lg"
//               >
//                 <Link href="/admin/settings">
//                   <DropdownMenuItem>
//                     <IconSettings className="size-4 mr-2" />
//                     Paramètres
//                   </DropdownMenuItem>
//                 </Link>

//                 <DropdownMenuSeparator />

//                 <DropdownMenuItem
//                   onClick={handleLogout}
//                   className="text-red-600 focus:text-red-600"
//                 >
//                   <IconLogout className="size-4 mr-2" />
//                   Déconnexion
//                 </DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </SidebarMenuItem>
//         </SidebarMenu>
//       </SidebarFooter>
//     </Sidebar>
//   );
// }
