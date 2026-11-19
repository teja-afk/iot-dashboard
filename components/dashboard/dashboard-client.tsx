"use client";

import { useState } from "react";
import { Users, Wifi, WifiOff } from "lucide-react";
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
    { key: "total" as const, icon: Users, label: "Total Stations", value: totalCount, color: "bg-[#16806c]", bg: "bg-[#e8f6f1]" },
    { key: "online" as const, icon: Wifi, label: "Stations Online", value: onlineCount, color: "bg-emerald-600", bg: "bg-emerald-50" },
    { key: "offline" as const, icon: WifiOff, label: "Stations Offline", value: offlineCount, color: "bg-rose-600", bg: "bg-rose-50" },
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
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${stat.bg} text-white`}>
              <stat.icon className="size-6" aria-hidden="true" />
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