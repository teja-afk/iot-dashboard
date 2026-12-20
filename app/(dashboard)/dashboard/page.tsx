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

      <DashboardClient
        totalCount={totalCount}
        onlineCount={onlineCount}
        offlineCount={offlineCount}
        initialStationPage={initialStationPage}
        />
    </PageShell>
  );
}