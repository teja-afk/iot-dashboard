"use client";

import { useState, useTransition } from "react";
import { Monitor, Globe, Server } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StationList } from "@/components/dashboard/station-list";
import type { StationRecord } from "@/types";
import { fetchDashboardStationPage } from "@/lib/station-actions";

type StationPage = {
  stations: StationRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

interface DashboardPageProps {
  totalCount: number;
  onlineCount: number;
  offlineCount: number;
  initialStationPage: StationPage;
}

export function DashboardClient({ totalCount, onlineCount, offlineCount, initialStationPage }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<"total" | "online" | "offline">("total");
  const [stationPage, setStationPage] = useState(initialStationPage);
  const [isPending, startTransition] = useTransition();

  const stats = [
    { key: "total" as const, icon: Monitor, label: "Total Stations", value: totalCount, bg: "bg-[#16806c]", iconColor: "text-white" },
    { key: "online" as const, icon: Server, label: "Stations Online", value: onlineCount, bg: "bg-emerald-600", iconColor: "text-white" },
    { key: "offline" as const, icon: Globe, label: "Stations Offline", value: offlineCount, bg: "bg-rose-600", iconColor: "text-white" },
  ];

  const titles = {
    total: "All Stations",
    online: "Stations Online",
    offline: "Stations Offline",
  };

  function loadStations(status: "total" | "online" | "offline", page: number) {
    startTransition(async () => {
      const result = await fetchDashboardStationPage(page, status === "total" ? "all" : status);
      setStationPage(result);
    });
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map((stat) => (
          <button
            key={stat.key}
            onClick={() => {
              setActiveTab(stat.key);
              loadStations(stat.key, 1);
            }}
            className={`flex items-center gap-2 rounded-lg border p-2 text-left transition-all sm:gap-3 sm:p-3 ${
              activeTab === stat.key
                ? "border-[#16806c] shadow-lg ring-2 ring-[#16806c]/20"
                : "border-[#dce9e5] hover:border-[#16806c]/50 hover:shadow-sm"
            }`}
            aria-pressed={activeTab === stat.key}
          >
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-10 sm:rounded-xl ${stat.bg} ${stat.iconColor}`}>
              <stat.icon className="size-4 sm:size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-medium text-slate-500 sm:text-xs">{stat.label}</p>
              <p className="text-lg font-semibold tracking-tight text-[#17352f] sm:text-2xl">{stat.value.toLocaleString()}</p>
            </div>
          </button>
        ))}
      </div>

      <Card className="border-[#dce9e5]">
        <CardContent className="p-0">
          <StationList
            title={titles[activeTab]}
            stations={stationPage.stations}
            total={stationPage.total}
            page={stationPage.page}
            totalPages={stationPage.totalPages}
            isPending={isPending}
            onPageChange={(page) => loadStations(activeTab, page)}
          />
        </CardContent>
      </Card>
    </div>
  );
}