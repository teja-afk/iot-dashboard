" use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { selectStationAndView } from "@/lib/station-actions";
import type { StationRecord } from "@/types";

interface StationListProps {
  title: string;
  stations: StationRecord[];
  total: number;
  isPending: boolean;
}

const NUMBER_LOCALE = "en-IN";

const columns = "grid grid-cols-2 gap-3 sm:grid-cols-[1.2fr_1fr_1fr_.8fr] xl:grid-cols-[1.2fr_1fr_1fr_1.2fr_.8fr_.8fr] 2xl:grid-cols-[1.2fr_1fr_1fr_1.2fr_1fr_.7fr_.8fr_.8fr]";

export function StationList({ title, stations, total, isPending }: StationListProps) {
  return (
    <Card className="border-[#dce9e5] h-full">
      <CardHeader className="border-b border-[#edf3f0]">
        <CardTitle className="text-base text-[#17352f]">{title} <span className="text-normal font-normal text-slate-500">({total.toLocaleString("en-IN")})</span></CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {stations.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">No stations found</div>
        ) : (
          <div className={isPending ? "opacity-60 transition-opacity" : undefined}>
            <div aria-hidden="true" className={`${columns} border-b border-[#edf3f0] bg-[#fbfdfc] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:px-4`}>
              <span>Station</span>
              <span className="hidden 2xl:block">State / division</span>
              <span>Location</span>
              <span className="hidden sm:block">Dealer</span>
              <span className="hidden xl:block">Sales area</span>
              <span className="hidden xl:block">Pincode</span>
              <span className="hidden sm:block">Outlet ID</span>
              <span className="hidden 2xl:block">SAP customer</span>
            </div>
            <ul className="divide-y divide-[#edf3f0]" aria-busy={isPending}>
              {stations.map((station, index) => (
                <li
                  key={`station-${station.id}-${index}`}
                  className={`px-3 py-1.5 transition-colors hover:bg-[#f5faf8] sm:px-4 ${index % 2 === 1 ? "bg-[#f4fbf9]" : ""}`}
                >
                  <form action={selectStationAndView}>
                    <input type="hidden" name="outletId" value={station.retailOutletId} />
                    <button
                      type="submit"
                      aria-label={`View ${station.name}, ${station.active ? "online" : "offline"}`}
                      className={`${columns} w-full items-center text-left`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className={`size-2.5 shrink-0 rounded-full ${station.active ? "bg-emerald-500" : "bg-rose-500"}`} />
                        <span className="truncate text-xs font-semibold text-[#17352f] sm:text-sm">{station.name}</span>
                      </span>
                      <span className="hidden truncate text-xs text-slate-600 2xl:block">{station.stateOffice} / {station.divisionalOffice}</span>
                      <span className="truncate text-xs text-slate-600">{station.location || "—"}</span>
                      <span className="hidden truncate text-xs font-medium text-[#31534b] sm:block">{station.dealerName || "—"}</span>
                      <span className="hidden truncate text-xs text-slate-600 xl:block">{station.salesArea || "—"}</span>
                      <span className="hidden truncate text-xs text-slate-600 xl:block">{station.pincode || "—"}</span>
                      <span className="hidden truncate font-mono text-xs text-slate-600 sm:block">{station.retailOutletId}</span>
                      <span className="hidden truncate font-mono text-xs text-slate-600 2xl:block">{station.sapCustCode || "—"}</span>
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}