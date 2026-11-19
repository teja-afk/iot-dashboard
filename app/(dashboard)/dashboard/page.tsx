import { countStations, countStationsOnline, countStationsOffline, listStationsByStatus, listStations } from "@/lib/data";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import type { StationRecord } from "@/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [totalCount, onlineCount, offlineCount, allStations, onlineStations, offlineStations] = await Promise.all([
    countStations(),
    countStationsOnline(),
    countStationsOffline(),
    listStations(),
    listStationsByStatus(true),
    listStationsByStatus(false),
  ]);

  return (
    <main className="min-h-[calc(100vh-2.75rem)] bg-[#f6f8f7] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#17352f]">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">Station network overview and status.</p>
        </div>

        <DashboardClient
          totalCount={totalCount}
          onlineCount={onlineCount}
          offlineCount={offlineCount}
          allStations={allStations}
          onlineStations={onlineStations}
          offlineStations={offlineStations}
        />
      </div>
    </main>
  );
}