"use client";

import * as React from "react";

import { NavMain } from "@/components/layout/nav-main";
import { NavUser } from "@/components/layout/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { GalleryVerticalEndIcon, LayoutDashboardIcon, DatabaseIcon, FuelIcon, CableIcon, ListChecksIcon, BarChart3Icon, DollarSignIcon, PanelLeftIcon } from "lucide-react";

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
  const { state, isMobile, toggleSidebar } = useSidebar();

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="hidden flex-row items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0 md:flex">
        <div className="flex min-w-0 items-center gap-2 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <button
            type="button"
            onClick={() => { if (state === "collapsed" && !isMobile) toggleSidebar(); }}
            className="relative flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            aria-label="Toggle Sidebar"
          >
<GalleryVerticalEndIcon aria-hidden="true" className="size-5 transition-opacity duration-150 group-data-[collapsible=icon]:group-hover:opacity-0" />
<PanelLeftIcon aria-hidden="true" className="absolute size-4 opacity-0 transition-opacity duration-150 group-data-[collapsible=icon]:group-hover:opacity-100" />
          </button>
          <span className="grid min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="truncate text-xs font-semibold sm:text-sm">Dover</span>
            <span className="truncate text-[10px] text-muted-foreground sm:text-xs">Station network</span>
          </span>
        </div>
        {!isMobile && state === "expanded" && <SidebarTrigger className="shrink-0" />}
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
      </Sidebar>
  );
}