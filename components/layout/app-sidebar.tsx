"use client";

import * as React from "react";

import { NavMain } from "@/components/layout/nav-main";
import { NavUser } from "@/components/layout/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { GalleryVerticalEndIcon, LayoutDashboardIcon, DatabaseIcon, FuelIcon, CableIcon, ListChecksIcon, BarChart3Icon, DollarSignIcon } from "lucide-react";

const navMain = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: <BarChart3Icon />,
    isActive: true,
  },
  {
    title: "Station Overview",
    url: "/",
    icon: <LayoutDashboardIcon />,
  },
  {
    title: "Tanks",
    url: "/tanks",
    icon: <DatabaseIcon />,
  },
  {
    title: "Dispensers",
    url: "/dispensers",
    icon: <FuelIcon />,
  },
  {
    title: "Nozzles",
    url: "/nozzles",
    icon: <CableIcon />,
  },
  {
    title: "Error code list",
    url: "/error-codes",
    icon: <ListChecksIcon />,
  },
  {
    title: "Set Rate",
    url: "/set-rate",
    icon: <DollarSignIcon />,
  },
];

export function AppSidebar({
  stationCount,
  tankCount,
  dispenserCount,
  nozzleCount,
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  stationCount: number;
  tankCount: number;
  dispenserCount: number;
  nozzleCount: number;
  user?: { name: string; email: string; avatar: string };
}) {
  const { state } = useSidebar();

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="flex-row items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0">
        <div className="flex min-w-0 items-center gap-2 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <GalleryVerticalEndIcon aria-hidden="true" className="size-5" />
          </span>
          <span className="grid min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold">Dover</span>
            <span className="truncate text-xs text-muted-foreground">Station network</span>
          </span>
        </div>
        {state === "expanded" && <SidebarTrigger className="shrink-0" />}
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          items={navMain}
          counts={{ station: stationCount, tank: tankCount, dispenser: dispenserCount, nozzle: nozzleCount }}
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user ?? { name: "Service Engineer", email: "m@example.com", avatar: "/avatars/shadcn.jpg" }} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}