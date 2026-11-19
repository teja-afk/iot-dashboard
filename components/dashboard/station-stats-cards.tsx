"use client";

import { Users, Wifi, WifiOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StationStatsCardsProps {
  total: number;
  online: number;
  offline: number;
}

export function StationStatsCards({ total, online, offline }: StationStatsCardsProps) {
  const stats = [
    { icon: Users, label: "Total Stations", value: total, color: "bg-[#16806c]", bg: "bg-[#e8f6f1]" },
    { icon: Wifi, label: "Stations Online", value: online, color: "bg-emerald-600", bg: "bg-emerald-50" },
    { icon: WifiOff, label: "Stations Offline", value: offline, color: "bg-rose-600", bg: "bg-rose-50" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-[#dce9e5]">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className={`flex size-10 items-center justify-center rounded-xl ${stat.bg} text-white`}>
                <stat.icon className="size-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-sm font-medium text-slate-500">{stat.label}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-[#17352f]">{stat.value.toLocaleString()}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}