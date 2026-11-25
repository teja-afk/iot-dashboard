" use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { selectStationAndView } from "@/lib/station-actions";
import type { StationRecord } from "@/types";

interface StationListProps {
  title: string;
  stations: StationRecord[];
  total: number;
  page: number;
  totalPages: number;
  isPending: boolean;
  onPageChange: (page: number) => void;
}

const columns = "grid grid-cols-2 gap-3 sm:grid-cols-[1.2fr_1fr_1fr_.8fr] xl:grid-cols-[1.2fr_1fr_1fr_1.2fr_.8fr_.8fr] 2xl:grid-cols-[1.2fr_1fr_1fr_1.2fr_1fr_.7fr_.8fr_.8fr]";

export function StationList({ title, stations, total, page, totalPages, isPending, onPageChange }: StationListProps) {
  const firstItem = total === 0 ? 0 : (page - 1) * 25 + 1;
  const lastItem = Math.min(page * 25, total);

  return (
    <Card className="border-[#dce9e5] h-full">
      <CardHeader className="border-b border-[#edf3f0]">
        <CardTitle className="text-base text-[#17352f]">{title} <span className="text-normal font-normal text-slate-500">({total.toLocaleString()})</span></CardTitle>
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
              {stations.map((station) => (
                <li key={station.id} className="px-3 py-1.5 transition-colors hover:bg-[#f5faf8] sm:px-4">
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
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#edf3f0] px-3 py-2 sm:px-4">
              <p className="text-xs text-slate-500">
                Showing <span className="font-medium text-[#31534b]">{firstItem.toLocaleString()}–{lastItem.toLocaleString()}</span> of <span className="font-medium text-[#31534b]">{total.toLocaleString()}</span>
              </p>
              <nav aria-label="Station list pagination" className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPageChange(page - 1)}
                  disabled={page <= 1 || isPending}
                  className="rounded-md border border-[#dce9e5] px-3 py-1.5 text-xs font-medium text-[#31534b] hover:bg-[#f5faf8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="min-w-20 text-center text-xs tabular-nums text-slate-500">
                  Page {page.toLocaleString()} of {totalPages.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => onPageChange(page + 1)}
                  disabled={page >= totalPages || isPending}
                  className="rounded-md border border-[#dce9e5] px-3 py-1.5 text-xs font-medium text-[#31534b] hover:bg-[#f5faf8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}