"use client";

import Link from "next/link";
import { ArrowUpRight, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { StationSelectButton } from "@/components/common/station-select-button";
import { PageShell } from "@/components/layout/page-shell";
import { useMemo, useState } from "react";
import type { StationRecord } from "@/types";

export default function StationListPage({ stations }: { stations: StationRecord[] }) {
  const [query, setQuery] = useState("");

  const filteredStations = useMemo(
    () =>
      stations.filter(
        (s) =>
          s.name.toLowerCase().includes(query.toLowerCase()) ||
          s.id.toLowerCase().includes(query.toLowerCase()) ||
          s.retailOutletId.toLowerCase().includes(query.toLowerCase()),
      ),
    [stations, query],
  );

  return (
    <PageShell>
        <header>
          <h1 className="text-xl font-semibold tracking-tight text-[#17352f] sm:text-2xl">Stations</h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Select a station to view its dashboard data.
          </p>
        </header>

        <div className="relative max-w-md">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search station name or outlet ID…"
            aria-label="Search stations"
            className="h-8 pl-9 sm:h-9"
          />
        </div>

        {filteredStations.length > 0 ? (
          <section aria-label="Stations list" className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {filteredStations.map((station) => (
              <Card key={station.id} className="gap-2 border-[#dce9e5] py-2 transition-shadow hover:shadow-md">
                <CardHeader className="grid-cols-[minmax(0,1fr)_auto] items-start">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#e8f6f1] text-[#16806c]">
                      <Building2 className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="truncate text-sm text-[#17352f]">{station.name}</CardTitle>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">{station.retailOutletId}</p>
                    </div>
                  </div>
                  <Badge className={station.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}>
                    {station.active ? "Active" : "Inactive"}
                  </Badge>
                  <p className="col-span-2 truncate text-xs text-slate-500">{station.location}</p>
                </CardHeader>
                <CardContent className="pt-0">
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
                    <div className="min-w-0">
                      <dt className="text-[11px] uppercase tracking-wide text-slate-400">Dealer</dt>
                      <dd className="mt-1 truncate text-sm font-medium text-[#17352f]">{station.dealerName}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11px] uppercase tracking-wide text-slate-400">Sales area</dt>
                      <dd className="mt-1 truncate text-sm font-medium text-[#17352f]">{station.salesArea}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11px] uppercase tracking-wide text-slate-400">Pincode</dt>
                      <dd className="mt-1 truncate text-sm font-medium text-[#17352f]">{station.pincode}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11px] uppercase tracking-wide text-slate-400">State office</dt>
                      <dd className="mt-1 truncate text-sm font-medium text-[#17352f]">{station.stateOffice}</dd>
                    </div>
                  </dl>
                </CardContent>
                <CardFooter className="justify-between border-[#edf3f0] pt-3">
                  <Link
                    href={`/stations/${encodeURIComponent(station.id)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#16806c]"
                  >
                    Details <ArrowUpRight className="size-3.5" />
                  </Link>
                  <StationSelectButton station={station} />
                </CardFooter>
              </Card>
            ))}
          </section>
        ) : (
          <div className="rounded-xl border border-dashed border-[#c8ddd7] bg-white p-8 text-center text-sm text-slate-500">
            No stations match “{query}”.
          </div>
        )}
    </PageShell>
  );
}
