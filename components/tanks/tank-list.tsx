import { AssetList } from "@/components/common/asset-list";
import { TankLevelGraphic } from "@/components/tanks/tank-level-graphic";
import { listTanks } from "@/lib/data";
import { getSelectedOutletId } from "@/lib/station-cookie";
import type { OverviewItem } from "@/types";

export default async function TankListPage() {
  const outletId = await getSelectedOutletId();
  const tanks = await listTanks(outletId);

  const items: OverviewItem[] = tanks.map((tank) => ({
    id: tank.id,
    name: tank.serialNumber === "—" ? `Tank ${tank.id}` : tank.serialNumber,
    href: `/tanks/${encodeURIComponent(tank.id)}`,
    status: tank.probeStatus,
    statusTone: tank.probeStatus.toLowerCase() === "active" ? "good" : "warning",
    visual: (
      <TankLevelGraphic
        id={tank.id}
        product={tank.product}
        fuelLevelLiters={tank.latestReading?.fuelLevelLiters ?? null}
        waterLevelLiters={tank.latestReading?.waterLevelLiters ?? null}
        ullageLiters={tank.latestReading?.ullageLiters ?? null}
        capacityLiters={tank.capacity}
        size="compact"
      />
    ),
    metrics: [
      { label: "Capacity", value: tank.capacity === null ? "—" : `${tank.capacity.toLocaleString()} L` },
      { label: "Fuel", value: tank.latestReading?.fuelLevelLiters == null ? "—" : `${tank.latestReading.fuelLevelLiters.toLocaleString()} L` },
      { label: "Water", value: tank.latestReading?.waterLevelLiters == null ? "—" : `${tank.latestReading.waterLevelLiters.toLocaleString()} L` },
      { label: "Temperature", value: tank.latestReading?.temperature == null ? "—" : `${tank.latestReading.temperature}°` },
    ],
    footer: `Lastest record: ${tank.latestReading?.datetime ?? "—"}`,
  }));

  return (
    <AssetList
      title="Tank overview"
      searchPlaceholder="Search tank id, serial, probe status, or reading"
      items={items}
      reportsHref="/tanks/reports"
      statusSummaryLabel="probes active"
      columns={4}
    />
  );
}
