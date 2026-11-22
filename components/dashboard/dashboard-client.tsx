"use client";

import { useState } from "react";
import { Users, Wifi, WifiOff, Monitor, Globe, Server } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StationList } from "@/components/dashboard/station-list";
import type { StationRecord } from "@/types";

interface DashboardPageProps {
  totalCount: number;
  onlineCount: number;
  offlineCount: number;
  allStations: StationRecord[];
  onlineStations: StationRecord[];
  offlineStations: StationRecord[];
}

export function DashboardClient({ totalCount, onlineCount, offlineCount, allStations, onlineStations, offlineStations }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<"total" | "online" | "offline">("total");

  const stats = [
    { key: "total" as const, icon: Monitor, label: "Total Stations", value: totalCount, bg: "bg-[#16806c]", iconColor: "text-white" },
    { key: "online" as const, icon: Server, label: "Stations Online", value: onlineCount, bg: "bg-emerald-600", iconColor: "text-white" },
    { key: "offline" as const, icon: Globe, label: "Stations Offline", value: offlineCount, bg: "bg-rose-600", iconColor: "text-white" },
  ];

  const stationsMap = {
    total: allStations,
    online: onlineStations,
    offline: offlineStations,
  };

  const titles = {
    total: "All Stations",
    online: "Stations Online",
    offline: "Stations Offline",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <button
            key={stat.key}
            onClick={() => setActiveTab(stat.key)}
            className={`flex items-center gap-4 rounded-lg border p-5 transition-all text-left w-full ${
              activeTab === stat.key
                ? "border-[#16806c] shadow-lg ring-2 ring-[#16806c]/20"
                : "border-[#dce9e5] hover:border-[#16806c]/50 hover:shadow-sm"
            }`}
            aria-pressed={activeTab === stat.key}
          >
            <span className={`flex size-14 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.iconColor}`}>
              <stat.icon className="size-7 stroke-2.5" aria-hidden="true" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-[#17352f]">{stat.value.toLocaleString()}</p>
            </div>
          </button>
        ))}
      </div>

      <Card className="border-[#dce9e5]">
        <CardContent className="p-0">
          <StationList title={titles[activeTab]} stations={stationsMap[activeTab]} />
        </CardContent>
      </Card>
    </div>
  );
}