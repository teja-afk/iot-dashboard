"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StationRecord } from "@/types";

interface StationListProps {
  title: string;
  stations: StationRecord[];
}

export function StationList({ title, stations }: StationListProps) {
  return (
    <Card className="border-[#dce9e5] h-full">
      <CardHeader className="border-b border-[#edf3f0]">
        <CardTitle className="text-base text-[#17352f]">{title} <span className="text-normal font-normal text-slate-500">({stations.length})</span></CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {stations.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">No stations found</div>
        ) : (
          <ul className="divide-y divide-[#edf3f0]">
            {stations.map((station) => (
              <li key={station.id} className="px-4 py-3 hover:bg-[#f5faf8] transition-colors">
                <div className="flex items-center gap-3">
                  <span className={`size-2.5 rounded-full ${station.active ? "bg-emerald-500" : "bg-rose-500"}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#17352f] truncate">{station.name}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {station.stateOffice} · {station.divisionalOffice}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">{station.id}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}