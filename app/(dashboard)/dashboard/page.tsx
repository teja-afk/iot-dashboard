import { countStations, countStationsOnline, countStationsOffline, listStationsPage } from "@/lib/data";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { PageShell } from "@/components/layout/page-shell";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [totalCount, onlineCount, offlineCount, initialStationPage] = await Promise.all([
    countStations(),
    countStationsOnline(),
    countStationsOffline(),
    listStationsPage(1, 25, "all"),
  ]);

  return (
    <PageShell>
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#17352f] sm:text-2xl">Dashboard</h1>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">Station network overview and status.</p>
      </div>

      <DashboardClient
        totalCount={totalCount}
        onlineCount={onlineCount}
        offlineCount={offlineCount}
        initialStationPage={initialStationPage}
      />
    </PageShell>
  );
}